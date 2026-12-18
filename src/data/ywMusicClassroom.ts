export type GradeLevel = "m3" | "m4";

export interface ClassroomAnnouncement {
  id: string;
  tag: string;
  title: string;
  detail: string;
  tone: "blue" | "red";
}

export interface StudySheetItem {
  id: string;
  unit: string;
  title: string;
  subtitle: string;
  grade: "ม.3" | "ม.4" | "ทุกระดับ";
  type: "ชีตสรุปกลางภาค" | "ชีตปฏิบัติ" | "เตรียมสอบปลายภาค" | "คู่มือคอนเสิร์ต";
  sizeLabel: string;
  isMidtermFocus?: boolean;
  downloadUrl: string;
  downloadFilename: string;
  quickSummary: string[];
}

export const YW_CLASSROOM_CONFIG = {
  brandTitle: "ห้องเรียนดนตรี ญ.ว.",
  schoolName: "โรงเรียนหาดใหญ่วิทยาลัย",
  department: "กลุ่มสาระการเรียนรู้ศิลปะ (สาระดนตรี)",
  teacherName: "ครูจิรวัฒน์ เดชเส้ง",
  termLabel: "ภาคเรียนที่ 2 ปีการศึกษา 2569",
  activeExam: {
    code: "ศ23102",
    roomCode: "MUS302",
    title: "ห้องเรียนดนตรีสากล ม.3",
    detail: "ศูนย์รวมแบบทดสอบย่อยรายเรื่อง • สอบกลางภาค OMR 2B • ชีตสรุป • ห้องฝึกดนตรี",
    href: "/exam",
    isOpen: true,
  },
  /** ลิงก์เว็บแอปประกาศคะแนน Y.W. Band Life (Google Apps Script) ของครูอ้น */
  scorePortalUrl:
    "https://script.google.com/macros/s/AKfycbwwkRcANH5AJumqX0nF1gFt8oXp_2Bdxif0bzieS08u0gdHwtJ3_PIFkDpPXHyK-Jwp/exec",
};

export const CLASSROOM_ANNOUNCEMENTS: ClassroomAnnouncement[] = [
  {
    id: "ann-exam",
    tag: "ห้องสอบ OMR 2B",
    title: "ระบบสอบออนไลน์ ศ23102 (รองรับทั้งสอบย่อยรายเรื่องและสอบกลางภาค)",
    detail:
      "นักเรียนเข้าสอบผ่านปุ่ม 'ห้องสอบ OMR 2B' โดยใช้รหัสห้องสอบที่ครูแจ้งในแต่ละคาบ กรุณาเปิดโหมดห้ามรบกวน (🌙) และถอดหูฟังก่อนเริ่มสอบ",
    tone: "red",
  },
  {
    id: "ann-sheets",
    tag: "ชีตเรียนครบ 5 เล่ม",
    title: "ชีตสรุปลายมือ PDF ครบทั้ง 5 เรื่อง พร้อมเปิดอ่านและดาวน์โหลดแล้ว",
    detail:
      "นักเรียนสามารถเปิดอ่านหรือดาวน์โหลดชีตสรุปลายมือในแท็บ 'ชีตเรียน' เพื่อทบทวนเตรียมสอบย่อยรายหน่วย สอบกลางภาค และปฏิบัติปลายภาค",
    tone: "blue",
  },
];

export const STUDY_SHEETS: StudySheetItem[] = [
  {
    id: "sheet-01",
    unit: "เล่มที่ 1 • ออกสอบกลางภาค (ตอนที่ 1)",
    title: "ชีตสรุปลายมือ: องค์ประกอบของดนตรีสากล",
    subtitle: "BPM/Tempo • Pitch • Melody • Harmony • Dynamics (p/f) • Timbre • Texture",
    grade: "ม.3",
    type: "ชีตสรุปกลางภาค",
    sizeLabel: "PDF • 7.4 MB",
    isMidtermFocus: true,
    downloadUrl: "/class/sheets/01_elements_of_music_m3.pdf",
    downloadFilename: "01_ชีตสรุปลายมือ_องค์ประกอบของดนตรี_ม3_ศ23102_ญว.pdf",
    quickSummary: [
      "Tempo (BPM): ความเร็วของจังหวะ เช่น Ballad 70 BPM vs EDM 128 BPM",
      "Pitch: ระดับเสียงสูง-ต่ำ (กีตาร์เบสต่ำ vs ฟลูตสูง)",
      "Melody: แนวทำนองหลักที่ผู้ฟังฮัมหรือผิวปากตามได้",
      "Harmony: เสียงประสาน 2–3 เสียงขึ้นไปพร้อมกัน (คอร์ด Major สดใส / Minor เศร้า)",
      "Dynamics: ความดัง-เบา (p = เบา, f = ดัง) เพื่อสร้างมิติอารมณ์",
      "Timbre: สีสันเอกลักษณ์ของเครื่องดนตรีแต่ละชิ้นแม้เล่นโน้ตเดียวกัน",
      "Texture: Monophonic (1 แนวเดี่ยว) • Homophonic (ร้องนำ+คอร์ดคลอ) • Polyphonic (หลายแนวอิสระประสานกัน)",
    ],
  },
  {
    id: "sheet-02",
    unit: "เล่มที่ 2 • ออกสอบกลางภาค (ตอนที่ 2)",
    title: "ชีตสรุปลายมือ: โครงสร้างของบทเพลง (Song Form)",
    subtitle: "Intro • Verse 1/2 • Pre-Chorus • Chorus/Hook • Bridge • Solo • Outro/Fade Out",
    grade: "ม.3",
    type: "ชีตสรุปกลางภาค",
    sizeLabel: "PDF • 5.4 MB",
    isMidtermFocus: true,
    downloadUrl: "/class/sheets/02_song_form_m3.pdf",
    downloadFilename: "02_ชีตสรุปลายมือ_โครงสร้างของบทเพลง_SongForm_ม3_ศ23102_ญว.pdf",
    quickSummary: [
      "Intro ยุคสตรีมมิ่ง: สั้นกระชับ 2–4 บาร์ หรือเข้าเสียงร้องทันทีเพื่อกันคนปัดข้าม",
      "Verse 1 vs Verse 2: โครงทำนองคล้ายเดิมแต่เปลี่ยนเนื้อร้องเล่าเรื่องต่อและเพิ่มดนตรีให้แน่นขึ้น",
      "Pre-Chorus: ช่วงบิ้วอารมณ์และสร้างแรงส่งก่อนระเบิดเข้า Chorus",
      "Hook (ท่อนฮุค): ประโยคทำนอง/คำร้องที่ติดหูที่สุด เป็นหัวใจของท่อน Chorus",
      "Bridge / Breakdown: เปลี่ยนคอร์ดและพักหูหลัง Chorus 2 ก่อนส่งเข้า Final Chorus",
      "Energy Curve มาตรฐาน: Verse (ต่ำ) → Pre-Chorus (กลาง/บิ้ว) → Chorus (พีคสูงสุด)",
      "สัญลักษณ์ซ้ำ (*) ในใบคอร์ดไทย: เมื่อเจอคำสั่ง ซ้ำ (*) ให้ย้อนกลับไปเล่นตั้งแต่จุด (*)",
    ],
  },
  {
    id: "sheet-03",
    unit: "เล่มที่ 3 • ปฏิบัติการคอร์ด",
    title: "ชีตสรุปลายมือ: คอร์ดและทางเดินคอร์ดใน GarageBand",
    subtitle: "บันไดเสียง C Major • โครงสร้างคอร์ดยอดฮิต • การกด Smart Instruments",
    grade: "ม.3",
    type: "ชีตปฏิบัติ",
    sizeLabel: "PDF • 4.0 MB",
    downloadUrl: "/class/sheets/03_chords_garageband_m3.pdf",
    downloadFilename: "03_ชีตสรุปลายมือ_คอร์ดและทางเดินคอร์ด_GarageBand_ม3_ศ23102_ญว.pdf",
    quickSummary: [
      "ทางเดินคอร์ดป๊อปยอดฮิต (I - V - vi - IV): C → G → Am → F",
      "คอร์ด Major (เช่น C, F, G) ให้ความรู้สึกสดใส มั่นคง",
      "คอร์ด Minor (เช่น Am, Dm, Em) ให้ความรู้สึกเศร้า นุ่มลึก หรือชวนคิด",
      "ใช้โหมด Smart Piano / Smart Guitar ใน GarageBand เพื่อจัดจังหวะคอร์ดให้ลงห้อง",
    ],
  },
  {
    id: "sheet-05",
    unit: "เล่มที่ 4 • โปรดักชันเพลง",
    title: "ชีตสรุปลายมือ: 5 ขั้นตอนผลิตเพลง 4 แทร็กใน GarageBand",
    subtitle: "Drums • Bass • Chords • Melody/Vocal พร้อมเช็กลิสต์ Mixdown ส่งงานกลุ่ม",
    grade: "ม.3",
    type: "ชีตปฏิบัติ",
    sizeLabel: "PDF • 5.7 MB",
    downloadUrl: "/class/sheets/05_5steps_garageband_m3.pdf",
    downloadFilename: "05_ชีตสรุปลายมือ_5ขั้นตอนผลิตเพลง_4แทร็ก_GarageBand_ม3_ศ23102_ญว.pdf",
    quickSummary: [
      "วางโครงสร้าง 4 แทร็กหลัก: Drums (จังหวะ) + Bass (ฐานเสียงต่ำ) + Chords (สีสัน) + Melody/Vocal (ทำนองหลัก)",
      "ตั้งความเร็ว BPM และคีย์เพลงให้ตรงกันก่อนเริ่มอัดทุกแทร็ก",
      "ปรับบาลานซ์ระดับความดัง (Mixing) ไม่ให้เสียงกลองกลบเสียงร้อง ก่อน Export ส่งงาน",
    ],
  },
  {
    id: "sheet-04",
    unit: "เล่มที่ 5 • สอบปฏิบัติปลายภาค",
    title: "ชีตสรุปลายมือ: เตรียมสอบแสดงดนตรีปลายภาค ม.3",
    subtitle: "เกณฑ์ประเมินการขับร้อง/บรรเลงเดี่ยว • เทคนิคซ้อมใหญ่ • เช็กลิสต์ก่อนขึ้นเวที",
    grade: "ม.3",
    type: "เตรียมสอบปลายภาค",
    sizeLabel: "PDF • 6.0 MB",
    downloadUrl: "/class/sheets/04_final_performance_m3.pdf",
    downloadFilename: "04_ชีตสรุปลายมือ_เตรียมสอบแสดงดนตรีปลายภาค_ม3_ศ23102_ญว.pdf",
    quickSummary: [
      "เตรียมบทเพลงที่เหมาะกับช่วงเสียงหรือทักษะเครื่องดนตรีของตนเอง",
      "ซ้อมควบคู่กับเมโทรนอมหรือ Backing Track ให้คุมจังหวะและอารมณ์เพลงได้สม่ำเสมอ",
      "ตรวจเช็กเกณฑ์คะแนนทั้งความถูกต้องของทำนอง-จังหวะ อารมณ์เพลง และบุคลิกภาพบนเวที",
    ],
  },
];

export const BPM_PRESETS = [
  { label: "Ballad", bpm: 70, note: "เพลงช้า/เศร้า" },
  { label: "Pop", bpm: 100, note: "ป๊อปจังหวะกลาง" },
  { label: "EDM", bpm: 128, note: "แดนซ์/เร็ว" },
];

export const SONG_FORM_LAB_URL = "/class/labs/song-form-lab-v2.html";

export interface RoadmapLessonItem {
  week: number;
  unitGroup: "unit1" | "unit2" | "unit3";
  unitLabel: string;
  title: string;
  indicator: string;
  taskLabel: string;
  isExam?: boolean;
  isScoreTask?: boolean;
}

export const COURSE_SCORE_BREAKDOWN = [
  { label: "ก่อนกลางภาค", points: 30, detail: "สอบย่อย 30 ข้อ (คาบ 8)", tone: "blue" as const },
  { label: "สอบกลางภาค", points: 20, detail: "ปรนัย 20 ข้อ (คาบ 10)", tone: "red" as const },
  { label: "หลังกลางภาค", points: 30, detail: "กลอน 10 + เพลง 10 + บูรณาการ 10", tone: "blue" as const },
  { label: "สอบปลายภาค", points: 20, detail: "ปฏิบัติเดี่ยว (คาบ 19–20)", tone: "red" as const },
];

export const COURSE_ROADMAP_20: RoadmapLessonItem[] = [
  { week: 1, unitGroup: "unit1", unitLabel: "หน่วยที่ 1", title: "ปฐมนิเทศ โครงสร้างวิชา เกณฑ์คะแนน และสำรวจความถนัดดนตรีสากล", indicator: "ศ 2.1 ม.3/6", taskLabel: "สำรวจความถนัด" },
  { week: 2, unitGroup: "unit1", unitLabel: "หน่วยที่ 1", title: "MUSIC AUTOPSY: ชีพจรและระดับเสียง (Rhythm, BPM, Pitch, Dynamics)", indicator: "ศ 2.1 ม.3/1", taskLabel: "ทดลองใน Moises" },
  { week: 3, unitGroup: "unit1", unitLabel: "หน่วยที่ 1", title: "มิติของเสียงและทำนอง: Melody, Harmony และ Texture 3 แบบ", indicator: "ศ 2.1 ม.3/1", taskLabel: "STEM DJ Battle" },
  { week: 4, unitGroup: "unit1", unitLabel: "หน่วยที่ 1", title: "บันไดเสียงสากล: โครงสร้างสเกล C Major และการไล่สเกลบนคีย์บอร์ด", indicator: "ศ 2.1 ม.3/2", taskLabel: "ฝึกไล่สเกล C" },
  { week: 5, unitGroup: "unit1", unitLabel: "หน่วยที่ 1", title: "คอร์ดและทางเดินคอร์ด: Triad, Major vs Minor, ทางเดินคอร์ด I - V - vi - IV", indicator: "ศ 2.1 ม.3/2", taskLabel: "ผังคอร์ด C-G-Am-F" },
  { week: 6, unitGroup: "unit1", unitLabel: "หน่วยที่ 1", title: "สถาปัตยกรรมบทเพลง: Song Form (Intro, Verse, Chorus, Outro)", indicator: "ศ 2.1 ม.3/5", taskLabel: "ผังบล็อกเพลง" },
  { week: 7, unitGroup: "unit1", unitLabel: "หน่วยที่ 1", title: "กราฟพลังงาน (Energy Curve): การวางอารมณ์เพลง และสรุปติวเข้ม 3 หมวด", indicator: "ศ 2.1 ม.3/5", taskLabel: "ใบงาน Energy Curve" },
  { week: 8, unitGroup: "unit1", unitLabel: "หน่วยที่ 1", title: "สอบย่อยวัดผลรวบยอด หน่วยที่ 1 (30 ข้อ ปรนัย)", indicator: "ศ 2.1 ม.3/1, 2, 5", taskLabel: "สอบย่อย 30 คะแนน", isExam: true, isScoreTask: true },
  { week: 9, unitGroup: "unit1", unitLabel: "กลางภาค", title: "ทบทวนข้อสอบย่อย & กิจกรรมคลินิกดนตรีเสริมความรู้", indicator: "ศ 2.1 ม.3/6", taskLabel: "เตรียมสอบกลางภาค" },
  { week: 10, unitGroup: "unit1", unitLabel: "กลางภาค", title: "การวัดและประเมินผลกลางภาคเรียน (ข้อสอบปรนัย OMR 20 ข้อ)", indicator: "ศ 2.1 ม.3/1 - 3", taskLabel: "สอบกลางภาค 20 คะแนน", isExam: true, isScoreTask: true },
  { week: 11, unitGroup: "unit2", unitLabel: "หน่วยที่ 2", title: "ฉันทลักษณ์บทกลอนสุภาพเพื่อการขับร้อง (แต่งกลอนแปด 2 บท)", indicator: "ศ 2.1 ม.3/3", taskLabel: "แต่งกลอน 10 คะแนน", isScoreTask: true },
  { week: 12, unitGroup: "unit2", unitLabel: "หน่วยที่ 2", title: "การเกลี่ยพยางค์คำร้องลงห้องเพลง 8–16 บาร์ และจับคู่ทำนอง", indicator: "ศ 2.1 ม.3/3", taskLabel: "ผังคำร้องเพลง" },
  { week: 13, unitGroup: "unit2", unitLabel: "หน่วยที่ 2", title: "สตูดิโอ GarageBand 1: ตั้งค่า Tempo/Key, อัด Smart Drums & Bass", indicator: "ศ 2.1 ม.3/3, 7", taskLabel: "Rhythm Track" },
  { week: 14, unitGroup: "unit2", unitLabel: "หน่วยที่ 2", title: "สตูดิโอ GarageBand 2: อัดคอร์ด Smart Instruments และบันทึกเสียงร้องสด", indicator: "ศ 2.1 ม.3/4, 6", taskLabel: "Vocal Track" },
  { week: 15, unitGroup: "unit2", unitLabel: "หน่วยที่ 2", title: "Studio Mixdown & ส่งมอบผลงานเพลงกลุ่ม GarageBand", indicator: "ศ 2.1 ม.3/6, 7", taskLabel: "แต่งเพลง 10 คะแนน", isScoreTask: true },
  { week: 16, unitGroup: "unit3", unitLabel: "หน่วยที่ 3", title: "กิจกรรมบูรณาการระดับชั้น ม.3: วางแผนการนำดนตรีไปประยุกต์ใช้", indicator: "ศ 2.2 ม.3/1", taskLabel: "แผนงานบูรณาการ" },
  { week: 17, unitGroup: "unit3", unitLabel: "หน่วยที่ 3", title: "ส่งมอบผลงานบูรณาการ ม.3 & Solo Vocal/Instrument Clinic", indicator: "ศ 2.2 ม.3/2", taskLabel: "บูรณาการ 10 คะแนน", isScoreTask: true },
  { week: 18, unitGroup: "unit3", unitLabel: "หน่วยที่ 3", title: "ซ้อมใหญ่การแสดงดนตรีเดี่ยว (Dress Rehearsal & Stage Presence)", indicator: "ศ 2.1 ม.3/4", taskLabel: "ซ้อมใหญ่หน้าเวที" },
  { week: 19, unitGroup: "unit3", unitLabel: "หน่วยที่ 3", title: "การสอบปฏิบัติการแสดงดนตรีเดี่ยว รอบที่ 1 (Solo Exam)", indicator: "ศ 2.1 ม.3/4", taskLabel: "สอบเดี่ยว 20 คะแนน", isExam: true, isScoreTask: true },
  { week: 20, unitGroup: "unit3", unitLabel: "หน่วยที่ 3", title: "สอบปฏิบัติเดี่ยว รอบที่ 2 (ปลายภาค) / ตัดเกรดสุทธิ 100 คะแนน", indicator: "ศ 2.1 ม.3/4, 6", taskLabel: "สรุปผลการเรียน", isExam: true },
];

// ============================================================================
// ข้อมูลห้องเรียนดนตรี ม.4 (ศ31102 — การจัดแสดงมินิคอนเสิร์ต 5 ฝ่าย)
// ============================================================================

export const YW_M4_WARROOM_URL =
  "https://script.google.com/macros/s/AKfycbwUdSyAWC-vwb5HId-eFD-1xiCdW0uJJkt9ITq4f9fpQrUIEKCOloNlzHUMxnuhkA1G/exec";

export const YW_M4_SCORE_PORTAL_URL = `${YW_M4_WARROOM_URL}?page=score`;

export const YW_M4_CONFIG = {
  code: "ศ31102",
  title: "ห้องเรียนดนตรี ม.4 (Mini-Concert)",
  subtitle: "ศูนย์รวม Concert War Room • ลงชื่อแบ่ง 5 ฝ่ายงาน • คู่มือคอนเสิร์ต • เช็กคะแนนส่วนตัว",
  roomsLabel: "ม.4/6 – ม.4/10",
  warRoomUrl: YW_M4_WARROOM_URL,
  scorePortalUrl: YW_M4_SCORE_PORTAL_URL,
};

export const CLASSROOM_ANNOUNCEMENTS_M4: ClassroomAnnouncement[] = [
  {
    id: "m4-ann-warroom",
    tag: "Concert War Room",
    title: "ลงชื่อแบ่งฝ่ายงาน & วางแผนคอนเสิร์ตประจำห้อง (ใช้รหัส Room PIN)",
    detail:
      "นักเรียน ม.4/6 – ม.4/10 เข้าใช้งานระบบ War Room เพื่อลงชื่อเลือกตำแหน่งใน 5 ฝ่ายงาน และร่วมกันบันทึกแผนคอนเสิร์ตประจำห้อง (30 คะแนนเก็บรายหน่วย)",
    tone: "blue",
  },
  {
    id: "m4-ann-score",
    tag: "เกณฑ์คะแนน 50 : 50",
    title: "โครงสร้างคะแนน ศ31102 เทอม 2/2569 และระบบเช็กคะแนนส่วนตัว (PDPA)",
    detail:
      "ครึ่งแรก 50 คะแนน (วางแผน War Room 30 + สอบกลางภาค 20) • ครึ่งหลัง 50 คะแนน (แสดงสดรายฝ่าย 30 + ภาพรวมห้อง 20) ตรวจสอบคะแนนด้วยรหัส 5 หลัก + เบอร์โทรศัพท์",
    tone: "red",
  },
];

export const STUDY_SHEETS_M4: StudySheetItem[] = [
  {
    id: "m4-sheet-01",
    unit: "คู่มือหลัก ม.4 • 5 ฝ่ายงานคอนเสิร์ต",
    title: "คู่มือและตัวอย่างผลงาน 5 ฝ่ายงานมินิคอนเสิร์ต (ศ31102 ม.4)",
    subtitle: "ศิลปิน/นักดนตรี • ระบบเสียง/เวที • สื่อและประชาสัมพันธ์ • อำนวยการ/พิธีกร • สวัสดิการ/ประสานงาน",
    grade: "ม.4",
    type: "คู่มือคอนเสิร์ต",
    sizeLabel: "PDF • 1.5 MB",
    isMidtermFocus: true,
    downloadUrl: "/class/sheets/m4_concert_guide_5depts.pdf",
    downloadFilename: "คู่มือและตัวอย่างผลงาน5ฝ่าย_มินิคอนเสิร์ต_ศ31102_ม4_ญว.pdf",
    quickSummary: [
      "รูปแบบการแสดงประจำห้อง: แสดงสด 50 นาที (2 วง วงละ 1 เพลง หรือ 1 วง 2 เพลง) พร้อมพิธีการเปิดประตูห้อง (Doors Open)",
      "เกณฑ์วางแผน War Room (30 คะแนน): แผนงานเฉพาะฝ่าย 20 คะแนน (ครบถ้วน 8 + ปฏิบัติได้จริง 8 + เชื่อมโยงข้ามฝ่าย 4) + ภาพรวมห้อง 10 คะแนน",
      "เกณฑ์วันแสดงสด (50 คะแนน): คะแนนรายฝ่าย 30 คะแนน (ทุกคนในฝ่ายได้เท่ากัน) + ภาพรวมความสำเร็จของห้อง 20 คะแนน",
      "สลับวงบนเวที (Stage Transition) ไม่เกิน 90 วินาที พร้อมบันทึกวิดีโอ One-Take 1080p/720p ส่งในโฟลเดอร์ Drive ของห้อง",
    ],
  },
  {
    id: "m4-sheet-02",
    unit: "ทบทวนทฤษฎีพื้นฐาน • ใช้ร่วม ม.3–ม.4",
    title: "ชีตสรุปลายมือ: โครงสร้างของบทเพลง (Song Form & Energy Curve)",
    subtitle: "Intro • Verse 1/2 • Pre-Chorus • Chorus/Hook • Bridge • Solo • Outro สำหรับใช้วาง Song Map",
    grade: "ทุกระดับ",
    type: "ชีตสรุปกลางภาค",
    sizeLabel: "PDF • 5.4 MB",
    downloadUrl: "/class/sheets/02_song_form_m3.pdf",
    downloadFilename: "ชีตสรุปลายมือ_โครงสร้างของบทเพลง_SongForm_ญว.pdf",
    quickSummary: [
      "ใช้วิเคราะห์โครงสร้างเพลง (Song Map) และกราฟพลังงาน (Energy Arc) ก่อนเรียบเรียงดนตรีสำหรับวงสด",
      "ช่วยฝ่ายอำนวยการและฝ่ายสื่อวางคิวไฟ/สไลด์/พิธีกรให้ตรงจังหวะ Intro, Chorus และ Outro",
    ],
  },
  {
    id: "m4-sheet-03",
    unit: "ทบทวนทฤษฎีพื้นฐาน • ใช้ร่วม ม.3–ม.4",
    title: "ชีตสรุปลายมือ: องค์ประกอบของดนตรีสากล (Elements of Music)",
    subtitle: "Tempo/BPM • Pitch • Melody • Harmony • Dynamics • Timbre • Texture",
    grade: "ทุกระดับ",
    type: "ชีตสรุปกลางภาค",
    sizeLabel: "PDF • 7.4 MB",
    downloadUrl: "/class/sheets/01_elements_of_music_m3.pdf",
    downloadFilename: "ชีตสรุปลายมือ_องค์ประกอบของดนตรี_ญว.pdf",
    quickSummary: [
      "Tempo/BPM และ Dynamics (ดัง-เบา) สำคัญมากต่อการคุมอารมณ์โชว์สดและการปรับบาลานซ์เสียง PA",
      "Timbre และ Texture ช่วยให้ฝ่ายเสียงจัด EQ และบาลานซ์ไมโครโฟน/เครื่องดนตรีแต่ละชิ้นได้ชัดเจน",
    ],
  },
];

export const COURSE_SCORE_BREAKDOWN_M4 = [
  { label: "วางแผน War Room", points: 30, detail: "เฉพาะฝ่าย 20 + ภาพรวมห้อง 10", tone: "blue" as const },
  { label: "สอบกลางภาค", points: 20, detail: "ปรนัย 20 ข้อประจำห้อง", tone: "red" as const },
  { label: "แสดงสดรายฝ่าย", points: 30, detail: "ประเมินผลงาน 5 ฝ่ายวันจริง", tone: "blue" as const },
  { label: "ปลายภาค (ภาพรวม)", points: 20, detail: "โชว์ 2 เพลง เวลา & ทีมเวิร์ก", tone: "red" as const },
];

export const COURSE_ROADMAP_20_M4: RoadmapLessonItem[] = [
  { week: 1, unitGroup: "unit1", unitLabel: "ระยะที่ 1", title: "ปฐมนิเทศ ศ31102 ชี้แจงเกณฑ์ 50:50 และสำรวจความถนัดดนตรี", indicator: "ศ 2.1 ม.4-6", taskLabel: "สำรวจความถนัด" },
  { week: 2, unitGroup: "unit1", unitLabel: "ระยะที่ 1", title: "ทฤษฎีดนตรีสากล: บันไดเสียง Major/Minor และโครงสร้างคอร์ด", indicator: "ศ 2.1 ม.4-6", taskLabel: "ทฤษฎี & ฟังเสียง" },
  { week: 3, unitGroup: "unit1", unitLabel: "ระยะที่ 1", title: "สถาปัตยกรรมบทเพลง (Song Map) และกราฟพลังงาน (Energy Arc)", indicator: "ศ 2.1 ม.4-6", taskLabel: "ใบงาน Song Map" },
  { week: 4, unitGroup: "unit1", unitLabel: "ระยะที่ 1", title: "เทคนิคการขับร้อง เครื่องดนตรี และการคุมจังหวะร่วมกับ Metronome", indicator: "ศ 2.1 ม.4-6", taskLabel: "Workshop ปฏิบัติ" },
  { week: 5, unitGroup: "unit1", unitLabel: "ระยะที่ 1", title: "การรวมวงขั้นพื้นฐาน (Ensemble Workshop) และการฟังเสียงเพื่อนร่วมวง", indicator: "ศ 2.1 ม.4-6", taskLabel: "รวมวงกลุ่มย่อย" },
  { week: 6, unitGroup: "unit1", unitLabel: "ระยะที่ 2", title: "โครงสร้างทีมงานคอนเสิร์ต 5 ฝ่าย & ลงชื่อเลือกตำแหน่งใน War Room", indicator: "ศ 2.1 ม.4-6", taskLabel: "ลงชื่อ 5 ฝ่ายงาน", isScoreTask: true },
  { week: 7, unitGroup: "unit1", unitLabel: "ระยะที่ 2", title: "คัดเลือกบทเพลงประจำห้อง (2 เพลง) และกำหนดธีมคอนเสิร์ต", indicator: "ศ 2.1 ม.4-6", taskLabel: "Song Proposal" },
  { week: 8, unitGroup: "unit1", unitLabel: "ระยะที่ 2", title: "เรียบเรียงดนตรีวงสด (Arrangement) & ระดมสมองวางแผน 5 ฝ่าย", indicator: "ศ 2.1 ม.4-6", taskLabel: "แผนงาน 5 ฝ่าย" },
  { week: 9, unitGroup: "unit1", unitLabel: "ระยะที่ 2", title: "ปิดยอดและประเมินแผนปฏิบัติการคอนเสิร์ตใน Concert War Room", indicator: "ศ 2.1 ม.4-6", taskLabel: "วางแผน 30 คะแนน", isScoreTask: true },
  { week: 10, unitGroup: "unit1", unitLabel: "กลางภาค", title: "สอบวัดผลกลางภาคเรียน (ข้อสอบปรนัย 20 ข้อ เฉพาะแผนจริงประจำห้อง)", indicator: "ศ 2.1 ม.4-6", taskLabel: "สอบกลางภาค 20 คะแนน", isExam: true, isScoreTask: true },
  { week: 11, unitGroup: "unit2", unitLabel: "ระยะที่ 3", title: "ระบบเสียงและเทคนิคเวที (Live Sound PA, ไมโครโฟน, มิกเซอร์ EQ/Gain)", indicator: "ศ 2.1 ม.4-6", taskLabel: "Live Sound Setup" },
  { week: 12, unitGroup: "unit2", unitLabel: "ระยะที่ 3", title: "ซ้อมการแสดงสด วงที่ 1 / เพลงที่ 1 พร้อมระบบขยายเสียงและฟีดแบ็ก", indicator: "ศ 2.1 ม.4-6", taskLabel: "ซ้อมสดเพลงที่ 1" },
  { week: 13, unitGroup: "unit2", unitLabel: "ระยะที่ 3", title: "ซ้อมการแสดงสด วงที่ 2 / เพลงที่ 2 & ฝึกสลับวงไม่เกิน 90 วินาที", indicator: "ศ 2.1 ม.4-6", taskLabel: "ซ้อมสดเพลงที่ 2" },
  { week: 14, unitGroup: "unit2", unitLabel: "ระยะที่ 3", title: "ผลิตสื่อประชาสัมพันธ์ โปสเตอร์ สไลด์จอ และสูจิบัตรดิจิทัล", indicator: "ศ 2.2 ม.4-6", taskLabel: "สื่อ & สูจิบัตร" },
  { week: 15, unitGroup: "unit2", unitLabel: "ระยะที่ 3", title: "ส่งแผนปฏิบัติการ Cue Sheet วินาทีต่อวินาที ผังเวที และ Input List", indicator: "ศ 2.1 ม.4-6", taskLabel: "Cue Sheet & Stage Plot" },
  { week: 16, unitGroup: "unit3", unitLabel: "ระยะที่ 4", title: "ซ้อมใหญ่รันคิวเต็มรูปแบบ (Full Run-Through / Dry Run) 50 นาที", indicator: "ศ 2.1 ม.4-6", taskLabel: "Dry Run เต็มระบบ" },
  { week: 17, unitGroup: "unit3", unitLabel: "ระยะที่ 4", title: "Final Polish & Sound Check เก็บรายละเอียดเวที แสง เสียง และพิธีกร", indicator: "ศ 2.1 ม.4-6", taskLabel: "Final Sound Check" },
  { week: 18, unitGroup: "unit3", unitLabel: "ระยะที่ 4", title: "Mini-Concert Live Showcase (วันแสดงสดจริง รอบที่ 1)", indicator: "ศ 2.1 ม.4-6", taskLabel: "แสดงสด 50 คะแนน", isExam: true, isScoreTask: true },
  { week: 19, unitGroup: "unit3", unitLabel: "ระยะที่ 4", title: "Mini-Concert Live Showcase (วันแสดงสดจริง รอบที่ 2)", indicator: "ศ 2.1 ม.4-6", taskLabel: "แสดงสด 50 คะแนน", isExam: true, isScoreTask: true },
  { week: 20, unitGroup: "unit3", unitLabel: "ระยะที่ 4", title: "ถอดบทเรียน AAR ส่งมอบคลิป One-Take และสรุปเกรดสุทธิ 100 คะแนน", indicator: "ศ 2.2 ม.4-6", taskLabel: "สรุปผลการเรียน", isExam: true },
];
