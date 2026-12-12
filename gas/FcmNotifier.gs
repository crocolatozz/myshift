/**
 * myShift — Google Apps Script FCM HTTP v1 Notifier per NIK (v1.0.1)
 * Siap ditempelkan ke project Apps Script Hub / Master Jadwal Presensi.
 *
 * Prasyarat Script Properties (Project Settings -> Script Properties):
 * - FCM_SERVICE_ACCOUNT_JSON : isi mentah JSON Service Account Firebase proyek urea1b-project-database
 *   (atau jalankan fungsi setupServiceAccountProperty(jsonString) satu kali).
 */

var MYSHIFT_FIREBASE_PROJECT_ID = 'urea1b-project-database';
var MYSHIFT_FIRESTORE_DB = '(default)';
var MYSHIFT_FCM_TARGETS_COLLECTION = 'fcm_targets';
var MYSHIFT_FCM_CHANNEL_ID = 'myshift_schedule_alerts';
var MYSHIFT_SA_PROP_KEY = 'FCM_SERVICE_ACCOUNT_JSON';
var MYSHIFT_TOKEN_CACHE_KEY = 'myshift_fcm_oauth2_token_v1';

/**
 * Simpan JSON Service Account ke Script Properties secara aman.
 * Jalankan sekali dari editor Apps Script atau wrapper internal Anda.
 * @param {string} serviceAccountJsonString
 */
function setupServiceAccountProperty(serviceAccountJsonString) {
  var raw = String(serviceAccountJsonString || '').trim();
  if (!raw) {
    throw new Error('JSON Service Account masih kosong.');
  }
  var parsed = JSON.parse(raw);
  if (!parsed.client_email || !parsed.private_key) {
    throw new Error('JSON Service Account wajib memiliki client_email dan private_key.');
  }
  PropertiesService.getScriptProperties().setProperty(MYSHIFT_SA_PROP_KEY, raw);
  CacheService.getScriptCache().remove(MYSHIFT_TOKEN_CACHE_KEY);
  Logger.log('Service Account tersimpan aman untuk project: %s', parsed.project_id || MYSHIFT_FIREBASE_PROJECT_ID);
  return { ok: true, projectId: parsed.project_id || MYSHIFT_FIREBASE_PROJECT_ID };
}

/**
 * Cek kelengkapan Script Property, pembuatan OAuth2 token, dan koneksi ke Firestore fcm_targets.
 */
function checkFcmNotifierSetup() {
  var sa = readServiceAccountCredentials_();
  var accessToken = getGoogleOAuth2AccessToken_(sa);
  var sampleTargets = queryActiveTargetsByNik_('2170057', sa.projectId, accessToken);
  var result = {
    ok: true,
    projectId: sa.projectId,
    clientEmailMask: maskEmail_(sa.client_email),
    oauthReady: Boolean(accessToken),
    sampleNik2170057Targets: sampleTargets.length,
  };
  Logger.log('Hasil pemeriksaan FcmNotifier: %s', JSON.stringify(result));
  return result;
}

/**
 * Uji kirim notifikasi perubahan jadwal ke NIK tertentu (bawaan: 2170057).
 * Dapat dijalankan langsung dari menu Run di editor Apps Script.
 */
function testSendScheduleNotificationToNik(nik, dateStr, oldCode, newCode) {
  var targetNik = String(nik || '2170057').trim();
  var targetDate = normalizeIsoDate_(dateStr || '2027-01-12');
  var beforeCode = String(oldCode || 'M').trim();
  var afterCode = String(newCode || 'M / II DCS 2').trim();

  return notifyScheduleChangesByNik([
    {
      nik: targetNik,
      date: targetDate,
      oldCode: beforeCode,
      newCode: afterCode,
      updatedAtWIB: formatNowWibTimestamp_(),
    },
  ]);
}

/**
 * Wrapper aman untuk dipanggil dari fungsi pencatatan jadwal utama di Hub / Master Jadwal.
 * Tidak akan melempar error ke alur utama apabila jaringan bermasalah atau konfigurasi belum siap.
 * @param {Array<Object>} changeEntries
 */
function notifyScheduleChangesSafely(changeEntries) {
  try {
    if (!changeEntries || !changeEntries.length) {
      return { ok: true, skipped: true, reason: 'no-changes' };
    }
    var rawProp = PropertiesService.getScriptProperties().getProperty(MYSHIFT_SA_PROP_KEY);
    if (!rawProp) {
      Logger.log('FcmNotifier dilewati: Script Property %s belum diisi.', MYSHIFT_SA_PROP_KEY);
      return { ok: false, skipped: true, reason: 'missing-credentials' };
    }
    return notifyScheduleChangesByNik(changeEntries);
  } catch (err) {
    Logger.log('FcmNotifier guard error: %s', err && err.message ? err.message : String(err));
    return { ok: false, error: err && err.message ? err.message : String(err) };
  }
}

/**
 * Mengelompokkan daftar perubahan jadwal berdasarkan NIK, membaca target aktif di Firestore,
 * lalu mengirim 1 notifikasi ringkas via FCM HTTP v1 per NIK dan membersihkan token tidak terdaftar.
 *
 * Format tiap item pada changeEntries:
 * { nik: '2170057', date: '2027-01-12', oldCode: 'M', newCode: 'M / II DCS 2', updatedAtWIB: '06/12/2026 17:30' }
 *
 * @param {Array<Object>} changeEntries
 */
function notifyScheduleChangesByNik(changeEntries) {
  if (!Array.isArray(changeEntries) || changeEntries.length === 0) {
    return { ok: true, totalNiks: 0, sent: 0, removedInvalid: 0 };
  }

  var grouped = groupChangesByNik_(changeEntries);
  var nikList = Object.keys(grouped);
  if (nikList.length === 0) {
    return { ok: true, totalNiks: 0, sent: 0, removedInvalid: 0 };
  }

  var sa = readServiceAccountCredentials_();
  var accessToken = getGoogleOAuth2AccessToken_(sa);

  var totalSent = 0;
  var totalFailed = 0;
  var totalRemoved = 0;

  for (var i = 0; i < nikList.length; i += 1) {
    var nik = nikList[i];
    var changes = grouped[nik];
    if (!changes || !changes.length) continue;

    var targets = queryActiveTargetsByNik_(nik, sa.projectId, accessToken);
    if (!targets.length) continue;

    var latest = changes[changes.length - 1];
    var summaryCopy = buildOperatorNotificationCopy_(changes, nik);

    var dataPayload = {
      nik: String(nik),
      period: String(summaryCopy.period || ''),
      date: String(summaryCopy.primaryDateKey || latest.date || ''),
      dateKey: String(summaryCopy.primaryDateKey || latest.date || ''),
      dates: JSON.stringify(summaryCopy.dates || []),
      count: String(summaryCopy.count || changes.length),
      notificationId: String(summaryCopy.dedupKey || ''),
      dedupKey: String(summaryCopy.dedupKey || ''),
      oldCode: String(latest.oldCode || ''),
      newCode: String(latest.newCode || ''),
      updatedAtWIB: String(latest.updatedAtWIB || formatNowWibTimestamp_()),
      title: String(summaryCopy.title),
      body: String(summaryCopy.body),
    };

    var seenTokens = {};
    for (var j = 0; j < targets.length; j += 1) {
      var target = targets[j];
      if (!target.token) continue;
      if (seenTokens[target.token]) continue;
      seenTokens[target.token] = true;

      var sendRes = sendFcmHttpV1Message_(
        sa.projectId,
        accessToken,
        target.token,
        summaryCopy.title,
        summaryCopy.body,
        dataPayload
      );

      if (sendRes.ok) {
        totalSent += 1;
      } else {
        totalFailed += 1;
        if (sendRes.shouldCleanup && target.docName) {
          if (deleteFirestoreDocumentByName_(target.docName, accessToken)) {
            totalRemoved += 1;
          }
        }
      }
    }
  }

  Logger.log(
    'FcmNotifier selesai: NIK=%s, terkirim=%s, gagal=%s, dibersihkan=%s',
    nikList.length,
    totalSent,
    totalFailed,
    totalRemoved
  );

  return {
    ok: true,
    totalNiks: nikList.length,
    sent: totalSent,
    failed: totalFailed,
    removedInvalid: totalRemoved,
  };
}

/* ==========================================================================
   Internal Helpers — Credentials, JWT OAuth2, Firestore Query & FCM HTTP v1
   ========================================================================== */

function readServiceAccountCredentials_() {
  var raw = PropertiesService.getScriptProperties().getProperty(MYSHIFT_SA_PROP_KEY);
  if (!raw) {
    throw new Error('Script Property ' + MYSHIFT_SA_PROP_KEY + ' belum diatur.');
  }
  var parsed = JSON.parse(raw);
  if (!parsed.client_email || !parsed.private_key) {
    throw new Error('Isi ' + MYSHIFT_SA_PROP_KEY + ' tidak lengkap.');
  }
  parsed.projectId = String(parsed.project_id || MYSHIFT_FIREBASE_PROJECT_ID).trim();
  parsed.private_key = String(parsed.private_key).replace(/\\n/g, '\n');
  return parsed;
}

function getGoogleOAuth2AccessToken_(sa) {
  var cache = CacheService.getScriptCache();
  var cachedToken = cache.get(MYSHIFT_TOKEN_CACHE_KEY);
  if (cachedToken) return cachedToken;

  var nowSec = Math.floor(Date.now() / 1000);
  var header = { alg: 'RS256', typ: 'JWT' };
  var claimSet = {
    iss: sa.client_email,
    scope:
      'https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/datastore',
    aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
    iat: nowSec,
    exp: nowSec + 3600,
  };

  var encodedHeader = base64UrlEncode_(JSON.stringify(header));
  var encodedClaim = base64UrlEncode_(JSON.stringify(claimSet));
  var signingInput = encodedHeader + '.' + encodedClaim;

  var signatureBytes = Utilities.computeRsaSha256Signature(signingInput, sa.private_key);
  var encodedSignature = base64UrlEncodeBytes_(signatureBytes);
  var jwtAssertion = signingInput + '.' + encodedSignature;

  var res = UrlFetchApp.fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'post',
    payload: {
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwtAssertion,
    },
    muteHttpExceptions: true,
  });

  var code = res.getResponseCode();
  var json = JSON.parse(res.getContentText() || '{}');
  if (code < 200 || code >= 300 || !json.access_token) {
    throw new Error('Gagal membuat OAuth2 access token (' + code + '): ' + (json.error_description || json.error || res.getContentText()));
  }

  var ttlSec = Math.max(300, Math.min(3300, Number(json.expires_in || 3600) - 300));
  cache.put(MYSHIFT_TOKEN_CACHE_KEY, json.access_token, ttlSec);
  return json.access_token;
}

function queryActiveTargetsByNik_(nik, projectId, accessToken) {
  var url =
    'https://firestore.googleapis.com/v1/projects/' +
    encodeURIComponent(projectId) +
    '/databases/' +
    encodeURIComponent(MYSHIFT_FIRESTORE_DB) +
    '/documents:runQuery';

  var queryBody = {
    structuredQuery: {
      from: [{ collectionId: MYSHIFT_FCM_TARGETS_COLLECTION }],
      where: {
        compositeFilter: {
          op: 'AND',
          filters: [
            {
              fieldFilter: {
                field: { fieldPath: 'nik' },
                op: 'EQUAL',
                value: { stringValue: String(nik).trim() },
              },
            },
            {
              fieldFilter: {
                field: { fieldPath: 'enabled' },
                op: 'EQUAL',
                value: { booleanValue: true },
              },
            },
          ],
        },
      },
    },
  };

  var res = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + accessToken },
    payload: JSON.stringify(queryBody),
    muteHttpExceptions: true,
  });

  var status = res.getResponseCode();
  if (status < 200 || status >= 300) {
    throw new Error('Firestore query gagal (' + status + '): ' + res.getContentText());
  }

  var rows = JSON.parse(res.getContentText() || '[]');
  var targets = [];
  for (var i = 0; i < rows.length; i += 1) {
    var doc = rows[i] && rows[i].document ? rows[i].document : null;
    if (!doc || !doc.fields) continue;
    var token = doc.fields.token && doc.fields.token.stringValue ? String(doc.fields.token.stringValue).trim() : '';
    if (!token) continue;
    targets.push({
      docName: doc.name,
      token: token,
      platform:
        doc.fields.platform && doc.fields.platform.stringValue
          ? doc.fields.platform.stringValue
          : '',
    });
  }
  return targets;
}

function buildWebPushTargetLink_(dataPayload) {
  var countNum = Number(dataPayload.count || 1);
  var primaryDate = String(dataPayload.dateKey || dataPayload.date || '').trim();
  var period = String(dataPayload.period || (primaryDate ? primaryDate.slice(0, 7) : '')).trim();
  var nik = String(dataPayload.nik || '').trim();
  var nid = String(dataPayload.dedupKey || dataPayload.notificationId || '').trim();
  var params = [];

  if (countNum > 1) {
    params.push('openHistory=1');
    if (period) params.push('period=' + encodeURIComponent(period));
    if (primaryDate) params.push('date=' + encodeURIComponent(primaryDate));
  } else if (primaryDate) {
    params.push('openDate=' + encodeURIComponent(primaryDate));
  }

  if (nik) params.push('nik=' + encodeURIComponent(nik));
  if (nid) params.push('nid=' + encodeURIComponent(nid));

  return params.length ? './app.html?' + params.join('&') : './app.html';
}

function sendFcmHttpV1Message_(projectId, accessToken, fcmToken, title, body, dataPayload) {
  var url =
    'https://fcm.googleapis.com/v1/projects/' +
    encodeURIComponent(projectId) +
    '/messages:send';

  var tagStr = String(dataPayload.dedupKey || dataPayload.dateKey || 'myshift-schedule-alert').slice(0, 120);

  var messageBody = {
    message: {
      token: fcmToken,
      notification: {
        title: title,
        body: body,
      },
      data: dataPayload,
      android: {
        priority: 'HIGH',
        notification: {
          channel_id: MYSHIFT_FCM_CHANNEL_ID,
          tag: tagStr,
        },
      },
      webpush: {
        headers: {
          Urgency: 'high',
        },
        notification: {
          title: title,
          body: body,
          tag: tagStr,
        },
        fcm_options: {
          link: buildWebPushTargetLink_(dataPayload),
        },
      },
    },
  };

  var res = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + accessToken },
    payload: JSON.stringify(messageBody),
    muteHttpExceptions: true,
  });

  var status = res.getResponseCode();
  if (status >= 200 && status < 300) {
    return { ok: true, shouldCleanup: false };
  }

  var errText = res.getContentText() || '';
  var shouldCleanup = isUnregisteredFcmError_(status, errText);
  Logger.log('FCM kirim gagal (%s): %s', status, errText);
  return { ok: false, shouldCleanup: shouldCleanup, status: status };
}

function isUnregisteredFcmError_(httpStatus, responseText) {
  if (httpStatus === 404 || httpStatus === 410) return true;
  if (!responseText) return false;
  var upper = String(responseText).toUpperCase();
  if (upper.indexOf('UNREGISTERED') !== -1) return true;
  if (upper.indexOf('REQUESTED ENTITY WAS NOT FOUND') !== -1) return true;
  if (
    httpStatus === 400 &&
    upper.indexOf('INVALID_ARGUMENT') !== -1 &&
    upper.indexOf('REGISTRATION TOKEN') !== -1
  ) {
    return true;
  }
  return false;
}

function deleteFirestoreDocumentByName_(docName, accessToken) {
  try {
    var url = 'https://firestore.googleapis.com/v1/' + docName;
    var res = UrlFetchApp.fetch(url, {
      method: 'delete',
      headers: { Authorization: 'Bearer ' + accessToken },
      muteHttpExceptions: true,
    });
    var code = res.getResponseCode();
    return code >= 200 && code < 300;
  } catch (err) {
    Logger.log('Gagal hapus target tidak aktif (%s): %s', docName, err);
    return false;
  }
}

function normalizeShiftTokenForCompare_(raw) {
  return String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
}

function groupChangesByNik_(entries) {
  var grouped = {};
  var seenPerNikDate = {};
  for (var i = 0; i < entries.length; i += 1) {
    var item = entries[i];
    if (!item) continue;
    var nik = String(item.nik || '').trim();
    if (!/^\d+$/.test(nik)) continue;

    var normalizedDate = normalizeIsoDate_(item.date || item.dateKey || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(normalizedDate)) continue;

    var oldCode = String(item.oldCode || item.before || '-').trim();
    var newCode = String(item.newCode || item.after || '-').trim();
    if (normalizeShiftTokenForCompare_(oldCode) === normalizeShiftTokenForCompare_(newCode)) {
      continue;
    }

    if (!grouped[nik]) {
      grouped[nik] = [];
      seenPerNikDate[nik] = {};
    }
    var entryObj = {
      nik: nik,
      date: normalizedDate,
      oldCode: oldCode,
      newCode: newCode,
      updatedAtWIB: String(item.updatedAtWIB || formatNowWibTimestamp_()).trim(),
    };
    if (seenPerNikDate[nik].hasOwnProperty(normalizedDate)) {
      grouped[nik][seenPerNikDate[nik][normalizedDate]] = entryObj;
    } else {
      seenPerNikDate[nik][normalizedDate] = grouped[nik].length;
      grouped[nik].push(entryObj);
    }
  }
  return grouped;
}

function expandSubstituteRoleForNotif_(rawRole) {
  var clean = String(rawRole || '')
    .trim()
    .replace(/^posisi\s+/i, '')
    .replace(/^[:\-•()\[\]]+\s*/, '')
    .replace(/[()\[\]]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return '';
  return clean
    .toUpperCase()
    .replace(/\bKL\b/g, 'Koordinator Lapangan')
    .replace(/\bKORLAP\b/g, 'Koordinator Lapangan')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatShiftReadableForNotif_(rawInput) {
  var raw = String(rawInput || '').trim();
  if (!raw || raw === '-') return '-';
  var upper = raw.toUpperCase().replace(/\s+/g, ' ').trim().replace(/\bPELATIHAN\b/g, 'TRAINING');

  var fourHourPattern = /(?:^|[\s/(\-])4\s*J(?:AM)?(?:\s|[)\-]|$)/i;
  if (fourHourPattern.test(upper)) {
    var lead = upper.match(/^(II|I|P|S|M)(?:\s*\/\s*(II|I|P|S|M))?(?:[\s\-()]+(.*))?$/);
    var baseCode = lead ? lead[1] : 'P';
    var tail = lead && lead[3] ? lead[3] : upper;
    var roleText4 = expandSubstituteRoleForNotif_(
      tail
        .replace(/(?:^|[\s/(\-])4\s*J(?:AM)?(?:\s|[)\-]|$)/gi, ' ')
        .replace(/[()\[\]\-–—]+/g, ' ')
    );
    var label4 = 'Lembur 4 Jam';
    if (baseCode === 'P') label4 = 'Lembur 4 Jam (15:00–19:00)';
    else if (baseCode === 'M') label4 = 'Lembur 4 Jam (19:00–23:00)';
    return roleText4 ? label4 + ' ' + roleText4 : label4;
  }

  var leaveNames = {
    OFF: 'Libur',
    ND: 'Normal Day',
    CUTI: 'Cuti',
    CUBES: 'Cuti Besar',
    SAKIT: 'Sakit',
    IZIN: 'Izin',
    DISPEN: 'Dispensasi',
    DISPENSASI: 'Dispensasi',
    SPPD: 'SPPD',
    TRAINING: 'Training',
    SERTIFIKASI: 'Sertifikasi',
    SINERGI: 'Sinergi',
  };

  if (upper.indexOf('/') !== -1) {
    var slashIdx = upper.indexOf('/');
    var leftRaw = upper.slice(0, slashIdx).trim();
    var rightRaw = upper.slice(slashIdx + 1).trim();
    var rightScan = rightRaw.replace(/[()\[\]\-–—_]+/g, ' ').replace(/\s+/g, ' ').trim();

    var cyanSlashMatch = rightScan.match(/\b(TRAINING|SERTIFIKASI|SPPD|SINERGI)\b(.*)$/);
    if (cyanSlashMatch) {
      var cCode = cyanSlashMatch[1];
      return leaveNames[cCode] || cCode;
    }

    var activeCode = leftRaw;
    var restRaw = rightScan;
    if (/\bII\b/.test(rightScan)) {
      activeCode = 'II';
      restRaw = rightScan.replace(/\bII\b/, ' ').replace(/\s+/g, ' ').trim();
    } else if (/\bI\b/.test(rightScan)) {
      activeCode = 'I';
      restRaw = rightScan.replace(/\bI\b/, ' ').replace(/\s+/g, ' ').trim();
    } else {
      var leaveMatch = rightScan.match(/^(CUBES|CUTI BESAR|CUTI|SAKIT|IZIN|DISPENSASI|DISPEN|SPPD|TRAINING|SERTIFIKASI|SINERGI|ND|OFF)\b(.*)$/);
      if (leaveMatch) {
        var leaveCode = leaveMatch[1] === 'CUTI BESAR' ? 'CUBES' : leaveMatch[1];
        var leaveRole = expandSubstituteRoleForNotif_(leaveMatch[2]);
        var leaveBase = leaveNames[leaveCode] || leaveCode;
        return leaveRole ? leaveBase + ' (' + leaveRole + ')' : leaveBase;
      }
      var regMatch = rightScan.match(/\b(P|S|M)\b/);
      if (regMatch) {
        activeCode = regMatch[1];
        restRaw = rightScan.replace(/\b(P|S|M)\b/, ' ').replace(/\s+/g, ' ').trim();
      }
    }

    var roleText = expandSubstituteRoleForNotif_(restRaw);
    if (activeCode === 'II') {
      return roleText ? 'Lembur Malam (II) ' + roleText : 'Lembur Malam (II)';
    }
    if (activeCode === 'I') {
      return roleText ? 'Lembur Pagi (I) ' + roleText : 'Lembur Pagi (I)';
    }
    if (activeCode === 'P' || activeCode === 'S' || activeCode === 'M') {
      return roleText ? activeCode + ' (' + roleText + ')' : activeCode;
    }
    return raw;
  }

  if (upper === 'II') return 'Lembur Malam (II)';
  if (upper === 'I') return 'Lembur Pagi (I)';
  if (upper === 'CUBES' || upper === 'CUTI BESAR') return 'Cuti Besar';
  var standaloneLeaveMatch = upper.match(/^(CUBES|CUTI BESAR|CUTI|SAKIT|IZIN|DISPENSASI|DISPEN|SPPD|TRAINING|SERTIFIKASI|SINERGI|ND|OFF)\b(.*)$/);
  if (standaloneLeaveMatch) {
    var sCode = standaloneLeaveMatch[1] === 'CUTI BESAR' ? 'CUBES' : standaloneLeaveMatch[1];
    var sBase = leaveNames[sCode] || sCode;
    var sTail = String(standaloneLeaveMatch[2] || '')
      .replace(/^[\s\-–—:()\[\]]+|[\s()\[\]]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    return sTail ? sBase + ' (' + sTail + ')' : sBase;
  }
  var overrideMatch = upper.match(/^(II|I|P|S|M)(?:[\s\-()]+)(.+)$/);
  if (overrideMatch) {
    var oCode = overrideMatch[1];
    var cleanOverrideTail = overrideMatch[2].replace(/[()\[\]\-–—_*]+/g, ' ').replace(/\s+/g, ' ').trim();
    var cyanOverrideMatch = cleanOverrideTail.match(/\b(TRAINING|SERTIFIKASI|SPPD|SINERGI)\b(.*)$/);
    if (cyanOverrideMatch) {
      var coCode = cyanOverrideMatch[1];
      return leaveNames[coCode] || coCode;
    }
    var oRole = expandSubstituteRoleForNotif_(cleanOverrideTail);
    if (oCode === 'II') return oRole ? 'Lembur Malam (II) ' + oRole : 'Lembur Malam (II)';
    if (oCode === 'I') return oRole ? 'Lembur Pagi (I) ' + oRole : 'Lembur Pagi (I)';
    return oRole ? oCode + ' (' + oRole + ')' : oCode;
  }

  return upper;
}

function buildOperatorNotificationCopy_(changes, nik) {
  var list = Array.isArray(changes) ? changes.slice() : [];
  list.sort(function (a, b) {
    return String(a.date || '').localeCompare(String(b.date || ''));
  });

  if (list.length === 0) {
    return {
      title: 'Perubahan Jadwal',
      body: 'Ada pembaruan jadwal terbaru — ketuk untuk cek',
      primaryDateKey: '',
      dates: [],
      period: '',
      count: 0,
      dedupKey: '',
    };
  }

  var dates = [];
  var sigParts = [];
  for (var i = 0; i < list.length; i += 1) {
    var item = list[i];
    dates.push(item.date);
    sigParts.push(
      item.date +
        ':' +
        normalizeShiftTokenForCompare_(item.oldCode) +
        '->' +
        normalizeShiftTokenForCompare_(item.newCode)
    );
  }
  var primaryDateKey = dates[0] || '';
  var period = primaryDateKey ? primaryDateKey.slice(0, 7) : '';
  var dedupKey = 'sync:' + String(nik || '').trim() + ':' + sigParts.join(';');

  if (list.length === 1) {
    var single = list[0];
    var dateWithYear = formatShortIndoDate_(single.date, true);
    var oldReadable = formatShiftReadableForNotif_(single.oldCode);
    var newReadable = formatShiftReadableForNotif_(single.newCode);
    return {
      title: 'Perubahan Jadwal',
      body: dateWithYear + ': ' + oldReadable + ' → ' + newReadable,
      primaryDateKey: primaryDateKey,
      dates: dates,
      period: period,
      count: 1,
      dedupKey: dedupKey,
    };
  }

  var maxPreview = 3;
  var previewDates = [];
  for (var k = 0; k < Math.min(maxPreview, dates.length); k += 1) {
    previewDates.push(formatShortIndoDate_(dates[k], false));
  }
  var extraCount = dates.length - previewDates.length;
  var extraSuffix = extraCount > 0 ? ' (+' + extraCount + ')' : '';

  return {
    title: dates.length + ' Perubahan Jadwal',
    body: previewDates.join(', ') + extraSuffix + ' — ketuk untuk cek',
    primaryDateKey: primaryDateKey,
    dates: dates,
    period: period,
    count: dates.length,
    dedupKey: dedupKey,
  };
}

function normalizeIsoDate_(raw) {
  var str = String(raw || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  var ddmmyyyy = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (ddmmyyyy) {
    return ddmmyyyy[3] + '-' + ddmmyyyy[2] + '-' + ddmmyyyy[1];
  }
  return str;
}

function formatShortIndoDate_(isoDate, includeYear) {
  var showYear = includeYear !== false;
  var match = String(isoDate || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate || 'terbaru';
  var months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];
  var dayNum = String(Number(match[3]));
  var mIdx = Number(match[2]) - 1;
  var monthLabel = months[mIdx] || match[2];
  return showYear ? dayNum + ' ' + monthLabel + ' ' + match[1] : dayNum + ' ' + monthLabel;
}

function formatNowWibTimestamp_() {
  return Utilities.formatDate(new Date(), 'Asia/Jakarta', 'dd/MM/yyyy HH:mm');
}

function base64UrlEncode_(text) {
  return base64UrlEncodeBytes_(Utilities.newBlob(text).getBytes());
}

function base64UrlEncodeBytes_(bytes) {
  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, '');
}

function maskEmail_(email) {
  var parts = String(email || '').split('@');
  if (parts.length !== 2) return '***';
  return parts[0].slice(0, 4) + '***@' + parts[1];
}
