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
  grade: "ม.3" | "ทุกระดับ";
  type: "ชีตสรุปกลางภาค" | "ชีตปฏิบัติ" | "เตรียมสอบปลายภาค";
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
