export type System20Group = "school" | "ai-os" | "automation";

export interface System20Product {
  sku: string;
  wave: number;
  group: System20Group;
  groupLabel: string;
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
  filesInZip: string[];
  quickstartExcerpt: string;
}

export const LINE_OA_ID = "@deu6776s";

export function buildLineOrderUrl(
  item: System20Product,
  tier: "DIY" | "VIP"
): string {
  const price = tier === "DIY" ? item.diyPriceTHB : item.vipPriceTHB;
  if (tier === "DIY" && price === 0) {
    const freeMsg = `🎁 ขอรับของขวัญปีใหม่ฟรี 0 บาท [${item.sku}] ${item.title} (ซอร์สโค้ด+คู่มือติดตั้ง 2 นาที) ครับ`;
    return `https://line.me/R/oaMessage/${LINE_OA_ID}/?${encodeURIComponent(freeMsg)}`;
  }
  const tierLabel =
    tier === "DIY"
      ? "แพ็กเกจ DIY (ซอร์สโค้ด+คู่มือ 2 นาที)"
      : "แพ็กเกจ VIP Setup (ติดตั้งพร้อมใช้งาน 100%)";
  const msg = `สนใจสั่งซื้อ [${item.sku}] ${item.title} — ${tierLabel} ราคา ${price.toLocaleString("th-TH")} บาทครับ`;
  return `https://line.me/R/oaMessage/${LINE_OA_ID}/?${encodeURIComponent(msg)}`;
}

export function getSystem20BySku(sku: string): System20Product | undefined {
  const normalized = decodeURIComponent(sku || "").trim().toUpperCase();
  return SYSTEMS_20_CATALOG.find((item) => item.sku.toUpperCase() === normalized);
}

export const SYSTEMS_20_CATALOG: System20Product[] = [
  {
    "sku": "DEV-CSS3D-01",
    "wave": 1,
    "group": "automation",
    "groupLabel": "E-Commerce, Creative & Pro Engines",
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_products.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_showcase_preview.html",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/components/Book3DMockup.tsx",
      "src/components/CyberBlueprintMockup.tsx",
      "src/components/CyberSentinelOrbMockup.tsx",
      "src/components/CyberVaultCrateMockup.tsx",
      "src/components/DvdCaseMockup.tsx",
      "src/components/GoldenTicketMockup.tsx",
      "src/components/LineOrderModal.tsx",
      "src/components/StudentCardMockup.tsx",
      "src/components/VinylRecordMockup.tsx",
      "src/config/brand.ts",
      "src/demo/ShowcaseGallery.tsx",
      "src/index.ts",
      "src/package.json",
      "src/utils/cn.ts"
    ],
    "quickstartExcerpt": "# 🚀 คู่มือติดตั้งฉบับ 2 นาที — Pure CSS 3D Product Mockup Library\n**รหัสสินค้า:** `DEV-CSS3D-01` | **โดย AiAon Tech** (`www.aiaon.tech`)\n\n> สไตล์บ้านๆ เข้าใจง่าย ทำตามได้จริง 100% — ไม่ต้องลง Three.js ไม่ต้องปวดหัวกับ WebGL โหลดไว 60fps บนมือถือและคอมทุกเครื่อง!\n\n---\n\n## 📦 1. ชุดนี้ทำอะไรได้บ้าง? (ของที่ได้ทั้งหมดในแพ็ก)\nชุดคอมโพเนนต์ **React + TypeScript + Tailwind CSS** แบบ Pure CSS 3D จำนวน **8 โมเดล** พร้อม **Desktop LINE Fallback Modal** ที่ช่วยแก้ปัญหาลูกค้าบนคอมพิวเตอร์กดลิงก์ LINE แล้วเด้งไปหน้าเว็บว่างๆ ให้เปลี่ยนเป็นหน้าต่างสแกน QR + ปุ่มคัดลอกข้อความสั่งซื้อในคลิกเดียว!\n\n| ลำดับ | ชื่อคอมโพเนนต์ | เหมาะสำหรับขายสินค้าแบบไหน | ลูกเล่น 3D |\n| :---: | :--- | :--- | :--- |\n| **01** | `CyberVaultCrateMockup` | แพ็กเกจเหมา (Bundle / Lifetime Vault) | ชี้เมาส์แล้วฝาไฮดรอลิกเปิด + แสงพุ่งจากในกล่อง |\n| **02** | `Book3DMockup` | อีบุ๊ก / คู่มือ PDF / คอร์สเอกสาร | หนังสือปกแข็ง 3D มีสันหนังสือ + E-Reader โชว์หน้าใน |\n| **03** | `DvdCaseMockup` | ซอฟต์แวร์ / สคริปต์ / เว็บแอป | กล่องอะคริลิก 3D คลิกดึงแผ่นดิสก์โฮโลแกรมออกได้ |\n| **04** | `VinylRecordMockup` | แพ็กเพลง / Sound FX / พอดแคสต์ | แผ่นเสียงไวนิลร่องละเอียด + ปุ่มหมุนแผ่น + แถบเสียง |\n| **05** | `GoldenTicketMockup` | บัตร VIP / คอร์สติว / ตั๋วสัมมนา | บัตรทองคำ 3D รอยปรุฉีก + แสงสะท้อนโฮโลแกรม |\n| **06** | `CyberBlueprintMockup` | บริการรับทำระบบ / SaaS Architecture | การ์ดพิมพ์เขียวสไตล์สว่าง โชว์ผังการเชื่อมต่อระบบ |"
  },
  {
    "sku": "SCH-WPA-01",
    "wave": 1,
    "group": "school",
    "groupLabel": "ระบบโรงเรียน การสอน & งานบริหาร",
    "title": "เว็บพอร์ตนำเสนอประเมิน ว.PA สำเร็จรูป (แก้ข้อมูลง่าย ไม่ต้องเขียนโค้ด)",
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_teacher_music.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_teacher_science.json",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/app.js",
      "src/assets/photos/README.txt",
      "src/config.js",
      "src/index.html",
      "src/styles.css"
    ],
    "quickstartExcerpt": "# 🚀 คู่มือติดตั้งและใช้งานใน 2 นาที (Quickstart Guide)\n## Interactive ว.PA Web Presentation Deck (สไลด์ประเมิน ว.PA สำเร็จรูป แก้ข้อมูลง่าย ไม่ต้องเขียนโค้ด)\n**รหัสสินค้า (SKU):** `SCH-WPA-01` | **โดย:** AiAon Tech ([www.aiaon.tech](https://www.aiaon.tech))\n\n---\n\n## 🎯 ระบบนี้ทำอะไรได้บ้าง?\nเปลี่ยนการนำเสนอประเมิน **ว.PA (ข้อตกลงในการพัฒนางาน)** จากสไลด์ PowerPoint แบบเดิมๆ ที่มักฟอนต์เพี้ยนเมื่อเปิดข้ามเครื่อง ให้กลายเป็น **เว็บสไลด์พรีเซนเทชันระดับมืออาชีพ 12 หน้า** ที่เปิดได้ทันทีบน Chrome / Edge / Safari ทุกรุ่น โดยไม่ต้องลงโปรแกรมเพิ่ม!\n\n### จุดเด่นที่ครูไทยชอบมาก\n- ✅ **โครงสร้างครบตามเกณฑ์ ก.ค.ศ. 12 สไลด์:** หน้าปก, ข้อมูลและชั่วโมงสอน, งานสนับสนุน, ตอนที่ 1 (Active Learning + ดูแลช่วยเหลือ/PLC), ตอนที่ 2 (ภาพรวมประเด็นท้าทาย, 5 ขั้นตอน, ผลลัพธ์เชิงปริมาณ/คุณภาพ), ภาพบรรยากาศ 4 ช่อง, บทสรุป และหน้าขอบคุณ\n- 🎨 **เปลี่ยนโทนสีประจำโรงเรียนใน 1 คลิก:** มีให้เลือก 4 ธีมยอดนิยม (ฟ้า-แดง, น้ำเงิน-ทอง, เขียว-เหลือง, ม่วง-ชมพู)\n- 🎙️ **มีสคริปต์พูด + นาฬิกาจับเวลา 15 นาทีในตัว:** กดปุ่ม `N` เพื่อดูโพยพูดและคุมเวลาไม่ให้เกินเกณฑ์กรรมการ\n- ⊞ **กระโดดข้ามสไลด์ได้ทันที:** กดปุ่ม `O` ดูภาพรวมทั้ง 12 หน้า เวลากรรมการย้อนถามข้อไหน กดเปิดได้เลย\n- 🖨️ **ส่งออก PDF 16:9 สวยเป๊ะ 1 สไลด์ต่อหน้า:** กดปุ่ม `🖨️ PDF` แล้วเลือก Save as PDF ส่งให้กรรมการล่วงหน้าได้ทันที\n- ⚙️ **แก้ข้อมูลผ่านหน้าเว็บหรือไฟล์เดียวจบ:** ไม่ต้องเขียนโค้ด HTML เอง แค่แก้ไฟล์ `src/config.js` หรือกดปุ่ม `⚙️ แก้ไข / JSON` บนหน้าเว็บ\n\n---\n\n## 📋 สิ่งที่ต้องเตรียม (Prerequisites)"
  },
  {
    "sku": "SCH-GEAR-01",
    "wave": 1,
    "group": "school",
    "groupLabel": "ระบบโรงเรียน การสอน & งานบริหาร",
    "title": "ระบบยืม-คืนคลังอุปกรณ์โรงเรียน (โสตฯ/วิทย์/ดนตรี/กีฬา) สแกน QR ถ่ายรูปอัตโนมัติ",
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/01_ทะเบียนอุปกรณ์_demo.csv",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/02_รายชื่อสมาชิก_demo.csv",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/03_ประวัติการยืมคืน_demo.csv",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_inventory.json",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/Code.gs",
      "src/Index.html"
    ],
    "quickstartExcerpt": "# 📖 คู่มือติดตั้งใน 2 นาที — ระบบยืม-คืนคลังอุปกรณ์โรงเรียน (โสตฯ/วิทย์/ดนตรี/กีฬา) สแกน QR ถ่ายรูปอัตโนมัติ\n\n> **SKU:** `SCH-GEAR-01` | **โดย AiAon Tech** (`www.aiaon.tech`)\n> **สไตล์บ้านๆ เข้าใจง่าย ทำตามได้จริง 100% — ไม่ต้องเช่าโฮสติ้ง ไม่เสียรายเดือนตลอดชีพ!**\n\n---\n\n## 🎯 ระบบนี้ทำอะไรได้บ้าง?\n\nเปลี่ยน **Google Sheets ธรรมดา** ให้กลายเป็น **เว็บแอปยืม-คืนเครื่องดนตรีและอุปกรณ์ห้องซ้อมระดับมืออาชีพ** ที่เปิดใช้งานได้ทันทีบนมือถือของนักเรียนและคุณครู:\n\n1. **เช็กสถานะ Real-time ทันที** — รู้เลยว่าชิ้นไหน 🟢 ว่างพร้อมยืม / 🔴 กำลังถูกยืม (ใครยืมไปกี่ชั่วโมงแล้ว) / ⚠️ ส่งซ่อม\n2. **สแกน QR Code & ระบบตะกร้ายืมหลายชิ้น (Cart Batch Checkout)** — เปิดกล้องมือถือสแกนสติกเกอร์ติดเครื่องดนตรีต่อเนื่อง ยืมทีเดียวหลายชิ้น (เช่น กีตาร์ + สายแจ็ค + แอมป์) และกดคืนพร้อมกันในคลิกเดียว\n3. **จับเวลายืม-คืนอัตโนมัติ** — บันทึกวัน-เวลายืม และคำนวณระยะเวลาที่ยืมไป (วัน / ชั่วโมง / นาที) ลงประวัติให้อัตโนมัติ\n4. **คำมั่นสัญญาก่อนกดยืม (Pledge Agreement)** — บังคับให้นักเรียนติ๊กยอมรับข้อตกลงดูแลทรัพย์สินโรงเรียนก่อนกดยืนยัน ลดปัญหาเครื่องพังแล้วไม่รู้ใครทำ\n5. **โหมดแอดมินสำหรับคุณครู (Admin Mode)** — ถ่ายรูปเครื่องดนตรีจากมือถือ บีบอัดภาพและอัปโหลดเก็บเข้า Google Drive อัตโนมัติ พร้อมเพิ่ม/แก้ไขอุปกรณ์ คู่มือการใช้งาน และวิธีดูแลรักษาได้จากหน้าเว็บเลย\n6. **รองรับทั้งสมาชิกวงดนตรี & นักเรียนทั่วไป** — นักเรียนนอกวงสามารถเลือกโหมด \"นักเรียนทั่วไป\" เพื่อกรอกชื่อ ชั้น ห้อง เบอร์โทร และครูที่ปรึกษาได้\n7. **แจ้งเตือนผ่าน Telegram อัตโนมัติ (ทางเลือก)** — ใส่ Bot Token ปุ๊บ เด้งเตือนเข้ากลุ่มคุณครูทันทีที่มีการยืม-คืน"
  },
  {
    "sku": "SCH-MQUEST-01",
    "wave": 1,
    "group": "school",
    "groupLabel": "ระบบโรงเรียน การสอน & งานบริหาร",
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_music_quest_scores.csv",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_singing_form_responses.csv",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_students_db.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_students_roster.csv",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/01_music_quest_webapp/Code.gs",
      "src/01_music_quest_webapp/Index.html",
      "src/02_singing_exam_queue_scoring/Code.gs",
      "src/02_singing_exam_queue_scoring/Index.html"
    ],
    "quickstartExcerpt": "# 🎵 คู่มือติดตั้งภายใน 2 นาที (Quickstart Guide)\n## SCH-MQUEST-01: Music Quest WebApp & ระบบจองคิวสอบปฏิบัติดนตรี\n> **โดย AiAon Tech** (`www.aiaon.tech`) — สไตล์บ้านๆ เข้าใจง่าย ทำได้จริง ไม่ต้องเช่าเซิร์ฟเวอร์!\n\n---\n\n## 🌟 ชุดนี้ได้อะไรบ้าง? (2 ระบบใหญ่ในแพ็กเดียว)\n\nแพ็กนี้รวม **2 เว็บแอปพลิเคชันห้องเรียนดนตรียุคใหม่** ที่รันฟรี 100% บน **Google Apps Script + Google Sheets** ไม่มีค่ารายเดือน:\n\n1. **🎮 Module 1: Music Quest WebApp** (`src/01_music_quest_webapp/`)\n   - เปลี่ยนงานเก็บคะแนนและสไลด์การสอนให้เป็น **เกมผจญภัย 6 ด่าน (Gamified Classroom)**\n   - นักเรียนล็อกอินด้วย **รหัสนักเรียน + เบอร์โทรส่วนตัว** เพื่อดูคะแนนสดจาก Google Sheets และปลดล็อกด่านอัตโนมัติ\n   - มีระบบไฟสีเขียว (ส่งแล้ว/มีคะแนน) vs กรอบสีแดงเรืองแสง (ยังค้างส่ง) พร้อมใบประกาศนียบัตรดิจิทัลเมื่อจบภารกิจ\n2. **🎤 Module 2: ระบบจองคิวสอบปฏิบัติดนตรี & ให้คะแนนสด (Audition & Live Scoring)** (`src/02_singing_exam_queue_scoring/`)\n   - **หน้าจองคิว:** นักเรียนเลือกคิวสอบเอง หรือให้ครูกด **ซิงก์จาก Google Form ในคลิกเดียว** (เรียงคิวตามเวลาส่งฟอร์มอัตโนมัติ)\n   - **จอเวที Stage On-Air (ฉายโปรเจกเตอร์):** โชว์ชื่อผู้สอบปัจจุบัน คิวถัดไป นาฬิกานับถอยหลัง 2:30 นาที และ **เครื่องเล่น YouTube Backing Track ฝังบนเวที** กดปุ่มเดียวเพลงเล่นพร้อมจับเวลา!\n   - **iPad Scoring Pad (โหมดครู):** กดให้คะแนนรายเกณฑ์ (ทำนอง 5 / จังหวะ 5 / เนื้อร้อง 5 / อารมณ์เพลง 5 / โบนัส 1) รวมคะแนน-ตัดเกรด-ส่งเข้า Google Sheets ทันที พร้อมส่งออกไฟล์ CSV และสั่งพิมพ์ใบคะแนนได้"
  },
  {
    "sku": "SCH-HUB-01",
    "wave": 1,
    "group": "school",
    "groupLabel": "ระบบโรงเรียน การสอน & งานบริหาร",
    "title": "เว็บศูนย์รวมงานโรงเรียนและคลังความรู้ครู บน Google Sites (พร้อมใช้ ไม่มีรายเดือน)",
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
      "แดชบอร์ดศูนย์รวมงานโรงเรียน 8 ฝ่ายงานหลัก พร้อม KPI ความคืบหน้าแบบเรียลไทม์ กรอง/ค้นหา และบันทึกสถานะในเบราว์เซอร์ได้ทันที",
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/knowledge_items.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/news_articles_demo.csv",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/news_articles_demo.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/tasks_data.json",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/01_school_mission_portal/index.html",
      "src/02_facebook_knowledge_hub/fb_saved_parser.py",
      "src/02_facebook_knowledge_hub/index.html",
      "src/03_google_sites_widgets/backend/Telegram_AI_News_Reporter.gs",
      "src/03_google_sites_widgets/dynamic_news_feed.html",
      "src/03_google_sites_widgets/homepage_widget.html",
      "src/03_google_sites_widgets/pa_portfolio_widget.html",
      "src/03_google_sites_widgets/styles.css",
      "src/config.js"
    ],
    "quickstartExcerpt": "# 🚀 คู่มือติดตั้งและใช้งานใน 2 นาที (Quickstart Guide)\n**สินค้า:** `SCH-HUB-01` — เว็บศูนย์รวมงานโรงเรียนและคลังความรู้ครู บน Google Sites (พร้อมใช้ ไม่มีรายเดือน)\n**พัฒนาโดย:** AiAon Tech (`www.aiaon.tech`) | บริการติดตั้ง VIP: LINE OA `@deu6776s`\n\n---\n\n## 🎯 ระบบนี้ทำอะไรได้บ้าง? (ได้ครบ 3 โมดูลในชุดเดียว!)\n\nชุดระบบนี้ถูกออกแบบมาเพื่อช่วย **ครูผู้สอน หัวหน้าระดับชั้น และหัวหน้ากลุ่มสาระฯ** รวมศูนย์งานโรงเรียนทั้งหมดให้อยู่ในที่เดียวแบบไม่ต้องจ่ายค่าเช่า Server รายเดือน:\n\n1. **🏫 โมดูลที่ 1: แดชบอร์ดศูนย์รวมงานโรงเรียน (`src/01_school_mission_portal/index.html`)**\n   - หน้าแดชบอร์ดศูนย์รวมภารกิจ 8 ฝ่ายงานหลัก (งานสอน, วPA, สายชั้น, ครูที่ปรึกษา, กิจกรรม, งานบริการ, วิจัย/SAR)\n   - มีแถบค้นหา, กรองตามฝ่ายงาน, KPI สรุปความคืบหน้าแบบเรียลไทม์, ติ๊กงานเสร็จแล้วจำค่าอัตโนมัติในเบราว์เซอร์ (`localStorage`) และส่งออกเป็นไฟล์ JSON ได้\n2. **📚 โมดูลที่ 2: Facebook & Web Knowledge Hub (`src/02_facebook_knowledge_hub/index.html`)**\n   - คลังจัดเก็บลิงก์สื่อการสอนและโพสต์ที่กด Save ไว้ใน Facebook แบ่งเป็น 5 เสาหลัก (สื่อการสอน, AI/EdTech, Automation, โฮมรูม, วPA/วิจัย)\n   - แถมสคริปต์ Python (`fb_saved_parser.py`) สำหรับแปลงไฟล์ `saved_items.json` จาก Facebook Export ของคุณให้กลายเป็นคลังค้นหาได้ทันที พร้อมปุ่มนำเข้า JSON บนหน้าเว็บ\n3. **🌐 โมดูลที่ 3: Google Sites Widgets + Telegram AI News Reporter (`src/03_google_sites_widgets/`)**\n   - `homepage_widget.html` — วิดเจ็ตหน้าแรก Teacher Portal สไตล์ Glassmorphism พร้อมกล่องสถานะ วPA 15 ตัวชี้วัด และการ์ด 4 เสาหลักภารกิจ"
  },
  {
    "sku": "SCH-FLEET-01",
    "wave": 2,
    "group": "school",
    "groupLabel": "ระบบโรงเรียน การสอน & งานบริหาร",
    "title": "ระบบจองรถส่วนกลางโรงเรียน กันคิวชน + แจ้งเตือนอัตโนมัติ | School Fleet",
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/01_drivers_registry_template.csv",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/02_vehicles_fleet_demo.csv",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/03_bookings_and_logs_demo.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/04_maintenance_tickets_demo.csv",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/01_smart_fleet_portal/Code.gs",
      "src/01_smart_fleet_portal/DATA_SCHEMA.md",
      "src/01_smart_fleet_portal/Index.html",
      "src/01_smart_fleet_portal/appsscript.json",
      "src/02_vehicle_log_webapp/Code.gs",
      "src/02_vehicle_log_webapp/Index.html",
      "src/02_vehicle_log_webapp/appsscript.json",
      "src/03_telegram_fleet_bot/Code.gs",
      "src/03_telegram_fleet_bot/appsscript.json",
      "src/04_smart_maintenance_system/Code.gs",
      "src/04_smart_maintenance_system/Index.html",
      "src/04_smart_maintenance_system/appsscript.json"
    ],
    "quickstartExcerpt": "# 🚗🛠️ คู่มือติดตั้งฉบับ 2 นาที — ระบบจองรถส่วนกลางโรงเรียน กันคิวชน + แจ้งเตือนอัตโนมัติ | School Fleet (4-in-1)\n> **SKU:** `SCH-FLEET-01` | **โดย AiAon Tech** (`www.aiaon.tech`) | **LINE OA:** `@deu6776s`\n> *\"สไตล์บ้านๆ เข้าใจง่าย ทำได้จริง ไม่ต้องเช่า Server รายเดือน 100% บน Google Workspace ฟรี!\"*\n\n---\n\n## 🎯 ชุดนี้ทำอะไรได้บ้าง? (4 ระบบครบจบในกล่องเดียว)\n\nชุดซอร์สโค้ดนี้รวบรวม **4 ระบบงานบริหารทั่วไป (ยานพาหนะ + อาคารสถานที่/แจ้งซ่อม)** ที่ใช้งานจริงในโรงเรียนขนาดใหญ่ ออกแบบให้ทำงานแบบ **Serverless 100% บน Google Apps Script + Google Sheets + Google Drive + Telegram Bot**:\n\n| ลำดับ | โฟลเดอร์ใน `src/` | ชื่อระบบ | จุดเด่นสำคัญ |\n| :---: | :--- | :--- | :--- |\n| **1** | `src/01_smart_fleet_portal/` | **เว็บจองรถยนต์ราชการอัจฉริยะ** | ครูจองรถผ่านมือถือ, เช็กคิวรถว่างจาก Google Calendar แบบเรียลไทม์, คำนวณเบี้ยเลี้ยง พขร. ล่วงหน้า, ส่งคิวเข้ากลุ่ม Telegram พร้อมปุ่มกดรับงาน |\n| **2** | `src/02_vehicle_log_webapp/` | **เว็บแอปบันทึกเลขไมล์-น้ำมัน-ซ่อมรถ + PDF** | พขร. บันทึกเลขไมล์ออก-กลับ (มี Overlap Guard กันกรอกไมล์ทับซ้อน), แนบรูปบิลน้ำมันลง Drive, เจนรายงาน PDF สรุปประจำเดือนใน 1 คลิก |\n| **3** | `src/03_telegram_fleet_bot/` | **บอท Telegram จัดคิวรถ + คำนวณเบี้ยเลี้ยงรายเดือน** | แจ้งเตือนคำขอใช้รถ 2 ทาง, รองรับจองรถหลายคันพร้อมกัน, ซิงค์ลงปฏิทินกลาง + เตือนก่อนเดินทาง 60 นาที, สรุปเบี้ยเลี้ยง OT/วันหยุดลง Google Sheets อัตโนมัติ |\n| **4** | `src/04_smart_maintenance_system/` | **ระบบแจ้งซ่อม-แม่บ้าน-คลังวัสดุ ครบวงจร** | สแกน QR หน้าห้องแจ้งซ่อม/เรียกแม่บ้าน (Auto-fill ชื่ออาคาร-ห้อง), ช่างกดรับงาน-ส่งรูปหลังซ่อมปิดงานผ่าน Telegram, มีระบบคลังวัสดุเบิกจ่าย, ประเมินความพึงพอใจ CSAT และแดชบอร์ดผู้บริหาร |"
  },
  {
    "sku": "SCH-TEACH-01",
    "wave": 2,
    "group": "school",
    "groupLabel": "ระบบโรงเรียน การสอน & งานบริหาร",
    "title": "ระบบเช็คชื่อและตัดเกรดอัตโนมัติ ครบ 20 คาบ บน Google Sheets (ใช้ได้ทุกเทอม)",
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_curriculum_20_periods.csv",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_curriculum_20_periods.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_master_roster.csv",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/apps_script/Code.gs",
      "src/apps_script/DemoRosterData.gs",
      "src/apps_script/Index.html",
      "src/dashboard/20_Period_Lesson_Portal.html"
    ],
    "quickstartExcerpt": "# 🚀 คู่มือติดตั้ง 2 นาที (Quickstart Guide)\n## ระบบเช็คชื่อและตัดเกรดอัตโนมัติ ครบ 20 คาบ บน Google Sheets (SKU: SCH-TEACH-01)\n> **โดย AiAon Tech** (`www.aiaon.tech` | LINE OA: `@deu6776s`)\n> สไตล์บ้านๆ เข้าใจง่าย ทำได้จริง ไม่ต้องเขียนโค้ดเอง!\n\n---\n\n## 🎯 ระบบนี้ทำอะไรได้บ้าง?\nชุดนี้รวม **2 เครื่องมือคู่ใจครูยุคใหม่** ไว้ในแพ็กเดียว ใช้ฟรี 100% บน Google Workspace และเบราว์เซอร์ (ไม่มีค่าเช่าเซิร์ฟเวอร์รายเดือน):\n\n1. **ระบบเช็คชื่อและตัดเกรดอัตโนมัติ (Google Sheets + Apps Script)**\n   - **วางรายชื่อจาก SGS ครั้งเดียวจบ (`MASTER_ROSTER`)**: สลับภาคเรียนที่ 1 / ภาคเรียนที่ 2 ในคลิกเดียวที่แท็บ `CONFIG` ระบบจะกรองห้องเรียนและรายชื่อเข้า `CURRENT_SEMESTER` อัตโนมัติ\n   - **เว็บแอปเช็คชื่อ QR Code หน้าห้องเรียน (`Index.html`)**: ขึ้นจอโปรเจกเตอร์ขยาย QR Code ยักษ์ + รหัส **PIN 4 หลักสุ่มใหม่** ป้องกันนักเรียนส่งรูปเช็คชื่อแทนกัน + ปุ่ม **\"มาทุกคน (คลิกเดียว)\"** + คัดลอกสรุปส่ง LINE ได้ทันที\n   - **ตารางเช็คชื่อ 20 สัปดาห์รวมแท็บเดียว (`ATTENDANCE`)**: มี Dropdown สลับห้อง ไม่รกแท็บ\n   - **สมุดคะแนน 100 คะแนน + Auto-Capping (`GRADEBOOK`)**: คำนวณคะแนนเก็บ กลางภาค ปลายภาค เพดานสอบแก้ตัว และตัดเกรด 0–4 อัตโนมัติ\n\n2. **พอร์ทัลคุมการสอนรายคาบ 20 คาบ (`20_Period_Lesson_Portal.html`)**\n   - หน้าเว็บ Dashboard สวยหรู (Glassmorphism) รวมแผนการสอน ตัวชี้วัด ชิ้นงาน และลิงก์สไลด์ครบทั้ง 20 คาบในหน้าเดียว\n   - กรองตามหน่วยการเรียนรู้ (`UNIT 1 / MIDTERM / UNIT 2 / FINAL`) ค้นหาได้ทันที และกดปุ่ม **\"โหลด JSON 20 คาบ\"** เพื่อเปลี่ยนเนื้อหาได้โดยไม่ต้องแก้โค้ด"
  },
  {
    "sku": "SCH-SNOTE-01",
    "wave": 2,
    "group": "school",
    "groupLabel": "ระบบโรงเรียน การสอน & งานบริหาร",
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/preview_demo_output.html",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/sample_general_subject_topic.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/sample_music_topic.json",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/assets/demo_teacher_avatar.svg",
      "src/generate_shortnote.py",
      "src/requirements.txt",
      "src/shortnote_engine.py"
    ],
    "quickstartExcerpt": "# 📘 คู่มือติดตั้งและใช้งานใน 2 นาที (Quickstart Guide)\n### Automated ShortNote Sheet Engine — เครื่องจักรผลิตชีตสรุปลายมือ Python (`SKU: SCH-SNOTE-01`)\n> จัดทำโดย **AiAon Tech** (`www.aiaon.tech` | `LINE OA: @deu6776s`) — สไตล์บ้านๆ เข้าใจง่าย ทำตามได้จริง 100%\n\n---\n\n## 🎯 1. ระบบนี้ทำอะไรได้บ้าง?\nเบื่อไหมครับที่ต้องมานั่งจัดหน้า Canva หรือเขียนชีตสรุปเองทีละหน้าเป็นชั่วโมงๆ?\n**Automated ShortNote Sheet Engine** คือเครื่องจักร Python ที่ช่วยคุณครูและติวเตอร์ **เสกไฟล์ JSON บทเรียนให้กลายเป็น \"ชีตสรุปลายมือสมุดสันห่วง A4 PDF\"** ระดับมืออาชีพภายในไม่กี่วินาที!\n\n- **ดีไซน์สมุดสันห่วง Dot-Grid กระดาษครีมนวล:** มีสันห่วงเหล็ก เส้นคั่นขอบแดง สก๊อตเทป Washi Tape, Sticky Note, ปากกาไฮไลต์ 5 สี และตารางสไตล์ลายมืออ่านง่าย\n- **ใช้ได้ทั้ง iPad GoodNotes และพิมพ์แจก A4:** ทุกหน้ามีโซน **My Note (กระดาษจุด Dot-Grid ล้วนไร้กรอบ)** ให้เด็กจดเพิ่มหรือวาด Mind Map ต่อได้จริง\n- **รองรับทุกวิชาและวิชาดนตรี:** มีปก SVG สำเร็จรูป 2 สไตล์ (`music` แผ่นเสียงไวนิล+Equalizer และ `academic` สมุดโน้ตวิชาการ)\n- **ปรับสีประจำโรงเรียน & ใส่รูปครูได้เอง:** แก้แค่ไฟล์ `.env` หรือ `config.json` จุดเดียว เปลี่ยนทั้งเล่มทันที!\n- **ส่งออกภาพ PNG แยกหน้าอัตโนมัติ:** ตรวจความเป๊ะทุกหน้า (Visual QA) หรือเอาภาพไปโพสต์โปรโมต/ส่งเข้ากลุ่ม LINE ได้เลย\n\n---\n\n## 🛠️ 2. สิ่งที่ต้องมีก่อนเริ่ม (Prerequisites)\n1. **Python 3.10 ขึ้นไป** (ดาวน์โหลดฟรีที่ `https://www.python.org/downloads/` — ตอนติดตั้งอย่าลืมติ๊กถูก `Add Python to PATH`)"
  },
  {
    "sku": "AIOS-VALLEY-01",
    "wave": 2,
    "group": "ai-os",
    "groupLabel": "AI Agents, Bots & Personal OS",
    "title": "Life Valley Gamification Dashboard (เกมฟาร์มชีวิตเก็บเควสต์ HTML)",
    "category": "07_AI_OS_AND_AUTOMATION",
    "folderName": "AIOS-VALLEY-01_Life_Valley_Gamification_Dashboard",
    "zipFile": "AIOS-VALLEY-01_RELEASE_V1.zip",
    "zipSizeKb": 22.75,
    "diyPriceTHB": 199,
    "vipPriceTHB": 590,
    "targetPages": [
      "/ai-caretaker",
      "/digital-vault"
    ],
    "tagline": "เปลี่ยนชีวิตประจำวันให้เป็นเกมฟาร์มเก็บเควสต์ อัปเลเวลวินัยและปั้น Streak ได้ทุกวันแบบ Offline 100% (DIY 199฿ / แพ็กห้องเรียน-ครู 590฿)",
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_01_office_worker.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_02_exam_prep_student.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_03_creator_health.json",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/index.html"
    ],
    "quickstartExcerpt": "# 🌾 คู่มือติดตั้งใช้งานใน 2 นาที — Life Valley Gamification Dashboard\n**SKU:** `AIOS-VALLEY-01` | **โดย AiAon Tech (`www.aiaon.tech`)**\n\n---\n\n## 🎯 ระบบนี้ทำอะไรได้บ้าง?\n**Life Valley Gamification Dashboard** คือเว็บแอปเกมฟาร์มชีวิตสไตล์ Retro Pixel (แนว Harvest Moon / Stardew Valley) ที่เปลี่ยน \"ตารางกิจวัตรประจำวัน\" น่าเบื่อ ให้กลายเป็นการ **เก็บเควสต์ สะสม XP อัปเลเวลต้นไม้ และปั้น Streak** สนุกจนอยากกลับมาทำทุกวัน!\n\n- ✅ **ทำงานแบบ Offline 100%** เปิดในเบราว์เซอร์ได้ทันที ไม่ต้องลงโปรแกรม ไม่ต้องต่ออินเทอร์เน็ต\n- ✅ **ปรับแต่งเควสต์เองได้อิสระ** เพิ่ม/ลบเควสต์ เปลี่ยนชื่อฟาร์ม ตั้งเป้าจำนวนวัน (30 / 60 / 90 วัน) และปรับจำนวนแก้วน้ำได้จากหน้าเว็บ\n- ✅ **ระบบ XP, Level & ต้นไม้เติบโต 5 ระยะ** (🌱 → 🌿 → 🪴 → 🌸 → 🌳✨) พร้อมเสียงเอฟเฟกต์ 8-bit แท้ (เปิด/ปิดเสียงได้)\n- ✅ **บันทึกอัตโนมัติในเบราว์เซอร์ (`localStorage`)** + ปุ่ม **Export / Import JSON** สำหรับสำรองข้อมูลหรือย้ายข้ามเครื่อง\n\n---\n\n## 🛠️ สิ่งที่ต้องมี (Prerequisites)\n- คอมพิวเตอร์ แท็บเล็ต หรือมือถือ ที่มีเว็บเบราว์เซอร์ทั่วไป (Google Chrome, Microsoft Edge, Safari หรือ Firefox)\n- **ไม่ต้องติดตั้ง Node.js / Python / ฐานข้อมูลใดๆ ทั้งสิ้น**\n\n---\n\n## 🚀 ขั้นตอนเริ่มใช้งานจริง (เสร็จใน 2 นาที!)\n\n### ขั้นที่ 1: แตกไฟล์ ZIP\nคลิกขวาที่ไฟล์ `AIOS-VALLEY-01_RELEASE_V1.zip` แล้วเลือก **Extract All... (แตกไฟล์ทั้งหมด)** ไว้ในโฟลเดอร์ที่คุณสะดวก (เช่น `Desktop` หรือ `Documents`)\n\n### ขั้นที่ 2: เปิดใช้งานทันที\nเข้าไปในโฟลเดอร์ `src/` แล้ว **ดับเบิลคลิกที่ไฟล์ `index.html`**"
  },
  {
    "sku": "AUTO-CMD-01",
    "wave": 2,
    "group": "automation",
    "groupLabel": "E-Commerce, Creative & Pro Engines",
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
    "tagline": "[Bonus แถมในชุด AIOS-MEM3-01 • ไม่ขายเดี่ยว] แดชบอร์ดศูนย์บัญชาการคุมแผนผลิต เพลง-นิทาน-สติกเกอร์-E-Book ในหน้าเดียว ขับเคลื่อนด้วย JSON 100%",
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_campaigns.csv",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_factory_config.json",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/default-data.js",
      "src/index.html",
      "src/serve.py"
    ],
    "quickstartExcerpt": "# 🚀 คู่มือติดตั้งและใช้งานใน 2 นาที (QUICKSTART)\n**สินค้า:** `AUTO-CMD-01` — Digital Factory Command Center (แดชบอร์ดศูนย์บัญชาการ 4 โรงงานสื่อ)\n**พัฒนาโดย:** AiAon Tech ([www.aiaon.tech](https://www.aiaon.tech)) | **LINE OA:** `@deu6776s`\n\n---\n\n## 🎯 ระบบนี้ทำอะไรได้บ้าง?\n**Digital Factory Command Center** คือแดชบอร์ดศูนย์บัญชาการหน้าเดียว (Single-Page HTML Dashboard) ที่ขับเคลื่อนด้วยไฟล์ `JSON` 100% ออกแบบมาสำหรับครีเอเตอร์ ครู นักเขียน หรือเจ้าของสตูดิโอที่ผลิตสินค้าดิจิทัลหลายสายงานพร้อมกัน (**\"1 ไอเดีย ➔ 4 โรงงานสื่อ\"**):\n1. 🎵 **โรงงานเพลง & Audio** (Music Factory)\n2. 📚 **โรงงานนิทาน & สื่อการสอน** (Storybook & Edu Factory)\n3. 💬 **โรงงานสติกเกอร์ LINE & Clipart** (Sticker & Asset Factory)\n4. 📘 **โรงงาน E-Book & คลิปสั้น** (E-Book & Video Factory)\n\n### ฟีเจอร์หลักที่พร้อมใช้ทันที\n- **KPI Strip 4 โรงงาน + ก๊อป Path โฟลเดอร์ใน 1 คลิก** (ตั้งค่าเป็น Relative Path ย้ายเครื่องได้ไม่พัง)\n- **เช็กลิสต์ปฏิบัติการรายเดือน (Interactive Checklist)** สลับแท็บเดือน กรองเฟสงาน เพิ่มงานด่วนได้เอง พร้อมหลอด % ความคืบหน้าและบันทึกผลลัพธ์ (Retrospective) อัตโนมัติในเบราว์เซอร์ (`localStorage`)\n- **วงล้อทำงาน 1 สัปดาห์ (Weekly Rhythm)** วางแผนปล่อยงานแต่ละวันให้เป็นระบบ\n- **ตารางแคมเปญ × 4 โรงงาน (Campaign Matrix)** ค้นหาและกรองสถานะความพร้อมของแต่ละโรงงาน + ปุ่มก๊อป Hook 5 วินาทีในคลิกเดียว\n- **คลังแคปชัน & LINE OA Auto-Reply 1-Click** กดปุ่มเดียวคัดลอกข้อความสะอาดพร้อมโพสต์ได้ทันที\n- **ระบบ Import / Export JSON** แก้ไขข้อมูลได้ง่ายๆ ไม่ต้องเขียนโค้ด และสำรองข้อมูลย้ายเครื่องได้ตลอดเวลา"
  },
  {
    "sku": "AIOS-TGCHK-01",
    "wave": 3,
    "group": "ai-os",
    "groupLabel": "AI Agents, Bots & Personal OS",
    "title": "Telegram Freedom & Finance Checklist Bot",
    "category": "07_AI_OS_AND_AUTOMATION",
    "folderName": "AIOS-TGCHK-01_Telegram_Freedom_Checklist_Bot",
    "zipFile": "AIOS-TGCHK-01_RELEASE_V1.zip",
    "zipSizeKb": 23.03,
    "diyPriceTHB": 390,
    "vipPriceTHB": 990,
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_bot_preview.html",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_savings_log.csv",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_tasks_and_finance.json",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/gas/Code.gs",
      "src/python/bot.py",
      "src/python/requirements.txt"
    ],
    "quickstartExcerpt": "# 🚀 คู่มือติดตั้ง Telegram Freedom & Finance Checklist Bot ใน 2 นาที\n\n> **สินค้า:** Telegram Freedom & Finance Checklist Bot (`SKU: AIOS-TGCHK-01`)\n> **ผู้พัฒนา:** AiAon Tech (`www.aiaon.tech` | LINE OA: `@deu6776s`)\n> **สไตล์:** บ้านๆ เข้าใจง่าย ทำตามได้จริง 100% — เลือกรันได้ทั้งแบบ **Google Apps Script (ฟรี 24 ชม. ไม่ต้องเปิดคอม)** และ **Python (รันบนคอม/VPS)**\n\n---\n\n## 🎯 ระบบนี้ช่วยชีวิตคุณยังไง?\n\n1. **เช็กลิสต์ปุ่มกด Interactive บน Telegram:** แตะปุ่มติ๊ก `[⬜]` สลับเป็น `[✅]` บนมือถือได้ทันที ไม่ต้องเปิดแอปจดโน้ตหลายตัว\n2. **Freedom Meter แบบ Real-time:** คำนวณเปอร์เซ็นต์ความคืบหน้าพร้อมแถบ Progress Bar `[█████████░░░░░]` และแบ่งกรองได้ 3 ด่าน (กิจวัตร / การเงิน / เป้าหมายอิสรภาพ)\n3. **ตัวติดตามอิสรภาพทางการเงิน (Finance Tracker):** พิมพ์ `/save 500 ออมกองทุน` หรือกดปุ่มลัด `+100฿` `+500฿` `+1,000฿` เพื่อสะสมยอดสู่เป้าออมรายเดือนและกองทุนสำรองฉุกเฉิน\n4. **แจ้งเตือนตอนเช้าอัตโนมัติ (Daily Reminder):** ส่งแผงเช็กลิสต์ปลุกวินัยให้ทุกเช้าเวลา 07:00 น.\n5. **ล็อกสิทธิ์ส่วนตัวได้:** ใส่ `ALLOWED_CHAT_IDS` เพื่อให้ใช้งานได้เฉพาะบัญชีของคุณคนเดียว\n\n---\n\n## 📦 สิ่งที่ต้องเตรียมก่อนเริ่ม\n\n- แอป **Telegram** บนมือถือหรือคอมพิวเตอร์\n- **เลือก 1 โหมดที่คุณสะดวก:**\n  - **โหมด A (แนะนำที่สุด — ฟรี 24 ชม. ไม่ต้องเปิดคอม):** บัญชี Google (Gmail) สำหรับวางโค้ดใน `script.google.com`\n  - **โหมด B (รันบนคอม / VPS / Raspberry Pi):** Python 3.9 ขึ้นไป\n\n---\n\n## 🛠️ ขั้นตอนที่ 1: สร้างบอท Telegram เพื่อรับ Token (30 วินาที)"
  },
  {
    "sku": "AIOS-TGCOP-01",
    "wave": 3,
    "group": "ai-os",
    "groupLabel": "AI Agents, Bots & Personal OS",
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/CALENDAR_RADAR.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/MEMORY.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/QUICK_INBOX.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/sample_bills_demo.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/sample_telegram_webhook_payload.json",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/01_Cloud_Copilot_247.gs",
      "src/02_Realtime_Memory_Listener.py",
      "src/03_Morning_Briefing_Bot.gs",
      "src/04_Smart_Salary_Bill_Tracker_Bot.gs",
      "src/requirements.txt",
      "src/set_cloud_webhook.py"
    ],
    "quickstartExcerpt": "# 🚀 คู่มือติดตั้งฉบับ 2 นาที (Quickstart Guide)\n## Telegram 2-Way AI Copilot + Memory Listener & Morning Briefing Suite\n**SKU:** `AIOS-TGCOP-01` | **โดย:** AiAon Tech ([www.aiaon.tech](https://www.aiaon.tech)) | **สไตล์บ้านๆ เข้าใจง่าย ทำได้จริง 100%**\n\n---\n\n## 🎯 1. ชุดนี้ทำอะไรได้บ้าง? (ได้ครบทั้ง 4 โมดูลพร้อมใช้!)\n\nชุดซอฟต์แวร์นี้เปลี่ยนแอป **Telegram** บนมือถือของคุณให้กลายเป็น **“เลขา AI ส่วนตัว 24 ชั่วโมง”** โดยไม่มีค่าเช่าเซิร์ฟเวอร์รายเดือน (ฟรี 100% บน Google Apps Script + Python ในเครื่อง):\n\n1. **☁️ Cloud Copilot 24/7 (`src/01_Cloud_Copilot_247.gs`)**\n   - ปิดคอมพิวเตอร์ได้ 100% วิ่งบน Google Cloud ตลอด 24 ชม.\n   - คุยถาม-ตอบกับ **Gemini 2.5 Flash** ได้ทั้งข้อความและ **ส่งเสียงพูด (Voice Note)**\n   - พิมพ์ `โน้ตด่วน: ...` หรือ `เติมน้ำมัน 800 บาท` ระบบบันทึกลง **Google Sheets** ให้ทันที\n2. **⚡ Realtime Memory Listener (`src/02_Realtime_Memory_Listener.py`)**\n   - รันบนคอมพิวเตอร์ส่วนตัว เชื่อมต่อไฟล์ความจำ (`MEMORY.md`, `QUICK_INBOX.md`, `CALENDAR_RADAR.md`) แบบ Real-time ด้วย RAM Caching ตอบไวใน 1–2 วินาที\n   - ส่งรูปภาพหรือ PDF จากมือถือเข้าบอท ระบบดาวน์โหลดลงโฟลเดอร์ Dropzone ในเครื่องอัตโนมัติ\n3. **☀️ Morning & Night Briefing Bot (`src/03_Morning_Briefing_Bot.gs`)**\n   - ตื่นมา 07:00 น. บอทส่งสรุปตารางงานจาก **Google Calendar** แยกหมวดหมู่พร้อมเดดไลน์ล่วงหน้า 48 ชม.\n   - 20:30 น. ส่งสรุปงานพรุ่งนี้ และทุกวันอาทิตย์ 19:00 น. ส่งรายงานสรุปผลงานรายสัปดาห์\n4. **💳 Smart Salary & Bill Tracker Bot (`src/04_Smart_Salary_Bill_Tracker_Bot.gs`)**"
  },
  {
    "sku": "AIOS-MEM3-01",
    "wave": 3,
    "group": "ai-os",
    "groupLabel": "AI Agents, Bots & Personal OS",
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ws/00_DONE_AND_WAITING.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ws/00_WORKSPACE_ATLAS_DASHBOARD.html",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ws/01_WORK/CALENDAR.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ws/01_WORK/MEMORY.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ws/01_WORK/TASKS.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ws/01_WORK/q4_ops/FOLDER_DNA.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ws/01_WORK/q4_ops/MEMORY.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ws/02_PROJECTS/MEMORY.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ws/02_PROJECTS/ai_lab/FOLDER_DNA.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ws/02_PROJECTS/ai_lab/MEMORY.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ws/03_CREATIVE/MEMORY.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ws/03_CREATIVE/studio/FOLDER_DNA.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ws/04_LIFE/FOLDER_DNA.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ws/04_LIFE/MEMORY.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ws/MASTER_WORKSPACE_ALL_MEMORIES.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ws/MEMORY.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ws/WORKSPACE_FOLDER_ATLAS.md",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/ai_chief_of_staff.py",
      "src/auto_tidy_memories.py",
      "src/compile_3layer_memory.py",
      "src/config_loader.py",
      "src/generate_living_atlas.py",
      "src/run_all_demo.bat",
      "src/verify_memory_sync.py",
      "src/watch_memory_realtime.py"
    ],
    "quickstartExcerpt": "# 🚀 คู่มือติดตั้งและใช้งานใน 2 นาที (Quickstart Guide)\n## AI Chief-of-Staff + 3-Layer Memory Engine & Living Atlas Kit (`AIOS-MEM3-01`)\n> **สไตล์บ้านๆ เข้าใจง่าย ทำได้จริง** — โดยทีมงาน **AiAon Tech** (`www.aiaon.tech`)\n\n---\n\n## 🎯 ระบบนี้ช่วยชีวิตคุณได้ยังไงบ้าง?\nเบื่อไหมครับเวลาคุยกับ AI (ChatGPT / Claude / Gemini / Cursor) แล้วต้องมานั่งเล่าบริบทเดิมซ้ำๆ ทุกวัน หรือไฟล์งานกระจายเต็มเครื่องจนลืมว่าโปรเจกต์ไหนอยู่ตรงไหน อะไรใกล้ถึงกำหนดส่ง?\n\nชุด **AI Chief-of-Staff + 3-Layer Memory Engine & Living Atlas Kit** คือ \"ระบบปฏิบัติการความจำกลาง\" ที่เปลี่ยนโฟลเดอร์งานธรรมดาให้กลายเป็นสมองที่สองของ AI ครบ 5 ฟีเจอร์หลัก:\n\n1. **👑 AI Chief-of-Staff (`src/ai_chief_of_staff.py`)** — เลขาจอมจี้ที่สแกน `CALENDAR.md` และ `TASKS.md` ทั่วเครื่อง แล้วตั้งคำถามจี้เตรียมตัวล่วงหน้า พร้อมร่างข้อความแจ้งทีม/ส่ง LINE ให้ก๊อปปี้ใช้งานได้ทันที และบันทึกคำตอบลง `00_CHIEF_OF_STAFF_LOG.md`\n2. **🧠 3-Layer Memory Compiler (`src/compile_3layer_memory.py`)** — รวมไฟล์ `MEMORY.md` ทั้ง 3 ชั้น (โฟลเดอร์ย่อย → เสาหลัก → Master Root) เข้าด้วยกันเป็นไฟล์เดียว (`MASTER_WORKSPACE_ALL_MEMORIES.md`) แบบไม่แตะต้องไฟล์เดิม 100% พร้อมโยนให้ AI ตัวไหนก็ได้อ่านทีเดียวเข้าใจทั้งชีวิต\n3. **🗺️ Living Workspace Atlas Dashboard (`src/generate_living_atlas.py`)** — สแกน `FOLDER_DNA.md` / `MEMORY.md` ทุกโฟลเดอร์ แล้วเสกทั้งเอกสาร `WORKSPACE_FOLDER_ATLAS.md` (พร้อมแผนผัง Mermaid) และเว็บแดชบอร์ด Dark-Mode (`00_WORKSPACE_ATLAS_DASHBOARD.html`) ที่ค้นหาและกรองได้แบบ Real-time"
  },
  {
    "sku": "AIOS-RADAR-01",
    "wave": 3,
    "group": "ai-os",
    "groupLabel": "AI Agents, Bots & Personal OS",
    "title": "Weekly YouTube AI Radar + Daily Web Watchdog (17-Point Monitor)",
    "category": "07_AI_OS_AND_AUTOMATION",
    "folderName": "AIOS-RADAR-01_YouTube_Radar_and_Web_Watchdog",
    "zipFile": "AIOS-RADAR-01_RELEASE_V1.zip",
    "zipSizeKb": 26.85,
    "diyPriceTHB": 590,
    "vipPriceTHB": 1490,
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_config.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_workspace/01_PROJECTS/TASKS.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_workspace/02_OPERATIONS/CALENDAR.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/sample_watchdog_report.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/sample_youtube_radar_report.md",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/daily_web_watchdog.py",
      "src/env_loader.py",
      "src/run_all_radars.py",
      "src/scan_all_deadlines.py",
      "src/weekly_youtube_ai_radar.py"
    ],
    "quickstartExcerpt": "# 📡 คู่มือติดตั้งภายใน 2 นาที (Quickstart Guide)\n**สินค้า:** `AIOS-RADAR-01` — Weekly YouTube AI Radar + Daily Web Watchdog (17-Point Monitor) + Master Deadline Scanner\n**จัดทำโดย:** AiAon Tech (`www.aiaon.tech` | LINE OA: `@deu6776s`)\n\n---\n\n## 🎯 ระบบนี้ช่วยงานอะไรคุณได้บ้าง? (3-in-1 Zero-Dependency Suite)\nแพ็กเกจนี้คือ **ชุดเรดาร์เฝ้าระวังอัตโนมัติ 3 ระบบในชุดเดียว** เขียนด้วย Python มาตรฐาน 100% (**ไม่ต้อง `pip install` อะไรเพิ่มเลย!**) แค่มี Python ในเครื่องก็รันได้ทันที:\n\n1. **🛡️ Daily Web Watchdog (`src/daily_web_watchdog.py`)**\n   ยามเฝ้าเว็บไซต์และ API สูงสุดไม่จำกัดจุด (ตั้งต้นไว้ 17 จุด) ตรวจเช็กพร้อมกันแบบ Multi-Thread วัดเวลาตอบสนอง (ms) แจ้งเตือนทันทีถ้าเว็บล่มหรือโหลดช้าเกิน 3 วินาที พร้อมส่งเข้า Telegram ได้ฟรี!\n2. **📺 Weekly YouTube AI Radar (`src/weekly_youtube_ai_radar.py`)**\n   เรดาร์ดึงคลิปใหม่รายสัปดาห์จากช่อง YouTube สาย AI/Tech ที่คุณเลือก ผ่าน **YouTube RSS Feed ฟรี 100%** (ไม่ต้องขอ API Key ไม่ติดโควตา) พร้อมแคช Channel ID อัตโนมัติ และดึงลิงก์ GitHub / HuggingFace / n8n จากใต้คลิปมาสรุปให้เสร็จสรรพ!\n3. **🧭 Master Deadline & Countdown Scanner (`src/scan_all_deadlines.py`)**\n   เครื่องสแกนไฟล์ Markdown (`TASKS.md`, `CALENDAR.md`) ทั่วทั้งโฟลเดอร์งานของคุณ อ่านวันที่ได้ทั้งภาษาไทย (`20 ส.ค. 2569`), ISO (`2026-12-30`), และ DD/MM/YYYY แล้วปั้นเป็น **หน้าเว็บ Countdown Dashboard โหมดมืดสุดสวย** พร้อมปุ่มกรองตามหมวดงาน!\n\n---\n\n## ✅ สิ่งที่ต้องมีก่อนเริ่ม (Prerequisites)"
  },
  {
    "sku": "AIOS-SYNC-01",
    "wave": 3,
    "group": "ai-os",
    "groupLabel": "AI Agents, Bots & Personal OS",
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
    "tagline": "[Bonus แถมในชุด AIOS-MEM3-01 • ไม่ขายเดี่ยว] ซิงก์ AI Workspace ข้ามหลายเครื่อง + จัดระเบียบแถบซ้ายและเช็กแชทลืมเซฟในคลิกเดียว ปลอดภัย 100% ไม่ทับงานใหม่",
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/DEMO_TOP_PROJECTS.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/DEMO_UNSAVED_REPORT.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_SYNC_METADATA.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_brain/conv-demo-001.jsonl",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_brain/conv-demo-002.jsonl",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_brain/conv-demo-003.jsonl",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_brain/conv-demo-004.jsonl",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_brain/conv-demo-005.jsonl",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_brain/conv-demo-006.jsonl",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_conversation_summaries.db",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_projects/proj-demo-01.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_projects/proj-demo-02.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_projects/proj-demo-03.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_projects/proj-demo-old.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_report_preview.html",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/01_PUSH_SYNC.bat",
      "src/02_PULL_SYNC.bat",
      "src/03_LAUNCH_AUTOSYNC.bat",
      "src/04_SETUP_TWIN_MACHINE.bat",
      "src/05_CHECK_UNSAVED_CHATS.bat",
      "src/06_TAG_AND_SORT_SIDEBAR.bat",
      "src/07_TOP_15_PROJECTS.bat",
      "src/08_CLEANUP_OLD_PROJECTS.bat",
      "src/09_RESTORE_SIDEBAR.bat",
      "src/10_FRESH_START_CLEAN_UI.bat",
      "src/check_unsaved_chats.py",
      "src/cleanup_old_projects.ps1",
      "src/fresh_start_clean_ui.ps1",
      "src/launch_autosync.ps1",
      "src/merge_sqlite.py",
      "src/pull_sync.ps1",
      "src/push_sync.ps1",
      "src/restore_original_projects.ps1",
      "src/setup_twin_machine.ps1",
      "src/sync_config.py",
      "src/tag_and_sort_projects.ps1",
      "src/top_projects.py"
    ],
    "quickstartExcerpt": "# 🚀 คู่มือติดตั้งใช้งานใน 2 นาที — Multi-Device AI Workspace Sync & Sidebar Organizer Engine\n> **SKU:** `AIOS-SYNC-01` | **โดย:** AiAon Tech (`www.aiaon.tech`) | **สไตล์บ้านๆ เข้าใจง่าย ทำได้จริง 100%**\n\n---\n\n## 🎯 ระบบนี้ช่วยแก้ปัญหาอะไรให้คุณ?\n\nถ้าคุณใช้ **AI IDE (เช่น Antigravity)** ทำงานข้ามหลายเครื่อง (เช่น คอมตั้งโต๊ะที่บ้าน + โน้ตบุ๊ก + คอมที่ออฟฟิศ) คุณจะเจอ 4 ปัญหาสุดปวดหัว:\n1. **สลับเครื่องแล้วตั้งค่า/MCP หาย:** ต้องมานั่งก๊อป `config.json` และ `mcp_config.json` เองทีละเครื่อง\n2. **แถบซ้าย (Sidebar) รกมาก:** มีโปรเจกต์เก่าๆ ค้างเต็มไปหมด แยกไม่ออกว่าอันไหนเปิดจากคอมบ้าน อันไหนจากโน้ตบุ๊ก และอันไหนเพิ่งคุยล่าสุด\n3. **ลืมสรุปแชทลง `MEMORY.md`:** คุยกับ AI ไปตั้งเยอะ พอสลับเครื่องหรือเริ่มแชทใหม่ AI จำไม่ได้เพราะลืมบันทึกความจำ\n4. **กลัวไฟล์พัง/ฐานข้อมูลล็อก:** ซิงก์มั่วๆ ตอนเปิดโปรแกรมค้างอยู่เสี่ยงทำให้ SQLite หรือ Config พัง\n\n**ชุดเครื่องมือ `AIOS-SYNC-01` นี้จบครบในคลิกเดียว** ด้วยสถาปัตยกรรม **Zero-Risk Safe Mode**:\n- ✅ **Config-Only Safe Push/Pull Sync:** ซิงก์เฉพาะไฟล์ตั้งค่าที่ปลอดภัย พร้อมสร้าง Snapshot สำรองก่อนดึงทุกครั้ง และบล็อกอัตโนมัติถ้าโปรแกรมยังเปิดค้างอยู่\n- ✅ **Smart Auto-Sync Launcher:** ดับเบิ้ลคลิกเดียว ➔ ดึง Config ล่าสุด ➔ เปิดโปรแกรม ➔ เฝ้าดูจนปิด ➔ ดัน Config ขึ้นคลาวด์อัตโนมัติ!\n- ✅ **Unsaved Chat Checker:** สแกนฐานข้อมูลแชทย้อนหลัง 30 วัน แล้วชี้เป้าทันทีว่าแชทไหนยังไม่ได้บันทึกลง `MEMORY.md`\n- ✅ **Sidebar Organizer Suite:** ติดแท็กสัญลักษณ์เครื่อง (`🖥️ [Desktop]`, `💻 [Laptop]`, `🏢 [Office]`), เรียงแชทล่าสุดขึ้นบนสุด, ล้างโปรเจกต์ร้างเกิน 30 วัน (ย้ายเก็บเข้า Archive ไม่ลบไฟล์งานจริง), กู้คืนได้ 100% ในคลิกเดียว"
  },
  {
    "sku": "PRO-LINEW-01",
    "wave": 4,
    "group": "ai-os",
    "groupLabel": "AI Agents, Bots & Personal OS",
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
    "tagline": "เน้น Private VIP Setup (4,900฿) — ผู้ช่วยเฝ้าดูแจ้งเตือน LINE PC บน Windows แบบ Read-Only 100% คัดเฉพาะเรื่องด่วนและเดดไลน์ (หมายเหตุ: รองรับเฉพาะ Windows 10/11 และอาจต้องอัปเดตตัวดักจับหาก LINE Desktop เปลี่ยนโครงสร้าง UI)",
    "shortDescription": "ระบบเฝ้าดูและคัดกรองข้อความจากกลุ่ม LINE PC บน Windows แบบอัตโนมัติ (Read-Only 100%) ดักจับเฉพาะเรื่องด่วน คำสั่ง และเดดไลน์ พร้อมตัดสติกเกอร์และข้อความทักทายทิ้งอัตโนมัติ แสดงผลผ่านหน้าเว็บพอร์ทัลสรุปผลแบบเรียลไทม์ที่มีปุ่มสรุปรายงานประจำวัน ส่งออก CSV และเพิ่มลง Google Calendar ในคลิกเดียว (แนะนำแพ็กเกจ Private VIP Setup 4,900฿ • หมายเหตุ: ทำงานแบบ Windows Read-Only ผ่าน Notification Listener ไม่แก้ไขแอป LINE และอาจต้องปรับตั้งค่าหาก LINE Desktop มีการอัปเดตโครงสร้าง UI)",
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_alerts_export.csv",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_alerts_history.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_notifications_raw.json",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/START_DEMO_MODE.bat",
      "src/START_LINE_WATCHER.bat",
      "src/get_notifications.ps1",
      "src/line_watcher_daemon.py",
      "src/portal.html"
    ],
    "quickstartExcerpt": "# 🚀 คู่มือติดตั้งและใช้งานใน 2 นาที (Quickstart Guide)\n## LINE Group Watcher Daemon & Real-Time Summary Portal (Windows)\n> **รหัสสินค้า (SKU):** `PRO-LINEW-01` | **โดย:** AiAon Tech (`www.aiaon.tech`)\n> **สไตล์บ้านๆ เข้าใจง่าย ทำได้จริง — ไม่ต้องลง Library เสริม ไม่ต้องเชิญบอตเข้ากลุ่ม ไม่เสี่ยงโดนแบน LINE!**\n\n---\n\n## 💡 1. ระบบนี้ทำอะไรได้บ้าง?\nเบื่อไหมครับที่ต้องไล่อ่านกลุ่ม LINE งานเป็นสิบๆ กลุ่ม วันละหลายร้อยข้อความ เจอแต่สติกเกอร์ \"สวัสดีวันจันทร์\" จนเรื่องด่วนกับเดดไลน์จมหายไปหมด?\n\n**LINE Group Watcher Daemon** คือผู้ช่วยเฝ้าดูแจ้งเตือน LINE บน Windows แบบ **Read-Only 100%** ที่ช่วยคุณ:\n1. **ดักจับการแจ้งเตือน LINE PC อัตโนมัติ** ผ่าน Windows Toast Notification API (WinRT) โดยไม่ต้องยุ่งกับบัญชี LINE หรือดึงบอตเข้ากลุ่ม\n2. **คัดแยกข้อความอัจฉริยะ 4 หมวดหมู่ทันที:**\n   - 🚨 **เรื่องด่วน & งานสำคัญ** (พร้อมเสียงเตือนเบาๆ และปุ่มกดเพิ่มลง Google Calendar ใน 1 คลิก!)\n   - 📋 **ประกาศ & คำสั่งองค์กร**\n   - 💬 **พูดคุยทั่วไป**\n   - 🗑️ **กรองทิ้งอัตโนมัติ** (สติกเกอร์, สวัสดีตอนเช้า, ขอบคุณครับ/ค่ะ — ลดขยะข้อความได้กว่า 80%)\n3. **เปิดดูผ่าน Real-Time Summary Portal** บนเว็บเบราว์เซอร์ (อัปเดตสดทุก 3 วินาที) พร้อมช่องค้นหา, ปุ่ม **สรุปรายงานประจำวัน (Executive Briefing)** กด Copy ส่งต่อได้ทันที และปุ่ม **ส่งออก CSV** เปิดใน Excel ได้เลย\n\n---\n\n## ✅ 2. สิ่งที่ต้องมีก่อนเริ่ม (Prerequisites)\n1. **Windows 10 หรือ Windows 11** (รองรับ PowerShell ที่มีมากับเครื่องอยู่แล้ว)\n2. **แอป LINE บนคอมพิวเตอร์ (LINE PC)** ที่ล็อกอินไว้เรียบร้อย"
  },
  {
    "sku": "PRO-SUNO-01",
    "wave": 4,
    "group": "automation",
    "groupLabel": "E-Commerce, Creative & Pro Engines",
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
    "tagline": "[พักจำหน่ายชั่วคราว — เก็บใช้ภายใน] เครื่องมือทดลอง Workflow ส่วนบุคคล (งดจำหน่ายสาธารณะตามนโยบาย Brand Safety & Compliance)",
    "shortDescription": "[พักจำหน่ายชั่วคราว — เก็บใช้ภายในเท่านั้น] เครื่องมือ Workflow Automation ส่วนบุคคลสำหรับงานภายในสตูดิโอ งดเปิดจำหน่ายสาธารณะตามมาตรฐาน Brand Safety & Platform Terms Compliance",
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/README_DEMO_DATA.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/songs.demo.csv",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/songs.demo.json",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/.gitignore",
      "src/build_inject_panel.js",
      "src/package.json",
      "src/run_suno_bot.bat",
      "src/songs.json",
      "src/suno_bot.js",
      "src/suno_browser_inject.js",
      "src/validate_songs.js"
    ],
    "quickstartExcerpt": "# 🚀 คู่มือติดตั้งและใช้งานใน 2 นาที (Quickstart Guide)\n**สินค้า:** Suno AI Browser Automation Bot (Playwright Batch Music Generator)\n**รหัสสินค้า (SKU):** `PRO-SUNO-01`\n**โดย:** AiAon Tech (`www.aiaon.tech` | LINE OA: `@deu6776s`)\n\n---\n\n## 🎯 ระบบนี้ช่วยงานอะไรคุณได้บ้าง?\nเบื่อไหมกับการต้องมานั่งก๊อปวาง **เนื้อเพลง (Lyrics) + สไตล์ดนตรี (Styles) + ชื่อเพลง (Song Title) + Exclude Styles** ทีละช่องซ้ำๆ เวลาทำเพลงทีละ 5–20 เพลง?\n\nแพ็กเกจนี้ให้ครบ **2 โหมดการทำงาน** ในชุดเดียว:\n1. **โหมดหลัก — Playwright Batch Bot (`src/suno_bot.js`)**:\n   - เปิด Google Chrome ด้วย Profile แยกเฉพาะ (ล็อกอิน Suno ครั้งเดียว จำ Session ยาวๆ)\n   - อ่านคิวเพลงจากไฟล์ `songs.json` ได้ทั้งแบบเลือกทีละเพลง, เลือกหลายเพลง (`1,3`), หรือรันยกคิว (`A`)\n   - กรอกทุกช่องอัตโนมัติ (Lyrics, Styles, Song Title, Exclude Styles) พร้อมเปิดโหมด Custom/Advanced และ More Options ให้เอง\n   - มีระบบความปลอดภัย **Confirm ก่อนกด Create** (กันพลาดเสียเครดิตฟรี) หรือเปิดโหมด Hands-Free ใน `.env` ได้\n   - บันทึกไฟล์ Log สรุปผลทุกครั้งที่รัน\n2. **โหมดโบนัส — 1-Click Floating Panel (`src/suno_browser_inject.js`)**:\n   - ไม่ต้องติดตั้ง Node.js ก็ใช้ได้! แค่ก๊อปโค้ดไปวางใน Console (`F12`) หน้าเว็บ Suno จะมีแผงเมนูลอยขึ้นมุมขวาบน คลิกชื่อเพลงปุ๊บกรอกครบทุกช่องทันที\n\n> ⚠️ **คำชี้แจงการใช้งาน (Personal Workflow Disclaimer):**\n> เครื่องมือนี้ออกแบบมาเพื่อ **ช่วยทุ่นแรงการกรอกข้อมูล (Personal Workflow Automation)** บนบัญชี Suno ส่วนตัวของผู้ใช้งานเองเท่านั้น ไม่ใช่เครื่องมือเจาะระบบหรือข้ามการยืนยันตัวตน ผู้ใช้งานควรล็อกอินด้วยบัญชีของตนเอง ตรวจสอบเครดิตก่อนสร้างเพลง และปฏิบัติตามเงื่อนไขการใช้งาน (Terms of Service) ของแพลตฟอร์ม Suno อยู่เสมอ"
  },
  {
    "sku": "PRO-VID-01",
    "wave": 4,
    "group": "automation",
    "groupLabel": "E-Commerce, Creative & Pro Engines",
    "title": "Automated Video & MV Studio Pipeline (FFmpeg + Playwright + HarfBuzz)",
    "category": "07_AI_OS_AND_AUTOMATION",
    "folderName": "PRO-VID-01_Automated_Video_MV_Studio_Pipeline",
    "zipFile": "PRO-VID-01_RELEASE_V1.zip",
    "zipSizeKb": 39.14,
    "diyPriceTHB": 1990,
    "vipPriceTHB": 4900,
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/DEMO-MV01/02_SUBTITLES_SRT/lyrics_en.srt",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/DEMO-MV01/02_SUBTITLES_SRT/lyrics_th.srt",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/DEMO-MV01/03_VIDEO_VISUALS/demo_slide_bg.html",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/DEMO-MV01/project_spec.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_voiceover_script.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_web_capture.json",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/ambient_bgm_synthesizer.py",
      "src/audio_master_engine.py",
      "src/beat_grid_srt_engine.py",
      "src/mv_video_renderer.py",
      "src/requirements.txt",
      "src/run_pipeline.py",
      "src/voiceover_tts_engine.py",
      "src/web_demo_recorder.py"
    ],
    "quickstartExcerpt": "# 🎬 คู่มือติดตั้งและใช้งานใน 2 นาที (Quickstart Guide)\n**สินค้า:** `PRO-VID-01` — Automated Video & MV Studio Pipeline (FFmpeg + Playwright + HarfBuzz)\n**พัฒนาโดย:** AiAon Tech (`www.aiaon.tech` | LINE OA: `@deu6776s`)\n\n---\n\n## 💡 ระบบนี้ทำอะไรได้บ้าง? (จบครบในชุดเดียว)\nชุดโรงงานผลิตวิดีโอและ MV อัตโนมัติแบบ Command-Line สำหรับสายครีเอเตอร์, ครูทำสื่อการสอน, สตูดิโอเพลง และสาย EdTech ที่เบื่อการตัดต่อซับภาษาไทยทีละบรรทัดและปวดหัวกับปัญหา **\"สระลอย / วรรณยุกต์ซ้อน\"** ใน FFmpeg แบบเดิมๆ:\n\n1. **เรนเดอร์ซับภาษาไทยไร้สระลอย 100% (HarfBuzz Engine):** ใช้ Chromium/Edge Headless เรนเดอร์ข้อความภาษาไทยเป็น PNG โปร่งใสความละเอียดสูงแล้ววางทับด้วย FFmpeg รองรับทั้ง **ซับนิ่งคมกริบ** และ **ซับปาดสีคาราโอเกะซ้ายไปขวาแบบเรียลไทม์**\n2. **ผลิตวิดีโอครบทุกสัดส่วนในคำสั่งเดียว:** ออกทั้ง **16:9 (1920×1080 YouTube)** และ **9:16 (1080×1920 TikTok / Reels / Shorts)** พร้อมระบบ **ตัดทีเซอร์ท่อนฮุค 15–30 วินาทีอัตโนมัติ**\n3. **Beat-Grid & Whisper SRT Sync Engine:** สร้างไฟล์ซับ `.srt` ตรงจังหวะห้องเพลงตามค่า BPM ได้ทันทีโดยไม่ต้องง้อ GPU หรือใช้โหมด `faster-whisper` จับคู่คำร้อง 100% Parity (แก้ปัญหา AI พิมพ์คำไทยผิด)\n4. **Broadcast Audio Mastering (-14 LUFS):** ปรับความดังเสียงให้ได้มาตรฐาน YouTube/TikTok พร้อมสร้างไฟล์ MP3 320 kbps และแทร็กช้า 85% (`slow_practice.mp3`) สำหรับสอนร้อง/ฝึกทำท่า\n5. **Playwright Web Demo Recorder & AI Voiceover:** อัดเดโมการใช้งานเว็บแอปอัตโนมัติพร้อมลูกศรเคอร์เซอร์และเอฟเฟกต์คลิก + สคริปต์พากย์เสียง AI (Gemini TTS / Edge TTS) พร้อมแคช SHA-256 และสร้างซับ `.srt` ให้อัตโนมัติ"
  },
  {
    "sku": "PRO-OMNI-01",
    "wave": 4,
    "group": "automation",
    "groupLabel": "E-Commerce, Creative & Pro Engines",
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
    "tagline": "ปิดการขาย 24 ชม. ครบทุกแชต ตรวจสลิปตรงธนาคาร 5 ชั้น ส่งไฟล์อัตโนมัติใน 3 วินาที! (ไม่รวมค่า API ตามการใช้งานจริง — BYOK)",
    "shortDescription": "ชุดสถาปัตยกรรมเรือธงระดับโปรดักชันที่รวมพนักงานขาย AI 24 ชม. (Facebook, IG, YouTube, LINE OA, TikTok) เข้ากับเครื่องยนต์ตรวจสลิปตรงธนาคาร 5 ชั้น (SlipOK + Supabase Atomic Lock) และระบบส่งมอบไฟล์ดิจิทัลลงลายเซ็น HMAC-SHA256 อัตโนมัติภายใน 3 วินาที พร้อมคู่มือ Deploy บน Next.js และ Render.com (หมายเหตุ: ราคาซอร์สโค้ด/ติดตั้งไม่รวมค่า API ตามการใช้งานจริง เช่น Gemini API, SlipOK, Meta/LINE — ระบบรองรับ BYOK เชื่อมบัญชีของลูกค้าเอง 100%)",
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo-architecture-preview.html",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo-orders.csv",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo-webhook-payloads.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/master-knowledge-brain.demo.json",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/db/001_used_slip_refs.sql",
      "src/package.json",
      "src/poller/omnichannel-auto-poller.mjs",
      "src/render.yaml",
      "src/services/ai-sales-brain.ts",
      "src/services/delivery-vault.ts",
      "src/services/lead-tracker.ts",
      "src/services/slip-verification.ts",
      "src/tsconfig.json"
    ],
    "quickstartExcerpt": "# 🚀 คู่มือติดตั้งฉบับ 2 นาที — Omnichannel 24/7 AI Sales Brain + 5-Layer SlipOK Auto-Delivery Engine (SKU: PRO-OMNI-01)\n\n> **สไตล์บ้านๆ เข้าใจง่าย ทำได้จริง โดย AiAon Tech (`www.aiaon.tech`)**\n> ชุดสถาปัตยกรรมเรือธงระดับโปรดักชัน เปลี่ยนแชตทุกช่องทางให้กลายเป็นพนักงานขาย AI 24 ชม. พร้อมตรวจสลิปตรงธนาคาร 5 ชั้น และส่งลิงก์ไฟล์ดิจิทัลอัตโนมัติภายใน 3 วินาที!\n\n---\n\n## 🎯 ระบบนี้ทำอะไรได้บ้าง?\n1. **Omnichannel 24/7 Auto-Poller (`src/poller/omnichannel-auto-poller.mjs`)**:\n   - เฝ้ากล่องข้อความ **Facebook Messenger**, **Instagram Direct** และ **YouTube Comments** ตลอด 24 ชม. พร้อมรองรับ Webhook ของ **LINE OA** และ **TikTok**\n   - มี Healthcheck Server + Self-Ping Keep-Alive ในตัว พร้อมรันฟรีบน Render / Railway / Koyeb\n2. **AI Sales Brain (`src/services/ai-sales-brain.ts`)**:\n   - ขับเคลื่อนด้วย **Google Gemini** อ่านแคตตาล็อกสินค้าจากไฟล์ JSON กลาง (Single Source of Truth) ไม่มั่วราคา ไม่แต่งลิงก์เอง\n   - แยกเจตนาลูกค้าอัตโนมัติ (ถามข้อมูล / พร้อมสั่งซื้อ / ขอใบเสนอราคา) และสร้าง QR พร้อมเพย์ให้ทันทีเมื่อลูกค้าพร้อมโอน\n   - มี **Built-in Rule Engine Fallback** ทำงานต่อได้ทันทีแม้ Gemini API ขัดข้องชั่วคราว\n3. **5-Layer Bank-Verified SlipOK Engine (`src/services/slip-verification.ts`)**:\n   - **ชั้นที่ 1 (Pending Order Guard):** ห้ามรับสลิปลอย ต้องมีออเดอร์ค้างเท่านั้น\n   - **ชั้นที่ 2 (Image Magic-Byte Guard):** ตรวจไฟล์ภาพจริง (JPG/PNG/WebP) ก่อนยิง API กันเสียโควตาฟรี\n   - **ชั้นที่ 3 (SlipOK Bank-Verified API):** เช็กตรงฐานข้อมูลธนาคารแห่งประเทศไทย ปลอม Photoshop/AI ไม่ได้ 100%"
  },
  {
    "sku": "PRO-QUANT-01",
    "wave": 4,
    "group": "automation",
    "groupLabel": "E-Commerce, Creative & Pro Engines",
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
    "tagline": "[พักจำหน่ายชั่วคราว — เก็บใช้ภายใน] โครงการวิจัยวิศวกรรมข้อมูลเชิงปริมาณภายใน (งดจำหน่ายสาธารณะตามนโยบาย Brand Safety & Compliance)",
    "shortDescription": "[พักจำหน่ายชั่วคราว — เก็บใช้ภายในเท่านั้น] โครงการวิจัยด้าน Data Engineering & Backtesting Simulation สำหรับการใช้งานภายใน งดเปิดจำหน่ายสาธารณะตามมาตรฐาน Brand Safety & Compliance",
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
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_ai_tuning_config.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_backtest_summary.csv",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_paper_portfolio.json",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_quant_dashboard_sample.html",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_swarm_brain.json",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/.github/workflows/keep_alive.yml",
      "src/Procfile",
      "src/README_ARCHITECTURE.md",
      "src/ai_optimizer.py",
      "src/aon_pure_sniper.py",
      "src/apex_exploit_scanner.py",
      "src/auto_runner.py",
      "src/chaser_catalyst_sniper.py",
      "src/clean_and_rebuild_sheets.py",
      "src/context_blueprint.py",
      "src/daily_briefing.py",
      "src/deadlock_breaker.py",
      "src/demo_runner.py",
      "src/early_over_scanner.py",
      "src/first_half_sniper.py",
      "src/giant_sniper.py",
      "src/google_apps_script_hub.js",
      "src/handicap_drop_scanner.py",
      "src/historical_ai_trainer.py",
      "src/late_goal_scanner.py",
      "src/live_tracker.py",
      "src/momentum_accelerator.py",
      "src/morning_report.py",
      "src/odds_anomaly_scanner.py",
      "src/odds_provider.py",
      "src/paper_trading.py",
      "src/predict_live.py",
      "src/prediction_auditor.py",
      "src/red_card_catalyst.py",
      "src/requirements.txt",
      "src/second_half_open_sniper.py",
      "src/second_half_sniper.py",
      "src/serial_sniper.py",
      "src/settle_portfolio.py",
      "src/sheets_sync.py",
      "src/swarm_intelligence.py",
      "src/sync_full_history.py",
      "src/team_intel_provider.py",
      "src/telegram_notifier.py",
      "src/titan_rebound_scanner.py",
      "src/vip_live_scanner.py",
      "src/zero_draw_shield.py"
    ],
    "quickstartExcerpt": "# 🚀 คู่มือติดตั้ง 2 นาที (Quickstart Guide)\n## PRO-QUANT-01: Sports Quantitative Data Analytics & Swarm Paper-Trading Engine (30 โมดูล)\n**โดย AiAon Tech** (`www.aiaon.tech` | LINE OA: `@deu6776s`)\n\n> **⚠️ ข้อสงวนสิทธิ์ด้านการศึกษาและวิจัย (Educational & Research Disclaimer):**\n> ชุดซอร์สโค้ดนี้ออกแบบมาเพื่อ **การวิเคราะห์ข้อมูลกีฬาเชิงปริมาณ (Quantitative Sports Data Analytics), วิศวกรรมข้อมูล (Data Engineering), การจำลองพอร์ตเสมือน (Paper-Trading Simulation) และการทดสอบกลยุทธ์ย้อนหลัง (Backtesting Research)** เพื่อการศึกษาและวิจัยเท่านั้น **ไม่สนับสนุนหรือส่งเสริมการพนันในทุกรูปแบบ** และไม่รับรองผลตอบแทนทางการเงินใดๆ\n\n---\n\n## 🎯 ระบบนี้ทำอะไรได้บ้าง?\nชุด Flagship Starter Kit นี้รวบรวมสถาปัตยกรรม Python แบบ Modular กว่า **36 โมดูล + Google Apps Script Hub** ที่ออกแบบมาเป็น 6 เลเยอร์หลัก:\n\n1. **Data Ingestion & Context Blueprint** (`live_tracker.py`, `odds_provider.py`, `team_intel_provider.py`, `context_blueprint.py`) — ดึงข้อมูลการแข่งขัน สถิติในสนาม (Shots on Target, Possession, Attacks, Red Cards) และความเคลื่อนไหวของตลาดแบบเรียลไทม์\n2. **Quantitative Signal & Anomaly Scanners (15+ โมดูล)** — โมดูลสแกนหาความผิดปกติทางสถิติ เช่น `odds_anomaly_scanner.py`, `late_goal_scanner.py`, `momentum_accelerator.py`, `deadlock_breaker.py`, `red_card_catalyst.py`, `early_over_scanner.py`, `handicap_drop_scanner.py`, `vip_live_scanner.py`\n3. **Federated Swarm Intelligence & Self-Optimizer** (`swarm_intelligence.py`, `ai_optimizer.py`, `historical_ai_trainer.py`) — ระบบรวมสมองหลายโหนด (Swarm Consensus) ที่ปรับจูนเกณฑ์คะแนน (Auto-Calibration) จากผล Backtest อัตโนมัติ"
  },
  {
    "sku": "SCH-EXAMLOCK-01",
    "wave": 5,
    "group": "school",
    "groupLabel": "School & Education Pro Systems",
    "title": "ระบบห้องสอบออนไลน์กันโกง ล็อกจอกันสลับแท็บ ตรวจคะแนนอัตโนมัติ | Exam Lock",
    "category": "06_SCHOOL_PRO_SYSTEMS",
    "folderName": "SCH-EXAMLOCK-01_Smart_OMR_Exam_Lock_AntiCheat",
    "zipFile": "SCH-EXAMLOCK-01_RELEASE_V1.zip",
    "zipSizeKb": 21.2,
    "diyPriceTHB": 0,
    "vipPriceTHB": 990,
    "targetPages": [
      "/systems",
      "/classroom"
    ],
    "tagline": "🎁 แจกฟรีของขวัญปีใหม่ 2570! ห้องสอบออนไลน์ OMR 2B ป้องกันสลับหน้าจอ + บล็อก Android Split-Screen + ส่งคะแนนเข้า Google Sheets ฟรี 0 บาท",
    "shortDescription": "🎁 ของขวัญปีใหม่ 2570 แจกฟรีซอร์สโค้ด 0 บาทสำหรับเพื่อนครูทุกท่าน! ระบบห้องสอบออนไลน์กระดาษคำตอบฝนวงกลม OMR 2B ที่ออกแบบจากประสบการณ์คุมสอบจริงในโรงเรียน มาพร้อม Anti-Cheat Engine 4 ชั้น: ตรวจคะแนนฝั่ง Server 100% (กด Inspect ไม่เจอเฉลย), สุ่มลำดับข้อและช้อยส์รายบุคคล (ชุดข้อสอบส่วนตัว #XXXX), Focus Guard จับสลับแท็บ + บล็อก Android Split-Screen / หน้าต่างลอย และล็อกหน้าจอทันทีเมื่อหลุดจอครบ 3 ครั้ง (ต้องให้ครูมากรอก PIN ปลดล็อก) พร้อมส่งคะแนนและไฮไลต์สีแดงเด็กหลุดจอเข้า Google Sheets อัตโนมัติ ฟรีค่าเซิร์ฟเวอร์ 0 บาทตลอดชีพ (หากไม่สะดวกติดตั้งเอง สามารถเลือกบริการ VIP Setup ได้ครับ)",
    "highlights": [
      "Anti-Cheat Engine 4 ชั้น: จับสลับแท็บ/พับแอปเรียลไทม์ + บล็อกโหมดแบ่งครึ่งจอและหน้าต่างลอยบน Android + ล็อกจอครบ 3 Strike รอครูกรอก PIN ปลดล็อก",
      "Zero-Trust Server-Only Grading: เฉลยเก็บไว้ฝั่ง Google Sheets 100% ไม่ส่งไปที่เครื่องนักเรียน ป้องกันการแอบดูเฉลยจาก Inspect/F12",
      "Seeded Personal Exam Set (#XXXX): สุ่มลำดับข้อสอบและสลับช้อยส์ ก-ข-ค-ง แยกตามรหัสนักเรียนแต่ละคน นั่งข้างกันโจทย์ไม่ตรงกัน",
      "แก้ข้อสอบ เปลี่ยนรหัสห้องสอบ และตั้ง PIN ครูได้เองในแท็บ CONFIG & QUESTIONS ของ Google Sheets ไม่ต้องแก้โค้ด",
      "ส่งคะแนนอัตโนมัติลงแท็บ RESULTS พร้อมป้องกันการส่งซ้ำ (ยึดครั้งที่ 1) และไฮไลต์สีแดงแถวที่มีการหลุดจอตั้งแต่ 2 ครั้งขึ้นไป"
    ],
    "techStack": [
      "Google Apps Script (Free 0฿)",
      "Google Sheets Database",
      "OMR 2B Interactive UI",
      "Focus Guard & Split-Screen Blocker",
      "Zero-Trust Server Grading"
    ],
    "filesInZip": [
      ".env.example",
      "01_คู่มือติดตั้ง_2นาที_QUICKSTART.md",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_exam_room_preview.html",
      "02_ตัวอย่างข้อมูล_DEMO_DATA/demo_questions_template.csv",
      "03_เงื่อนไขลิขสิทธิ์_LICENSE.txt",
      "config.example.json",
      "src/gas_standalone/Code.gs",
      "src/gas_standalone/Index.html",
      "src/gas_standalone/OmrWebhook.gs"
    ],
    "quickstartExcerpt": "# 🛡️ คู่มือติดตั้ง 2 นาที — ระบบห้องสอบออนไลน์กันโกง | Exam Lock (SCH-EXAMLOCK-01)\n1. สร้าง Google Sheets ใหม่ ➔ เมนู ส่วนขยาย (Extensions) ➔ Apps Script\n2. วางไฟล์ `Code.gs` และสร้างไฟล์ HTML ชื่อ `Index` แล้ววาง `Index.html` ➔ กดรันฟังก์ชัน `setupInitialSheets()` 1 ครั้ง ระบบจะสร้างแท็บ CONFIG, QUESTIONS และ RESULTS ให้อัตโนมัติ\n3. แก้ชื่อโรงเรียน รหัสเข้าห้องสอบ (`ROOM_CODE`) และรหัสครูปลดล็อก (`TEACHER_PIN`) ในแท็บ CONFIG ➔ ใส่ข้อสอบในแท็บ QUESTIONS\n4. กด Deploy ➔ เว็บแอป (ผู้มีสิทธิ์เข้าถึง: ทุกคน) ➔ นำลิงก์สร้าง QR Code ฉายขึ้นจอหน้าห้องสอบได้ทันที ฟรี 0 บาทตลอดชีพ!"
  }
];
