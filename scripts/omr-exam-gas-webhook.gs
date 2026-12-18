/**
 * ============================================================================
 * 📊 AiAon OMR 2B — Add-on Webhook File (OmrWebhook.gs)
 * ปลอดภัย 100%: แยกไฟล์ใหม่ในโปรเจกต์เดิม (ไม่แตะ Code.gs / doGet() ของ Y.W. Band Life!)
 * ============================================================================
 * วิธีเพิ่มเข้าโปรเจกต์เดิม (2 นาทีเสร็จ — เว็บแอปประกาศคะแนนเดิมยังใช้ได้ปกติ 100%):
 *   1. ในหน้า Apps Script เดิม (ที่มี Code.gs, Index.html, Dashboard.gs)
 *      กดเครื่องหมาย "+" ข้างคำว่า "ไฟล์ (Files)" ➔ เลือก "สคริปต์ (Script)"
 *   2. ตั้งชื่อไฟล์ว่า: OmrWebhook  (จะได้ OmrWebhook.gs)
 *   3. ลบข้อความเริ่มต้นใน OmrWebhook.gs แล้ววางโค้ดนี้ทั้งหมด ➔ กดบันทึก (Ctrl+S)
 *   4. (แนะนำ) ไปที่ ⚙️ Project Settings ➔ Script Properties ➔ เพิ่ม:
 *      - Key: WEBHOOK_SECRET | Value: ตั้งรหัสลับเอง (เช่น aiaon_mus302_2569)
 *   5. กด "การทำให้ใช้งานได้ (Deploy)" ➔ "จัดการการทำให้ใช้งานได้ (Manage deployments)"
 *      ➔ กดรูปดินสอ ✏️ ที่ Web app เดิม ➔ ช่อง Version เลือก "เวอร์ชันใหม่ (New version)" ➔ กด Deploy
 *   6. คัดลอก URL เว็บแอปนั้นส่งให้ AI ใส่ใน .env.local ได้เลย!
 * ============================================================================
 * หมายเหตุ: ไฟล์นี้ไม่มี doGet() และตั้งชื่อฟังก์ชันขึ้นต้นด้วย omr_ ทั้งหมด
 * จึงไม่ชนกับ Code.gs, Dashboard.gs และ MissingTracker.gs เด็ดขาด!
 * ============================================================================
 */

const OMR_SCORE_SHEET_NAME = 'OMR_MIDTERM_2569';

/**
 * รับคำตอบที่ตรวจแล้วจาก Next.js API (/api/exam/submit)
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);

    if (!e || !e.postData || !e.postData.contents) {
      return omr_jsonResponse_({ ok: false, error: 'Missing request payload' });
    }

    const data = JSON.parse(e.postData.contents);

    // ตรวจสอบรหัสลับจาก Script Properties (Zero Hardcoded Secrets)
    const props = PropertiesService.getScriptProperties();
    const expectedSecret = (props.getProperty('WEBHOOK_SECRET') || '').trim();
    if (expectedSecret && String(data.secret || '').trim() !== expectedSecret) {
      return omr_jsonResponse_({ ok: false, error: 'Unauthorized secret' });
    }

    const ss = omr_getTargetSpreadsheet_();
    const requestedSheetName = String(data.sheetName || '').trim();
    const targetSheetName =
      requestedSheetName && /^[A-Za-z0-9_\-\u0E00-\u0E7F ]{1,60}$/.test(requestedSheetName)
        ? requestedSheetName
        : OMR_SCORE_SHEET_NAME;
    const sheet = omr_getOrCreateScoreSheet_(ss, targetSheetName);

    const roomCode = String(data.roomCode || 'MUS302').trim();
    const studentId = String(data.studentId || '').trim();

    // ตรวจสอบการส่งซ้ำ (ยึดการส่งครั้งที่ 1 เป็นหลัก)
    const isDuplicate = omr_checkDuplicateSubmission_(sheet, roomCode, studentId);
    const statusLabel = isDuplicate ? 'ส่งซ้ำ (ยึดครั้งที่ 1)' : 'ปกติ (ครั้งที่ 1)';

    const nowThai = Utilities.formatDate(
      new Date(),
      'Asia/Bangkok',
      'yyyy-MM-dd HH:mm:ss'
    );

    const focusStrikes = Number(data.focusStrikes || 0);

    const rowData = [
      nowThai,                              // A: วัน-เวลาที่ส่ง
      roomCode,                             // B: รหัสห้องสอบ
      String(data.classroom || ''),         // C: ห้องเรียน
      Number(data.studentNumber || 0),      // D: เลขที่
      "'" + studentId,                      // E: รหัสนักเรียน 5 หลัก
      String(data.studentName || ''),       // F: ชื่อ-สกุล
      Number(data.totalScore || 0),         // G: คะแนนรวม (20)
      Number(data.part1Score || 0),         // H: ตอนที่ 1 (10)
      Number(data.part2Score || 0),         // I: ตอนที่ 2 (10)
      Number(data.elapsedSeconds || 0),     // J: เวลาที่ใช้ (วินาที)
      focusStrikes,                         // K: จำนวนครั้งที่หลุดจอ
      String(data.focusSummary || 'ปกติ'),  // L: รายละเอียด Focus Guard
      String(data.submitReason || 'ส่งเอง'), // M: วิธีส่ง
      statusLabel                           // N: สถานะการส่ง
    ];

    sheet.appendRow(rowData);
    const lastRow = sheet.getLastRow();

    const rowRange = sheet.getRange(lastRow, 1, 1, rowData.length);
    if (isDuplicate) {
      rowRange.setBackground('#FEF3C7'); // เหลืองอ่อน = ส่งซ้ำ
    } else if (focusStrikes >= 2) {
      rowRange.setBackground('#FEE2E2'); // แดงอ่อน = หลุดจอตั้งแต่ 2 ครั้งขึ้นไป
    } else if (focusStrikes === 1) {
      rowRange.setBackground('#FFF7ED'); // ส้มอ่อน = หลุดจอ 1 ครั้ง
    }

    return omr_jsonResponse_({
      ok: true,
      duplicate: isDuplicate,
      row: lastRow,
      message: isDuplicate
        ? 'ระบบบันทึกประวัติไว้แล้ว (พบการส่งซ้ำ ระบบจะยึดคะแนนครั้งที่ 1 เป็นหลัก)'
        : 'บันทึกกระดาษคำตอบลงสมุดคะแนนเรียบร้อยแล้ว'
    });
  } catch (err) {
    return omr_jsonResponse_({ ok: false, error: String(err.message || err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {}
  }
}

/**
 * ซิงค์คะแนนครั้งที่ 1 จากแท็บ OMR_MIDTERM_2569 เข้าแท็บ DATA1 อัตโนมัติ
 * อ้างอิงจาก Code.gs เดิม: DATA1 คอลัมน์ A (1) = รหัสนักเรียน
 */
function syncMidtermScoresToDATA1() {
  const DATA1_TAB_NAME = 'DATA1';
  const DATA1_STUDENT_ID_COL = 1; // คอลัมน์ A = รหัสนักเรียน (ตรงกับ Code.gs เดิม)
  const DATA1_MIDTERM_COL = 10;   // ปรับเลขคอลัมน์ปลายทางคะแนนกลางภาคตามชีต DATA1 จริง (เช่น J = 10)

  const ss = omr_getTargetSpreadsheet_();
  const scoreSheet = ss.getSheetByName(OMR_SCORE_SHEET_NAME);
  const data1Sheet = ss.getSheetByName(DATA1_TAB_NAME);

  if (!scoreSheet || !data1Sheet) {
    throw new Error('ไม่พบแท็บ ' + OMR_SCORE_SHEET_NAME + ' หรือแท็บ ' + DATA1_TAB_NAME);
  }

  const scoreRows = scoreSheet.getDataRange().getValues();
  const scoreById = {};
  for (let i = 1; i < scoreRows.length; i++) {
    const sid = String(scoreRows[i][4] || '').trim();
    const score = Number(scoreRows[i][6] || 0);
    const status = String(scoreRows[i][13] || '');
    if (sid && status.indexOf('ปกติ') !== -1 && !(sid in scoreById)) {
      scoreById[sid] = score;
    }
  }

  const data1Rows = data1Sheet.getDataRange().getValues();
  let updatedCount = 0;
  for (let r = 1; r < data1Rows.length; r++) {
    const sid = String(data1Rows[r][DATA1_STUDENT_ID_COL - 1] || '').trim();
    if (sid && Object.prototype.hasOwnProperty.call(scoreById, sid)) {
      data1Sheet.getRange(r + 1, DATA1_MIDTERM_COL).setValue(scoreById[sid]);
      updatedCount++;
    }
  }

  Logger.log('✅ ซิงค์คะแนนเข้า DATA1 สำเร็จจำนวน ' + updatedCount + ' คน');
}

// ============================================================================
// Internal Helpers (prefixed with omr_ to prevent collisions with existing code)
// ============================================================================

function omr_getTargetSpreadsheet_() {
  const sheetId = (
    PropertiesService.getScriptProperties().getProperty('SHEET_ID') || ''
  ).trim();
  if (sheetId) {
    return SpreadsheetApp.openById(sheetId);
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

function omr_getOrCreateScoreSheet_(ss, sheetName) {
  const name = sheetName || OMR_SCORE_SHEET_NAME;
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    const headers = [
      'วัน-เวลาที่ส่ง',
      'รหัสห้องสอบ',
      'ห้องเรียน',
      'เลขที่',
      'รหัสนักเรียน 5 หลัก',
      'ชื่อ - นามสกุล',
      'คะแนนรวม (20)',
      'ตอนที่ 1 (10)',
      'ตอนที่ 2 (10)',
      'เวลาที่ใช้ (วิ)',
      'หลุดจอ (ครั้ง)',
      'บันทึก Focus Guard',
      'วิธีส่ง',
      'สถานะ'
    ];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet
      .getRange(1, 1, 1, headers.length)
      .setBackground('#0074E0')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function omr_checkDuplicateSubmission_(sheet, roomCode, studentId) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  const values = sheet.getRange(2, 2, lastRow - 1, 4).getValues();
  for (let i = 0; i < values.length; i++) {
    const rowRoom = String(values[i][0] || '').trim();
    const rowSid = String(values[i][3] || '').trim();
    if (rowRoom === roomCode && rowSid === studentId) {
      return true;
    }
  }
  return false;
}

function omr_jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
