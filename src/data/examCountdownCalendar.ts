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

export const EXAM_CALENDAR_UPDATED_THAI = "14 ธ.ค. 2569";

export const ARENA_EXAM_SCHEDULES: Record<string, ArenaExamSchedule> = {
  policepro: {
    arenaId: "policepro",
    status: "CONFIRMED",
    targetDate: "2027-01-17",
    targetTime: "13:30:00",
    examDateThai: "อา. 17 ม.ค. 2570",
    countdownTitle: "สอบข้อเขียน นสต. สาย ปป. (6,000 อัตรา)",
    highlightBadge: "🔥 โค้งสุดท้าย! พิมพ์บัตรสอบ 8 ม.ค. 70",
    subRounds: [
      { label: "พิมพ์บัตรประจำตัวสอบ ปป.", dateThai: "8 ม.ค. 2570", isoDate: "2027-01-08" },
      { label: "สอบข้อเขียน นสต. สาย ปป.", dateThai: "17 ม.ค. 2570 (13.30 น.)", isoDate: "2027-01-17" },
      { label: "ประกาศผลข้อเขียน สาย อก.", dateThai: "18 ธ.ค. 2569", isoDate: "2026-12-18" },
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
    countdownTitle: "สอบ ก.พ. ภาค ก. 2570 (รอบแรก e-Exam)",
    highlightBadge: "⚡ กำลังเปิดลงทะเบียนล่วงหน้า ถึง 3 ม.ค. 70!",
    subRounds: [
      { label: "ลงทะเบียนกรอกข้อมูลล่วงหน้า", dateThai: "1 ธ.ค. 69 – 3 ม.ค. 70", isoDate: "2027-01-03" },
      { label: "รับสมัคร e-Exam / Paper", dateThai: "6 ม.ค. / 13 ม.ค. 2570", isoDate: "2027-01-06" },
      { label: "สอบ e-Exam (15 รอบ)", dateThai: "26–28 มี.ค. / 23–25 เม.ย. / 28–30 พ.ค.", isoDate: "2027-03-26" },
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
    examDateThai: "รอประกาศรอบปี 2570 (คาดการณ์ เม.ย.–พ.ค.)",
    countdownTitle: "รอประกาศกำหนดการ อ.ก.ค.ศ. เขตพื้นที่",
    subRounds: [
      { label: "อ้างอิงรอบปี 2569", dateThai: "จัดสอบช่วง เม.ย. 2569" },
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
    examDateThai: "รอประกาศรอบทั่วไป ปี 2570",
    countdownTitle: "รอประกาศปฏิทิน สพฐ. รอบปี 2570",
    subRounds: [
      { label: "รอบปี 2569 (สอบแล้ว)", dateThai: "14–15 พ.ย. 2569" },
    ],
    officialSiteLabel: "สพฐ. / ก.ค.ศ.",
    priorityOrder: 9,
  },
  sobtongtin: {
    arenaId: "sobtongtin",
    status: "TBA_2570",
    targetDate: null,
    targetTime: "09:00:00",
    examDateThai: "รอประกาศ กสถ. รอบใหม่",
    countdownTitle: "อยู่ระหว่างเรียกบรรจุบัญชีเดิม & รอกติกาใหม่",
    subRounds: [
      { label: "รอบใหญ่ 2568 (สอบแล้ว)", dateThai: "7 ธ.ค. 2568" },
    ],
    officialSiteLabel: "dla.go.th",
    officialUrl: "https://www.dla.go.th",
    priorityOrder: 10,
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
