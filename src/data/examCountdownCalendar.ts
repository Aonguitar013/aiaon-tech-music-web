export type ExamScheduleStatus = "CONFIRMED" | "ROLLING" | "TBA_2570";

export interface ExamSubRound {
  label: string;
  dateThai: string;
  /** ISO date YYYY-MM-DD (Asia/Bangkok) if confirmed */
  isoDate?: string;
}

export interface ArenaExamSchedule {
  arenaId: string;
  status: ExamScheduleStatus;
  /** Primary countdown target date in YYYY-MM-DD (Asia/Bangkok) */
  targetDate: string | null;
  /** Exam start wall-clock time in HH:mm:ss (Asia/Bangkok) */
  targetTime: string;
  /** Short Thai date label shown on cards */
  examDateThai: string;
  /** Short description of the countdown target */
  countdownTitle: string;
  /** Optional urgent badge (e.g., open registration or fee hike) */
  highlightBadge?: string;
  /** Additional exam rounds or registration windows */
  subRounds: ExamSubRound[];
  /** Official announcement website */
  officialSiteLabel: string;
  officialUrl?: string;
  /** Sort order for display (lower = more urgent) */
  priorityOrder: number;
}

export const EXAM_CALENDAR_UPDATED_THAI = "30 ธ.ค. 2569";

export interface ExamLawChangeItem {
  id: string;
  number: string;
  badge: string;
  effectiveDate: string;
  title: string;
  oldTrap: string;
  newRule: string;
  isPendingDraft?: boolean;
  affectedArenas: Array<{ name: string; slugPath: string }>;
}

export const LAW_CHANGES_2570: ExamLawChangeItem[] = [
  {
    id: "local-gov-4-acts-2569",
    number: "01",
    badge: "มีผลแล้ว 29 ส.ค. 69",
    effectiveDate: "ราชกิจจาฯ 28 ส.ค. 2569",
    title: "ชุดกฎหมายท้องถิ่น 4 ฉบับใหม่ พ.ศ. 2569 (เลือกตั้ง/อบจ./เทศบาล/อบต.)",
    oldTrap: "ข้อสอบเก่าเฉลย: อายุสมัครนายก อปท. 35 ปี / จำกัดไม่เกิน 2 วาระติดกัน / วุฒิ ป.ตรี",
    newRule:
      "ลดอายุผู้สมัครนายก อปท. เหลือไม่ต่ำกว่า 25 ปี · ยกเลิกจำกัดวาระ 2 สมัย · วุฒิ อบจ./เทศบาล ปวส./อนุปริญญา, อบต. ม.ปลาย · หุ้นสื่อเฉพาะที่ยังดำเนินกิจการอยู่",
    affectedArenas: [
      { name: "SobTongtin", slugPath: "/SobTongtin" },
      { name: "KruRank", slugPath: "/KruRank" },
    ],
  },
  {
    id: "marriage-equality-2567",
    number: "02",
    badge: "มีผลแล้ว ม.ค. 68",
    effectiveDate: "ป.พ.พ. (ฉบับที่ 24) พ.ศ. 2567",
    title: "กฎหมายสมรสเท่าเทียม (ป.พ.พ. มาตรา 1448)",
    oldTrap: "ข้อสอบเก่าเฉลย: ชายและหญิงมีอายุ 17 ปีบริบูรณ์จึงทำการสมรสได้",
    newRule:
      "เปลี่ยนถ้อยคำเป็น “บุคคล” และปรับอายุขั้นต่ำในการสมรสจาก 17 ปี เป็น 18 ปีบริบูรณ์ทั้งสองฝ่าย (เว้นแต่ศาลอนุญาตเมื่อมีเหตุอันสมควร)",
    affectedArenas: [{ name: "PolicePro", slugPath: "/PolicePro" }],
  },
  {
    id: "ksp-no-major-2569",
    number: "03",
    badge: "มีผลแล้ว ม.ค. 69",
    effectiveDate: "มติบอร์ดคุรุสภา & ข้อบังคับ 67–68",
    title: "คุรุสภายกเลิกสอบ “วิชาเอก” ตั๋วครู เหลือเฉพาะวิชาครู",
    oldTrap: "ตำราเก่าบอก: ต้องสอบผ่านทั้งวิชาครูและวิชาเอกจึงจะได้ใบอนุญาตฯ",
    newRule:
      "ยกเลิกสอบวิชาเอกแล้ว เหลือเฉพาะ “วิชาครู” + อบรม KSP 7 Module · ใบอนุญาต 3 ระดับ: P-License (2 ปี), B-License (5 ปี), A-License (7 ปี)",
    affectedArenas: [
      { name: "KuruPro", slugPath: "/KuruPro" },
      { name: "KruRank", slugPath: "/KruRank" },
    ],
  },
  {
    id: "otepc-criteria-2568-2569",
    number: "04",
    badge: "อัปเดต 2568–2569",
    effectiveDate: "ก.ค.ศ. ว 6/69 · ว 12/68 · ล 1222/68",
    title: "หลักเกณฑ์ ก.ค.ศ. ชุดใหม่ (ครูผู้ช่วยกรณีพิเศษ / ผู้บริหาร / ว.PA)",
    oldTrap: "ข้อสอบเก่าอ้าง ว 16/2557 หรือเกณฑ์คัดเลือก ผอ. เดิม",
    newRule:
      "ว 6/2569 ยกเลิก ว 16/2557 ปรับครูผู้ช่วยกรณีพิเศษเป็น 400 คะแนน (ก 200+ข 100+ค 100 ผ่าน ≥60%) · ว 12/2568 คัดเลือก รอง ผอ./ผอ. 7 ด้าน + 4 ขนาดสถานศึกษา · ว.PA อัปเดตถึง ล 1222/68 & ว 12/69",
    affectedArenas: [
      { name: "KruRank", slugPath: "/KruRank" },
      { name: "DirectorPro", slugPath: "/DirectorPro" },
    ],
  },
  {
    id: "police-discipline-2569",
    number: "05",
    badge: "มีผลแล้ว ก.ย.–ต.ค. 69",
    effectiveDate: "กฎ ก.ตร. พ.ศ. 2569",
    title: "กฎ ก.ตร. ฉบับใหม่ พ.ศ. 2569 (วินัยตำรวจ & สั่งประจำ/สำรองราชการ)",
    oldTrap: "ข้อสอบเก่าอ้างกฎ ก.ตร. ปี 2558 หรือแยกสืบสวน/สอบสวนวินัยร้ายแรงแบบเดิม",
    newRule:
      "รวมสืบสวน+สอบสวนวินัยร้ายแรงไว้ฉบับเดียว (ต.ค. 69) และยกเลิกฉบับ 2558 กำหนด 9 เหตุสั่ง “ประจำ” และ 3 เหตุสั่ง “สำรองราชการ” (มีผล 24 ก.ย. 69)",
    affectedArenas: [{ name: "PolicePro", slugPath: "/PolicePro" }],
  },
  {
    id: "draft-edu-act-2569",
    number: "06",
    badge: "⚠️ เฝ้าระวัง — ยังไม่บังคับใช้!",
    effectiveDate: "ครม. อนุมัติหลักการ 22 ธ.ค. 2569",
    title: "ร่าง พ.ร.บ.การศึกษาแห่งชาติ ฉบับใหม่ (เรียนฟรี 15 ปี · 82 มาตรา)",
    oldTrap: "ระวังโดนหลอกตอบ “เรียนฟรี 15 ปี” ในข้อสอบตัวบทกฎหมาย พ.ร.บ.ปัจจุบัน!",
    newRule:
      "ยังไม่มีผลบังคับใช้ (เตรียมส่งสภาฯ มี.ค. 70) ข้อสอบตัวบทกฎหมายต้นปี 2570 ยังต้องยึด พ.ร.บ. 2542 เดิม (ขั้นพื้นฐานไม่น้อยกว่า 12 ปี) แต่อาจออกในข้อสอบเหตุการณ์ปัจจุบันหรือสัมภาษณ์ภาค ค ได้",
    isPendingDraft: true,
    affectedArenas: [
      { name: "KruRank", slugPath: "/KruRank" },
      { name: "DirectorPro", slugPath: "/DirectorPro" },
      { name: "KuruPro", slugPath: "/KuruPro" },
    ],
  },
];

export const ARENA_EXAM_SCHEDULES: Record<string, ArenaExamSchedule> = {
  policepro: {
    arenaId: "policepro",
    status: "CONFIRMED",
    targetDate: "2027-01-17",
    targetTime: "13:30:00",
    examDateThai: "อา. 17 ม.ค. 2570",
    countdownTitle: "สอบข้อเขียน นสต. สาย ปป. (6,000 อัตรา • 575฿)",
    highlightBadge: "🔥 โค้งสุดท้าย! พิมพ์บัตรสอบ 8 ม.ค. · ผังที่นั่ง 16 ม.ค. 70",
    subRounds: [
      { label: "พิมพ์บัตรประจำตัวสอบ ปป.", dateThai: "8 ม.ค. 2570", isoDate: "2027-01-08" },
      { label: "สอบข้อเขียน นสต. สาย ปป. (6,000 อัตรา)", dateThai: "17 ม.ค. 2570 (13.30 น.)", isoDate: "2027-01-17" },
      { label: "ประกาศผลข้อเขียน ปป. / ผลสุดท้าย", dateThai: "28 ม.ค. / 6 พ.ค. 2570", isoDate: "2027-01-28" },
      { label: "สาย อก./พฐ. รอบสอง (ตรวจร่างกาย พฐ.)", dateThai: "4 ก.พ. / สัมภาษณ์ 4 มี.ค. 70", isoDate: "2027-02-04" },
    ],
    officialSiteLabel: "policeadmission.thaijobjob.com",
    officialUrl: "https://policeadmission.thaijobjob.com",
    priorityOrder: 1,
  },
  tgatpro: {
    arenaId: "tgatpro",
    status: "CONFIRMED",
    targetDate: "2027-01-30",
    targetTime: "09:00:00",
    examDateThai: "30 ม.ค. – 1 ก.พ. 2570",
    countdownTitle: "สอบ TGAT 1-2-3 (TCAS70 • กระดาษ PBT)",
    highlightBadge: "🍊 สอบจริงปลาย ม.ค. นี้!",
    subRounds: [
      { label: "สอบ TGAT & TPAT 2–5", dateThai: "30 ม.ค. – 1 ก.พ. 2570", isoDate: "2027-01-30" },
      { label: "สอบ TPAT1 (กสพท)", dateThai: "13 ก.พ. 2570", isoDate: "2027-02-13" },
    ],
    officialSiteLabel: "mytcas.com",
    officialUrl: "https://www.mytcas.com",
    priorityOrder: 2,
  },
  m4pro: {
    arenaId: "m4pro",
    status: "CONFIRMED",
    targetDate: "2027-02-20",
    targetTime: "09:00:00",
    examDateThai: "20 ก.พ. / 28 ก.พ. / 28 มี.ค. 2570",
    countdownTitle: "สอบเข้า ม.4 เตรียมอุดมฯ (สพฐ. ปีการศึกษา 2570)",
    highlightBadge: "🏆 3 รอบใหญ่ ก.พ.–มี.ค. 70",
    subRounds: [
      { label: "เตรียมอุดมฯ (สมัคร 10–14 ก.พ.)", dateThai: "20 ก.พ. 2570", isoDate: "2027-02-20" },
      { label: "ห้องเรียนพิเศษ (สมัคร 18–22 ก.พ.)", dateThai: "28 ก.พ. 2570", isoDate: "2027-02-28" },
      { label: "ห้องเรียนปกติ (สมัคร 17–21 มี.ค.)", dateThai: "28 มี.ค. 2570", isoDate: "2027-03-28" },
    ],
    officialSiteLabel: "ประกาศ สพฐ. ปีการศึกษา 2570",
    priorityOrder: 3,
  },
  m1pro: {
    arenaId: "m1pro",
    status: "CONFIRMED",
    targetDate: "2027-02-27",
    targetTime: "09:00:00",
    examDateThai: "27 ก.พ. / 27 มี.ค. 2570",
    countdownTitle: "สอบเข้า ม.1 ห้องเรียนพิเศษ สพฐ. 2570",
    highlightBadge: "🎒 สมัครห้องพิเศษ 18–22 ก.พ. 70",
    subRounds: [
      { label: "ห้องเรียนพิเศษ (สมัคร 18–22 ก.พ.)", dateThai: "27 ก.พ. 2570", isoDate: "2027-02-27" },
      { label: "ห้องเรียนปกติ (สมัคร 17–21 มี.ค.)", dateThai: "27 มี.ค. 2570", isoDate: "2027-03-27" },
    ],
    officialSiteLabel: "ประกาศ สพฐ. ปีการศึกษา 2570",
    priorityOrder: 4,
  },
  gorporpro: {
    arenaId: "gorporpro",
    status: "CONFIRMED",
    targetDate: "2027-03-26",
    targetTime: "09:00:00",
    examDateThai: "e-Exam มี.ค.–พ.ค. / Paper 25 ก.ค. 2570",
    countdownTitle: "สอบ ก.พ. ภาค ก. 2570 (e-Exam 257,980 • Paper 440,000 ที่นั่ง)",
    highlightBadge: "⚡ สมัคร e-Exam 6–26 ม.ค. (330฿) • Paper 13 ม.ค.–2 ก.พ. 70 (280฿)",
    subRounds: [
      { label: "ลงทะเบียนล่วงหน้า (ยังไม่ล็อกที่นั่ง)", dateThai: "1 ธ.ค. 69 – 3 ม.ค. 70", isoDate: "2027-01-03" },
      { label: "รับสมัคร e-Exam / Paper (สมัครควบได้)", dateThai: "6–26 ม.ค. / 13 ม.ค.–2 ก.พ. 70", isoDate: "2027-01-06" },
      { label: "สอบ e-Exam 15 รอบ (24 ศูนย์สอบ)", dateThai: "26–28 มี.ค. / 23–25 เม.ย. / 28–30 พ.ค.", isoDate: "2027-03-26" },
      { label: "สอบภาค ก. พิเศษ (สมัคร 1–8 เม.ย.)", dateThai: "9 พ.ค. 2570 (e-Exam)", isoDate: "2027-05-09" },
      { label: "สอบ Paper & Pencil ทั่วประเทศ", dateThai: "อา. 25 ก.ค. 2570", isoDate: "2027-07-25" },
    ],
    officialSiteLabel: "job3.ocsc.go.th",
    officialUrl: "https://job3.ocsc.go.th",
    priorityOrder: 5,
  },
  icpro: {
    arenaId: "icpro",
    status: "ROLLING",
    targetDate: "2027-04-01",
    targetTime: "00:00:00",
    examDateThai: "เปิดสอบเกือบทุกวันตลอดปี (จองออนไลน์)",
    countdownTitle: "เส้นตายก่อนปรับขึ้นค่าสอบ P1 (1,200 → 1,500฿)",
    highlightBadge: "💸 ค่าสอบขึ้นเป็น 1,500฿ เริ่ม 1 เม.ย. 70",
    subRounds: [
      { label: "ศูนย์สอบ ATI กทม. & ภูมิภาค", dateThai: "เลือกวันสอบเองได้ตลอดปี" },
      { label: "ปรับอัตราค่าธรรมเนียมสอบใหม่", dateThai: "1 เม.ย. 2570 (+300 บาท)", isoDate: "2027-04-01" },
    ],
    officialSiteLabel: "ati-asco.org",
    officialUrl: "https://www.ati-asco.org",
    priorityOrder: 6,
  },
  omsinpro: {
    arenaId: "omsinpro",
    status: "ROLLING",
    targetDate: null,
    targetTime: "09:00:00",
    examDateThai: "ทยอยเปิดรับและสอบตลอดทั้งปี",
    countdownTitle: "แยกประกาศรับสมัครตามภาค 1–18 และสายงาน",
    highlightBadge: "🏦 หลายตำแหน่งไม่ใช้ ก.พ. ภาค ก.",
    subRounds: [
      { label: "รูปแบบการสอบ", dateThai: "ประกาศวันสอบแยกตามแต่ละรอบ/ภาค" },
    ],
    officialSiteLabel: "jobs.gsb.or.th",
    officialUrl: "https://jobs.gsb.or.th",
    priorityOrder: 7,
  },
  directorpro: {
    arenaId: "directorpro",
    status: "TBA_2570",
    targetDate: null,
    targetTime: "09:00:00",
    examDateThai: "คาดรับสมัคร มิ.ย.–ก.ย. 70 / สอบภาค ก ก.ค.–ส.ค. 70",
    countdownTitle: "รอประกาศ สพฐ. ปี 2570 (ใช้เกณฑ์ ว 12/2568)",
    highlightBadge: "⚖️ อัปเดตเกณฑ์ ก.ค.ศ. ว 12/2568 (7 ด้าน + 4 ขนาดสถานศึกษา)",
    subRounds: [
      { label: "โครงสร้างสอบ ว 12/2568", dateThai: "ภาค ก 7 ด้าน + ภาค ข 100 + ภาค ค 100 (≥60%)" },
      { label: "คาดการณ์ช่วงเปิดสอบปี 2570", dateThai: "รับสมัคร มิ.ย.–ก.ย. / สอบ ก.ค.–ส.ค. 70" },
    ],
    officialSiteLabel: "otepc.go.th",
    officialUrl: "https://otepc.go.th",
    priorityOrder: 8,
  },
  krurank: {
    arenaId: "krurank",
    status: "TBA_2570",
    targetDate: null,
    targetTime: "09:00:00",
    examDateThai: "กรณีพิเศษ คาด มิ.ย. 70 • รอบทั่วไป คาดกลาง–ปลายปี 70",
    countdownTitle: "รอประกาศปฏิทิน สพฐ. ปี 2570 (ผ่านภาคละ ≥60%)",
    highlightBadge: "⚖️ กรณีพิเศษใช้เกณฑ์ใหม่ ว 6/2569 (400 คะแนน ก 200+ข 100+ค 100)",
    subRounds: [
      { label: "ครูผู้ช่วยกรณีพิเศษ (ว 6/2569)", dateThai: "คาดรับสมัคร เม.ย.–พ.ค. / สอบ มิ.ย. 70" },
      { label: "ครูผู้ช่วยรอบทั่วไป (อิงปี 69 ~1,249 อัตรา)", dateThai: "คาดกลาง–ปลายปี 2570 (ปี 69 สอบ 14–15 พ.ย.)" },
    ],
    officialSiteLabel: "personnel.obec.go.th",
    officialUrl: "https://personnel.obec.go.th",
    priorityOrder: 9,
  },
  kurupro: {
    arenaId: "kurupro",
    status: "TBA_2570",
    targetDate: null,
    targetTime: "09:00:00",
    examDateThai: "คาดครั้งที่ 1: พ.ค. 70 (e-Test) • ครั้งที่ 2: ก.ย. 70 (กระดาษ)",
    countdownTitle: "สอบใบอนุญาตประกอบวิชาชีพครู คุรุสภา (500฿)",
    highlightBadge: "🔥 ยกเลิกสอบวิชาเอกแล้วตั้งแต่ ม.ค. 69 เหลือเฉพาะ “วิชาครู”!",
    subRounds: [
      { label: "คาดรับสมัครครั้งที่ 1 / สอบ e-Test", dateThai: "สมัคร มี.ค. 70 / สอบ พ.ค. 70" },
      { label: "คาดรับสมัครครั้งที่ 2 / สอบกระดาษ", dateThai: "สมัคร ส.ค. 70 / สอบ ก.ย. 70" },
      { label: "อายุใบอนุญาต 3 ระดับใหม่", dateThai: "P-License 2 ปี • B-License 5 ปี • A-License 7 ปี" },
    ],
    officialSiteLabel: "ksp.or.th",
    officialUrl: "https://www.ksp.or.th",
    priorityOrder: 10,
  },
  sobtongtin: {
    arenaId: "sobtongtin",
    status: "TBA_2570",
    targetDate: null,
    targetTime: "09:00:00",
    examDateThai: "รอประกาศ กสถ. รอบใหม่ (กำลังระบายบัญชีปี 68 >19,000 ราย)",
    countdownTitle: "ภาค ก ≥60% + อังกฤษ ≥50% • ภาค ข ≥60%",
    highlightBadge: "⚖️ อัปเดต กม.ท้องถิ่น 4 ฉบับใหม่ พ.ศ. 2569 (อายุ 25 ปี / ไม่จำกัดวาระ)",
    subRounds: [
      { label: "สถานะบัญชีปี 2568 ฉบับแก้ไข", dateThai: "เรียกบรรจุแล้ว >19,000 ราย (รอบ 5 พ.ย.–ธ.ค. 69)" },
      { label: "กฎหมายท้องถิ่น 4 ฉบับใหม่ พ.ศ. 2569", dateThai: "มีผล 29 ส.ค. 69 — ใช้สอบรอบใหม่ 100%" },
    ],
    officialSiteLabel: "dla.go.th",
    officialUrl: "https://www.dla.go.th",
    priorityOrder: 11,
  },
};

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
  isoDuration: string;
}

const BANGKOK_TZ = "Asia/Bangkok";

/**
 * Computes time remaining until targetDate + targetTime in Asia/Bangkok.
 * Uses native Temporal API when available (Chrome 144+, Edge, Firefox 139+),
 * with an Asia/Bangkok (UTC+07:00, no DST) fallback for Safari/older browsers.
 */
export function computeBangkokCountdown(
  targetDate: string | null,
  targetTime: string = "09:00:00"
): CountdownParts | null {
  if (!targetDate) return null;

  try {
    const maybeTemporal = (
      globalThis as unknown as {
        Temporal?: {
          Now: { zonedDateTimeISO: (tz: string) => unknown };
          PlainDate: {
            from: (s: string) => {
              toPlainDateTime: (t: string) => {
                toZonedDateTime: (tz: string) => unknown;
              };
            };
          };
        };
      }
    ).Temporal;

    if (maybeTemporal) {
      const nowZdt = maybeTemporal.Now.zonedDateTimeISO(BANGKOK_TZ) as {
        until: (
          other: unknown,
          opts: { largestUnit: string; smallestUnit: string }
        ) => {
          sign: number;
          days: number;
          hours: number;
          minutes: number;
          seconds: number;
          toString: () => string;
        };
      };
      const targetZdt = maybeTemporal.PlainDate.from(targetDate)
        .toPlainDateTime(targetTime)
        .toZonedDateTime(BANGKOK_TZ);
      const diff = nowZdt.until(targetZdt, {
        largestUnit: "day",
        smallestUnit: "second",
      });

      if (diff.sign <= 0) {
        return {
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isPast: true,
          isoDuration: "PT0S",
        };
      }

      return {
        days: diff.days,
        hours: diff.hours,
        minutes: diff.minutes,
        seconds: diff.seconds,
        isPast: false,
        isoDuration: diff.toString(),
      };
    }
  } catch {
    // Fall through to deterministic UTC+07:00 calculation (Thailand has no DST)
  }

  const targetMs = Date.parse(`${targetDate}T${targetTime}+07:00`);
  if (Number.isNaN(targetMs)) return null;

  const remainingMs = targetMs - Date.now();
  if (remainingMs <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: true,
      isoDuration: "PT0S",
    };
  }

  const totalSeconds = Math.floor(remainingMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    isPast: false,
    isoDuration: `P${days}DT${hours}H${minutes}M${seconds}S`,
  };
}
