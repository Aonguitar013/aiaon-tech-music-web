export interface AiServiceTier {
  id: string;
  label: string;
  priceThb: number;
  unit: string;
  highlight: string;
}

export interface AiArbitrageService {
  sku: string;
  trackCode: "D1" | "D2" | "D3" | "D4";
  category: "vpa-research" | "interview" | "grading";
  badge: string;
  title: string;
  subtitle: string;
  painPoint: string;
  deliverables: string[];
  trustHighlights: string[];
  turnaround: string;
  botAlias: string;
  tiers: AiServiceTier[];
  accentBg: string;
  accentText: string;
  accentBorder: string;
}

export const AI_ARBITRAGE_SERVICES: AiArbitrageService[] = [
  {
    sku: "AIS-DPA-01",
    trackCode: "D1",
    category: "vpa-research",
    badge: "🔥 ขายดี #1 · สายวิทยฐานะ ว.PA / ค.ศ.2–4",
    title: "DPA / ว.PA Pre-Flight Auditor & Clip Coach",
    subtitle: "ตรวจแผนการสอนและคลิปการสอน 60 นาที เทียบเกณฑ์ ก.ค.ศ. ว 9/2564 ครบ 8+4 ตัวชี้วัด",
    painPoint:
      "กลัวคลิปสอนหรือแผนตกม้าตายเกณฑ์ DPA (เช่น ขาดร่องรอย ริเริ่ม-พัฒนา, เผลอตัดต่อ/ใส่ BGM, หรือขาด Peer Feedback) จนต้องรอแก้รอบใหม่",
    deliverables: [
      "ตรวจครบ 8 ตัวชี้วัดทักษะการสอน + 4 ตัวชี้วัดผลลัพธ์ผู้เรียน แยกเกณฑ์ ค.ศ.2 / ค.ศ.3 / ค.ศ.4",
      "เช็ก 6 จุดตกม้าตาย DPA (ความยาว ≤60 นาที, ห้ามตัดต่อ, เสียง, Active Learning, ความสอดคล้อง 3 ประสาน)",
      "Timestamp Clip Coach [MM:SS] ชี้นาทีทองและจุดเสี่ยงที่ควรปรับก่อนส่งจริง",
      "รายงาน PDF A4 พรีเมียม 4 หน้า พร้อมเช็กลิสต์แก้จุดอ่อนก่อนอัปขึ้นระบบ DPA",
    ],
    trustHighlights: [
      "PDPA Auto-Delete ลบคลิปจากเซิร์ฟเวอร์ทันทีหลังวิเคราะห์เสร็จ (Zero Retention)",
      "พัฒนาและทดสอบจริงกับเกณฑ์ ว 9/2564 เพื่อส่ง ค.ศ.3 ของครูอ้น",
    ],
    turnaround: "ส่งรายงาน PDF ภายใน 24 ชม.",
    botAlias: "ตรวจDPA",
    tiers: [
      {
        id: "plan",
        label: "ตรวจแผนการสอน + ผลลัพธ์ (Plan Check)",
        priceThb: 590,
        unit: "บาท/ครั้ง",
        highlight: "ตรวจแผนการสอน + หลักฐานผลลัพธ์ ครบ 8+4 ตัวชี้วัด + PDF 4 หน้า",
      },
      {
        id: "full",
        label: "ตรวจคลิปเต็มคาบ ≤60 นาที + แผน (Full Coach)",
        priceThb: 990,
        unit: "บาท/ครั้ง",
        highlight: "วิเคราะห์คลิปทั้งคาบพร้อม Timestamp [MM:SS] + 6 Red Flags + PDF 4 หน้า",
      },
    ],
    accentBg: "bg-blue-50",
    accentText: "text-blue-700",
    accentBorder: "border-blue-200",
  },
  {
    sku: "AIS-VOICE-01",
    trackCode: "D2",
    category: "interview",
    badge: "🎙️ เสียงสด Gemini Live API · สอบภาค ค 2570",
    title: "KruRank AI Voice Interview Coach",
    subtitle: "ซ้อมสอบสัมภาษณ์ ภาค ค ครูผู้ช่วย สพฐ. และ รอง ผอ./ผอ. ด้วยเสียง AI สด + ประเมิน 5 มิติ",
    painPoint:
      "ตื่นเต้นเมื่อเจอกรรมการถามจี้เรื่องกฎหมายใหม่ปี 2570 (ว 6/2569, พ.ร.บ.ปรับเป็นพินัย 2565) หรือตอบวกวนขาดโครงสร้าง STAR จนคะแนนภาค ค ไม่ติดอันดับต้น",
    deliverables: [
      "จำลองกรรมการสอบสัมภาษณ์ 3 สาย (บริหาร, กฎหมาย 2570, สถานการณ์จริง) โต้ตอบเสียงสดเรียลไทม์",
      "ประเมินคะแนนครบ 5 มิติเต็ม 100 คะแนน (บุคลิกภาพ, กฎหมาย 2570, วิสัยทัศน์, แก้ปัญหา, STAR)",
      "ใบประเมิน PDF พรีเมียม 3 หน้า พร้อมแผนภาพเรดาร์ 5 แกน + สคริปต์อัปเกรดคำตอบระดับ 10/10",
      "แผนฝึกซ้อมโค้งสุดท้าย 7 วัน + โพย 6 กฎหมายสอบเปลี่ยนใหม่ปี 2570",
    ],
    trustHighlights: [
      "อัปเดตตัวบทกฎหมายปี 2570 เป๊ะ หลบกับดักตำราเก่า 100%",
      "ประมวลผลเสียงในหน่วยความจำแบบ Zero Audio Storage (PDPA Safe)",
    ],
    turnaround: "ใช้งานได้ทันทีหลังโอน + รับ PDF สรุปผล",
    botAlias: "ซ้อมสัมภาษณ์AI",
    tiers: [
      {
        id: "kru",
        label: "สายครูผู้ช่วย สพฐ. (ว 6/2569 & รอบทั่วไป)",
        priceThb: 490,
        unit: "บาท/แพ็ก",
        highlight: "ซ้อมสัมภาษณ์ 3 รอบ + ใบประเมิน 5 มิติ PDF 3 หน้า + โพย 6 กฎหมาย 2570",
      },
      {
        id: "director",
        label: "สายรอง ผอ. / ผอ.สถานศึกษา (ว 12/2568)",
        priceThb: 990,
        unit: "บาท/แพ็ก",
        highlight: "ซ้อมนำเสนอวิสัยทัศน์ 50 คะแนน + ระเบียบพัสดุ + ใบประเมิน PDF 3 หน้า",
      },
    ],
    accentBg: "bg-indigo-50",
    accentText: "text-indigo-700",
    accentBorder: "border-indigo-200",
  },
  {
    sku: "AIS-RES5-01",
    trackCode: "D3",
    category: "vpa-research",
    badge: "📊 Python สถิติเป๊ะ 100% · TH SarabunPSK",
    title: "AI วิจัยในชั้นเรียน 5 บทอัตโนมัติ",
    subtitle: "ส่งไฟล์ Excel คะแนน Pre/Post → คำนวณ t-test & E1/E2 ด้วย Python + เจน Word & PDF พร้อมส่ง",
    painPoint:
      "ปลายภาคงานล้นมือ ต้องทำวิจัยในชั้นเรียน 5 บทส่งวิชาการ/แนบ ว.PA แต่กลัว AI คิดเลขมั่วหรือจัดหน้า Word ราชการไทยเละ",
    deliverables: [
      "คำนวณสถิติจริงด้วย Python 100% (Mean, S.D., E1/E2, Dependent t-test, df, p-value) 0% Hallucination",
      "ไฟล์ Word (.docx) แก้ไขได้ ฟอนต์ TH SarabunPSK 16 pt ตัดคำไทยกระจายแท้ + ระยะขอบมาตรฐานวิจัยไทย",
      "ตารางวิชาการ 3 เส้น (APA/ไทย) ครบทั้งบทที่ 4 (ตาราง E1/E2, t-test, สรุปคะแนนรายบุคคล)",
      "ไฟล์ PDF พร้อมพิมพ์เข้าเล่มส่งผู้บริหาร/แนบประเมิน ว.PA ทันที",
    ],
    trustHighlights: [
      "ห้าม AI แตะตัวเลขสถิติ คำนวณด้วยสูตรมาตรฐานทางสถิติ 100%",
      "ส่งออก PDF ผ่านมาตรฐานงานสารบรรณไทย ตรวจ Visual QA ทุกหน้า",
    ],
    turnaround: "รับไฟล์ Word + PDF ภายใน 24 ชม.",
    botAlias: "วิจัย5บท",
    tiers: [
      {
        id: "standard",
        label: "ชุดมาตรฐาน วิจัย 5 บท (Word + PDF)",
        priceThb: 390,
        unit: "บาท/เรื่อง",
        highlight: "คำนวณสถิติ E1/E2 & t-test ครบ + ไฟล์ Word TH SarabunPSK + PDF พร้อมส่ง",
      },
      {
        id: "plus_slide",
        label: "ชุด Plus (+ สไลด์นำเสนอวิจัย 10 หน้า)",
        priceThb: 580,
        unit: "บาท/เรื่อง",
        highlight: "ได้ครบชุดมาตรฐาน + สไลด์สรุปวิจัยสำหรับนำเสนอ PLC / กรรมการ ว.PA",
      },
    ],
    accentBg: "bg-amber-50",
    accentText: "text-amber-800",
    accentBorder: "border-amber-200",
  },
  {
    sku: "AIS-VIS5-01",
    trackCode: "D4",
    category: "grading",
    badge: "📸 ลดเวลาตรวจงาน 90% · ส่งออก ปพ.5 / SGS",
    title: "AI Vision ตรวจใบงานลง ปพ.5 / SGS อัตโนมัติ",
    subtitle: "ถ่ายรูปใบงาน/กระดาษคำตอบ → AI อ่านคำตอบ + Python รวมคะแนน → ส่งออก Excel ปพ.5 & CSV SGS",
    painPoint:
      "ตรวจใบงาน 200–300 แผ่นแล้วต้องมานั่งกรอกคะแนนลง ปพ.5 และระบบ SGS ทีละคน เสียเวลาหลายชั่วโมงและเสี่ยงตาลายกรอกผิดช่อง",
    deliverables: [
      "เว็บแอปอัปโหลดภาพใบงานทีละหลายใบ ย่อภาพอัตโนมัติและสแกนด้วย Gemini Vision",
      "ระบบติดธงเหลือง 'รอครูตรวจซ้ำ' อัตโนมัติทุกใบที่ลายมือจาง (<85% Confidence)",
      "ส่งออก Excel ปพ.5 (พร้อมสูตร + แท็บวิเคราะห์จุดอ่อนรายข้อ) และ CSV UTF-8 BOM พร้อมวางลง SGS",
      "รายงานสรุปผลรายห้อง PDF 2 หน้า แยกกลุ่มนักเรียนที่ต้องสอบแก้ตัวตามเกณฑ์วิชาการ",
    ],
    trustHighlights: [
      "Zero Cloud Storage Retention ภาพใบงานไม่ถูกเก็บค้างบนเซิร์ฟเวอร์",
      "แพ็กเกจกลุ่มสาระ/โรงเรียน (2,900฿) เบิกงบ <5,000฿ ไม่ต้องลง e-GP",
    ],
    turnaround: "เปิดสิทธิ์ใช้งานได้ทันทีหลังโอน",
    botAlias: "ตรวจใบงานAI",
    tiers: [
      {
        id: "teacher",
        label: "แพ็กเกจครู 1 เทอม (Semester Pass)",
        priceThb: 590,
        unit: "บาท/เทอม",
        highlight: "ตรวจใบงานได้สูงสุด 1,500 แผ่น/เทอม (~35 ห้อง) + ส่งออก Excel ปพ.5 & SGS",
      },
      {
        id: "school",
        label: "แพ็กเกจกลุ่มสาระ / โรงเรียน (B2B สพฐ.)",
        priceThb: 2900,
        unit: "บาท/เทอม",
        highlight: "ไม่จำกัดครูในกลุ่มสาระ + ออกใบเสนอราคา/TOR เบิกงบ <5,000฿ ไม่ต้องลง e-GP",
      },
    ],
    accentBg: "bg-emerald-50",
    accentText: "text-emerald-800",
    accentBorder: "border-emerald-200",
  },
];

export const AI_SERVICES_FAQ = [
  {
    q: "ข้อมูลคลิปการสอนและรายชื่อนักเรียนปลอดภัยตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA) หรือไม่?",
    a: "ปลอดภัย 100% ครับ ทุกบริการในกลุ่ม AiAon AI Services ทำงานบน Paid Tier API (ไม่มีการนำข้อมูลลูกค้าไปเทรนโมเดล) พร้อมระบบ PDPA Auto-Delete ลบไฟล์คลิปและภาพออกจาก API ทันทีที่วิเคราะห์เสร็จ และลบไฟล์ชั่วคราวฝั่งบริการภายใน 24 ชั่วโมง",
  },
  {
    q: "วิจัยในชั้นเรียน 5 บท (D3) กับตรวจใบงาน ปพ.5 (D4) AI จะคิดเลขผิด (Hallucination) ไหม?",
    a: "ไม่ผิด 100% ครับ เพราะเราแยกสมองคำนวณออกจาก AI อย่างเด็ดขาด โดยใช้ Python คำนวณค่าทางสถิติทั้งหมด (Mean, S.D., E1/E2, Dependent t-test, p-value และการรวมคะแนนปรนัย) แบบ Deterministic 100% ไม่ให้ AI เดาตัวเลขเอง",
  },
  {
    q: "ขั้นตอนการสั่งใช้บริการและรับงานต้องทำอย่างไร?",
    a: "กดปุ่ม 'สั่งใช้บริการผ่าน LINE OA @deu6776s' ของบริการที่ต้องการ แจ้งรหัสสินค้า (SKU) และโอนผ่าน PromptPay ตรวจสอบสลิปอัตโนมัติ 3 วินาทีด้วย SlipOK จากนั้นส่งไฟล์/เริ่มใช้งานและรับรายงาน PDF/Word/Excel ผ่าน LINE ได้เลยครับ",
  },
  {
    q: "ครูสามารถเบิกงบโรงเรียน (B2B สพฐ.) ได้หรือไม่?",
    a: "สำหรับแพ็กเกจกลุ่มสาระ/โรงเรียน (เช่น D4 แพ็กกลุ่มสาระ 2,900฿ หรือจับคู่กับระบบโรงเรียนใน /systems) สามารถออกใบเสนอราคา ร่างบันทึกข้อความข้อ 22 และ TOR ย่อในหมวด 'ชุดสื่อดิจิทัลและวัสดุการศึกษา' วงเงินไม่เกิน 5,000 บาท (กค 0405.4/ว 322 ไม่ต้องลง e-GP) ได้ทันทีครับ",
  },
  {
    q: "บริการตรวจคลิป DPA (D1) รองรับวิทยฐานะระดับไหนบ้าง?",
    a: "รองรับครบทั้ง 3 ระดับตามเกณฑ์ ก.ค.ศ. ว 9/2564 ได้แก่ ชำนาญการ (ค.ศ.2 · แก้ไขปัญหา ≥65%), ชำนาญการพิเศษ (ค.ศ.3 · ริเริ่ม พัฒนา ≥70%), และเชี่ยวชาญ (ค.ศ.4 · คิดค้น ปรับเปลี่ยน ≥75%) ครับ",
  },
];
