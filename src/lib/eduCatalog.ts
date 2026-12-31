import { getLineOrderUrl } from "@/lib/line";

export type EduLang = "th" | "en";

export interface EduSkuItem {
  sku: string;
  slug: string;
  status: "live" | "coming_soon";
  accent: "amber" | "rose" | "pink" | "fuchsia" | "teal" | "indigo" | "sky";
  characterNameTh: string;
  characterNameEn: string;
  titleTh: string;
  titleEn: string;
  subtitleTh: string;
  subtitleEn: string;
  ageRangeTh: string;
  ageRangeEn: string;
  pages: number;
  heroImage: string;
  coverImage: string;
  freebieThUrl?: string;
  freebieEnUrl?: string;
  priceHomeThb: number;
  priceHomeUsd: string;
  priceClassThb: number;
  priceClassUsd: string;
  badgeTh: string;
  badgeEn: string;
}

export const EDU_CATALOG: EduSkuItem[] = [
  {
    sku: "EDU-EF01",
    slug: "ef01",
    status: "live",
    accent: "amber",
    characterNameTh: "น้องแซลมอน",
    characterNameEn: "Detective Salmon",
    titleTh: 'ชุดกิจกรรมไร้จอ "นักสืบสมองไว น้องแซลมอน" — ใบงานฝึกสมอง EF + Coding (3–6 ขวบ)',
    titleEn: "Detective Salmon's Brain & EF Booster — Level 1",
    subtitleTh:
      "ฝึกเชาวน์ปัญญาและ EF 5 ด้าน + โค้ดดิ้งไร้จอ + ซูโดกุภาพ 4×4 (32 หน้าเต็ม + เฉลยอัตโนมัติ)",
    subtitleEn:
      "5 Core EF Skills + Unplugged Coding + 4×4 Picture Sudoku (32 Print-Ready Pages + Answer Key)",
    ageRangeTh: "อายุ 4–6 ปี (อ.2 – เตรียม ป.1)",
    ageRangeEn: "Ages 4–6 (Pre-K to Grade 1)",
    pages: 32,
    heroImage: "/edu/salmon-3d.webp",
    coverImage: "/edu/ef01/mockup-01-cover.webp",
    freebieThUrl: "/edu/ef01/EDU-EF01_Freebie_5Pages_TH.pdf",
    freebieEnUrl: "/edu/ef01/EDU-EF01_Freebie_5Pages_EN.pdf",
    priceHomeThb: 99,
    priceHomeUsd: "$4.99",
    priceClassThb: 199,
    priceClassUsd: "$9.99",
    badgeTh: "พร้อมใช้งาน • Focus Timer",
    badgeEn: "Live Now • Focus Timer",
  },
  {
    sku: "EDU-RT01",
    slug: "rt01",
    status: "live",
    accent: "rose",
    characterNameTh: "แม่ใหญ่ (มามี้)",
    characterNameEn: "Mama Mami",
    titleTh: 'ชุดใบงานสร้างวินัยและกิจวัตร 30 วัน "แม่ใหญ่" — เลิกบ่นลูกด้วยภารกิจสะสมดาว (3–6 ขวบ)',
    titleEn: "Mama Mami's 30-Day Routine & Star Reward Kit — Level 1",
    subtitleTh:
      "ครบ 5-in-1: บอร์ดเช้า-เย็น-ก่อนนอน + ตีนตุ๊กแก 24 การ์ด + ขวดโหล 20 ดาว + คูปอง 8 ใบ + มุมสงบใจ SEL (ขอบ 20mm)",
    subtitleEn:
      "Complete 5-in-1 Kit: Daily Boards + 24 Velcro Cards + 20-Star Jar + 8 Coupons + SEL Calm Corner (20mm Margin)",
    ageRangeTh: "อายุ 3–6 ปี (เตรียมอนุบาล – ป.1)",
    ageRangeEn: "Ages 3–6 (Toddler to Grade 1)",
    pages: 32,
    heroImage: "/edu/mami-3d.webp",
    coverImage: "/edu/rt01/mockup-01-cover.webp",
    freebieThUrl: "/edu/rt01/EDU-RT01_Freebie_5Pages_TH.pdf",
    freebieEnUrl: "/edu/rt01/EDU-RT01_Freebie_5Pages_EN.pdf",
    priceHomeThb: 69,
    priceHomeUsd: "$3.99",
    priceClassThb: 149,
    priceClassUsd: "$7.99",
    badgeTh: "พร้อมใช้งาน • Routine Timer",
    badgeEn: "Live Now • Routine Timer",
  },
  {
    sku: "EDU-BB01",
    slug: "bb01",
    status: "live",
    accent: "pink",
    characterNameTh: "น้องชาบู",
    characterNameEn: "Shabu",
    titleTh: 'สมุดกิจกรรมไร้จอ Busy Book "น้องชาบู" — ฝึกลีลามือ + สุขอนามัย 32 หน้า (3–6 ขวบ)',
    titleEn: "Shabu's Busy Book: Fine Motor, Matching & Hygiene — Level 1",
    subtitleTh:
      "ลีลามือเตรียมเขียน 6 หน้า + บอร์ดตีนตุ๊กแก 45 การ์ดติดป้ายหน้า + บอร์ดแปรงฟันไวท์บอร์ด P15 + ล้างมือ 6 ขั้น WHO (ขอบ 20mm)",
    subtitleEn:
      "6 Tracing Pages + 45 Page-Tagged Velcro Cards + Wipe-Clean Teeth Board + 6-Step WHO Handwashing (20mm Margin)",
    ageRangeTh: "อายุ 3–5 ปี (เตรียมอนุบาล – อ.2)",
    ageRangeEn: "Ages 3–5 (Toddler to Pre-K)",
    pages: 32,
    heroImage: "/edu/shabu-3d.webp",
    coverImage: "/edu/bb01/mockup-01-cover.webp",
    freebieThUrl: "/edu/bb01/EDU-BB01_Freebie_5Pages_TH.pdf",
    freebieEnUrl: "/edu/bb01/EDU-BB01_Freebie_5Pages_EN.pdf",
    priceHomeThb: 59,
    priceHomeUsd: "$2.99",
    priceClassThb: 129,
    priceClassUsd: "$6.99",
    badgeTh: "พร้อมใช้งาน • 2-Min Brush Timer",
    badgeEn: "Live Now • 2-Min Brush Timer",
  },
  {
    sku: "EDU-MU01",
    slug: "mu01",
    status: "live",
    accent: "fuchsia",
    characterNameTh: "น้องข้าวต้ม",
    characterNameEn: "Khao Tom",
    titleTh: 'ชุดกิจกรรมดนตรีไร้จอ "น้องข้าวต้ม" — ฝึกจังหวะและโน้ตดนตรี (+สแกนฟัง 6 เพลง · 3–6 ขวบ)',
    titleEn: "Khao Tom's Music & Rhythm Adventure — Level 1",
    subtitleTh:
      "สื่อดนตรีเด็กเล็ก Hybrid QR 32 หน้าเต็ม + 6 แทร็กเสียงจริง (70/95 BPM, เกมทายเสียงเครื่องดนตรี 8 ชนิด)",
    subtitleEn:
      "Hybrid Music & Rhythm Workbook (32 Pages) + 6 Real Audio Tracks (70/95 BPM, 8-Instrument Sound Quiz)",
    ageRangeTh: "อายุ 4–6 ปี (พื้นฐาน 0 เล่นได้ทันที)",
    ageRangeEn: "Ages 4–6 (Beginner Friendly)",
    pages: 32,
    heroImage: "/edu/khaotom-3d.webp",
    coverImage: "/edu/mu01/mockup-01-cover.webp",
    freebieThUrl: "/edu/mu01/EDU-MU01_Freebie_5Pages_TH.pdf",
    freebieEnUrl: "/edu/mu01/EDU-MU01_Freebie_5Pages_EN.pdf",
    priceHomeThb: 129,
    priceHomeUsd: "$5.99",
    priceClassThb: 249,
    priceClassUsd: "$12.99",
    badgeTh: "พร้อมใช้งาน • 6 แทร็กเสียง & จังหวะ",
    badgeEn: "Live Now • 6 Audio Tracks & Beat",
  },
  {
    sku: "EDU-VL01",
    slug: "vl01",
    status: "live",
    accent: "teal",
    characterNameTh: "น้องบ๊อบ",
    characterNameEn: "Explorer Bob",
    titleTh: "นักผจญภัยสายภาษา & Phonics กับน้องบ๊อบ — เล่ม 1",
    titleEn: "Bob's Visual Phonics & Early Vocabulary Adventure — Level 1",
    subtitleTh:
      "แผนที่เสียงโฟนิกส์ A–Z + คัด 3 เส้น + คำศัพท์ 6 หมวด 36 คำ + ผสมคำ CVC + 27 แฟลชการ์ดตัดเล่น + กระดานกดฟังเสียง QR (ขอบ 20mm)",
    subtitleEn:
      "A–Z Phonics Soundboard + 3-Line Tracing + 36 Everyday Words + CVC Blending + 27 Cut-Out Flashcards (20mm Margin)",
    ageRangeTh: "อายุ 3–6 ปี (อนุบาล 1 – เตรียม ป.1)",
    ageRangeEn: "Ages 3–6 (Pre-K to Grade 1)",
    pages: 32,
    heroImage: "/edu/bob-3d.webp",
    coverImage: "/edu/vl01/mockup-01-cover.webp",
    freebieThUrl: "/edu/vl01/EDU-VL01_Freebie_5Pages_TH.pdf",
    freebieEnUrl: "/edu/vl01/EDU-VL01_Freebie_5Pages_EN.pdf",
    priceHomeThb: 99,
    priceHomeUsd: "$4.99",
    priceClassThb: 199,
    priceClassUsd: "$9.99",
    badgeTh: "พร้อมใช้งาน • กระดานเสียง A–Z",
    badgeEn: "Live Now • A–Z Soundboard",
  },
  {
    sku: "EDU-AC01",
    slug: "ac01",
    status: "live",
    accent: "indigo",
    characterNameTh: "น้องดำ (มิดไนท์)",
    characterNameEn: "Midnight",
    titleTh: "สตูดิโอศิลปะ & พลังใจอ่อนโยนกับน้องดำ — เล่ม 1",
    titleEn: "Midnight's Art, Craft & Gentle Feelings Studio — Level 1",
    subtitleTh:
      "จานสี 6 อารมณ์ SEL + วาดรูป 4 ขั้น 6 ภาพ + ผสมแม่สี + มงกุฎ/หุ่นนิ้วมือ + การ์ด SEL 9 ใบ + เว็บผสมสี & หายใจ 4-4-4 (ขอบ 20mm)",
    subtitleEn:
      "6-Feeling Wheel + 4-Step Drawing + Color Mixing + Puppets & 9 SEL Cards + Live Color Mixer & Breathing Studio",
    ageRangeTh: "อายุ 3–6 ปี (อนุบาล 1 – เตรียม ป.1)",
    ageRangeEn: "Ages 3–6 (Pre-K to Grade 1)",
    pages: 32,
    heroImage: "/edu/midnight-3d.webp",
    coverImage: "/edu/ac01/mockup-01-cover.webp",
    freebieThUrl: "/edu/ac01/EDU-AC01_Freebie_5Pages_TH.pdf",
    freebieEnUrl: "/edu/ac01/EDU-AC01_Freebie_5Pages_EN.pdf",
    priceHomeThb: 99,
    priceHomeUsd: "$4.99",
    priceClassThb: 199,
    priceClassUsd: "$9.99",
    badgeTh: "พร้อมใช้งาน • ผสมสี & หายใจ 4-4-4",
    badgeEn: "Live Now • Color Mixer & SEL",
  },
  {
    sku: "EDU-SN01",
    slug: "sn01",
    status: "live",
    accent: "sky",
    characterNameTh: "น้องแซลมอน × น้องบ๊อบ × แม่ใหญ่",
    characterNameEn: "Salmon, Bob & Mama Mami",
    titleTh: "ชุดใบงานเตรียมพร้อมเข้า ป.1 แบบไม่กดดันลูก (+เสียงจำลองสอบ 20 ข้อ · 5–6 ขวบ)",
    titleEn: "Grade 1 Entrance & Readiness Exam Prep — Level 2",
    subtitleTh:
      "ครบ 4 วิชาสอบเข้า ป.1 (คณิต, เชาวน์-บล็อก 3D, ภาษา, รอบตัว) + Mock Exam 20 ข้อ & OMR + เสียงอ่านโจทย์ QR (32 หน้าเต็ม)",
    subtitleEn:
      "4 Core Readiness Domains (Math, 3D Spatial IQ, Reading, Science) + Timed 20-Item Mock Exam + Audio Exam Simulator (32 Pages)",
    ageRangeTh: "อายุ 5–7 ปี • Level 2 (อ.3 – เตรียม ป.1)",
    ageRangeEn: "Ages 5–7 • Level 2 (Pre-1st Grade)",
    pages: 32,
    heroImage: "/edu/salmon-3d.webp",
    coverImage: "/edu/sn01/mockup-01-cover.webp",
    freebieThUrl: "/edu/sn01/EDU-SN01_Freebie_5Pages_TH.pdf",
    freebieEnUrl: "/edu/sn01/EDU-SN01_Freebie_5Pages_EN.pdf",
    priceHomeThb: 129,
    priceHomeUsd: "$5.99",
    priceClassThb: 249,
    priceClassUsd: "$8.99",
    badgeTh: "NEW Level 2 • Audio Exam 20 ข้อ",
    badgeEn: "NEW Level 2 • 20-Q Audio Exam",
  },
  {
    sku: "EDU-ST01",
    slug: "st01",
    status: "live",
    accent: "indigo",
    characterNameTh: "น้องดำ × แม่ใหญ่ (Book 1)",
    characterNameEn: "Midnight & Mama Mami (Book 1)",
    titleTh: "นิทานก่อนนอน: คืนที่ก้อนเมฆสีเทาหายไป",
    titleEn: "Bedtime Storybook: The Night the Gray Cloud Melted Away",
    subtitleTh:
      "นิทานภาพสีน้ำ 16 หน้า (ชุดนิทานพลังใจแก๊ง 6 แมว เล่มที่ 1) สอนลูกคุมอารมณ์ก่อนนอนด้วยหายใจ 4-4-4 + เว็บเสียงเล่านิทาน TH/EN!",
    subtitleEn:
      "16-Page Full-Color Watercolor Bedtime SEL Storybook (The 6 Cats Gentle Heart Series, Book 1) + Free Audio Read-Aloud App!",
    ageRangeTh: "อายุ 3–6 ปี • นิทานก่อนนอน SEL",
    ageRangeEn: "Ages 3–6 • Bedtime SEL Storybook",
    pages: 16,
    heroImage: "/edu/midnight-3d.webp",
    coverImage: "/edu/st01/mockup-01-cover.webp",
    freebieThUrl: "/edu/st01/EDU-ST01_Freebie_5Pages_TH.pdf",
    freebieEnUrl: "/edu/st01/EDU-ST01_Freebie_5Pages_EN.pdf",
    priceHomeThb: 79,
    priceHomeUsd: "$3.99",
    priceClassThb: 159,
    priceClassUsd: "$6.99",
    badgeTh: "NEW นิทานภาพ • Audio Story",
    badgeEn: "NEW Storybook • Audio Read-Aloud",
  },
  {
    sku: "EDU-ST02",
    slug: "st02",
    status: "live",
    accent: "pink",
    characterNameTh: "น้องชาบู × แม่ใหญ่ (Book 2)",
    characterNameEn: "Shabu & Mama Mami (Book 2)",
    titleTh: "นิทานก่อนนอน: ภารกิจปราบแมงกินฟันของน้องชาบู",
    titleEn: "Bedtime Storybook: Shabu's Sparkle-Tooth Mission",
    subtitleTh:
      "นิทานภาพสีน้ำ 16 หน้า (ชุดนิทานพลังใจแก๊ง 6 แมว เล่มที่ 2) เปลี่ยนการบังคับแปรงฟันเป็นเกมกัปตัน 3 ด่าน 2 นาที + เสียงเล่านิทาน TH/EN!",
    subtitleEn:
      "16-Page Full-Color Watercolor Brushing Storybook (The 6 Cats Gentle Heart Series, Book 2) + Free 2-Min Brush Timer & Audio App!",
    ageRangeTh: "อายุ 3–6 ปี • นิทานวินัยแปรงฟัน",
    ageRangeEn: "Ages 3–6 • Happy Brushing Storybook",
    pages: 16,
    heroImage: "/edu/shabu-3d.webp",
    coverImage: "/edu/st02/mockup-01-cover.webp",
    freebieThUrl: "/edu/st02/EDU-ST02_Freebie_5Pages_TH.pdf",
    freebieEnUrl: "/edu/st02/EDU-ST02_Freebie_5Pages_EN.pdf",
    priceHomeThb: 79,
    priceHomeUsd: "$3.99",
    priceClassThb: 159,
    priceClassUsd: "$6.99",
    badgeTh: "NEW เล่ม 2 • นาฬิกาแปรงฟัน 2 นาที",
    badgeEn: "NEW Book 2 • 2-Min Brush Timer",
  },
  {
    sku: "EDU-ST03",
    slug: "st03",
    status: "live",
    accent: "rose",
    characterNameTh: "แม่ใหญ่ × ชาบู × แซลมอน (Book 3)",
    characterNameEn: "Mama Mami, Shabu & Salmon (Book 3)",
    titleTh: "นิทานสร้างวินัยเช้า: เช้าวันใหม่ใจเย็นของแม่ใหญ่",
    titleEn: "Routine Storybook: Mama Mami's Calm Morning Magic",
    subtitleTh:
      "นิทานภาพสีน้ำ 16 หน้า (ชุดนิทานพลังใจแก๊ง 6 แมว เล่มที่ 3) เปลี่ยนเช้าสุดวุ่นและเสียงบ่นเป็นเกมกิจวัตร 3 ก้าว + ขวดโหลดาวทอง & นาฬิกา 4 โหมด!",
    subtitleEn:
      "16-Page Full-Color Watercolor Morning Routine Storybook (The 6 Cats Gentle Heart Series, Book 3) + Free Audio Story & 4-Mode Routine Timer!",
    ageRangeTh: "อายุ 3–6 ปี • นิทานกิจวัตรเช้า & เก็บของเล่น",
    ageRangeEn: "Ages 3–6 • Calm Morning & Tidy-Up Storybook",
    pages: 16,
    heroImage: "/edu/mami-3d.webp",
    coverImage: "/edu/st03/mockup-01-cover.webp",
    freebieThUrl: "/edu/st03/EDU-ST03_Freebie_5Pages_TH.pdf",
    freebieEnUrl: "/edu/st03/EDU-ST03_Freebie_5Pages_EN.pdf",
    priceHomeThb: 79,
    priceHomeUsd: "$3.99",
    priceClassThb: 159,
    priceClassUsd: "$6.99",
    badgeTh: "NEW เล่ม 3 • นาฬิกากิจวัตร 4 โหมด",
    badgeEn: "NEW Book 3 • 4-Mode Routine Timer",
  },
  {
    sku: "EDU-ST04",
    slug: "st04",
    status: "live",
    accent: "fuchsia",
    characterNameTh: "น้องข้าวต้ม × แม่ใหญ่ (Book 4)",
    characterNameEn: "Khao Tom & Mama Mami (Book 4)",
    titleTh: "นิทานดนตรีคุมพลังล้น: จังหวะหัวใจของน้องข้าวต้ม",
    titleEn: "Rhythm Storybook: Khao Tom's Steady Heartbeat Drum",
    subtitleTh:
      "นิทานภาพสีน้ำ 16 หน้า (ชุดนิทานพลังใจแก๊ง 6 แมว เล่มที่ 4) ชวนลูกคุมพลังงานล้นด้วยกลองจังหวะหัวใจ 3 สปีด (70 BPM) + เสียงเล่านิทาน TH/EN!",
    subtitleEn:
      "16-Page Full-Color Watercolor Rhythm Storybook (The 6 Cats Gentle Heart Series, Book 4) + Free 3-Speed 70 BPM Drum & Audio App!",
    ageRangeTh: "อายุ 3–6 ปี • นิทานคุมพลังงาน & ดนตรี",
    ageRangeEn: "Ages 3–6 • Self-Control & Rhythm Storybook",
    pages: 16,
    heroImage: "/edu/khaotom-3d.webp",
    coverImage: "/edu/st04/mockup-01-cover.webp",
    freebieThUrl: "/edu/st04/EDU-ST04_Freebie_5Pages_TH.pdf",
    freebieEnUrl: "/edu/st04/EDU-ST04_Freebie_5Pages_EN.pdf",
    priceHomeThb: 79,
    priceHomeUsd: "$3.99",
    priceClassThb: 159,
    priceClassUsd: "$6.99",
    badgeTh: "NEW เล่ม 4 • กลองจังหวะ 70 BPM",
    badgeEn: "NEW Book 4 • 70 BPM Heartbeat Drum",
  },
  {
    sku: "EDU-ST05",
    slug: "st05",
    status: "live",
    accent: "teal",
    characterNameTh: "น้องบ๊อบ × แม่ใหญ่ (Book 5)",
    characterNameEn: "Explorer Bob & Mama Mami (Book 5)",
    titleTh: "นิทานความกล้าไปโรงเรียน: วันแรกที่โรงเรียนของน้องบ๊อบ",
    titleEn: "Brave School Storybook: Explorer Bob's Brave First Day",
    subtitleTh:
      "นิทานภาพสีน้ำ 16 หน้า (ชุดนิทานพลังใจแก๊ง 6 แมว เล่มที่ 5) ลดร้องไห้หน้าประตู รร. ด้วยตราหัวใจอุ่น & แผนที่ความกล้า 3 ก้าว + กระดานคำทักทาย TH/EN!",
    subtitleEn:
      "16-Page Full-Color Watercolor First-Day School Storybook (The 6 Cats Gentle Heart Series, Book 5) + Free Hello Board & Audio App!",
    ageRangeTh: "อายุ 3–6 ปี • นิทานความกล้าไป รร. & เพื่อนใหม่",
    ageRangeEn: "Ages 3–6 • Brave School Days & Friendship Storybook",
    pages: 16,
    heroImage: "/edu/bob-3d.webp",
    coverImage: "/edu/st05/mockup-01-cover.webp",
    freebieThUrl: "/edu/st05/EDU-ST05_Freebie_5Pages_TH.pdf",
    freebieEnUrl: "/edu/st05/EDU-ST05_Freebie_5Pages_EN.pdf",
    priceHomeThb: 79,
    priceHomeUsd: "$3.99",
    priceClassThb: 159,
    priceClassUsd: "$6.99",
    badgeTh: "NEW เล่ม 5 • แผนที่ความกล้า 3 ก้าว",
    badgeEn: "NEW Book 5 • 3-Step Brave Map",
  },
  {
    sku: "EDU-ST06",
    slug: "st06",
    status: "live",
    accent: "amber",
    characterNameTh: "น้องแซลมอน × แม่ใหญ่ (Book 6 • Finale)",
    characterNameEn: "Detective Salmon & Mama Mami (Book 6 • Finale)",
    titleTh: "นิทานฝึกสมาธิ EF: นักสืบแซลมอนกับปริศนาที่หายไป",
    titleEn: "EF Focus Storybook: Detective Salmon's Patient Clue Hunt",
    subtitleTh:
      "นิทานภาพสีน้ำ 16 หน้า เล่มปิดซีซัน 1 (6/6) ฝึกสมาธิ การรอคอย & ไม่ยอมแพ้ด้วยสูตรนักสืบ 3 ขั้น + นาฬิกา Focus Timer 5 นาที & เสียงเล่านิทาน TH/EN!",
    subtitleEn:
      "16-Page Season 1 Finale Watercolor EF Storybook (Book 6/6) Building Focus, Patience & Persistence + Free 5-Min Focus Timer & Audio App!",
    ageRangeTh: "อายุ 3–6 ปี • นิทานสมาธิ EF & การรอคอย",
    ageRangeEn: "Ages 3–6 • EF Focus & Patience Storybook",
    pages: 16,
    heroImage: "/edu/salmon-3d.webp",
    coverImage: "/edu/st06/mockup-01-cover.webp",
    freebieThUrl: "/edu/st06/EDU-ST06_Freebie_5Pages_TH.pdf",
    freebieEnUrl: "/edu/st06/EDU-ST06_Freebie_5Pages_EN.pdf",
    priceHomeThb: 79,
    priceHomeUsd: "$3.99",
    priceClassThb: 159,
    priceClassUsd: "$6.99",
    badgeTh: "👑 ปิดซีซัน 1 (6/6) • Focus Timer 5 น.",
    badgeEn: "👑 Season 1 Finale • 5-Min Focus Timer",
  },
  {
    sku: "EDU-CB01",
    slug: "cb01",
    status: "live",
    accent: "amber",
    characterNameTh: "แก๊ง 6 แมวครบทีม (Coloring Book)",
    characterNameEn: "All 6 Cats Squad (Coloring Book)",
    titleTh: "สมุดระบายสีแก๊ง 6 แมว & คาแรกเตอร์พลังใจ — 40 หน้า",
    titleEn: "The 6 Cats Gentle Heart Coloring Book — 40 Bold Pages",
    subtitleTh:
      "36 ภาพเส้นหนาขอบชัดสำหรับวัย 3–6 ปี + คำศัพท์ 2 ภาษา TH/EN + ประโยคพลังใจทุกหน้า + ใบประกาศฯ + เว็บระบายสีออนไลน์ฟรี!",
    subtitleEn:
      "36 Bold & Easy Coloring Pages (Ages 3–6) + Bilingual Words + Gentle Heart Affirmations + Certificate + Interactive Web Studio!",
    ageRangeTh: "อายุ 3–6 ปี • สมุดระบายสี 40 หน้า",
    ageRangeEn: "Ages 3–6 • 40-Page Coloring Book",
    pages: 40,
    heroImage: "/edu/khaotom-3d.webp",
    coverImage: "/edu/cb01/mockup-01-cover.webp",
    freebieThUrl: "/edu/cb01/EDU-CB01_Freebie_5Pages_TH.pdf",
    freebieEnUrl: "/edu/cb01/EDU-CB01_Freebie_5Pages_EN.pdf",
    priceHomeThb: 49,
    priceHomeUsd: "$2.99",
    priceClassThb: 99,
    priceClassUsd: "$5.99",
    badgeTh: "NEW 40 หน้า • เว็บระบายสีฟรี!",
    badgeEn: "NEW 40 Pages • Online Coloring Studio",
  },
  {
    sku: "EDU-FC01",
    slug: "fc01",
    status: "live",
    accent: "teal",
    characterNameTh: "แก๊ง 6 แมวครบทีม (48 Flashcards)",
    characterNameEn: "All 6 Cats Squad (48 Flashcards)",
    titleTh: "ชุดแฟลชการ์ดคำศัพท์ & พลังใจ 2 ภาษาแก๊ง 6 แมว — 48 การ์ด",
    titleEn: "The 6 Cats Bilingual Flashcards & Affirmation Deck — 48 Cards",
    subtitleTh:
      "36 การ์ดแก๊ง 6 แมว + 12 การ์ดโบนัสอารมณ์/กิจวัตร (ตัดตามเส้นประ 4 การ์ด/หน้า) + คำอ่านโฟนิกส์ + เว็บการ์ดกดฟังเสียง TH/EN & ควิซฟรี!",
    subtitleEn:
      "36 Character Action Cards + 12 Bonus Feelings & Habits Cards (Jumbo Cut-Out) + Bilingual Audio Flip Deck & Sound Quiz!",
    ageRangeTh: "อายุ 3–6 ปี • 48 การ์ดตัดเล่น (16 หน้า)",
    ageRangeEn: "Ages 3–6 • 48 Jumbo Cards (16 Pages)",
    pages: 16,
    heroImage: "/edu/bob-3d.webp",
    coverImage: "/edu/fc01/mockup-01-cover.webp",
    freebieThUrl: "/edu/fc01/EDU-FC01_Freebie_5Pages_TH.pdf",
    freebieEnUrl: "/edu/fc01/EDU-FC01_Freebie_5Pages_EN.pdf",
    priceHomeThb: 59,
    priceHomeUsd: "$3.49",
    priceClassThb: 119,
    priceClassUsd: "$6.99",
    badgeTh: "NEW 48 การ์ด • กดฟังเสียง TH/EN!",
    badgeEn: "NEW 48 Cards • Audio Deck & Quiz",
  },
  {
    sku: "EDU-TR01",
    slug: "tr01",
    status: "live",
    accent: "teal",
    characterNameTh: "แก๊ง 6 แมวครบทีม (Tracing 40 หน้า)",
    characterNameEn: "All 6 Cats Squad (40-Page Tracing)",
    titleTh: "ชุดใบงานคัดลายมือ ก–ฮ, A–Z & 0–20 ไร้จอ 40 หน้า (+กระดานฝึกเขียนนิ้ว 3–6 ขวบ)",
    titleEn: "The 6 Cats Gentle Heart Tracing & Handwriting Workbook — 40 Pages",
    subtitleTh:
      "ลากเส้นพื้นฐาน 4 หน้า + คัด ก–ฮ ครบ 44 ตัว + A–Z + เลขอารบิก & เลขไทย 0–10 + ใบประกาศฯ + กระดานฝึกเขียนนิ้วบนจอฟรี!",
    subtitleEn:
      "Pre-Writing Lines + Full-Page A–Z (26 Letters!) + Numbers 0–20 with Counting Stars + Certificate + Interactive Finger-Tracing Studio!",
    ageRangeTh: "อายุ 3–6 ปี • คัดลายมือ 40 หน้า",
    ageRangeEn: "Ages 3–6 • 40-Page Handwriting Book",
    pages: 40,
    heroImage: "/edu/salmon-3d.webp",
    coverImage: "/edu/tr01/mockup-01-cover.webp",
    freebieThUrl: "/edu/tr01/EDU-TR01_Freebie_5Pages_TH.pdf",
    freebieEnUrl: "/edu/tr01/EDU-TR01_Freebie_5Pages_EN.pdf",
    priceHomeThb: 59,
    priceHomeUsd: "$3.99",
    priceClassThb: 119,
    priceClassUsd: "$6.99",
    badgeTh: "NEW 40 หน้า • กระดานเขียนนิ้วฟรี!",
    badgeEn: "NEW 40 Pages • Finger-Tracing Studio",
  },
];

export type EduOrderEdition =
  | "HOME"
  | "CLASS"
  | "DUO_LIVE"
  | "TRIO_LIVE"
  | "ALL4_BUNDLE"
  | "ALL5_BUNDLE"
  | "ALL6_BUNDLE"
  | "BOXSET_9_HOME"
  | "BOXSET_9_CLASS"
  | "STORYBOOK_S1_BOXSET"
  | "MEGA_BUNDLE"
  | "BUNDLE";

export function getEduOrderLineUrl(params: {
  sku: string;
  edition: EduOrderEdition;
  lang: EduLang;
}): string {
  const { sku, edition, lang } = params;
  const item =
    EDU_CATALOG.find((entry) => entry.sku === sku) ?? EDU_CATALOG[0];

  if (edition === "BOXSET_9_HOME") {
    const msg =
      lang === "th"
        ? `สวัสดีครับครูอ้น สนใจสั่งซื้อ 🌟 โปรเปิดตัวเหมา Boxset ครบ 9 ชุดใหญ่ (P01–P09) — รุ่น HOME Edition (ใช้ในครอบครัว):\n📦 ได้ครบ 3 ขา: ใบงาน + นิทาน 2 ภาษา + ชีตเพลง & ไฟล์เสียง MP3 ครบทั้ง 9 ชุด\n🎁 แถมฟรี! สติกเกอร์ LINE แก๊ง 6 แมว 1 ชุด + แผนที่ Mission Passport 52 สัปดาห์ + เกียรติบัตรเด็กเก่ง\n💰 ราคาโปรเปิดตัว: 349 ฿\nรบกวนขอเลขพร้อมเพย์เพื่อรับลิงก์ดาวน์โหลดทันทีครับ 🙏`
        : `Hi Teacher Aon! I'd like to order the Complete 9-Product Launch Boxset (P01-P09 — HOME Edition, 349 THB / $14.99) including Worksheets, Bilingual Storybooks, Songs MP3, 52-Week Mission Passport & SuperHero Certificate!`;
    return getLineOrderUrl(msg);
  }

  if (edition === "BOXSET_9_CLASS") {
    const msg =
      lang === "th"
        ? `สวัสดีครับครูอ้น สนใจสั่งซื้อ 🏫 โปรเปิดตัวเหมา Boxset ครบ 9 ชุดใหญ่ (P01–P09) — รุ่น CLASS Edition (สิทธิ์ห้องเรียน ปริ้นท์สอนได้ทั้งห้อง):\n📦 ได้ครบ 3 ขา: ใบงาน CLASS + นิทาน 2 ภาษา + ชีตเพลง & ไฟล์เสียง MP3 + คาราโอเกะครบทั้ง 9 ชุด\n🎁 แถมฟรี! สติกเกอร์ LINE แก๊ง 6 แมว 1 ชุด + แผนที่ Mission Passport 52 สัปดาห์ + เกียรติบัตรเด็กเก่ง\n💰 ราคาโปรเปิดตัว: 499 ฿\nรบกวนขอเลขพร้อมเพย์เพื่อรับลิงก์ดาวน์โหลดทันทีครับ 🙏`
        : `Hi Teacher Aon! I'd like to order the Complete 9-Product Launch Boxset (P01-P09 — CLASS Edition, 499 THB / $24.99) with Classroom License, Karaoke Audio, 52-Week Mission Passport & Certificate!`;
    return getLineOrderUrl(msg);
  }

  if (edition === "STORYBOOK_S1_BOXSET") {
    const msg =
      lang === "th"
        ? `สวัสดีครับครูอ้น สนใจสั่งซื้อ 🏆 Season 1 Boxset นิทานภาพแก๊ง 6 แมว ครบทั้ง 6/6 เล่ม (Home Edition):\n📖 1) EDU-ST01 น้องดำ — คืนที่ก้อนเมฆสีเทาหายไป (คุมอารมณ์ก่อนนอน)\n📖 2) EDU-ST02 น้องชาบู — ภารกิจปราบแมงกินฟัน (แปรงฟัน 2 นาที)\n📖 3) EDU-ST03 แม่ใหญ่ — เช้าวันใหม่ใจเย็นของแม่ใหญ่ (กิจวัตรเช้า)\n📖 4) EDU-ST04 น้องข้าวต้ม — จังหวะหัวใจของน้องข้าวต้ม (ดนตรี 70 BPM)\n📖 5) EDU-ST05 น้องบ๊อบ — วันแรกที่โรงเรียนของน้องบ๊อบ (ความกล้าไป รร.)\n📖 6) EDU-ST06 น้องแซลมอน — นักสืบแซลมอนกับปริศนาที่หายไป (สมาธิ EF)\n💰 ราคา Boxset ครบ 6 เล่ม: 229 ฿ (จากปกติ 474 ฿ • ประหยัด 245 ฿ • 96 หน้า 12 ไฟล์ PDF สีเต็ม TH/EN + 6 เว็บเสียงเล่านิทานฟรี!)\nรบกวนขอเลขพร้อมเพย์เพื่อรับไฟล์ PDF ทันทีครับ 🙏`
        : `Hi Teacher Aon! I'd like to order the 🏆 Complete Season 1 Storybook Boxset (Books 1–6 • Home Edition • 96 Pages / 12 Full-Color Bilingual PDFs):\n📖 ST01 + ST02 + ST03 + ST04 + ST05 + ST06 + 6 Free Ad-Free Audio Storybook Apps!\n💰 Boxset Price: 229 THB ($9.99)\nPlease share payment & download instructions!`;
    return getLineOrderUrl(msg);
  }

  if (edition === "ALL6_BUNDLE") {
    const msg =
      lang === "th"
        ? `สวัสดีครับครูอ้น สนใจสั่งซื้อโปรเหมาครบจักรวาลแก๊ง 6 แมว 6/6 เล่ม Live iAon Edu-Verse (Home Edition):\n👑 1) EDU-EF01 น้องแซลมอน EF (32 หน้า + Focus Timer)\n👑 2) EDU-RT01 แม่ใหญ่สร้างวินัย 30 วัน (32 หน้า + Routine Timer)\n👑 3) EDU-BB01 น้องชาบู Busy Book 45 การ์ด (32 หน้า + Brush Timer)\n👑 4) EDU-MU01 น้องข้าวต้มดนตรี (32 หน้า + ห้องซ้อม 6 แทร็ก)\n👑 5) EDU-VL01 น้องบ๊อบภาษา & Phonics (32 หน้า + กระดานเสียง A–Z)\n👑 6) EDU-AC01 น้องดำศิลปะ & พลังใจ SEL (32 หน้า + ผสมสี & หายใจ 4-4-4)\n💰 ราคาโปรเหมาครบ 6 เล่ม: 329 ฿ (จากปกติ 554 ฿ • ประหยัด 225 ฿ • ครบ 192 หน้า 24 ไฟล์ TH/EN สี+ขาวดำ)\nรบกวนขอเลขพร้อมเพย์เพื่อรับไฟล์ PDF ทันทีครับ 🙏`
        : `Hi Teacher Aon! I'd like to order the Complete 6-Book Universe Bundle (Home Edition — 192 Pages / 24 PDFs):\n👑 EF01 + RT01 + BB01 + MU01 + VL01 + AC01 (All 6 Live Hybrid QR Kits!)\n💰 Bundle Price: 329 THB ($16.99)\nPlease share payment & download instructions!`;
    return getLineOrderUrl(msg);
  }

  if (edition === "ALL5_BUNDLE") {
    const msg =
      lang === "th"
        ? `สวัสดีครับครูอ้น สนใจสั่งซื้อโปรเหมาครบจักรวาล 5 เล่ม Live iAon Edu-Verse (Home Edition):\n🎁 1) EDU-EF01 น้องแซลมอน EF (32 หน้า + Focus Timer)\n🎁 2) EDU-RT01 แม่ใหญ่สร้างวินัย 30 วัน (32 หน้า + Routine Timer)\n🎁 3) EDU-BB01 น้องชาบู Busy Book 45 การ์ด (32 หน้า + Brush Timer)\n🎁 4) EDU-MU01 น้องข้าวต้มดนตรี (32 หน้า + ห้องซ้อม 6 แทร็กเสียงจริง)\n🎁 5) EDU-VL01 น้องบ๊อบภาษา & Phonics (32 หน้า + 27 แฟลชการ์ด + กระดานเสียง A–Z)\n💰 ราคาโปรเหมา 5 เล่ม: 399 ฿ (จากปกติ 525 ฿ • ครบ 160 หน้า 20 ไฟล์ TH/EN สี+ขาวดำ)\nรบกวนขอเลขพร้อมเพย์เพื่อรับไฟล์ PDF ทันทีครับ 🙏`
        : `Hi Teacher Aon! I'd like to order the All-5 Universe Bundle (Home Edition — 160 Pages / 20 PDFs):\n🎁 EF01 + RT01 + BB01 + MU01 + VL01 (All 5 Live Hybrid QR Kits!)\n💰 Bundle Price: 399 THB ($18.99)\nPlease share payment & download instructions!`;
    return getLineOrderUrl(msg);
  }

  if (edition === "ALL4_BUNDLE") {
    const msg =
      lang === "th"
        ? `สวัสดีครับครูอ้น สนใจสั่งซื้อโปรเหมาครบจักรวาล 4 เล่ม iAon Edu-Verse (Home Edition):\n🎁 1) EDU-EF01 น้องแซลมอน EF (32 หน้า + Focus Timer)\n🎁 2) EDU-RT01 แม่ใหญ่สร้างวินัย 30 วัน (32 หน้า + Routine Timer)\n🎁 3) EDU-BB01 น้องชาบู Busy Book 45 การ์ด (32 หน้า + Brush Timer)\n🎁 4) EDU-MU01 น้องข้าวต้มดนตรี (รับไฟล์ PDF 32 หน้าทันที + ปลดล็อก 6 แทร็กเสียงฟรีบนเว็บเมื่อเปิดระบบ)\n💰 ราคาโปรเหมา 4 เล่ม: 319 ฿ (จากปกติ 426 ฿ • ครบ 128 หน้า 16 ไฟล์ TH/EN สี+ขาวดำ)\nรบกวนขอเลขพร้อมเพย์เพื่อรับไฟล์ PDF ทันทีครับ 🙏`
        : `Hi Teacher Aon! I'd like to order the All-4 Universe Bundle (Home Edition — 128 Pages / 16 PDFs):\n🎁 EF01 (Brain EF) + RT01 (30-Day Routine) + BB01 (Busy Book) + MU01 (Music PDF now + 6 QR Audio Tracks unlocked on launch)\n💰 Bundle Price: 319 THB ($14.99)\nPlease share payment & download instructions!`;
    return getLineOrderUrl(msg);
  }

  if (edition === "TRIO_LIVE") {
    const msg =
      lang === "th"
        ? `สวัสดีครับครูอ้น สนใจสั่งซื้อโปร 3 เล่มพร้อมใช้งานเว็บ QR 100% วันนี้ (Home Edition):\n⚡ 1) EDU-EF01 น้องแซลมอน EF (32 หน้า + Focus Timer)\n⚡ 2) EDU-RT01 แม่ใหญ่สร้างวินัย 30 วัน (32 หน้า + Routine Timer)\n⚡ 3) EDU-BB01 น้องชาบู Busy Book 45 การ์ด (32 หน้า + Brush Timer)\n💰 ราคาโปร 3 เล่มพร้อมใช้: 199 ฿ (จากปกติ 227 ฿ • ครบ 96 หน้า 12 ไฟล์ TH/EN สี+ขาวดำ)\nรบกวนขอเลขพร้อมเพย์เพื่อรับไฟล์ PDF ทันทีครับ 🙏`
        : `Hi Teacher Aon! I'd like to order the 3-Book Live Trio Pack (Home Edition — 96 Pages / 12 PDFs):\n⚡ EF01 (Brain EF) + RT01 (30-Day Routine) + BB01 (Busy Book & Hygiene)\n💰 Trio Price: 199 THB ($9.99)\nPlease share payment & download instructions!`;
    return getLineOrderUrl(msg);
  }

  if (edition === "MEGA_BUNDLE" || edition === "BUNDLE") {
    const msg =
      lang === "th"
        ? `สวัสดีครับครูอ้น สนใจสั่งซื้อโปร Mega Bundle 3 เล่ม iAon Edu-Verse (Home Edition):\n🎁 เลือก 3 เล่มในจักรวาล (เช่น EF01 + RT01 + BB01 หรือ MU01)\n💰 ราคาโปรเหมา 3 เล่ม: 249 ฿ (ครบ 96 หน้า 12 ไฟล์ TH/EN สี+ขาวดำ)\nรบกวนขอเลขพร้อมเพย์เพื่อรับไฟล์ PDF ทันทีครับ 🙏`
        : `Hi Teacher Aon! I'd like to order the iAon Edu-Verse 3-Book Mega Bundle (Home Edition — 96 Pages / 12 PDFs):\n💰 Mega Bundle Price: 249 THB ($11.99)\nPlease share payment & download instructions!`;
    return getLineOrderUrl(msg);
  }

  if (edition === "DUO_LIVE") {
    const msg =
      lang === "th"
        ? `สวัสดีครับครูอ้น สนใจสั่งซื้อแพ็กคู่พร้อมใช้งานทันที iAon Edu-Verse (Home Edition):\n⚡ EDU-EF01 (น้องแซลมอน EF 32 หน้า) + EDU-RT01 (แม่ใหญ่สร้างวินัย 30 วัน 32 หน้า)\n💰 ราคาโปรแพ็กคู่: 179 ฿ (จากปกติ 198 ฿ • ครบ 64 หน้า 8 ไฟล์ TH/EN สี+ขาวดำ)\nรบกวนขอเลขพร้อมเพย์เพื่อรับไฟล์ PDF ทันทีครับ 🙏`
        : `Hi Teacher Aon! I'd like to order the Live Duo Pack (Home Edition — 64 Pages / 8 PDFs):\n⚡ EDU-EF01 (Detective Salmon EF) + EDU-RT01 (Mama Mami 30-Day Routine)\n💰 Duo Pack Price: 179 THB ($8.99)\nPlease share payment & download instructions!`;
    return getLineOrderUrl(msg);
  }

  if (edition === "CLASS") {
    const msg =
      lang === "th"
        ? `สวัสดีครับครูอ้น สนใจสั่งซื้อสื่อการสอน iAon Edu-Verse:\n🏫 "[${item.sku}] ${item.titleTh} — CLASS EDITION (สิทธิ์ห้องเรียน ${item.pages} หน้า ครบ 4 ไฟล์ TH/EN สี+ขาวดำ)"\n💰 ราคา: ${item.priceClassThb} ฿\nรบกวนขอเลขบัญชี / PromptPay QR เพื่อรับไฟล์ PDF ทันทีครับ 🙏`
        : `Hi Teacher Aon! I'd like to order:\n🏫 "[${item.sku}] ${item.titleEn} — CLASS EDITION (Classroom License, ${item.pages} Pages, 4 PDFs TH/EN Color+BW)"\n💰 Price: ${item.priceClassThb} THB / ${item.priceClassUsd}\nPlease send payment instructions!`;
    return getLineOrderUrl(msg);
  }

  const msg =
    lang === "th"
      ? `สวัสดีครับครูอ้น สนใจสั่งซื้อสื่อการสอน iAon Edu-Verse:\n🏠 "[${item.sku}] ${item.titleTh} — HOME EDITION (${item.pages} หน้าเต็ม ครบ 4 ไฟล์ TH/EN สี+ขาวดำ)"\n💰 ราคา: ${item.priceHomeThb} ฿\nรบกวนขอเลขบัญชี / PromptPay QR เพื่อรับไฟล์ PDF ทันทีครับ 🙏`
      : `Hi Teacher Aon! I'd like to order:\n🏠 "[${item.sku}] ${item.titleEn} — HOME EDITION (${item.pages} Full Pages, 4 PDFs TH/EN Color+BW)"\n💰 Price: ${item.priceHomeThb} THB / ${item.priceHomeUsd}\nPlease send payment instructions!`;
  return getLineOrderUrl(msg);
}
