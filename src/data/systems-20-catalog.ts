export interface System20Product {
  sku: string;
  wave: number;
  title: string;
  category: string;
  folderName: string;
  zipFile: string;
  zipSizeKb: number;
  diyPriceTHB: number;
  vipPriceTHB: number;
  targetPages: string[];
  tagline: string;
  shortDescription: string;
  highlights: string[];
  techStack: string[];
}

export const LINE_OA_ID = "@deu6776s";

export function buildLineOrderUrl(
  item: System20Product,
  tier: "DIY" | "VIP"
): string {
  const price = tier === "DIY" ? item.diyPriceTHB : item.vipPriceTHB;
  const tierLabel =
    tier === "DIY"
      ? "แพ็กเกจ DIY (ซอร์สโค้ด+คู่มือ 2 นาที)"
      : "แพ็กเกจ VIP Setup (ติดตั้งพร้อมใช้งาน 100%)";
  const msg = `สนใจสั่งซื้อ [${item.sku}] ${item.title} — ${tierLabel} ราคา ${price.toLocaleString("th-TH")} บาทครับ`;
  return `https://line.me/R/oaMessage/${LINE_OA_ID}/?${encodeURIComponent(msg)}`;
}

export const SYSTEMS_20_CATALOG: System20Product[] = [
  {
    "sku": "DEV-CSS3D-01",
    "wave": 1,
    "title": "Pure CSS 3D Product Mockup Library (8 โมเดล + LINE Fallback Modal)",
    "category": "07_AI_OS_AND_AUTOMATION",
    "folderName": "DEV-CSS3D-01_Pure_CSS_3D_Mockup_Library",
    "zipFile": "DEV-CSS3D-01_RELEASE_V1.zip",
    "zipSizeKb": 52.5,
    "diyPriceTHB": 590,
    "vipPriceTHB": 1990,
    "targetPages": [
      "/digital-vault",
      "/saas"
    ],
    "tagline": "คลัง 8 โมเดล 3D Pure CSS ไร้ WebGL + ระบบดักจับลิงก์ LINE บนคอมฯ อัตโนมัติ เปลี่ยนหน้าเว็บขายของให้พรีเมียมใน 2 นาที",
    "shortDescription": "คลังคอมโพเนนต์ 3D Product Mockup 8 โมเดลที่สร้างด้วย Pure CSS 3D + React + Tailwind CSS (ไม่ต้องพึ่ง Three.js/WebGL) เปลี่ยนหน้าขายสินค้าดิจิทัลให้ดูพรีเมียมระดับโลกใน 2 นาที มาพร้อม Desktop LINE Fallback Modal ที่ช่วยดักจับลิงก์ LINE บนคอมพิวเตอร์ให้แสดง QR Code และปุ่มคัดลอกข้อความสั่งซื้อในคลิกเดียว ปิดการขายได้ไวขึ้นไม่เสียลูกค้าเดสก์ท็อป",
    "highlights": [
      "ครบ 8 โมเดล 3D ยอดนิยม (กล่อง Bundle ไฮดรอลิก, หนังสือปกแข็ง+E-Reader, กล่อง DVD ดึงแผ่นได้, แผ่นเสียงไวนิลหมุนได้, บัตรทองคำ VIP, พิมพ์เขียว SaaS, ลูกแก้ว AI 3 วงโคจร, และการ์ด NFC โฮโลแกรม)",
      "Pure CSS 3D แท้ 100% ไม่มี Three.js หรือ WebGL โหลดไวลื่นไหล 60fps ทั้งบนมือถือและคอมพิวเตอร์ทุกเครื่อง",
      "แถมฟรี Desktop LINE Fallback Modal + Global Interceptor ดักจับลิงก์ line.me บนคอมพิวเตอร์อัตโนมัติ เปลี่ยนเป็นหน้าต่าง QR Code + ปุ่มคัดลอกข้อความสั่งซื้อ 1 คลิก (มือถือเปิดแอป LINE ตามปกติ)",
      "ปรับแบรนด์และธีมสีได้ในไฟล์เดียว (.env / config) พร้อมไฟล์ HTML Showcase เปิดดูตัวอย่างได้ทันทีไม่ต้องรันโค้ดก่อน",
      "ซอร์สโค้ด React + TypeScript + Tailwind CSS สะอาดไร้ Dependencies หนัก ใช้งานได้ตลอดชีพไม่จำกัดโปรเจกต์"
    ],
    "techStack": [
      "React 18+",
      "TypeScript",
      "Tailwind CSS",
      "Pure CSS 3D Transforms",
      "lucide-react",
      "qrcode.react"
    ]
  },
  {
    "sku": "SCH-WPA-01",
    "wave": 1,
    "title": "Interactive ว.PA Web Presentation Deck (สไลด์ประเมิน ว.PA แบบเว็บโค้ด)",
    "category": "06_SCHOOL_PRO_SYSTEMS",
    "folderName": "SCH-WPA-01_Interactive_VPA_Web_Deck",
    "zipFile": "SCH-WPA-01_RELEASE_V1.zip",
    "zipSizeKb": 38.35,
    "diyPriceTHB": 490,
    "vipPriceTHB": 1590,
    "targetPages": [
      "/teacher-prep",
      "/presentation"
    ],
    "tagline": "นำเสนอประเมิน ว.PA สุดโปรบนเว็บ 12 สไลด์ครบเกณฑ์ ก.ค.ศ. ฟอนต์ไม่เพี้ยน แก้ข้อมูลใน 2 นาที พร้อมโพยพูดและส่งออก PDF ทันที",
    "shortDescription": "เทมเพลตเว็บสไลด์พรีเซนเทชันประเมิน ว.PA ครบ 12 หน้า ตามเกณฑ์ ก.ค.ศ. สำหรับคุณครูทุกกลุ่มสาระ เปลี่ยนจาก PowerPoint แบบเดิมให้ดูโปรทันสมัย ฟอนต์ไม่เพี้ยนเปิดได้ทุกเบราว์เซอร์ ปรับข้อมูลผ่าน JSON/หน้าเว็บได้ใน 2 นาที พร้อมสคริปต์พูด นาฬิกาจับเวลา 15 นาที โหมดเปลี่ยนสีประจำโรงเรียน และปุ่มส่งออก PDF 16:9 ในคลิกเดียว",
    "highlights": [
      "ครบโครงสร้างประเมิน ว.PA มาตรฐาน ก.ค.ศ. 12 สไลด์เต็ม (ตอนที่ 1 + ตอนที่ 2 ประเด็นท้าทาย 5 ขั้นตอน + ผลลัพธ์เชิงปริมาณ/คุณภาพ + แกลเลอรี 4 ช่อง)",
      "แก้ข้อมูลครู โรงเรียน และประเด็นท้าทายได้ทันทีจากไฟล์เดียว (config.js) หรือแก้สดผ่านหน้าเว็บพร้อมปุ่มนำเข้า/ส่งออกไฟล์ JSON และคลิกเปลี่ยนรูปโปรไฟล์/ภาพกิจกรรมได้ทันที",
      "สลับโทนสีประจำโรงเรียนได้ 4 ธีมใน 1 คลิก (ฟ้า-แดง, น้ำเงิน-ทอง, เขียว-เหลือง, ม่วง-ชมพู) ย่อขยาย 16:9 คมชัดทุกจอ ฟอนต์ไม่เพี้ยนข้ามเครื่อง",
      "มีโหมด Presenter Notes สคริปต์พูดประจำสไลด์ + นาฬิกาจับเวลา 15 นาที และหน้าต่าง Overview กระโดดข้ามสไลด์ตอบคำถามกรรมการได้ทันที",
      "ส่งออกเป็นไฟล์ PDF 16:9 สวยเป๊ะ 1 สไลด์ต่อหน้าได้ใน 1 คลิก ทำงานแบบ Offline 100% ไม่ต้องติดตั้งโปรแกรมหรือ Node.js เพิ่มเติม"
    ],
    "techStack": [
      "HTML5",
      "CSS3 (Responsive 16:9 & Print PDF)",
      "Vanilla JavaScript (Zero-Dependency)",
      "JSON Data-Driven Config",
      "Google Fonts Sarabun"
    ]
  },
  {
    "sku": "SCH-GEAR-01",
    "wave": 1,
    "title": "ระบบยืม-คืนเครื่องดนตรี & คลังอุปกรณ์อัจฉริยะ (GAS)",
    "category": "06_SCHOOL_PRO_SYSTEMS",
    "folderName": "SCH-GEAR-01_Music_Gear_Loan_GAS",
    "zipFile": "SCH-GEAR-01_RELEASE_V1.zip",
    "zipSizeKb": 61.74,
    "diyPriceTHB": 590,
    "vipPriceTHB": 1990,
    "targetPages": [
      "/music-templates",
      "/digital-vault"
    ],
    "tagline": "เว็บแอปยืม-คืนเครื่องดนตรี & คลังอุปกรณ์ห้องซ้อม สแกน QR ยืมเป็นตะกร้า จับเวลา-ถ่ายรูปอัปขึ้น Drive ฟรีตลอดชีพบน Google Sheets",
    "shortDescription": "เปลี่ยน Google Sheets ธรรมดาให้เป็นเว็บแอปยืม-คืนเครื่องดนตรีและคลังอุปกรณ์ห้องซ้อมระดับมืออาชีพ รองรับการสแกน QR Code ยืมหลายชิ้นผ่านระบบตะกร้า จับเวลายืม-คืนอัตโนมัติ มีระบบคำมั่นสัญญา โหมดแอดมินถ่ายรูปอัปโหลดขึ้น Google Drive และแจ้งเตือน Telegram ใช้งานฟรีตลอดชีพไม่มีค่ารายเดือน เหมาะสำหรับวงดนตรีโรงเรียน ชมรม และห้องปฏิบัติการทุกแห่ง",
    "highlights": [
      "เช็กสถานะ Real-time ทันที (ว่าง/กำลังยืม/ส่งซ่อม) พร้อมจับระยะเวลายืม-คืนอัตโนมัติ (วัน/ชั่วโมง/นาที)",
      "สแกน QR Code ต่อเนื่อง + ระบบตะกร้ายืมหลายชิ้นพร้อมกัน (1-Click Batch Checkout & Batch Return)",
      "ระบบคำมั่นสัญญาดูแลทรัพย์สินก่อนกดยืม ลดปัญหาเครื่องดนตรีชำรุดหรือสูญหายไร้ผู้รับผิดชอบ",
      "โหมดแอดมินบนมือถือ ถ่ายรูปอุปกรณ์บีบอัดและอัปโหลดขึ้น Google Drive พร้อมคู่มือวิธีใช้และดูแลรักษาอัตโนมัติ",
      "รันฟรี 100% บน Google Sheets & Google Apps Script ไม่มีค่ารายเดือน รองรับแจ้งเตือน Telegram และติดตั้งจบใน 2 นาที"
    ],
    "techStack": [
      "Google Apps Script (GAS)",
      "Google Sheets Database",
      "Google Drive API",
      "HTML5 + Tailwind CSS",
      "html5-qrcode Scanner",
      "Telegram Bot API (Optional)"
    ]
  },
  {
    "sku": "SCH-MQUEST-01",
    "wave": 1,
    "title": "Music Quest WebApp & ระบบจองคิวสอบปฏิบัติดนตรี",
    "category": "06_SCHOOL_PRO_SYSTEMS",
    "folderName": "SCH-MQUEST-01_Music_Quest_and_Singing_Queue",
    "zipFile": "SCH-MQUEST-01_RELEASE_V1.zip",
    "zipSizeKb": 57.2,
    "diyPriceTHB": 790,
    "vipPriceTHB": 2490,
    "targetPages": [
      "/music-templates",
      "/teacher-prep"
    ],
    "tagline": "เปลี่ยนห้องเรียนดนตรีให้เป็นเกม 6 ด่าน พร้อมจอเวทีสอบปฏิบัติ YouTube Backing Track & ให้คะแนนสดบน iPad รันฟรี 100% บน Google Sheets",
    "shortDescription": "ชุดเว็บแอปห้องเรียนดนตรีครบวงจร 2-in-1 ที่รันฟรีบน Google Apps Script + Google Sheets เปลี่ยนการเก็บคะแนนและส่งงานให้เป็นเกมผจญภัย 6 ด่าน (Music Quest) ที่ซิงก์คะแนนสดจากชีต พร้อมระบบจองคิวสอบร้องเพลง/สอบปฏิบัติดนตรี จอเวที On-Air ฝังเครื่องเล่น YouTube Backing Track และหน้าให้คะแนนสดบน iPad ตัดเกรดอัตโนมัติ ลดภาระงานเอกสารครูสอนดนตรีได้ทันที",
    "highlights": [
      "2 ระบบใหญ่ในแพ็กเดียว: เว็บแอปห้องเรียนเกมผจญภัย 6 ด่าน (Music Quest) + ระบบจองคิวสอบปฏิบัติดนตรีและบันทึกคะแนนสดบนเวที",
      "จอเวที Stage On-Air ฉายโปรเจกเตอร์พร้อมนาฬิกาจับเวลา 2:30 นาที และเครื่องเล่น YouTube Backing Track ฝังในตัว กดปุ่มเดียวเพลงเล่นพร้อมจับเวลา",
      "ซิงก์คิวสอบจาก Google Form ในคลิกเดียว (เรียงคิวตามเวลาส่งฟอร์มอัตโนมัติ) พร้อมโหมด iPad Scoring Pad แยกเกณฑ์ทำนอง-จังหวะ-เนื้อร้อง-อารมณ์เพลง-โบนัส และตัดเกรดลง Google Sheets ทันที",
      "ระบบล็อกอินนักเรียนด้วยรหัสนักเรียน+เบอร์โทรส่วนตัว ดึงคะแนนสดจาก Google Sheets ปลดล็อกด่านอัตโนมัติ พร้อมไฟสถานะเขียว/แดง และใบประกาศนียบัตรดิจิทัล",
      "รันฟรี 100% บน Google Apps Script + Google Sheets ไม่มีค่ารายเดือน มาพร้อมชุด Demo Data (24 นักเรียนจำลอง + CSV ฟอร์ม/คะแนน) และคู่มือติดตั้ง 2 นาที"
    ],
    "techStack": [
      "Google Apps Script (GAS)",
      "Google Sheets API",
      "Google Forms Auto-Sync",
      "HTML5 / CSS3 / Vanilla JavaScript",
      "YouTube IFrame Player API"
    ]
  },
  {
    "sku": "SCH-HUB-01",
    "wave": 1,
    "title": "School Mission Portal + Facebook Knowledge Hub + Google Sites Widgets",
    "category": "06_SCHOOL_PRO_SYSTEMS",
    "folderName": "SCH-HUB-01_School_Mission_Portal_and_Widgets",
    "zipFile": "SCH-HUB-01_RELEASE_V1.zip",
    "zipSizeKb": 48.42,
    "diyPriceTHB": 690,
    "vipPriceTHB": 2290,
    "targetPages": [
      "/teacher-prep",
      "/digital-vault"
    ],
    "tagline": "รวมศูนย์งานครู คลังสื่อ Facebook และวิดเจ็ต Google Sites + บอท AI โพสต์ข่าว ครบจบในชุดเดียว ไม่มีค่ารายเดือน!",
    "shortDescription": "ชุดระบบ 3-in-1 สำหรับครูและหัวหน้างานโรงเรียน รวมศูนย์ภารกิจทุกฝ่ายในแดชบอร์ดเดียว เปลี่ยนโพสต์ที่เซฟไว้ใน Facebook เป็นคลังสื่อการสอนค้นหาได้ พร้อมชุดวิดเจ็ต Google Sites ระดับโปร (หน้าแรก Teacher Portal, ฟีดข่าวไดนามิก, แฟ้ม วPA 15 ตัวชี้วัด) และบอท Telegram AI โพสต์ข่าวขึ้นเว็บอัตโนมัติ ฟรีค่าโฮสต์ตลอดชีพ",
    "highlights": [
      "School Mission Portal แดชบอร์ดรวมภารกิจ 8 ฝ่ายงานหลัก พร้อม KPI ความคืบหน้าแบบเรียลไทม์ กรอง/ค้นหา และบันทึกสถานะในเบราว์เซอร์ได้ทันที",
      "Facebook & Web Knowledge Hub คลังจัดเก็บสื่อการสอน 5 เสาหลัก พร้อมสคริปต์ Python แปลงไฟล์ saved_items.json จาก Facebook Export และปุ่มนำเข้า JSON บนหน้าเว็บ",
      "ชุดวิดเจ็ต Google Sites ครบ 3 ชิ้น (Homepage Glassmorphism + Dynamic News Feed + แฟ้มผลงาน วPA 15 ตัวชี้วัดแบบ Accordion) ก๊อปวางฝังโค้ดได้ทันที",
      "แถมฟรีหลังบ้าน Telegram AI News Reporter (Google Apps Script) ส่งรูป+ข้อความผ่านมือถือ ให้ Gemini AI ช่วยเขียนข่าว จัดหมวด จับคู่ตัวชี้วัด วPA และเด้งขึ้น Google Sites อัตโนมัติ",
      "พร้อม Demo Data ครบทุกโมดูลและคู่มือติดตั้งภาษาไทย 2 นาที ไม่มีค่าเช่า Server รายเดือน ปรับชื่อโรงเรียนและธีมสีได้อิสระ"
    ],
    "techStack": [
      "HTML5 / CSS3 (Glassmorphism UI)",
      "Vanilla JavaScript (ES6+ / LocalStorage)",
      "Google Sites Embed Widgets",
      "Google Apps Script (REST API + Sheets/Drive)",
      "Telegram Bot API + Gemini AI",
      "Python 3 (Facebook Saved Items Parser)"
    ]
  },
  {
    "sku": "SCH-FLEET-01",
    "wave": 2,
    "title": "Smart School Fleet & Maintenance Suite (ชุดยานพาหนะ+แจ้งซ่อม 4 ระบบ)",
    "category": "06_SCHOOL_PRO_SYSTEMS",
    "folderName": "SCH-FLEET-01_Smart_Fleet_and_Maintenance_Suite",
    "zipFile": "SCH-FLEET-01_RELEASE_V1.zip",
    "zipSizeKb": 169.7,
    "diyPriceTHB": 1490,
    "vipPriceTHB": 4900,
    "targetPages": [
      "/digital-vault",
      "/vehicle-log"
    ],
    "tagline": "ชุดระบบยานพาหนะ + แจ้งซ่อมอาคารสถานที่ 4-in-1 บน Google Apps Script & Telegram ครบจบงานบริหารทั่วไป ไม่มีค่ารายเดือน!",
    "shortDescription": "ชุดซอร์สโค้ดระบบบริหารงานทั่วไป 4-in-1 สำหรับโรงเรียนและหน่วยงานราชการ รวมเว็บจองรถยนต์ราชการเช็กคิวว่างผ่าน Google Calendar, เว็บบันทึกเลขไมล์-น้ำมัน-ซ่อมบำรุงพร้อมออกรายงาน PDF, บอท Telegram จัดคิว พขร. และคำนวณเบี้ยเลี้ยง OT อัตโนมัติ และระบบแจ้งซ่อม-เรียกแม่บ้าน-คลังวัสดุผ่าน QR Code พร้อมแจ้งเตือนช่างและส่งรูปปิดงาน 2 ทาง ฟรีค่า Server ตลอดชีพบน Google Workspace",
    "highlights": [
      "ครบ 4 ระบบในชุดเดียว: เว็บจองรถราชการ + เว็บบันทึกเลขไมล์/น้ำมัน PDF + บอท Telegram จัดคิว & คำนวณเบี้ยเลี้ยงอัตโนมัติ + ระบบแจ้งซ่อม-แม่บ้าน-คลังวัสดุ",
      "ทำงานแบบ Serverless 100% บน Google Apps Script + Google Sheets + Google Drive ไม่มีค่าเช่า Server รายเดือนตลอดชีพ",
      "บอท Telegram 2 ทางแบบเรียลไทม์: พขร. และช่างกดรับงาน-ส่งรูปหลังซ่อมปิดงานได้ทันทีจากมือถือ พร้อมระบบกันกดรับงานชนกัน (ScriptLock)",
      "คำนวณค่าตอบแทนนอกเวลา/เบี้ยเลี้ยง พขร. อัตโนมัติ (วันทำงานปกติ/วันหยุด/นักขัตฤกษ์) และ Export รายงานสรุปผู้บริหารเป็น PDF & Google Sheets ใน 1 คลิก",
      "ระบบสแกน QR Code หน้าห้องแจ้งซ่อม-เรียกแม่บ้าน Auto-fill ชื่ออาคารและห้อง พร้อมระบบประเมินความพึงพอใจ CSAT และแดชบอร์ดบริหารงานทั่วไป"
    ],
    "techStack": [
      "Google Apps Script (V8)",
      "Google Sheets & Google Drive",
      "Google Calendar API",
      "Telegram Bot API (2-Way Webhook)",
      "HTML5 + Tailwind CSS + Lucide Icons + SweetAlert2"
    ]
  },
  {
    "sku": "SCH-TEACH-01",
    "wave": 2,
    "title": "Smart Teaching OS & พอร์ทัลคุมการสอน 20 คาบ",
    "category": "06_SCHOOL_PRO_SYSTEMS",
    "folderName": "SCH-TEACH-01_Smart_Teaching_OS_20_Periods",
    "zipFile": "SCH-TEACH-01_RELEASE_V1.zip",
    "zipSizeKb": 54.19,
    "diyPriceTHB": 790,
    "vipPriceTHB": 2490,
    "targetPages": [
      "/teacher-prep"
    ],
    "tagline": "เปลี่ยนงานสอนวุ่นวายให้เป็นระบบอัตโนมัติ ครบจบทั้งเช็คชื่อ QR สมุดคะแนน 100 คะแนน และพอร์ทัลคุมการสอน 20 คาบในคลิกเดียว",
    "shortDescription": "ระบบปฏิบัติการคุมการสอนครบวงจรสำหรับครูยุคใหม่ รวม Google Sheets แม่บทสลับเทอมอัตโนมัติ เว็บแอปเช็คชื่อ QR Code พร้อม PIN กันทุจริต สมุดคะแนน 100 คะแนน Auto-Capping และพอร์ทัลคุมแผนการสอน 20 คาบในแพ็กเดียว ติดตั้งจบใน 2 นาที ใช้ฟรีไม่มีรายเดือน",
    "highlights": [
      "วางรายชื่อจาก SGS ครั้งเดียวจบ (MASTER_ROSTER) สลับภาคเรียนที่ 1/2 ในคลิกเดียวที่แท็บ CONFIG ระบบกรองห้องเรียนและรายชื่อเข้าเทอมปัจจุบันอัตโนมัติ",
      "เว็บแอปเช็คชื่อ QR Code หน้าห้องเรียน (จอโปรเจกเตอร์ขยายเต็มจอ + รหัส PIN 4 หลักกันเช็คชื่อแทน) พร้อมปุ่มมาทุกคน 1 คลิก และคัดลอกสรุปส่ง LINE ทันที",
      "ตารางเช็คชื่อ 20 สัปดาห์รวมแท็บเดียว (ATTENDANCE Dropdown) และสมุดคะแนน 100 คะแนนพร้อมสูตร Auto-Capping ปรับคะแนนสอบแก้และตัดเกรด 0–4 อัตโนมัติ",
      "พอร์ทัลคุมการสอนรายคาบ 20 คาบ (HTML Glassmorphism) กรองตามหน่วยการเรียนรู้ ค้นหาตัวชี้วัด/ภาระงาน และรองรับปุ่มโหลดไฟล์ JSON 20 คาบของวิชาตัวเองได้ทันที",
      "ใช้งานฟรี 100% บน Google Sheets + Apps Script และเบราว์เซอร์ ไม่มีค่าเช่ารายเดือน มาพร้อมชุดข้อมูล Demo 30 คนและโครงสร้าง 20 คาบพร้อมทดสอบทันที"
    ],
    "techStack": [
      "Google Apps Script",
      "Google Sheets Formula Engine",
      "HTML5 / Tailwind CSS",
      "Vanilla JavaScript",
      "QR Code & Anti-Cheat PIN Web App",
      "JSON / CSV Demo Data"
    ]
  },
  {
    "sku": "SCH-SNOTE-01",
    "wave": 2,
    "title": "Automated ShortNote Sheet Engine (เครื่องจักรผลิตชีตสรุปลายมือ Python)",
    "category": "06_SCHOOL_PRO_SYSTEMS",
    "folderName": "SCH-SNOTE-01_Automated_ShortNote_Engine",
    "zipFile": "SCH-SNOTE-01_RELEASE_V1.zip",
    "zipSizeKb": 38.55,
    "diyPriceTHB": 990,
    "vipPriceTHB": 2990,
    "targetPages": [
      "/teacher-prep",
      "/music-templates"
    ],
    "tagline": "เสกไฟล์ JSON เป็นชีตสรุปลายมือสมุดสันห่วง A4 PDF ระดับมืออาชีพใน 1 คำสั่ง รองรับทุกวิชาและห้องเรียนดนตรี!",
    "shortDescription": "เครื่องจักรผลิตชีตสรุปลายมือสไตล์สมุดสันห่วง A4 PDF อัตโนมัติด้วย Python + HTML/CSS + Playwright Chromium ช่วยคุณครูและติวเตอร์เปลี่ยนไฟล์ JSON เนื้อหาบทเรียนให้กลายเป็นชีตสรุปสวยระดับมืออาชีพในไม่กี่วินาที รองรับทั้งวิชาดนตรีและทุกกลุ่มสาระ พร้อมปรับสีประจำโรงเรียน ใส่รูปโปรไฟล์ครู และมีโซน My Note Dot-Grid ให้เด็กจดเพิ่มได้จริงทั้งบน iPad GoodNotes และกระดาษพิมพ์",
    "highlights": [
      "เสกไฟล์ JSON บทเรียนเป็นชีตสรุปลายมือสมุดสันห่วง A4 PDF ครบชุด (ปก SVG + หน้าในปกสารบัญ + หน้าเนื้อหา + ควิซท้ายบท) ในคำสั่งเดียว",
      "ดีไซน์กระดาษครีม Dot-Grid พร้อมสันห่วงเหล็ก สก๊อตเทป Washi Tape, Sticky Note, ปากกาไฮไลต์ 5 สี และโซน My Note ล้วน ใช้ได้ทั้ง iPad GoodNotes และพิมพ์แจก",
      "รองรับทั้งวิชาดนตรี (ปกแผ่นเสียงไวนิล+Equalizer) และทุกกลุ่มสาระวิชาทั่วไป (ปกสมุดโน้ตวิชาการ) พร้อมไฟล์ตัวอย่าง Demo 2 วิชาทดสอบได้ทันที",
      "ปรับแต่งชื่อโรงเรียน ชื่อครูผู้สอน รูปโปรไฟล์ และโทนสีประจำโรงเรียนได้ง่ายๆ ผ่านไฟล์ .env หรือ config.json จุดเดียวเปลี่ยนทั้งเล่ม",
      "เรนเดอร์คมชัดระดับโรงพิมพ์ด้วย Playwright Chromium ฟอนต์ไทย Mali & Sriracha พร้อมส่งออกภาพ PNG แยกหน้าสำหรับตรวจ Visual QA อัตโนมัติ"
    ],
    "techStack": [
      "Python 3.10+",
      "Playwright Chromium",
      "HTML5 / CSS3 Print Layout (A4)",
      "SVG Vector Cover Artwork",
      "JSON Content Schema",
      "python-dotenv"
    ]
  },
  {
    "sku": "AIOS-VALLEY-01",
    "wave": 2,
    "title": "Life Valley Gamification Dashboard (เกมฟาร์มชีวิตเก็บเควสต์ HTML)",
    "category": "07_AI_OS_AND_AUTOMATION",
    "folderName": "AIOS-VALLEY-01_Life_Valley_Gamification_Dashboard",
    "zipFile": "AIOS-VALLEY-01_RELEASE_V1.zip",
    "zipSizeKb": 22.75,
    "diyPriceTHB": 490,
    "vipPriceTHB": 1490,
    "targetPages": [
      "/ai-caretaker",
      "/digital-vault"
    ],
    "tagline": "เปลี่ยนชีวิตประจำวันให้เป็นเกมฟาร์มเก็บเควสต์ อัปเลเวลวินัยและปั้น Streak ได้ทุกวันแบบ Offline 100%",
    "shortDescription": "เปลี่ยนตารางกิจวัตรและเป้าหมายชีวิตที่น่าเบื่อ ให้สนุกเหมือนเล่นเกมฟาร์มปลูกผักสไตล์ Retro Pixel! แค่ดับเบิลคลิกเปิดในเบราว์เซอร์ก็เก็บเควสต์ สะสม XP อัปเลเวลต้นไม้ รดน้ำครบเป้า และปั้น Streak ได้ทันทีแบบ Offline 100% ปรับแต่งเควสต์เองได้อิสระ พร้อมระบบ Export/Import JSON และพรีเซ็ตพร้อมใช้ 3 สไตล์",
    "highlights": [
      "ทำงานแบบ Offline 100% ในไฟล์ HTML เดียว เปิดเล่นได้ทันทีบนทุกเบราว์เซอร์ทั้งคอมและมือถือ ไม่ต้องลงโปรแกรมหรือเช่าเซิร์ฟเวอร์",
      "ระบบเกมฟาร์มชีวิตครบเครื่อง: เก็บเควสต์ประจำวัน รดน้ำต้นไม้ (Hydration Tracker) สะสม XP อัปเลเวลต้นไม้ 5 ระยะ และปั้น Streak ต่อเนื่อง",
      "ปรับแต่งเควสต์และเป้าหมายได้เองผ่านหน้าเว็บ (Built-in Editor) พร้อมเสียงเอฟเฟกต์ 8-bit แท้ (เปิด/ปิดเสียงได้)",
      "บันทึกอัตโนมัติลง localStorage พร้อมปุ่ม Export / Import ไฟล์ JSON เพื่อสำรองข้อมูลหรือย้ายข้ามเครื่องได้ในคลิกเดียว",
      "แถมฟรี! พรีเซ็ตตัวอย่าง 3 สไตล์ (พนักงานออฟฟิศ, สายติวสอบ/นักศึกษา, ครีเอเตอร์ & ปั้นสุขภาพ) พร้อมคู่มือติดตั้ง 2 นาทีภาษาไทย"
    ],
    "techStack": [
      "HTML5",
      "CSS3 (Responsive & Offline-First)",
      "Vanilla JavaScript (ES6+)",
      "Web Audio API (8-bit Retro Synth)",
      "localStorage & JSON Import/Export"
    ]
  },
  {
    "sku": "AUTO-CMD-01",
    "wave": 2,
    "title": "Digital Factory Command Center (แดชบอร์ดศูนย์บัญชาการ 4 โรงงานสื่อ)",
    "category": "07_AI_OS_AND_AUTOMATION",
    "folderName": "AUTO-CMD-01_Digital_Factory_Command_Center",
    "zipFile": "AUTO-CMD-01_RELEASE_V1.zip",
    "zipSizeKb": 28.78,
    "diyPriceTHB": 590,
    "vipPriceTHB": 1990,
    "targetPages": [
      "/ai-caretaker",
      "/saas"
    ],
    "tagline": "1 ไอเดีย ➔ 4 โรงงานสื่อ! แดชบอร์ดศูนย์บัญชาการคุมแผนผลิต เพลง-นิทาน-สติกเกอร์-E-Book ในหน้าเดียว ขับเคลื่อนด้วย JSON 100%",
    "shortDescription": "แดชบอร์ดศูนย์บัญชาการหน้าเดียวแบบ JSON-Driven สำหรับครีเอเตอร์ ครู และเจ้าของสตูดิโอที่ผลิตสินค้าดิจิทัลหลายสายงานพร้อมกัน (เพลง, นิทาน/สื่อการสอน, สติกเกอร์ LINE, E-Book/คลิปสั้น) รวมเช็กลิสต์รายเดือน วงล้อทำงาน 1 สัปดาห์ ตารางแคมเปญ และปุ่มก๊อปแคปชัน 1-Click เปิดใช้ได้ทันทีในเบราว์เซอร์ไม่ต้องลงโปรแกรมหรือจ่ายค่าโฮสต์รายเดือน",
    "highlights": [
      "คุมครบ 4 โรงงานสื่อในหน้าเดียว (เพลง/Audio, นิทาน/สื่อการสอน, สติกเกอร์ LINE, E-Book/วิดีโอสั้น) พร้อมปุ่มก๊อป Path โฟลเดอร์ 1 คลิก",
      "ขับเคลื่อนด้วยไฟล์ JSON 100% — กด Import / Export JSON ปรับแต่งแบรนด์และแคมเปญได้เองโดยไม่ต้องแก้โค้ด HTML",
      "เช็กลิสต์รายเดือนแบบ Interactive สลับเดือน กรองเฟสงาน เพิ่มงานด่วน พร้อมหลอด % ความคืบหน้าและบันทึก Retrospective อัตโนมัติในเบราว์เซอร์",
      "ตาราง Campaign Matrix ค้นหาและกรองสถานะความพร้อมทั้ง 4 โรงงาน + คลังแคปชันและข้อความ LINE OA Auto-Reply กดก๊อปพร้อมโพสต์ใน 1 คลิก",
      "Zero-Install ดับเบิลคลิกเปิดใช้งานได้ทันทีบน Chrome/Edge ไม่มีค่าโฮสต์รายเดือน (แถมสคริปต์ Local Server และ Demo Data ครบชุด)"
    ],
    "techStack": [
      "HTML5 / Vanilla JavaScript (Zero-Build)",
      "Tailwind CSS (CDN) + Google Fonts (Prompt & Sarabun)",
      "JSON-Driven Config + LocalStorage Persistence",
      "Python 3 Optional Local Server (Zero Dependencies)"
    ]
  },
  {
    "sku": "AIOS-TGCHK-01",
    "wave": 3,
    "title": "Telegram Freedom & Finance Checklist Bot",
    "category": "07_AI_OS_AND_AUTOMATION",
    "folderName": "AIOS-TGCHK-01_Telegram_Freedom_Checklist_Bot",
    "zipFile": "AIOS-TGCHK-01_RELEASE_V1.zip",
    "zipSizeKb": 23.03,
    "diyPriceTHB": 590,
    "vipPriceTHB": 1990,
    "targetPages": [
      "/ai-caretaker"
    ],
    "tagline": "บอท Telegram เช็กลิสต์ปุ่มกด + ตัวติดตามอิสรภาพทางการเงิน รันฟรี 24 ชม. บนคลาวด์ แตะติ๊กงาน-บันทึกออมเงินจบในแชทเดียว",
    "shortDescription": "บอทผู้ช่วยส่วนตัวบน Telegram สำหรับสร้างวินัยชีวิตและติดตามเป้าหมายอิสรภาพทางการเงิน แตะปุ่มติ๊กเช็กลิสต์ [⬜]↔[✅] แยก 3 หมวดหมู่ (กิจวัตร/การเงิน/เป้าหมายอิสรภาพ) พร้อมแถบ Freedom Meter บันทึกยอดออมเงินผ่าน /save และแจ้งเตือนตอนเช้าอัตโนมัติ เลือกรันได้ทั้งแบบ Google Apps Script ฟรี 24 ชม. หรือ Python Bot",
    "highlights": [
      "ปุ่มกด Interactive Inline Keyboard บน Telegram แตะติ๊ก [⬜] สลับ [✅] ได้ทันทีพร้อมแถบ Freedom Meter คำนวณ % Real-time",
      "ระบบ Financial Freedom Tracker บันทึกยอดออม/ลงทุนผ่านคำสั่ง /save หรือปุ่มลัด (+100฿/+500฿/+1,000฿) พร้อมติดตามเป้าออมรายเดือนและกองทุนสำรองฉุกเฉิน",
      "ได้ซอร์สโค้ดครบ 2 เวอร์ชัน: Google Apps Script (รันฟรี 24 ชม. บนคลาวด์ไม่ต้องเปิดคอม) และ Python Bot (รันบนคอม/VPS)",
      "ตั้งเวลาส่งแจ้งเตือนเช็กลิสต์ตอนเช้าอัตโนมัติทุกวัน พร้อมระบบล็อกสิทธิ์ Chat ID ส่วนตัวใช้งานได้เฉพาะเจ้าของบัญชี",
      "แถมข้อมูลตัวอย่าง Demo Data (JSON/CSV) และหน้า Interactive HTML Preview ทดลองกดดูหน้าตาบอทได้ทันทีในเบราว์เซอร์"
    ],
    "techStack": [
      "Google Apps Script (Webhook)",
      "Python 3 (Long Polling)",
      "Telegram Bot API (Inline Keyboard)",
      "Script Properties / JSON State"
    ]
  },
  {
    "sku": "AIOS-TGCOP-01",
    "wave": 3,
    "title": "Telegram 2-Way AI Copilot + Memory Listener & Morning Briefing Suite",
    "category": "07_AI_OS_AND_AUTOMATION",
    "folderName": "AIOS-TGCOP-01_Telegram_AI_Copilot_Suite",
    "zipFile": "AIOS-TGCOP-01_RELEASE_V1.zip",
    "zipSizeKb": 34.59,
    "diyPriceTHB": 1290,
    "vipPriceTHB": 3900,
    "targetPages": [
      "/ai-caretaker"
    ],
    "tagline": "เปลี่ยน Telegram เป็นเลขา AI ส่วนตัว 24 ชม. เชื่อมความจำ Second Brain + สรุปตารางเช้า-ค่ำ + เช็กบิลวันเงินเดือนออก ฟรีค่าเซิร์ฟเวอร์ตลอดชีพ!",
    "shortDescription": "ชุดระบบเลขา AI ส่วนตัว 2 ทางบน Telegram ครบวงจร 4 โมดูล เปลี่ยนมือถือให้เป็นศูนย์สั่งการ AI 24 ชม. เชื่อมต่อ Google Gemini 2.5 Flash, Google Calendar, Google Sheets และไฟล์ความจำ Second Brain ในเครื่องคอมพิวเตอร์ พร้อมบอทสรุปงานเช้า-ค่ำและบอทเช็กลิสต์บิลวันเงินเดือนออกแบบปุ่มกดโต้ตอบ ไม่มีค่าเช่าเซิร์ฟเวอร์รายเดือน",
    "highlights": [
      "ครบชุด 4 บอทในแพ็กเดียว: Cloud Copilot 24/7 (GAS), Realtime Memory Listener (Python), Morning & Night Briefing Bot และ Smart Salary & Bill Tracker Bot",
      "ฟรีค่าเซิร์ฟเวอร์ 100% ตลอดชีพ รันบน Google Apps Script ปิดคอมพิวเตอร์ได้จริง รองรับทั้งพิมพ์ข้อความและส่งเสียงพูด (Voice Note) ผ่าน Gemini 2.5 Flash",
      "ระบบ Second Brain 2 ทาง: พิมพ์จดโน้ตด่วน บันทึกรายจ่าย หรือส่งรูป/PDF เข้า Telegram ซิงก์ลง Google Sheets และโฟลเดอร์เครื่องคอมพิวเตอร์ทันที",
      "การ์ดเช็กลิสต์บิลวันเงินเดือนออกแบบ Inline Keyboard กดสลับสถานะจ่ายแล้ว/ยังไม่จ่าย พร้อม LockService ป้องกันกดรัวชนกัน 100%",
      "แถมครบ .env.example, config.example.json, ข้อมูลตัวอย่าง (Demo Data) พร้อมทดสอบ และคู่มือติดตั้งสไตล์บ้านๆ 2 นาทีทำได้จริง"
    ],
    "techStack": [
      "Google Apps Script (GAS)",
      "Python 3.10+ (requests, Multi-Threading)",
      "Telegram Bot API (Webhook & Polling)",
      "Google Gemini 2.5 Flash API",
      "Google Sheets & Google Calendar API"
    ]
  },
  {
    "sku": "AIOS-MEM3-01",
    "wave": 3,
    "title": "AI Chief-of-Staff + 3-Layer Memory Engine & Living Atlas Kit",
    "category": "07_AI_OS_AND_AUTOMATION",
    "folderName": "AIOS-MEM3-01_AI_Chief_of_Staff_Memory_Atlas",
    "zipFile": "AIOS-MEM3-01_RELEASE_V1.zip",
    "zipSizeKb": 50.14,
    "diyPriceTHB": 990,
    "vipPriceTHB": 2990,
    "targetPages": [
      "/ai-caretaker"
    ],
    "tagline": "เปลี่ยนโฟลเดอร์งานธรรมดาให้เป็นสมองที่สองของ AI — เลขาจอมจี้ + คลังความจำ 3 ชั้น + แดชบอร์ดแผนที่งานมีชีวิต ครบจบในชุดเดียว",
    "shortDescription": "ชุดระบบปฏิบัติการความจำกลาง 3 ชั้น + เลขา AI Chief-of-Staff และเว็บแดชบอร์ดแผนที่โฟลเดอร์มีชีวิต (Living Workspace Atlas) ที่เปลี่ยนโฟลเดอร์งานธรรมดาให้กลายเป็นสมองที่สองของ AI ครบชุด พร้อมระบบ Auto-Tidy ย้ายประวัติเก่าแบบไม่ลบข้อมูลและตัวเฝ้าซิงค์อัตโนมัติ รันด้วย Python ล้วนไม่ต้องลงไลบรารีเสริม",
    "highlights": [
      "AI Chief-of-Staff (Executive Interrogator): สแกนปฏิทินและงานค้างอัตโนมัติ ตั้งคำถามจี้เตรียมตัวล่วงหน้า พร้อมร่างข้อความแจ้งทีมและบันทึกการตัดสินใจทันที",
      "3-Layer Memory Compiler: รวมไฟล์ MEMORY.md ทุกระดับชั้น (โฟลเดอร์ย่อย → เสาหลัก → Master Root) สู่ไฟล์เดียวแบบ Zero Data Loss พร้อมส่งให้ ChatGPT / Claude / Gemini อ่านเข้าใจบริบททั้งชีวิตใน 1 วินาที",
      "Living Workspace Atlas Dashboard: เสกแผนที่โครงสร้างโฟลเดอร์พร้อมแผนผัง Mermaid และเว็บแดชบอร์ด Dark-Mode ค้นหา-กรองโปรเจกต์ได้แบบ Real-time",
      "Auto-Tidy Memory Archiver: ตัดเก็บ Log เก่าลงไฟล์ Archive รายปีอัตโนมัติเมื่อไฟล์ความจำเริ่มใหญ่ ป้องกัน Context บวมโดยไม่ลบข้อมูลแม้แต่บรรทัดเดียว",
      "Zero Dependencies + Real-time Watcher: โค้ด Python 3.9+ ล้วนไม่ต้องลง Library เสริม รันทดสอบพร้อม Demo Workspace ได้ทันทีใน 2 นาที และมีตัวเฝ้าซิงค์อัตโนมัติเบื้องหลัง"
    ],
    "techStack": [
      "Python 3.9+ (Stdlib Only)",
      "HTML5 / CSS3 / Vanilla JS Dashboard",
      "Markdown & Mermaid.js",
      "Windows Batch Launcher (.bat)",
      "JSON / .env Config System"
    ]
  },
  {
    "sku": "AIOS-RADAR-01",
    "wave": 3,
    "title": "Weekly YouTube AI Radar + Daily Web Watchdog (17-Point Monitor)",
    "category": "07_AI_OS_AND_AUTOMATION",
    "folderName": "AIOS-RADAR-01_YouTube_Radar_and_Web_Watchdog",
    "zipFile": "AIOS-RADAR-01_RELEASE_V1.zip",
    "zipSizeKb": 26.85,
    "diyPriceTHB": 990,
    "vipPriceTHB": 2990,
    "targetPages": [
      "/ai-caretaker"
    ],
    "tagline": "ยามเฝ้าเว็บ 17 จุด + เรดาร์คลิป AI ฟรี + แดชบอร์ดนับถอยหลังเดดไลน์ ครบจบในชุดเดียว ไม่ต้องลงไลบรารีเสริม!",
    "shortDescription": "ชุดระบบเรดาร์เฝ้าระวังอัตโนมัติ 3-in-1 สำหรับคนทำเว็บและสาย AI ประกอบด้วย Daily Web Watchdog เฝ้าเว็บและ API ครบ 17 จุดพร้อมแจ้งเตือน Telegram, Weekly YouTube AI Radar ดึงคลิปใหม่พร้อมลิงก์ GitHub ฟรีผ่าน RSS ไม่ต้องใช้ API Key และ Master Deadline Scanner สแกนกำหนดส่งงานภาษาไทยออกเป็นหน้าเว็บ Countdown Dashboard ใช้งานได้ทันทีด้วย Python มาตรฐาน 100% ไม่ต้องลงไลบรารีเสริม",
    "highlights": [
      "ยามเฝ้าเว็บ 17+ จุดพร้อมกันแบบ Multi-Thread วัดเวลาตอบสนอง (ms) แจ้งเตือนเว็บล่มหรือโหลดช้าทันทีผ่าน Telegram ฟรี",
      "เรดาร์ดึงคลิปใหม่สาย AI/Tech จากช่อง YouTube ที่เลือกผ่าน RSS Feed ฟรี 100% ไม่ต้องขอ API Key พร้อมดึงลิงก์ GitHub/n8n อัตโนมัติ",
      "ระบบสแกนเดดไลน์จากไฟล์ Markdown รองรับวันที่ภาษาไทย (พ.ศ.) และ ISO ปั้นหน้าเว็บ Countdown Dashboard โหมดมืดสุดสวย",
      "Zero External Dependencies ใช้ Python มาตรฐาน 100% ไม่ต้อง pip install ไลบรารีเสริม รันได้ทั้ง Windows, macOS และ Linux",
      "แถม Demo Data และคำสั่งรัน 1-Click (--demo) ทดลองใช้งานได้ทันทีภายใน 2 นาที พร้อมไฟล์ config.json และ .env.example ภาษาไทยครบชุด"
    ],
    "techStack": [
      "Python 3.8+ (Zero External Dependencies / Stdlib Only)",
      "YouTube Atom RSS Feed & XML Parser",
      "Concurrent ThreadPoolExecutor HTTP/SSL Monitor",
      "Telegram Bot API (Webhook-Free Push Alerts)",
      "Interactive HTML5 / CSS3 Dark-Mode Countdown Dashboard"
    ]
  },
  {
    "sku": "AIOS-SYNC-01",
    "wave": 3,
    "title": "Multi-Device AI Workspace Sync & Sidebar Organizer Engine",
    "category": "07_AI_OS_AND_AUTOMATION",
    "folderName": "AIOS-SYNC-01_Multi_Device_Workspace_Sync",
    "zipFile": "AIOS-SYNC-01_RELEASE_V1.zip",
    "zipSizeKb": 47.84,
    "diyPriceTHB": 790,
    "vipPriceTHB": 2490,
    "targetPages": [
      "/ai-caretaker"
    ],
    "tagline": "ซิงก์ AI Workspace ข้ามหลายเครื่อง + จัดระเบียบแถบซ้ายและเช็กแชทลืมเซฟในคลิกเดียว ปลอดภัย 100% ไม่ทับงานใหม่",
    "shortDescription": "ชุดเครื่องมือซิงก์ AI Workspace ข้ามหลายเครื่องและจัดระเบียบแถบซ้ายแบบปลอดภัย 100% (Python + PowerShell + 10 ปุ่มลัด BAT) รองรับ Auto-PULL/PUSH ไฟล์ตั้งค่า, สแกนแชทที่ลืมบันทึกลง MEMORY.md, ติดแท็กเครื่องและเรียงโปรเจกต์ล่าสุดขึ้นบนสุด พร้อมระบบสำรอง Snapshot และกู้คืนในคลิกเดียว",
    "highlights": [
      "Config-Only Safe Push/Pull Sync Engine ซิงก์ config.json และ mcp_config.json ข้ามหลายเครื่องผ่าน OneDrive/Google Drive พร้อมระบบบล็อกขณะโปรแกรมเปิดอยู่และสำรอง Snapshot อัตโนมัติทุกครั้งก่อนดึง",
      "Smart Auto-Sync Launcher (Auto-PULL → เปิดโปรแกรม → ปิดแล้ว Auto-PUSH ทันที) พร้อมตัวตั้งค่าเครื่องคู่แฝด 1-Click Twin Machine Setup สร้างไอคอน Desktop ใน 10 วินาที",
      "Unsaved Chat Checker (Python + SQLite) สแกนแชทย้อนหลัง 30 วัน ชี้เป้าทันทีว่าแชทไหนยังไม่ได้บันทึกลง MEMORY.md พร้อมออกรายงาน Markdown ให้ส่งต่อ AI สรุปได้ทันที",
      "Sidebar Organizer Suite ครบชุด: ติดแท็กสัญลักษณ์เครื่องตามกฎใน config.json, เรียงโปรเจกต์ที่เพิ่งคุยขึ้นบนสุด, ย้ายโปรเจกต์ร้างเกิน 30 วันเข้า Archive (ไม่ลบไฟล์งานจริง), กู้คืน 1-Click และ Fresh Start Clean UI",
      "Top 15 Cross-Device Project Analytics รวมพาธที่ชี้ไปยัง Workspace เดียวกันจาก Desktop/Laptop/Office เป็นชื่อเดียว พร้อมชุด Demo Data + คู่มือติดตั้ง 2 นาที ทดสอบรันได้ทันทีโดยไม่ต้องลง pip package เพิ่ม"
    ],
    "techStack": [
      "Python 3 (Standard Library / SQLite3)",
      "PowerShell 5.1+",
      "Windows Batch (.bat) 1-Click Launchers",
      "JSON / .env Config-Driven Architecture",
      "OneDrive / Google Drive / Dropbox Cloud Vault"
    ]
  },
  {
    "sku": "PRO-LINEW-01",
    "wave": 4,
    "title": "LINE Group Watcher Daemon & Real-Time Summary Portal (Windows)",
    "category": "07_AI_OS_AND_AUTOMATION",
    "folderName": "PRO-LINEW-01_LINE_Group_Watcher_Daemon",
    "zipFile": "PRO-LINEW-01_RELEASE_V1.zip",
    "zipSizeKb": 26.17,
    "diyPriceTHB": 1490,
    "vipPriceTHB": 4900,
    "targetPages": [
      "/ai-caretaker",
      "/saas"
    ],
    "tagline": "เลิกไล่อ่านแชตกลุ่ม LINE วันละร้อยข้อความ! ปล่อยให้ผู้ช่วย Windows Read-Only คัดเฉพาะเรื่องด่วนและเดดไลน์ขึ้นจอสดๆ แบบไม่เสี่ยงโดนแบน",
    "shortDescription": "ระบบเฝ้าดูและคัดกรองข้อความจากกลุ่ม LINE PC บน Windows แบบอัตโนมัติ (Read-Only 100%) ดักจับเฉพาะเรื่องด่วน คำสั่ง และเดดไลน์ พร้อมตัดสติกเกอร์และข้อความทักทายทิ้งอัตโนมัติ แสดงผลผ่านหน้าเว็บพอร์ทัลสรุปผลแบบเรียลไทม์ที่มีปุ่มสรุปรายงานประจำวัน ส่งออก CSV และเพิ่มลง Google Calendar ในคลิกเดียว",
    "highlights": [
      "ทำงานแบบ Read-Only 100% ผ่าน Windows Notification Listener API ไม่ต้องดึงบอตเข้ากลุ่ม ไม่แก้แอป LINE และไม่เสี่ยงโดนแบนบัญชี",
      "คัดแยกข้อความอัจฉริยะ 4 หมวดหมู่ (เรื่องด่วน / ประกาศองค์กร / ทั่วไป / กรองสติกเกอร์และสวัสดีตอนเช้าทิ้งอัตโนมัติ) ลดขยะแชตได้กว่า 80%",
      "มาพร้อม Real-Time Summary Portal บนเว็บเบราว์เซอร์ (Built-in Local HTTP Server) อัปเดตสดทุก 3 วินาที ค้นหาข้อความ กดส่งออก CSV และเพิ่มนัดหมายลง Google Calendar ได้ใน 1 คลิก",
      "ปุ่มสรุปรายงานประจำวัน (Daily Executive Briefing) รวบรวมเฉพาะเรื่องด่วนและประกาศสำคัญให้คัดลอกส่งต่อผู้บริหารหรือทีมงานได้ทันที",
      "ติดตั้งง่ายใน 2 นาที ใช้ Python Standard Library ล้วน 100% ไม่ต้องลง Library เสริม พร้อมโหมด Demo Data ทดสอบได้ทันทีในคลิกเดียว"
    ],
    "techStack": [
      "Python 3.8+ (Standard Library Only)",
      "PowerShell WinRT (UserNotificationListener API)",
      "HTML5 / CSS3 / Vanilla JS Real-Time Portal",
      "Windows Batch 1-Click Launcher",
      "JSON & CSV Local Storage"
    ]
  },
  {
    "sku": "PRO-SUNO-01",
    "wave": 4,
    "title": "Suno AI Browser Automation Bot (Playwright Batch Music Generator)",
    "category": "07_AI_OS_AND_AUTOMATION",
    "folderName": "PRO-SUNO-01_Suno_AI_Browser_Automation_Bot",
    "zipFile": "PRO-SUNO-01_RELEASE_V1.zip",
    "zipSizeKb": 24.36,
    "diyPriceTHB": 1290,
    "vipPriceTHB": 3900,
    "targetPages": [
      "/music-store",
      "/ai-caretaker"
    ],
    "tagline": "เปลี่ยนงานก๊อปวางทำเพลง Suno ทีละเพลง เป็นระบบรันคิวยกอัลบั้มอัตโนมัติในคลิกเดียว",
    "shortDescription": "บอทช่วยทุ่นแรงกรอกข้อมูลและสร้างเพลงบน Suno AI แบบยกชุด (Batch Music Generator) ด้วย Playwright + Chrome Profile แยกเฉพาะ อ่านคิวเนื้อเพลง สไตล์ และชื่อเพลงจาก songs.json กรอกครบทุกช่องอัตโนมัติ พร้อมโหมดยืนยันก่อนเสียเครดิตและแถมแผงเมนูลอย 1-Click สำหรับ Chrome Console เหมาะสำหรับสายทำเพลง YouTube และสตูดิโอส่วนตัว",
    "highlights": [
      "รันคิวสร้างเพลงบน Suno AI แบบ Batch Queue อัตโนมัติจากไฟล์ songs.json ได้ทั้งทีละเพลง เลือกหลายเพลง หรือรันยกอัลบั้ม",
      "ใช้ Chrome Persistent Profile แยกเฉพาะ ล็อกอิน Suno ครั้งเดียวจำ Session ยาวๆ ไม่ต้องกรอกรหัสผ่านซ้ำ",
      "กรอกครบทุกช่องอัตโนมัติ (Lyrics, Styles, Song Title, Exclude Styles) พร้อมเปิดโหมด Custom/Advanced และ More Options ให้อัตโนมัติ",
      "แถมฟรีโหมดโบนัส 1-Click Floating Console Panel (suno_browser_inject.js) พร้อมสคริปต์แปลง songs.json ของคุณเป็นเมนูลอยในเบราว์เซอร์ทันที",
      "ระบบตรวจสอบความถูกต้อง songs.json (npm run validate), บันทึก Run Log อัตโนมัติ และโหมดยืนยันก่อนกด Create เพื่อคุมเครดิตอย่างปลอดภัย"
    ],
    "techStack": [
      "Node.js 18+",
      "Playwright",
      "Chrome Persistent Profile",
      "JSON / CSV Queue",
      "Browser Console Quick-Inject (JS)",
      "Windows 1-Click .bat Launcher"
    ]
  },
  {
    "sku": "PRO-VID-01",
    "wave": 4,
    "title": "Automated Video & MV Studio Pipeline (FFmpeg + Playwright + HarfBuzz)",
    "category": "07_AI_OS_AND_AUTOMATION",
    "folderName": "PRO-VID-01_Automated_Video_MV_Studio_Pipeline",
    "zipFile": "PRO-VID-01_RELEASE_V1.zip",
    "zipSizeKb": 39.14,
    "diyPriceTHB": 1990,
    "vipPriceTHB": 5900,
    "targetPages": [
      "/saas",
      "/ai-caretaker"
    ],
    "tagline": "โรงงานผลิตวิดีโอและ MV อัตโนมัติ ซับไทย HarfBuzz ไร้สระลอย 100% ปาดสีคาราโอเกะ + ตัด 16:9 & 9:16 จบในคำสั่งเดียว",
    "shortDescription": "ชุดโรงงานผลิตวิดีโอสื่อการสอนและ MV อัตโนมัติครบวงจรด้วย Python + FFmpeg + Playwright + HarfBuzz จบปัญหาสระลอยภาษาไทย 100% พร้อมระบบซิงก์ซับตามจังหวะ BPM (Beat-Grid / Whisper), ปาดสีคาราโอเกะ, ปรับความดังเสียง -14 LUFS, ตัดทีเซอร์ท่อนฮุค 9:16, อัดเดโมเว็บแอป และพากย์เสียง AI ในคำสั่งเดียว",
    "highlights": [
      "เรนเดอร์ซับไตเติลภาษาไทยไร้สระลอย 100% ด้วย HarfBuzz (Chromium Headless PNG Sprite) รองรับทั้งซับนิ่งและปาดสีคาราโอเกะซ้ายไปขวาแบบเรียลไทม์",
      "ผลิตครบทั้งแนวนอน 16:9 (YouTube) และแนวตั้ง 9:16 (TikTok / Reels / Shorts) พร้อมตัดทีเซอร์ท่อนฮุค 15–30 วินาทีอัตโนมัติในคำสั่งเดียว",
      "Beat-Grid & Faster-Whisper SRT Engine ซิงก์ซับตรงห้องเพลงตาม BPM โดยไม่ต้องง้อ GPU หรือจับคู่คำร้อง 100% Parity ไร้คำสะกดเพี้ยน",
      "Broadcast Audio Mastering (-14 LUFS, True Peak <= -1.0 dBTP) พร้อมสร้างไฟล์ MP3 320 kbps และแทร็กช้า 85% สำหรับฝึกซ้อม/สอนเด็ก",
      "Playwright Web Demo Recorder อัดเดโมเว็บแอปพร้อมเคอร์เซอร์คลิกอัตโนมัติ + ระบบพากย์เสียง AI (Gemini TTS / Edge TTS) พร้อมแคช SHA-256 และ Demo Data ทดสอบได้ทันที"
    ],
    "techStack": [
      "Python 3.10+",
      "FFmpeg & FFprobe",
      "Playwright Chromium",
      "HarfBuzz Thai Shaping",
      "Pillow (PIL)",
      "Faster-Whisper (Optional)",
      "Gemini TTS / Edge TTS"
    ]
  },
  {
    "sku": "PRO-OMNI-01",
    "wave": 4,
    "title": "Omnichannel 24/7 AI Sales Brain + 5-Layer SlipOK Auto-Delivery Engine",
    "category": "07_AI_OS_AND_AUTOMATION",
    "folderName": "PRO-OMNI-01_Omnichannel_AI_Sales_and_SlipOK_Engine",
    "zipFile": "PRO-OMNI-01_RELEASE_V1.zip",
    "zipSizeKb": 42.26,
    "diyPriceTHB": 3900,
    "vipPriceTHB": 12900,
    "targetPages": [
      "/saas",
      "/ai-caretaker",
      "/services"
    ],
    "tagline": "ปิดการขาย 24 ชม. ครบทุกแชต ตรวจสลิปตรงธนาคาร 5 ชั้น ส่งไฟล์อัตโนมัติใน 3 วินาที!",
    "shortDescription": "ชุดสถาปัตยกรรมเรือธงระดับโปรดักชันที่รวมพนักงานขาย AI 24 ชม. (Facebook, IG, YouTube, LINE OA, TikTok) เข้ากับเครื่องยนต์ตรวจสลิปตรงธนาคาร 5 ชั้น (SlipOK + Supabase Atomic Lock) และระบบส่งมอบไฟล์ดิจิทัลลงลายเซ็น HMAC-SHA256 อัตโนมัติภายใน 3 วินาที พร้อมคู่มือ Deploy บน Next.js และ Render.com",
    "highlights": [
      "เฝ้ากล่องข้อความ Facebook Messenger, Instagram Direct และคอมเมนต์ YouTube ตลอด 24 ชม. พร้อม Webhook LINE OA & TikTok และ Render Keep-Alive ในตัว",
      "สมองขาย AI ขับเคลื่อนด้วย Google Gemini อ่านแคตตาล็อก JSON กลางแบบ Single Source of Truth แยกเจตนาลูกค้าและสร้าง QR พร้อมเพย์อัตโนมัติ (มี Rule Engine Fallback)",
      "ระบบตรวจสลิปตรงธนาคาร 5 ชั้น Fail-Closed (Pending Order Guard + Magic-Byte + SlipOK API + Defense-in-Depth + Atomic Supabase PostgreSQL Lock กันสลิปซ้ำข้ามแพลตฟอร์ม 100%)",
      "ระบบส่งมอบไฟล์ดิจิทัลอัตโนมัติ Instant Delivery Vault ลงลายเซ็นดิจิทัล HMAC-SHA256 มีวันหมดอายุ พร้อมแจ้งเตือนรูปสลิปเข้า Telegram เจ้าของร้านทันที",
      "ครบชุดพร้อมขึ้นโปรดักชัน: โค้ด TypeScript/ESM สะอาด 100%, สคริปต์ SQL Supabase, Render Blueprint, ไฟล์ตัวอย่าง Demo Data และคู่มือติดตั้งฉบับ 2 นาทีภาษาไทย"
    ],
    "techStack": [
      "Node.js 20+ (ESM)",
      "TypeScript / Next.js API Routes",
      "Google Gemini API (Structured JSON + Vision Fallback)",
      "SlipOK Bank-Verified API + EMVCo PromptPay QR",
      "Supabase PostgreSQL (Atomic PRIMARY KEY + RLS)",
      "Meta Graph API v21.0 & YouTube Data API v3",
      "Telegram Bot API & Render Cloud Blueprint"
    ]
  },
  {
    "sku": "PRO-QUANT-01",
    "wave": 4,
    "title": "Sports Quantitative Data Analytics & Swarm Paper-Trading Engine (30 โมดูล)",
    "category": "07_AI_OS_AND_AUTOMATION",
    "folderName": "PRO-QUANT-01_Sports_Quant_Analytics_Engine",
    "zipFile": "PRO-QUANT-01_RELEASE_V1.zip",
    "zipSizeKb": 178.23,
    "diyPriceTHB": 4900,
    "vipPriceTHB": 14900,
    "targetPages": [
      "/saas",
      "/services"
    ],
    "tagline": "ชุดเครื่องมือวิศวกรรมข้อมูลกีฬาเชิงปริมาณ 30+ โมดูล พร้อม Swarm Intelligence และพอร์ตจำลอง Paper-Trading ครบจบในแพ็กเดียว",
    "shortDescription": "ชุดซอร์สโค้ด Flagship สำหรับงานวิศวกรรมข้อมูลและวิเคราะห์สถิติกีฬาเชิงปริมาณ (Quantitative Sports Data Analytics & Paper-Trading Engine) ครบ 36+ โมดูล Python + Google Apps Script Hub มาพร้อมระบบ Federated Swarm Intelligence, Anomaly Scanner, พอร์ตจำลอง Paper-Trading/Backtesting, แจ้งเตือน Telegram และซิงค์ Google Sheets อัตโนมัติ สำหรับการศึกษาและวิจัย Data Science เท่านั้น",
    "highlights": [
      "สถาปัตยกรรม Modular Python 36+ โมดูล ครอบคลุม Data Ingestion, Context Blueprint, Anomaly Scanner และ 15+ โมเดลวิเคราะห์สถิติกีฬาเชิงปริมาณ",
      "ระบบ Federated Swarm Intelligence & Auto-Optimizer ปรับจูนเกณฑ์คะแนนและกรองลีกอัตโนมัติจากผลการทดสอบย้อนหลัง (Backtesting)",
      "Paper-Trading Simulator & Portfolio Auditor คำนวณ Virtual Equity Curve, Win Rate, ROI และ Max Drawdown โดยไม่ใช้เงินจริง (เพื่อการศึกษาและวิจัยเท่านั้น)",
      "เชื่อมต่อ Google Sheets Cloud Dashboard (พร้อมโค้ด Google Apps Script Hub) และแจ้งเตือนสัญญาณวิเคราะห์แบบเรียลไทม์ผ่าน Telegram Bot",
      "พร้อมสคริปต์ Offline Demo Runner + ข้อมูลจำลองสังเคราะห์ ทดสอบรันได้ทันทีใน 30 วินาทีโดยไม่ต้องใส่ API Key และรองรับ Deploy 24 ชม. บน Render.com"
    ],
    "techStack": [
      "Python 3.10+",
      "Requests / REST API",
      "Federated Swarm Calibration",
      "Paper-Trading & Backtesting Engine",
      "Google Apps Script & Sheets Webhook",
      "Telegram Bot API",
      "Render.com / GitHub Actions"
    ]
  }
];
