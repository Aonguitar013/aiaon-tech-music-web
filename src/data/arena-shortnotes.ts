import { ARENA_SHORTNOTE_VOLUMES } from "./arena-shortnotes-volumes";

export type ShortNoteArenaSlug = "directorpro" | "gorporpro" | "icpro" | "krurank" | "kurupro" | "m1pro" | "m4pro" | "omsinpro" | "policepro" | "sobtongtin" | "tgatpro";

export interface ArenaShortNoteConfig {
  slug: string;
  shortnoteId: string;
  arenaName: string;
  arenaUrl: string;
  profileTable: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  badge: string;
  mascotName: string;
  mascotImage: string;
  accentColor: string;
  accentDark: string;
  accentSoftBg: string;
  accentBorder: string;
  pagesCount: number;
  standardPriceThb: number;
  proPriceThb: number;
  promptPayNumber: string;
  pdfFileName: string;
  downloadDisplayName: string;
  previewImages: [string, string];
  lockedPreviewImages?: string[];
  highlights: string[];
  lockedPageTitles: string[];
}

export const PROMPTPAY_NUMBER = "0987262942";

export const ARENA_SHORTNOTES: Record<ShortNoteArenaSlug, ArenaShortNoteConfig> = {
  directorpro: {
    slug: "directorpro",
    shortnoteId: "directorpro_vol1",
    arenaName: "DirectorPro",
    arenaUrl: "/DirectorPro",
    profileTable: "directorpro_profiles",
    title: "คัมภีร์ ShortNote สอบรอง ผอ./ผอ.สถานศึกษา — ครบ 4 หมวด ก.ค.ศ. + กรณีศึกษาภาวะผู้นำ",
    shortTitle: "ชีตสรุปลายมือ รอง ผอ./ผอ. สพฐ. ครบ 4 หมวด (12 หน้า)",
    subtitle:
      "สรุปเข้มครบ 4 หมวด ก.ค.ศ. (กฎหมาย 15 ฉบับ 120 • บริหาร 4 ฝ่าย 120 • ภาวะผู้นำ/นโยบาย สพฐ. 80 • กรณีศึกษาวิกฤต 80) อิงคลัง 400 ข้อจริง",
    badge: "ฉบับสมุดสันห่วงลายมือ • 12 หน้า A4",
    mascotName: "ท่าน ผอ.วิเชียร",
    mascotImage: "/directorpro/assets/cat-tutor.webp",
    accentColor: "#312E81",
    accentDark: "#1E1B4B",
    accentSoftBg: "#EEF2FF",
    accentBorder: "#A5B4FC",
    pagesCount: 12,
    standardPriceThb: 49,
    proPriceThb: 39,
    promptPayNumber: PROMPTPAY_NUMBER,
    pdfFileName: "DirectorPro_Vol1_OBECAdmin_ShortNote_V1_12Pages.pdf",
    downloadDisplayName: "AiAon_DirectorPro_OBECAdmin_ShortNote_Vol1_12Pages.pdf",
    previewImages: [
      "/shortnotes/directorpro/page_01.webp",
      "/shortnotes/directorpro/page_02.webp",
    ],
    lockedPreviewImages: [
      "/shortnotes/directorpro/page_03_blur.webp",
      "/shortnotes/directorpro/page_04_blur.webp",
      "/shortnotes/directorpro/page_05_blur.webp",
      "/shortnotes/directorpro/page_06_blur.webp",
      "/shortnotes/directorpro/page_07_blur.webp",
      "/shortnotes/directorpro/page_08_blur.webp",
      "/shortnotes/directorpro/page_09_blur.webp",
      "/shortnotes/directorpro/page_10_blur.webp",
      "/shortnotes/directorpro/page_11_blur.webp",
      "/shortnotes/directorpro/page_12_blur.webp",
    ],
    highlights: [
      "ครบ 4 หมวดสอบรอง ผอ./ผอ.สถานศึกษา สพฐ. ในเล่มเดียว 12 หน้าเต็ม อิงคลัง 400 ข้อจริง 100% (เกณฑ์ผ่าน ≥60%)",
      "เป๊ะทุกตัวเลขกฎหมาย 15 ฉบับ: บอร์ด 9 vs 15 คน, รักษาราชการ ม.54 (ผอ.สพท.ตั้ง), วินัย 5 สถานใหม่, พัสดุ 5 แสน/ข้อ 20/ข้อ 26, อุทธรณ์ 7/15/30 วัน",
      "เคลียร์บริหาร 4 ฝ่าย (17-22-20-22) & นโยบาย สพฐ. ล่าสุด: ว 2745, เครื่องราชฯ 5 ปี, พักแรมขอ ผอ.สพท., ยกเลิกครูอยู่เวร 23 ม.ค. 67, ส่ง SAR ต้นสังกัด, ITA ≥85",
      "ไฟล์ PDF สมุดสันห่วงคมชัดพร้อมคัมภีร์วิกฤต 5 ด้าน + โซน My Note Dot-Grid จดบน iPad / GoodNotes หรือปริ้นต์อ่านหน้าห้องสอบได้ทันที",
    ],
    lockedPageTitles: [
      "หน้า 3 — แผนที่ภาพใหญ่ 4 หมวดสอบผู้บริหาร สพฐ. (ผ่าน ≥60%) + Top 6 ข้อ Boss (ผิดเกิน 87%)",
      "หน้า 4 — หมวด 1 (1/3): พ.ร.บ.การศึกษาฯ 2542 (บอร์ด 9 vs 15) & บริหารราชการ ศธ. 2546 (ม.39/44/54)",
      "หน้า 5 — หมวด 1 (2/3): พ.ร.บ.ข้าราชการครูฯ 2547 (วินัย 5 สถาน/อายุความ 1-3 ปี) & จัดซื้อจัดจ้างฯ 2560",
      "หน้า 6 — หมวด 1 (3/3): ตาราง Matrix กฎหมายเสริม 11 ฉบับ (ละเมิด • วิ.ปกครอง • คุ้มครองเด็ก • PDPA • สารบรรณ)",
      "หน้า 7 — หมวด 2 (1/2): บริหารวิชาการ (ว 2745/เกณฑ์จบ/ปพ.) & บริหารงบประมาณ (เรียนฟรี 5 รายการ/กันเงิน)",
      "หน้า 8 — หมวด 2 (2/2): บริหารงานบุคคล (ว PA/เครื่องราชฯ 5 ปี/ลา ≤23 วัน) & บริหารทั่วไป (ทัศนศึกษา/5 ขั้นดูแล)",
      "หน้า 9 — หมวด 3 (1/2): ทฤษฎีภาวะผู้นำ 7 สำนัก (5 ฐานอำนาจ/S1-S4/4Is/คุรุสภา) & นโยบาย ศธ./สพฐ. ล่าสุด",
      "หน้า 10 — หมวด 3 (2/2): ประกันคุณภาพฯ 2561 (SAR/RT-NT-PISA) • TOWS/SECI • OKR vs KPI & ITA Online ≥85",
      "หน้า 11 — หมวด 4: คัมภีร์ตัดสินใจกรณีศึกษาวิกฤต 5 ด้านของผู้บริหารสถานศึกษา (80 ข้อจริง AvgTrap 75.2%)",
      "หน้า 12 — โพย 5 นาทีสุดท้าย (16 จุดหลอก Boss ก.ค.ศ. ห้ามกาผิด!) + QR ซ้อมข้อสอบจริง 400 ข้อ",
    ],
  },
  gorporpro: {
    slug: "gorporpro",
    shortnoteId: "gorporpro_vol1",
    arenaName: "GorPorPro",
    arenaUrl: "/GorPorPro",
    profileTable: "gorporpro_profiles",
    title: "คัมภีร์ ShortNote สรุปลายมือ ก.พ. ภาค ก — ครบทุกวิชา + ชี้จุดหลอกกฎหมาย (PDF)",
    shortTitle: "ชีตสรุปลายมือ กฎหมาย ก.พ. 6 ฉบับ (10 หน้า)",
    subtitle:
      "สรุปเข้มครบ 6 ฉบับหลัก (บริหารแผ่นดิน 34 • บ้านเมืองที่ดี 46/62 • วิปกครอง 39/62 • ละเมิด 39 • จริยธรรม 62 • อาญา ม.147–166) อิงคลัง 120 ข้อจริง",
    badge: "ฉบับสมุดสันห่วงลายมือ • 10 หน้า A4",
    mascotName: "น้องดำ",
    mascotImage: "/gorporpro/assets/cat-tutor.webp",
    accentColor: "#1E3A8A",
    accentDark: "#172554",
    accentSoftBg: "#EEF2FF",
    accentBorder: "#93C5FD",
    pagesCount: 10,
    standardPriceThb: 49,
    proPriceThb: 39,
    promptPayNumber: PROMPTPAY_NUMBER,
    pdfFileName: "GorPorPro_Vol1_Law_ShortNote_V1_10Pages.pdf",
    downloadDisplayName: "AiAon_GorPorPro_Law_ShortNote_Vol1_10Pages.pdf",
    previewImages: [
      "/shortnotes/gorporpro/page_01.webp",
      "/shortnotes/gorporpro/page_02.webp",
    ],
    lockedPreviewImages: [
      "/shortnotes/gorporpro/page_03_blur.webp",
      "/shortnotes/gorporpro/page_04_blur.webp",
      "/shortnotes/gorporpro/page_05_blur.webp",
      "/shortnotes/gorporpro/page_06_blur.webp",
      "/shortnotes/gorporpro/page_07_blur.webp",
      "/shortnotes/gorporpro/page_08_blur.webp",
      "/shortnotes/gorporpro/page_09_blur.webp",
      "/shortnotes/gorporpro/page_10_blur.webp",
    ],
    highlights: [
      "อัปเดตฉบับแก้ไขปี 2562 ครบ 100%: แผนปฏิบัติราชการ 5 ปี, แพลตฟอร์มกลาง สพร. (DGA), ยึดอายัดปกครอง 10 ปี",
      "แยกขาดตัวเลขเดดไลน์ชวนจำสลับ: อุทธรณ์ 15 วัน vs ลืมแจ้ง 1 ปี / ไล่เบี้ย ม.9 (1 ปี) vs ม.10 (2 ปี) / ก.พ.ร. 4 ปี vs ก.ม.จ. 3 ปี",
      "ตารางเทียบ ป.อาญา เจ้าพนักงาน ม.147–166 ครบทุกมาตรา (คู่แฝดประหาร 148+149 • 157 ประมาทไม่ผิด • 161 vs 162)",
      "ไฟล์ PDF สมุดสันห่วงคมชัดพร้อมโซน My Note Dot-Grid จดบน iPad / GoodNotes หรือปริ้นต์อ่านหน้าห้องสอบได้ทันที",
    ],
    lockedPageTitles: [
      "หน้า 3 — แผนที่ภาพใหญ่ 6 กฎหมาย ก.พ. + Top 6 ตัวเลขเดดไลน์หลอกอันดับ 1",
      "หน้า 4 — พ.ร.บ. ระเบียบบริหารราชการแผ่นดิน พ.ศ. 2534 (ตั้ง-ยุบ-รักษาแทน-ปฏิบัติแทน)",
      "หน้า 5 — พ.ร.ฎ. บ้านเมืองที่ดี พ.ศ. 2546 & แก้ไข 2562 (7 เป้าหมาย • แผน 5 ปี • 15 วัน)",
      "หน้า 6 — พ.ร.บ. วิปกครอง 2539/2562 (อุทธรณ์ 15-30-30 • เพิกถอน 90 วัน • ยึด 10 ปี)",
      "หน้า 7 — พ.ร.บ. ละเมิดเจ้าหน้าที่ 2539 (ใน vs นอกหน้าที่ • ห้ามลูกหนี้ร่วม • อายุความ 1/2/10 ปี)",
      "หน้า 8 — พ.ร.บ. มาตรฐานทางจริยธรรม พ.ศ. 2562 (7 ประการ • พีระมิด 3 ชั้น • ก.ม.จ. 3 ปี)",
      "หน้า 9 — ป.อาญา ความผิดต่อตำแหน่งหน้าที่ราชการ (ตารางเทียบ ม.147–166 • โทษประหาร/จำคุก)",
      "หน้า 10 — โพย 5 นาทีสุดท้าย (15 จุดหลอกห้ามกาผิด!) + QR ซ้อมข้อสอบจริง 420 ข้อ",
    ],
  },
  icpro: {
    slug: "icpro",
    shortnoteId: "icpro_vol1",
    arenaName: "ICPro",
    arenaUrl: "/ICPro",
    profileTable: "icpro_profiles",
    title: "คัมภีร์ ShortNote สรุปลายมือ สอบใบอนุญาต IC Plain (P1) — สูตรลัดคำนวณ + จุดออกบ่อย",
    shortTitle: "ชีตสรุปลายมือ IC Plain P1 ครบ 4 หมวด (12 หน้า)",
    subtitle:
      "สรุปเข้มครบ 4 หมวด ก.ล.ต. (จรรยาบรรณ/ปปง. 120 • TVM/งบ/เศรษฐศาสตร์ 100 • หุ้น/บอนด์/กองทุน 100 • พอร์ต MPT/CAPM 80) อิงคลัง 400 ข้อจริง",
    badge: "ฉบับสมุดสันห่วงลายมือ • 12 หน้า A4",
    mascotName: "พี่พอร์ต",
    mascotImage: "/icpro/assets/cat-tutor.webp",
    accentColor: "#166534",
    accentDark: "#14532D",
    accentSoftBg: "#F0FDF4",
    accentBorder: "#86EFAC",
    pagesCount: 12,
    standardPriceThb: 49,
    proPriceThb: 39,
    promptPayNumber: PROMPTPAY_NUMBER,
    pdfFileName: "ICPro_Vol1_ICPlainP1_ShortNote_V1_12Pages.pdf",
    downloadDisplayName: "AiAon_ICPro_ICPlainP1_ShortNote_Vol1_12Pages.pdf",
    previewImages: [
      "/shortnotes/icpro/page_01.webp",
      "/shortnotes/icpro/page_02.webp",
    ],
    lockedPreviewImages: [
      "/shortnotes/icpro/page_03_blur.webp",
      "/shortnotes/icpro/page_04_blur.webp",
      "/shortnotes/icpro/page_05_blur.webp",
      "/shortnotes/icpro/page_06_blur.webp",
      "/shortnotes/icpro/page_07_blur.webp",
      "/shortnotes/icpro/page_08_blur.webp",
      "/shortnotes/icpro/page_09_blur.webp",
      "/shortnotes/icpro/page_10_blur.webp",
      "/shortnotes/icpro/page_11_blur.webp",
      "/shortnotes/icpro/page_12_blur.webp",
    ],
    highlights: [
      "ครบ 4 หมวด IC Plain (P1) ก.ล.ต. อิงคลัง 400 ข้อจริง เก็บเกณฑ์ผ่าน 70% ทั้งจรรยาบรรณและคะแนนรวมในรอบเดียว",
      "เป๊ะทุกตัวเลขเดดไลน์ ก.ล.ต.–ปปง.: หมดอายุ 31 ธ.ค. ปีที่ 2, EFT 1 แสน/7 แสน, KYC 10 ปี, Tender 25/50/75%, Suitability 1-5 vs 1-8+",
      "เคลียร์สูตรคำนวณที่คนพลาด 80%+: Gordon D₁, DuPont, TERP, Approx YTM หาร 2, Duration, ภาษีตราสารหนี้ 15%, RMF/Thai ESG, CAPM & SML",
      "ไฟล์ PDF สมุดสันห่วงคมชัดพร้อมโซน My Note Dot-Grid จดบน iPad / GoodNotes หรือปริ้นต์อ่านหน้าศูนย์สอบ ATI ได้ทันที",
    ],
    lockedPageTitles: [
      "หน้า 3 — แผนที่ภาพใหญ่ 4 หมวดสอบ IC Plain (เกณฑ์ผ่าน 70%) + Top 6 ข้อ Boss ก.ล.ต.",
      "หน้า 4 — หมวด 1 (1/2): ใบอนุญาต IC (Plain/Complex 1-3) & 6 ข้อห้ามเด็ดขาดของ IC",
      "หน้า 5 — หมวด 1 (2/2): พ.ร.บ.หลักทรัพย์ฯ • ปปง. (EFT 1แสน/7แสน/STR) • Suitability 1-5 vs 1-8+",
      "หน้า 6 — หมวด 2 (1/2): TVM (EAR/Annuity Due/กฎ 72/Gordon D₁) & งบการเงิน (DuPont/EPS/g)",
      "หน้า 7 — หมวด 2 (2/2): เศรษฐศาสตร์ (OMO/Fisher/ดัชนี) • EMH 3 ระดับ • TCH (T+2) / TSD",
      "หน้า 8 — หมวด 3 (1/3): ตราสารทุน (XD/XR TERP • Circuit Breaker 8/15/20% • Warrant • ภาษีหุ้น)",
      "หน้า 9 — หมวด 3 (2/3): ตราสารหนี้ (Approx YTM • Duration • Callable/Perpetual • ภาษี 15%)",
      "หน้า 10 — หมวด 3 (3/3): กองทุนรวม (Cut-off/FIF/REIT) & ลดหย่อนภาษี RMF 500k / Thai ESG",
      "หน้า 11 — หมวด 4: การจัดพอร์ต MPT • CAPM (SML vs CML) • Sharpe/Treynor • TWR/MWR & เคสหน้างาน",
      "หน้า 12 — โพย 5 นาทีสุดท้าย (16 จุดหลอก Boss ก.ล.ต.!) + QR ซ้อมข้อสอบจริง 400 ข้อ",
    ],
  },
  krurank: {
    slug: "krurank",
    shortnoteId: "krurank_vol1",
    arenaName: "KruRank",
    arenaUrl: "/krurank",
    profileTable: "krurank_profiles",
    title: "คัมภีร์ ShortNote สรุปลายมือ สอบครูผู้ช่วย — กฎหมายการศึกษา + ชี้จุดหลอก พ.ร.บ.",
    shortTitle: "ชีตสรุปลายมือ กฎหมายครูผู้ช่วย 10 หน้า",
    subtitle:
      "สรุปเข้มครบทุก พ.ร.บ. ครูผู้ช่วย (การศึกษา 42 • ระเบียบครู 47/62 • ว.PA ว9/64 • คุรุสภา P-B-A • คุ้มครองเด็ก • สารบรรณ 64 • กฎหมายกลาง) อิงคลัง 120 ข้อจริง",
    badge: "ฉบับสมุดสันห่วงลายมือ • 10 หน้า A4",
    mascotName: "แม่ใหญ่",
    mascotImage: "/krurank/assets/cat-tutor.webp",
    accentColor: "#1D4ED8",
    accentDark: "#1E3A8A",
    accentSoftBg: "#EFF6FF",
    accentBorder: "#93C5FD",
    pagesCount: 10,
    standardPriceThb: 49,
    proPriceThb: 39,
    promptPayNumber: PROMPTPAY_NUMBER,
    pdfFileName: "KruRank_Vol1_EduLaw_ShortNote_V1_10Pages.pdf",
    downloadDisplayName: "AiAon_KruRank_EduLaw_ShortNote_Vol1_10Pages.pdf",
    previewImages: [
      "/shortnotes/krurank/page_01.webp",
      "/shortnotes/krurank/page_02.webp",
    ],
    lockedPreviewImages: [
      "/shortnotes/krurank/page_03_blur.webp",
      "/shortnotes/krurank/page_04_blur.webp",
      "/shortnotes/krurank/page_05_blur.webp",
      "/shortnotes/krurank/page_06_blur.webp",
      "/shortnotes/krurank/page_07_blur.webp",
      "/shortnotes/krurank/page_08_blur.webp",
      "/shortnotes/krurank/page_09_blur.webp",
      "/shortnotes/krurank/page_10_blur.webp",
    ],
    highlights: [
      "แยกขาดจุดหลอกที่คนตอบผิดเกิน 80%: รธน.60 ม.54 (12 ปี = 3+9) ≠ เรียนฟรี 15 ปี | ขาดราชการ >15 วัน = วินัยร้ายแรง",
      "อัปเดต ว.PA (ว9/2564) & ใบอนุญาต P-B-A (2-5-7 ปี) + คลิปสอน ≤60 นาที Long Take ห้ามตัดต่อ!",
      "ครบทั้งวินัยครู 5 สถาน (ปลดได้เงิน / ไล่ 0 บาท), ชิงลาออก ม.100/1 (สอบ 1 ปี สั่ง 3 ปี) และงานสารบรรณ 2564",
      "ไฟล์ PDF สมุดสันห่วงคมชัดพร้อมโซน My Note Dot-Grid จดบน iPad / GoodNotes หรือปริ้นต์อ่านหน้าห้องสอบได้ทันที",
    ],
    lockedPageTitles: [
      "หน้า 3 — แผนที่ภาพใหญ่ 6 กองกำลังกฎหมายครูผู้ช่วย + Top 6 จุดหลอกอันดับ 1",
      "หน้า 4 — พ.ร.บ. การศึกษาแห่งชาติ 42 • ภาคบังคับ 45 • บริหาร ศธ. 46",
      "หน้า 5 — พ.ร.บ. ระเบียบข้าราชการครูฯ 2547/2562 (ตำแหน่ง • วินัย 5 สถาน • ม.100/1)",
      "หน้า 6 — หลักเกณฑ์ ว.PA (ว9/2564) & คุรุสภา (ใบอนุญาต P-B-A • จรรยาบรรณ 9 ข้อ)",
      "หน้า 7 — พ.ร.บ. คุ้มครองเด็ก 46 • คนพิการ 51 (IEP) • ลงโทษนักเรียน 48",
      "หน้า 8 — งานสารบรรณ 26/64 (ครุฑ 3/1.5 ซม.) • อำนวยความสะดวก 58 • ข้อมูลฯ 40",
      "หน้า 9 — กฎหมายราชการกลาง 5 ฉบับที่ออกคู่ครูผู้ช่วย (แผ่นดิน-บ้านเมือง-วิปกครอง-ละเมิด)",
      "หน้า 10 — โพย 5 นาทีสุดท้าย (15 จุดหลอกห้ามกาผิด!) + QR ซ้อมข้อสอบจริง 1,920 ข้อ",
    ],
  },
  kurupro: {
    slug: "kurupro",
    shortnoteId: "kurupro_vol1",
    arenaName: "KuruPro",
    arenaUrl: "/KuruPro",
    profileTable: "kurupro_profiles",
    title: "คัมภีร์ ShortNote สรุปลายมือ สอบตั๋วครูคุรุสภา — มาตรฐานวิชาชีพ + วัดประเมินผล",
    shortTitle: "ชีตสรุปลายมือ ใบประกอบครู 10 หน้า",
    subtitle:
      "สรุปเข้ม พ.ร.บ.สภาครูฯ + จรรยาบรรณ 9 ข้อ + จิตวิทยาครู + กฎหมายการศึกษาออกบ่อย ฉบับสมุดสันห่วงลายมือ GoodNotes",
    badge: "ฉบับสมุดสันห่วงลายมือ • 10 หน้า A4",
    mascotName: "น้องบัณฑิต AI",
    mascotImage: "/kurupro/assets/cat-tutor.webp",
    accentColor: "#1D4ED8",
    accentDark: "#1E3A8A",
    accentSoftBg: "#EFF6FF",
    accentBorder: "#93C5FD",
    pagesCount: 10,
    standardPriceThb: 49,
    proPriceThb: 39,
    promptPayNumber: PROMPTPAY_NUMBER,
    pdfFileName: "KuruPro_Vol1_TeacherLicense_ShortNote_V1_10Pages.pdf",
    downloadDisplayName: "AiAon_KuruPro_ShortNote_Vol1_10Pages.pdf",
    previewImages: [
      "/shortnotes/kurupro/page_01.webp",
      "/shortnotes/kurupro/page_02.webp",
    ],
    highlights: [
      "ลายมือสมุดสันห่วง 10 หน้าเต็ม พิมพ์คมชัด 0 สระลอย จดต่อบน iPad / GoodNotes ได้ทันที",
      "แยกจุดดักหลอกคุรุสภาที่คนตกม้าตายบ่อยสุด พร้อมตารางเทียบตัวเลข-วาระ-บทลงโทษ",
      "ไฮไลต์สี 4 โทนอ่านทวนก่อนเข้าห้องสอบได้จบภายใน 20 นาที",
      "ซื้อครั้งเดียวผูกบัญชีตลอดชีพ ดาวน์โหลดไฟล์ PDF เก็บไว้เปิดดูได้ทุกเครื่อง",
    ],
    lockedPageTitles: [
      "หน้า 3 — โครงสร้างใบอนุญาต P-License / B-License / A-License & เงื่อนไขต่ออายุ",
      "หน้า 4 — จรรยาบรรณของวิชาชีพ 5 ด้าน 9 ข้อ + ข้อสอบกรณีศึกษาออกบ่อย",
      "หน้า 5 — มาตรฐานวิชาชีพครู (ความรู้-ประสบการณ์-การปฏิบัติงาน) ชี้จุดหลอก",
      "หน้า 6 — พ.ร.บ.การศึกษาแห่งชาติ & สิทธิเด็กที่ครูต้องรู้",
      "หน้า 7 — จิตวิทยาพัฒนาการและการเรียนรู้ (Piaget / Vygotsky / Bloom)",
      "หน้า 8 — หลักสูตรและการจัดการเรียนรู้เชิงรุก (Active Learning & PLC)",
      "หน้า 9 — การวัดและประเมินผลการศึกษา (IOC / ความเที่ยงตรง / ค่าความยาก)",
      "หน้า 10 — สรุปสูตรจำพี่แมว 1 หน้าก่อนเข้าห้องสอบ (Exam-Day Cheat Sheet)",
    ],
  },
  omsinpro: {
    slug: "omsinpro",
    shortnoteId: "omsinpro_vol1",
    arenaName: "OmsinPro",
    arenaUrl: "/OmsinPro",
    profileTable: "omsinpro_profiles",
    title: "ชีตสรุปลายมือ สอบธนาคารออมสิน (GSB) ครบ 4 หมวด (Vol.1 • 12 หน้า)",
    shortTitle: "ชีตสรุปลายมือ สอบออมสิน GSB ครบ 4 หมวด (12 หน้า)",
    subtitle:
      "สรุปเข้มครบ 4 หมวด GSB (พ.ร.บ.ออมสิน/Social Bank/กฎหมายการเงิน 120 • คณิตการเงิน/ตรรกศาสตร์ 100 • อังกฤษธนาคาร 100 • ดิจิทัล/ไซเบอร์/Service Mind 80) อิงคลัง 400 ข้อจริง",
    badge: "ฉบับสมุดสันห่วงลายมือ • 12 หน้า A4",
    mascotName: "น้องออมสิน",
    mascotImage: "/omsinpro/assets/cat-tutor.webp",
    accentColor: "#BE185D",
    accentDark: "#831843",
    accentSoftBg: "#FDF2F8",
    accentBorder: "#F9A8D4",
    pagesCount: 12,
    standardPriceThb: 49,
    proPriceThb: 39,
    promptPayNumber: PROMPTPAY_NUMBER,
    pdfFileName: "OmsinPro_Vol1_GSBExam_ShortNote_V1_12Pages.pdf",
    downloadDisplayName: "AiAon_OmsinPro_GSBExam_ShortNote_Vol1_12Pages.pdf",
    previewImages: [
      "/shortnotes/omsinpro/page_01.webp",
      "/shortnotes/omsinpro/page_02.webp",
    ],
    lockedPreviewImages: [
      "/shortnotes/omsinpro/page_03_blur.webp",
      "/shortnotes/omsinpro/page_04_blur.webp",
      "/shortnotes/omsinpro/page_05_blur.webp",
      "/shortnotes/omsinpro/page_06_blur.webp",
      "/shortnotes/omsinpro/page_07_blur.webp",
      "/shortnotes/omsinpro/page_08_blur.webp",
      "/shortnotes/omsinpro/page_09_blur.webp",
      "/shortnotes/omsinpro/page_10_blur.webp",
      "/shortnotes/omsinpro/page_11_blur.webp",
      "/shortnotes/omsinpro/page_12_blur.webp",
    ],
    highlights: [
      "ครบ 4 หมวดสอบเข้าทำงานธนาคารออมสิน GSB (ครบ 4 สายงาน) ในเล่มเดียว 12 หน้าเต็ม อิงคลัง 400 ข้อจริง 100%",
      "เป๊ะทุกตัวเลข พ.ร.บ.ออมสิน & กฎหมายการเงิน: ก่อตั้ง 1 เม.ย. 2456, ม.7 ค้ำเต็มจำนวน, อายัด 72 ชม., ปปง. 2ล./7แสน/5ล., ทวงหนี้, NCB 36 เดือน",
      "เคลียร์สูตรคณิตการเงิน & อังกฤษธนาคาร: EAR (12%➔12.55%), ภาษี 15% (×0.85), FX มุมมองแบงก์, 14 ศัพท์การเงิน, Had Inversion, Subjunctive",
      "เก็บครบดิจิทัล-ไซเบอร์-Market Conduct (Virtual Bank/NDID/สแกนหน้า 50k-200k/ห้ามขายพ่วง MRTA/LAST) พร้อมโซน My Note Dot-Grid GoodNotes Ready",
    ],
    lockedPageTitles: [
      "หน้า 3 — แผนที่ภาพใหญ่ 4 หมวดสอบธนาคารออมสิน (ผ่าน ≥60%) + Top 6 ข้อ Boss (ผิดเกิน 86%)",
      "หน้า 4 — หมวด 1 (1/2): ประวัติ & พ.ร.บ.ออมสิน 2489 • ยุทธศาสตร์ Social Bank (ARI-AMC) & สลากออมสิน",
      "หน้า 5 — หมวด 1 (2/2): ตารางกฎหมายการเงิน 7 ฉบับ (72 ชม./ปปง./PDPA/DPA/ทวงหนี้) & ความรู้ ธปท.",
      "หน้า 6 — หมวด 2 (1/2): คณิตศาสตร์การเงิน (EAR/ภาษี 15%/FX/ลดต้นลดดอก/NPV) & กำไร-ส่วนลด-NIM",
      "หน้า 7 — หมวด 2 (2/2): อนุกรม 6 ลาย • โอเปอเรต • ตรรกศาสตร์ (~P สรุป ~Q ไม่ได้!) • เงื่อนไขสัญลักษณ์ & CAGR",
      "หน้า 8 — หมวด 3 (1/2): 14 ศัพท์การเงินธนาคาร • บทสนทนาเคาน์เตอร์ & 4 กับดักอ่านประกาศธนาคาร",
      "หน้า 9 — หมวด 3 (2/2): 10 กฎทอง Grammar ธุรกิจ (Had Inversion / Subjunctive / The number of / Despite)",
      "หน้า 10 — หมวด 4 (1/2): ดิจิทัลแบงกิ้ง (Virtual Bank/NDID/CBDC) & ไซเบอร์ (สแกนหน้า 50k/200k/Vishing)",
      "หน้า 11 — หมวด 4 (2/2): เศรษฐกิจมหภาค (กนง. 1–3%/GDP-GNP/CBAM) & Service Mind / Market Conduct",
      "หน้า 12 — โพย 5 นาทีสุดท้าย (16 จุดหลอก Boss ออมสิน ห้ามกาผิด!) + QR ซ้อมข้อสอบจริง 400 ข้อ",
    ],
  },
  policepro: {
    slug: "policepro",
    shortnoteId: "policepro_vol1",
    arenaName: "PolicePro",
    arenaUrl: "/PolicePro",
    profileTable: "policepro_profiles",
    title: "ShortNote สรุปลายมือ สอบนายสิบตำรวจ (นสต.) — รวมจุดออกบ่อย + สูตรลัดพร้อมสอบ",
    shortTitle: "ชีตสรุปลายมือ กฎหมายตำรวจ 10 หน้า",
    subtitle:
      "สรุปเข้ม ป.อาญา + ป.วิ.อาญา + พ.ร.บ.ตำรวจ 2565 + กฎหมายสายปราบปราม/อำนวยการ ฉบับสมุดสันห่วงลายมือ GoodNotes",
    badge: "ฉบับสมุดสันห่วงลายมือ • 10 หน้า A4",
    mascotName: "พี่จ่าแมว",
    mascotImage: "/policepro/assets/cat-tutor.webp",
    accentColor: "#B91C1C",
    accentDark: "#991B1B",
    accentSoftBg: "#FEF2F2",
    accentBorder: "#FECACA",
    pagesCount: 10,
    standardPriceThb: 49,
    proPriceThb: 39,
    promptPayNumber: PROMPTPAY_NUMBER,
    pdfFileName: "PolicePro_Vol1_Law_ShortNote_V2_10Pages.pdf",
    downloadDisplayName: "AiAon_PolicePro_Law_ShortNote_Vol1_10Pages.pdf",
    previewImages: [
      "/shortnotes/policepro/page_01.webp",
      "/shortnotes/policepro/page_02.webp",
    ],
    lockedPreviewImages: [
      "/shortnotes/policepro/page_03_blur.webp",
      "/shortnotes/policepro/page_04_blur.webp",
      "/shortnotes/policepro/page_05_blur.webp",
      "/shortnotes/policepro/page_06_blur.webp",
      "/shortnotes/policepro/page_07_blur.webp",
      "/shortnotes/policepro/page_08_blur.webp",
      "/shortnotes/policepro/page_09_blur.webp",
      "/shortnotes/policepro/page_10_blur.webp",
    ],
    highlights: [
      "รวมกฎหมายออกสอบบ่อยที่สุดของสายปราบปราม & อำนวยการ จบครบใน 10 หน้าลายมือ",
      "ตารางเทียบอายุความ-อำนาจจับกุม-ค้นโดยไม่มีหมาย-ควบคุมตัว 48 ชม. แบบไม่สับสน",
      "ชี้จุดดักหลอกคำว่า 'ต้อง' vs 'อาจ' และข้อยกเว้นมาตราสำคัญที่ข้อสอบชอบสลับ",
      "ไฟล์ PDF คมกริบ เปิดอ่านบนมือถือ/iPad GoodNotes หรือปริ้นต์พกอ่านหน้าห้องสอบได้ทันที",
    ],
    lockedPageTitles: [
      "หน้า 3 — กฎหมายอาญาภาคทั่วไป: เจตนา-ประมาท-ป้องกัน-จำเป็น-พยายามกระทำผิด",
      "หน้า 4 — ตัวการ ผู้ใช้ ผู้สนับสนุน & อายุความฟ้องคดีอาญาที่ออกทุกปี",
      "หน้า 5 — ป.วิ.อาญา: อำนาจจับกุม-หมายจับ-จับโดยไม่มีหมาย (ม.78) + เวลาควบคุมตัว",
      "หน้า 6 — การค้นในที่รโหฐาน & ที่สาธารณะ (ข้อยกเว้นค้นไม่มีหมาย)",
      "หน้า 7 — พ.ร.บ.ตำรวจแห่งชาติ พ.ศ. 2565: โครงสร้าง ก.ตร. / วินัย / ยศตำรวจ",
      "หน้า 8 — พ.ร.บ.จราจรทางบก & กฎหมายยาเสพติดฉบับใหม่ที่ปรับเกณฑ์ล่าสุด",
      "หน้า 9 — ความผิดต่อทรัพย์ (ลัก-วิ่ง-ชิง-ปล้น-กรรโชก-รีดเอาทรัพย์) ตารางเทียบจบในหน้าเดียว",
      "หน้า 10 — สูตรจำกฎหมายตำรวจ 1 หน้าสุดท้ายก่อนเข้าห้องสอบ",
    ],
  },
  sobtongtin: {
    slug: "sobtongtin",
    shortnoteId: "sobtongtin_vol1",
    arenaName: "SobTongtin",
    arenaUrl: "/SobTongtin",
    profileTable: "sobtongtin_profiles",
    title: "ชีตสรุปลายมือ กฎหมายจัดตั้ง 4 อปท. สอบท้องถิ่น (Vol.1 • 10 หน้า)",
    shortTitle: "ชีตสรุปลายมือ 4 อปท. ท้องถิ่น 10 หน้า",
    subtitle:
      "ตารางเทียบ อบจ. / เทศบาล / อบต. / เมืองพัทยา ครบทุกจุดหลอกตัวเลข-วาระ-จำนวนสมาชิก-อำนาจกำกับดูแล ฉบับลายมือ",
    badge: "ฉบับสมุดสันห่วงลายมือ • 10 หน้า A4",
    mascotName: "พี่ปลัดแมว",
    mascotImage: "/sobtongtin/assets/cat-tutor.webp",
    accentColor: "#5B21B6",
    accentDark: "#4C1D95",
    accentSoftBg: "#F5F3FF",
    accentBorder: "#DDD6FE",
    pagesCount: 10,
    standardPriceThb: 49,
    proPriceThb: 39,
    promptPayNumber: PROMPTPAY_NUMBER,
    pdfFileName: "SobTongtin_Vol1_4OPT_ShortNote_V2_10Pages.pdf",
    downloadDisplayName: "AiAon_SobTongtin_4OPT_ShortNote_Vol1_10Pages.pdf",
    previewImages: [
      "/shortnotes/sobtongtin/page_01.webp",
      "/shortnotes/sobtongtin/page_02.webp",
    ],
    lockedPreviewImages: [
      "/shortnotes/sobtongtin/page_03_blur.webp",
      "/shortnotes/sobtongtin/page_04_blur.webp",
      "/shortnotes/sobtongtin/page_05_blur.webp",
      "/shortnotes/sobtongtin/page_06_blur.webp",
      "/shortnotes/sobtongtin/page_07_blur.webp",
      "/shortnotes/sobtongtin/page_08_blur.webp",
      "/shortnotes/sobtongtin/page_09_blur.webp",
      "/shortnotes/sobtongtin/page_10_blur.webp",
    ],
    highlights: [
      "ตารางเทียบ 4 อปท. (อบจ. / เทศบาล / อบต. / เมืองพัทยา) วางคู่กันเห็นจุดต่างทันที",
      "เจาะจุดหลอกตัวเลขที่คนจำสลับบ่อยที่สุด: จำนวนรองนายก, สมัยประชุม, ผู้กำกับดูแล, การลงมติ",
      "อัปเดตตัวบทล่าสุดครบถ้วน ลายมือสมุดสันห่วงอ่านสบายตา พร้อมไฮไลต์ 4 สี",
      "ซื้อครั้งเดียวผูกบัญชีตลอดชีพ โหลดไฟล์ PDF ไปจดเพิ่มใน GoodNotes หรือปริ้นต์อ่านได้ทันที",
    ],
    lockedPageTitles: [
      "หน้า 3 — พ.ร.บ.องค์การบริหารส่วนจังหวัด (อบจ.): จำนวน ส.อบจ. ตามเกณฑ์ประชากร & รองนายก",
      "หน้า 4 — พ.ร.บ.เทศบาล: เทียบเทศบาลตำบล / เมือง / นคร ครบทุกตัวเลขสำคัญ",
      "หน้า 5 — พ.ร.บ.สภาตำบลและ อบต.: โครงสร้างสภา อบต. / นายก อบต. / การยุบสภา",
      "หน้า 6 — พ.ร.บ.ระเบียบบริหารราชการเมืองพัทยา: จุดต่างเฉพาะตัวที่ข้อสอบชอบเอามาหลอก",
      "หน้า 7 — ตารางทองเทียบ 'ผู้กำกับดูแล & อำนาจสั่งยุบสภา' ของทั้ง 4 อปท.",
      "หน้า 8 — การประชุมสภา สมัยประชุมสามัญ-วิสามัญ องค์ประชุม และการตราข้อบัญญัติ",
      "หน้า 9 — กฎหมายกระจายอำนาจ & รายได้-งบประมาณ อปท. ที่ออกบ่อย",
      "หน้า 10 — ตารางสรุปรวม 4 อปท. 1 หน้าสุดท้ายก่อนเข้าห้องสอบ",
    ],
  },
  tgatpro: {
    slug: "tgatpro",
    shortnoteId: "tgatpro_vol1",
    arenaName: "TGATPro",
    arenaUrl: "/TGATPro",
    profileTable: "tgatpro_profiles",
    title: "ShortNote สรุปลายมือ TGAT 1–2–3 (TCAS70) — สูตรลัด + ชี้ 10 กับดักทำทัน 180 นาที",
    shortTitle: "ชีตสรุปลายมือ TGAT 1-2-3 (10 หน้า)",
    subtitle:
      "รวมสูตรลัด + คำหลอก TGAT1 อังกฤษ / TGAT2 เหตุผล-อนุกรม-พับกล่อง / TGAT3 สมรรถนะ ฉบับสมุดสันห่วง GoodNotes",
    badge: "ฉบับสมุดสันห่วงลายมือ • 10 หน้า A4",
    mascotName: "พี่ส้มจี๊ด",
    mascotImage: "/tgatpro/assets/cat-tutor.webp",
    accentColor: "#C2410C",
    accentDark: "#9A3412",
    accentSoftBg: "#FFF7ED",
    accentBorder: "#FED7AA",
    pagesCount: 10,
    standardPriceThb: 49,
    proPriceThb: 39,
    promptPayNumber: PROMPTPAY_NUMBER,
    pdfFileName: "TGATPro_Handwritten_ShortNote_V2_CatUniverse.pdf",
    downloadDisplayName: "AiAon_TGATPro_Handwritten_ShortNote_10Pages.pdf",
    previewImages: [
      "/shortnotes/tgatpro/page_01.webp",
      "/shortnotes/tgatpro/page_02.webp",
    ],
    lockedPreviewImages: [
      "/shortnotes/tgatpro/page_03_blur.webp",
      "/shortnotes/tgatpro/page_04_blur.webp",
      "/shortnotes/tgatpro/page_05_blur.webp",
      "/shortnotes/tgatpro/page_06_blur.webp",
      "/shortnotes/tgatpro/page_07_blur.webp",
      "/shortnotes/tgatpro/page_08_blur.webp",
      "/shortnotes/tgatpro/page_09_blur.webp",
      "/shortnotes/tgatpro/page_10_blur.webp",
    ],
    highlights: [
      "สรุปครบทั้ง TGAT1 (อังกฤษ), TGAT2 (เหตุผล/ตัวเลข/มิติสัมพันธ์) และ TGAT3 (สมรรถนะ) ครบ 10 หน้า",
      "สไตล์สมุดสันห่วงลายมือ + พี่ส้มจี๊ดชี้จุดดักหลอก เหมาะกับสายจด iPad / GoodNotes ที่สุด",
      "แยกทริกตัดช้อยส์ไวใน 15 วินาที สำหรับข้อสอบที่เวลาทำน้อยมากอย่าง TGAT",
      "ซื้อครั้งเดียวผูกบัญชีตลอดชีพ โหลดไฟล์ PDF คมชัดระดับเวกเตอร์ไปจดต่อได้ทันที",
    ],
    lockedPageTitles: [
      "หน้า 3 — TGAT1 Conversation & Idioms ออกบ่อย + กับดัก Would you mind...?",
      "หน้า 4 — TGAT1 Reading & Vocab in Context: สูตรจับ Main Idea ไม่ต้องแปลทุกคำ",
      "หน้า 5 — TGAT2 ความสามารถทางภาษา & การเชื่อมโยงความหมาย",
      "หน้า 6 — TGAT2 อนุกรมตัวเลข & ร้อยละ/กำไร-ขาดทุน สูตรลัดคิดไว",
      "หน้า 7 — TGAT2 ตรรกศาสตร์ & มิติสัมพันธ์ (พับกล่อง/หมุนภาพ 3 มิติ)",
      "หน้า 8 — TGAT3 หลักตอบให้ได้คะแนนเต็ม 1.0 (Value Creation / EQ / Civic)",
      "หน้า 9 — TGAT3 เจาะกรณีศึกษาการแก้ปัญหาซับซ้อน & บริหารจัดการอารมณ์",
      "หน้า 10 — Exam-Day Cheat Sheet: โพยทวน 10 นาทีสุดท้ายก่อนเข้าห้องสอบ TCAS",
    ],
  },
  m1pro: {
    slug: "m1pro",
    shortnoteId: "m1pro_vol1",
    arenaName: "M1Pro",
    arenaUrl: "/M1Pro",
    profileTable: "m1pro_profiles",
    title: "ShortNote สรุปลายมือ สอบเข้า ม.1 ร.ร.ดัง (ห้องพิเศษ/ทั่วไป) ภาพสีอ่านสนุก จำง่าย",
    shortTitle: "ชีตสรุปลายมือ สอบเข้า ม.1 ครบ 5 วิชา (12 หน้า)",
    subtitle:
      "สรุปเข้มครบ 5 วิชา ป.6 (คณิต 60 • วิทย์ 60 • อังกฤษ 60 • ไทย 60 • สังคม 60) อิงคลัง 300 ข้อจริง พร้อมจุดดักหลอก Gifted/EP & โพย 5 นาทีสุดท้าย",
    badge: "ฉบับสมุดสันห่วงลายมือ • 12 หน้า A4",
    mascotName: "พี่บ๊อบ",
    mascotImage: "/m1pro/assets/cat-tutor.webp",
    accentColor: "#0369A1",
    accentDark: "#0C4A6E",
    accentSoftBg: "#F0F9FF",
    accentBorder: "#7DD3FC",
    pagesCount: 12,
    standardPriceThb: 49,
    proPriceThb: 39,
    promptPayNumber: PROMPTPAY_NUMBER,
    pdfFileName: "M1Pro_Vol1_5Subjects_ShortNote_V1_12Pages.pdf",
    downloadDisplayName: "AiAon_M1Pro_5Subjects_ShortNote_Vol1_12Pages.pdf",
    previewImages: [
      "/shortnotes/m1pro/page_01.webp",
      "/shortnotes/m1pro/page_02.webp",
    ],
    lockedPreviewImages: [
      "/shortnotes/m1pro/page_03_blur.webp",
      "/shortnotes/m1pro/page_04_blur.webp",
      "/shortnotes/m1pro/page_05_blur.webp",
      "/shortnotes/m1pro/page_06_blur.webp",
      "/shortnotes/m1pro/page_07_blur.webp",
      "/shortnotes/m1pro/page_08_blur.webp",
      "/shortnotes/m1pro/page_09_blur.webp",
      "/shortnotes/m1pro/page_10_blur.webp",
      "/shortnotes/m1pro/page_11_blur.webp",
      "/shortnotes/m1pro/page_12_blur.webp",
    ],
    highlights: [
      "ครบ 5 วิชาหลักสอบเข้า ม.1 Gifted / EP / ห้องปกติในเล่มเดียว 12 หน้าเต็ม อิงคลัง 300 ข้อจริง 100%",
      "เคลียร์ทุกสูตรหลอกคณิต–วิทย์ ป.6: ขายเท่ากันขาดทุน (a²/100)%, ครึ่งวงกลม πr+2r, ผู้ย่อยสลาย(เห็ดราแบคทีเรีย), แรงเสียดทาน, ดาวศุกร์ร้อนสุด",
      "เก็บครบอังกฤษ–ไทย–สังคมออกทุกปี: The/A number of, Question Tag (never/Let's), คำเป็น อำ ใอ ไอ เอา, กฎ 'ทรง', ทะเบียนราษฎร 15 วัน/24 ชม.",
      "ไฟล์ PDF สมุดสันห่วงคมชัดพร้อมโซน My Note Dot-Grid จดบน iPad / GoodNotes หรือปริ้นต์พกอ่านหน้าห้องสอบได้ทันที",
    ],
    lockedPageTitles: [
      "หน้า 3 — แผนที่ภาพใหญ่ 5 วิชาหลักสอบเข้า ม.1 + Top 6 จุดหลอก ป.6 ผิดเกิน 75%",
      "หน้า 4 — คณิตศาสตร์ (1/2): ห.ร.ม./ค.ร.น. (ปักเสารูปปิด) • ร้อยละ-กำไร-ลดซ้อน • เศษส่วนของที่เหลือ",
      "หน้า 5 — คณิตศาสตร์ (2/2): อัตราเร็วเฉลี่ยไป-กลับ • สมการ-สัดส่วน • ครึ่งวงกลม πr+2r • วงแหวน • มัธยฐาน",
      "หน้า 6 — วิทยาศาสตร์ (1/2): ร่างกาย (อาร์เทอรี/เวน-น้ำดี-หายใจ) & พืช-ระบบนิเวศ (เห็ดราแบคทีเรีย-กฎ 10%)",
      "หน้า 7 — วิทยาศาสตร์ (2/2): สาร-แรงเสียดทาน-ถ่านกลับขั้ว & ดาราศาสตร์ (ดาวศุกร์ร้อนสุด-หยาดน้ำฟ้า-ลมบกทะเล)",
      "หน้า 8 — ภาษาอังกฤษ: S-V Agreement • Question Tags • Tenses/If-Clause • Error ID • Conversation",
      "หน้า 9 — ภาษาไทย: คำเป็น-ตาย-วรรณยุกต์ • สมาส/คำยืม • อาการนาม • ประโยคซ้อน • ราชาศัพท์ & กลอนสุภาพ",
      "หน้า 10 — สังคมศึกษา (1/2): พระพุทธศาสนา (วันสำคัญ 4 วัน-อริยสัจ-ไตรลักษณ์) & ทะเบียนราษฎร-ท้องถิ่นพิเศษ",
      "หน้า 11 — สังคมศึกษา (2/2): เศรษฐศาสตร์ (อุปสงค์/ภาษี VAT) • ประวัติศาสตร์ (จตุสดมภ์) • ภูมิศาสตร์ไทย-โลก",
      "หน้า 12 — โพย 5 นาทีสุดท้าย (16 จุดหลอก 5 วิชา ห้ามกาผิด!) + QR ซ้อมข้อสอบจริง 300 ข้อ",
    ],
  },
  m4pro: {
    slug: "m4pro",
    shortnoteId: "m4pro_vol1",
    arenaName: "M4Pro",
    arenaUrl: "/M4Pro",
    profileTable: "m4pro_profiles",
    title: "ShortNote สรุปลายมือ สอบเข้า ม.4 เตรียมอุดมฯ/ห้องพิเศษ — วิทย์-คณิต 4 สี + ชี้จุดหลอก",
    shortTitle: "ชีตสรุปลายมือ สอบเข้า ม.4 ครบ 5 วิชา (12 หน้า)",
    subtitle:
      "สรุปเข้มครบ 5 วิชา (คณิต 60 • วิทย์ 60 • อังกฤษ 60 • ไทย 60 • สังคม 60) อิงคลัง 300 ข้อจริง พร้อมกฎหมายอัปเดตล่าสุด & โพย 5 นาทีสุดท้าย",
    badge: "ฉบับสมุดสันห่วงลายมือ • 12 หน้า A4",
    mascotName: "พี่แซลมอน",
    mascotImage: "/m4pro/assets/cat-tutor.webp",
    accentColor: "#0F766E",
    accentDark: "#115E59",
    accentSoftBg: "#F0FDFA",
    accentBorder: "#5EEAD4",
    pagesCount: 12,
    standardPriceThb: 49,
    proPriceThb: 39,
    promptPayNumber: PROMPTPAY_NUMBER,
    pdfFileName: "M4Pro_Vol1_5Subjects_ShortNote_V1_12Pages.pdf",
    downloadDisplayName: "AiAon_M4Pro_5Subjects_ShortNote_Vol1_12Pages.pdf",
    previewImages: [
      "/shortnotes/m4pro/page_01.webp",
      "/shortnotes/m4pro/page_02.webp",
    ],
    lockedPreviewImages: [
      "/shortnotes/m4pro/page_03_blur.webp",
      "/shortnotes/m4pro/page_04_blur.webp",
      "/shortnotes/m4pro/page_05_blur.webp",
      "/shortnotes/m4pro/page_06_blur.webp",
      "/shortnotes/m4pro/page_07_blur.webp",
      "/shortnotes/m4pro/page_08_blur.webp",
      "/shortnotes/m4pro/page_09_blur.webp",
      "/shortnotes/m4pro/page_10_blur.webp",
      "/shortnotes/m4pro/page_11_blur.webp",
      "/shortnotes/m4pro/page_12_blur.webp",
    ],
    highlights: [
      "ครบ 5 วิชาหลักสอบเข้า ม.4 เตรียมอุดมฯ / รร.ดังในเล่มเดียว 12 หน้าเต็ม อิงคลัง 300 ข้อจริง 100%",
      "แยกขาดสูตรหลอกคณิต–วิทย์ ม.ต้น: √(a²)=|a|, รูปคล้าย 2D/3D, S.D. ไม่บวกค่าคงที่, P=V²/R แรงดันลดครึ่งกำลังเหลือ 1/4",
      "เก็บครบอังกฤษ–ไทย–สังคมอัปเดตใหม่: look forward to+V-ing, ห้าม that หลัง comma, กฎ 'ทรง', สมรส 18 ปี, อาญาเด็ก ≤12 ปี",
      "ไฟล์ PDF สมุดสันห่วงคมชัดพร้อมโซน My Note Dot-Grid จดบน iPad / GoodNotes หรือปริ้นต์พกอ่านหน้าห้องสอบได้ทันที",
    ],
    lockedPageTitles: [
      "หน้า 3 — แผนที่ภาพใหญ่ 5 วิชาหลักสอบเข้า ม.4 + Top 6 จุดหลอกระดับชาติ (ผิดเกิน 74%)",
      "หน้า 4 — คณิตศาสตร์ (1/2): พีชคณิต • รากซ้อน • พหุนาม x⁴+4 • สมการกำลังสอง Vieta • พาราโบลา",
      "หน้า 5 — คณิตศาสตร์ (2/2): พีทาโกรัส-ตรีโกณฯ • วงกลม PT²=PA·PB • รูปคล้าย 2D/3D • สถิติ S.D.",
      "หน้า 6 — วิทยาศาสตร์ (1/2): ฟิสิกส์ ม.ต้น (P=V²/R, ลอยน้ำ, คลื่น) & เคมี (C₁V₁, %w/w, ดูด/คาย, ไอออน)",
      "หน้า 7 — วิทยาศาสตร์ (2/2): ชีววิทยา (ตาบอดสี X, อาร์เทอรี/เวน, ไมโอซิส) & โลก-ดาราศาสตร์ (23.5°, 4 ชั้นบรรยากาศ)",
      "หน้า 8 — ภาษาอังกฤษ: 8 สูตรทอง Grammar & S-V Agreement • Reported Wh-Q • Would you mind • 5 Idioms",
      "หน้า 9 — ภาษาไทย: สมาสแท้ vs ประสมหลอก • สนธิ 3 แบบ • กฎเหล็ก 'ทรง' • ภาพพจน์ • โคลงสี่-กลอนสุภาพ",
      "หน้า 10 — สังคมศึกษา (1/2): ศาสนา (อริยสัจ 4/มรรค 8) & กฎหมายอัปเดตใหม่ (สมรส 18 / เด็ก ≤12 / ศักดิ์กฎหมาย)",
      "หน้า 11 — สังคมศึกษา (2/2): เศรษฐศาสตร์ (GDP/GNP, เงินเฟ้อ, การเงิน) • ประวัติศาสตร์ (เบาว์ริง 3%) • ภูมิศาสตร์",
      "หน้า 12 — โพย 5 นาทีสุดท้าย (16 จุดหลอก 5 วิชา ห้ามกาผิด!) + QR ซ้อมข้อสอบจริง 300 ข้อ",
    ],
  },
};

export function getShortNoteConfig(slug: string | null | undefined): ArenaShortNoteConfig | null {
  if (!slug) return null;
  const key = slug.trim().toLowerCase();
  if (key in ARENA_SHORTNOTES) {
    return ARENA_SHORTNOTES[key as ShortNoteArenaSlug];
  }
  return ARENA_SHORTNOTE_VOLUMES[key] || null;
}

export function isShortNoteUnlockedInStats(
  stats: Record<string, unknown> | null | undefined,
  shortnoteId: string
): boolean {
  if (!stats || typeof stats !== "object") return false;
  // Legacy single-volume flag only unlocks Vol.1 so Vol.2/Vol.3 remain properly gated
  if (stats.unlocked_shortnote === true && shortnoteId.endsWith("_vol1")) return true;
  const map = stats.unlocked_shortnotes;
  if (map && typeof map === "object" && !Array.isArray(map)) {
    const entry = (map as Record<string, unknown>)[shortnoteId];
    if (entry === true || (entry && typeof entry === "object")) return true;
  }
  return false;
}

export function isProfileProActive(profile?: {
  is_pro?: boolean;
  stats_json?: Record<string, unknown> | null;
} | null): boolean {
  if (!profile?.is_pro) return false;
  const exp = profile.stats_json?.proExpiresAt;
  if (typeof exp !== "string" || !exp) return true;
  const ms = Date.parse(exp);
  if (Number.isNaN(ms)) return true;
  return ms > Date.now();
}
