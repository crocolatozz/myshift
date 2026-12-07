/**
 * myShift — Google Apps Script FCM HTTP v1 Notifier per NIK (v0.6.0)
 * Siap ditempelkan ke project Apps Script Hub / Master Jadwal Presensi.
 *
 * Prasyarat Script Properties (Project Settings -> Script Properties):
 * - FCM_SERVICE_ACCOUNT_JSON : isi mentah JSON Service Account Firebase proyek urea1b-project-database
 *   (atau jalankan fungsi setupServiceAccountProperty(jsonString) satu kali).
 */

var MYSHIFT_FIREBASE_PROJECT_ID = 'urea1b-project-database';
var MYSHIFT_FIRESTORE_DB = '(default)';
var MYSHIFT_FCM_TARGETS_COLLECTION = 'fcm_targets';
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
  var targetDate = normalizeIsoDate_(dateStr || '2027-01-05');
  var beforeCode = String(oldCode || 'P').trim();
  var afterCode = String(newCode || 'I').trim();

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
 * lalu mengirim notifikasi via FCM HTTP v1 sekaligus membersihkan target yang tidak terdaftar.
 *
 * Format tiap item pada changeEntries:
 * { nik: '2170057', date: '2027-01-05', oldCode: 'P', newCode: 'I', updatedAtWIB: '06/12/2026 17:30' }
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
    var targets = queryActiveTargetsByNik_(nik, sa.projectId, accessToken);
    if (!targets.length) continue;

    var latest = changes[changes.length - 1];
    var summaryCopy = buildOperatorNotificationCopy_(changes);

    var dataPayload = {
      nik: String(nik),
      date: String(latest.date || ''),
      oldCode: String(latest.oldCode || ''),
      newCode: String(latest.newCode || ''),
      updatedAtWIB: String(latest.updatedAtWIB || formatNowWibTimestamp_()),
      title: String(summaryCopy.title),
      body: String(summaryCopy.body),
    };

    for (var j = 0; j < targets.length; j += 1) {
      var target = targets[j];
      if (!target.token) continue;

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

function sendFcmHttpV1Message_(projectId, accessToken, fcmToken, title, body, dataPayload) {
  var url =
    'https://fcm.googleapis.com/v1/projects/' +
    encodeURIComponent(projectId) +
    '/messages:send';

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
          channel_id: 'myshift-schedule-updates',
        },
      },
      webpush: {
        headers: {
          Urgency: 'high',
        },
        notification: {
          title: title,
          body: body,
        },
        fcm_options: {
          link: dataPayload.date ? './?openDate=' + encodeURIComponent(dataPayload.date) : './',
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

function groupChangesByNik_(entries) {
  var grouped = {};
  for (var i = 0; i < entries.length; i += 1) {
    var item = entries[i];
    if (!item) continue;
    var nik = String(item.nik || '').trim();
    if (!/^\d+$/.test(nik)) continue;

    var normalizedDate = normalizeIsoDate_(item.date || item.dateKey || '');
    if (!grouped[nik]) grouped[nik] = [];
    grouped[nik].push({
      nik: nik,
      date: normalizedDate,
      oldCode: String(item.oldCode || item.before || '-').trim(),
      newCode: String(item.newCode || item.after || '-').trim(),
      updatedAtWIB: String(item.updatedAtWIB || formatNowWibTimestamp_()).trim(),
    });
  }
  return grouped;
}

function buildOperatorNotificationCopy_(changes) {
  var title = 'Perubahan Jadwal Shift';
  if (!changes || changes.length === 0) {
    return { title: title, body: 'Ada pembaruan pada jadwal shift Anda.' };
  }
  var first = changes[0];
  var formattedDate = formatShortIndoDate_(first.date);
  if (changes.length === 1) {
    var bodySingle =
      'Jadwal ' +
      formattedDate +
      ' berubah dari ' +
      first.oldCode +
      ' menjadi ' +
      first.newCode +
      '.';
    return { title: title, body: bodySingle };
  }
  var bodyMulti =
    'Ada ' +
    changes.length +
    ' perubahan jadwal baru untuk Anda, termasuk tanggal ' +
    formattedDate +
    '.';
  return { title: title, body: bodyMulti };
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

function formatShortIndoDate_(isoDate) {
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
  var mIdx = Number(match[2]) - 1;
  return match[3] + ' ' + (months[mIdx] || match[2]) + ' ' + match[1];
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
