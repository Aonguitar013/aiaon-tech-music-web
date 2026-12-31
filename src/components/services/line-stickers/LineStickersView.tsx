"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  CheckCircle2,
  MessageCircle,
  ArrowRight,
  ArrowLeft,
  ExternalLink,
  ShieldCheck,
  Gift,
  Palette,
  Camera,
  Award,
  Check,
  Smile,
  Music,
  HelpCircle,
  ChevronDown,
  Wand2,
  Upload,
  User,
  Phone,
  FileText,
  Loader2,
  Send,
  RefreshCw,
  X,
  Eye,
  MoveHorizontal,
} from "lucide-react";
import { useLineModal, isMobileDevice } from "@/components/ui/LineOrderModal";
import { getLineOrderUrl } from "@/lib/line";
import { useSiteLang } from "@/components/providers/LanguageProvider";

interface StickerPackage {
  id: string;
  code: string;
  name: string;
  countLabel: string;
  count: number;
  price: string;
  priceNum: number;
  originalPrice: string;
  badge?: string;
  badgeColor?: string;
  isPopular?: boolean;
  deliveryDays: string;
  tagline: string;
  description: string;
  features: string[];
  borderClass: string;
  btnGradient: string;
}

const STICKER_PACKAGES: StickerPackage[] = [
  {
    id: "starter-8",
    code: "STK-08",
    name: "Starter 3D Pack (ชุดเริ่มต้น 8 รูป)",
    countLabel: "สติกเกอร์ภาพนิ่ง 3D 8 รูป + ฟรีภาพปกแชท",
    count: 8,
    price: "990 ฿",
    priceNum: 990,
    originalPrice: "1,590 ฿",
    badge: "⚡ เริ่มต้นคุ้มค่า • จบไวในงบเบาๆ",
    badgeColor: "bg-cyan-50 text-cyan-800 border-cyan-200",
    deliveryDays: "ผลิตภาพ 1–2 วัน (LINE ตรวจอนุมัติเฉลี่ย 1–3 วัน)",
    tagline: "ชุดเริ่มต้น 8 คำพูดฮิตประจำตัว (สำหรับทุกอาชีพ & แชทส่วนตัว)",
    description:
      "เหมาะสำหรับผู้ที่อยากมีสติกเกอร์คาแรกเตอร์ 3D ของตัวเอง ลูกน้อย คู่รัก หรือร้านค้า ไว้ส่งในแชทกลุ่มทำงานและครอบครัวในงบประหยัด",
    features: [
      "ปั้นคาแรกเตอร์ 3D พรีเมียมจากรูปถ่ายจริง 1 ชุดแต่งกาย (เลือกสีชุด/พร็อพได้)",
      "สติกเกอร์ภาพนิ่ง 3D คมชัดสูง 8 ท่าทาง + 8 คำพูดฮิต (เลือกคำพูดเองได้ทุกคำ)",
      "ไดคัทพื้นหลังใส ตีขอบขาว + ป้ายข้อความฟอนต์อ่านง่ายคมชัด",
      "จัดทำภาพหน้าปกสติกเกอร์ (Main) และไอคอนถาดแชท (Tab) ครบมาตรฐาน LINE",
      "ดูแลส่งตรวจอนุมัติขึ้น LINE STORE + ส่งเป็นของขวัญ (Gift) เข้า LINE ให้ใช้ฟรี 1 ชุด",
      "แถมฟรี! ไฟล์ภาพ PNG พื้นหลังใสความละเอียดสูงทั้ง 8 รูป (ใช้แต่งภาพ/สไลด์/ปกร้านได้ทันที)",
    ],
    borderClass:
      "border-[#E2E8F0] hover:border-cyan-400 hover:shadow-md",
    btnGradient:
      "from-[#2563EB] to-[#0891B2] hover:from-[#1D4ED8] hover:to-[#0E7490] text-white",
  },
  {
    id: "pro-16",
    code: "STK-16",
    name: "Signature Pro 16 Pack (ชุดยอดนิยม 16 รูป)",
    countLabel: "สติกเกอร์ภาพนิ่ง 3D 16 รูป + ฟรีภาพปกแชท",
    count: 16,
    price: "1,490 ฿",
    priceNum: 1490,
    originalPrice: "2,490 ฿",
    badge: "🔥 ขายดีอันดับ 1 • คุ้มค่าที่สุด!",
    badgeColor:
      "bg-[#06C755] text-[#052E16] border-[#059669]",
    isPopular: true,
    deliveryDays: "ผลิตภาพ 2–3 วัน (LINE ตรวจอนุมัติเฉลี่ย 1–3 วัน)",
    tagline: "ครบทุกอารมณ์ทำงาน ตอบลูกค้า สอนหนังสือ ประชุม และชีวิตประจำวัน",
    description:
      "เซ็ตมาตรฐานยอดนิยม 16 รูป ครอบคลุมทั้งคำทักทาย รับทราบ ส่งงาน ปิดการขาย ให้กำลังใจ และมุกน่ารักๆ ใช้ได้คุ้มทุกสถานการณ์!",
    features: [
      "ปั้นคาแรกเตอร์ 3D พรีเมียมจากรูปถ่ายจริง (เลือกชุด สีเสื้อ โลโก้บนอกเสื้อ & พร็อพคู่ใจได้)",
      "สติกเกอร์ภาพนิ่ง 3D จัดเต็ม 16 ท่าทาง + 16 คำพูด (มีโพยสำเร็จรูป 6 สายอาชีพให้จิ้มเลือก)",
      "ไดคัทพื้นหลังใส ตีขอบขาวสติกเกอร์ + ป้ายคำพูดฟอนต์ Prompt สีสดคมชัด 100%",
      "ตรวจเช็กระเบียบ LINE Creators Market ทุกพิกเซล การันตีดูแลจนผ่านการอนุมัติ 100%",
      "เลือกเปิดขายสาธารณะ หรือตั้งค่าส่วนตัว (ซื้อได้เฉพาะคนที่มีลิงก์) + ส่ง Gift ฟรี 1 ชุดทันที!",
      "แถมฟรี! ไฟล์ PNG 16 ท่าความละเอียดสูง ใช้ทำปกร้าน / สื่อการสอน / ว.PA / คลิปสั้นเชิงพาณิชย์ได้",
    ],
    borderClass:
      "border-[#06C755] shadow-md lg:scale-[1.02] ring-2 ring-[#06C755]/25",
    btnGradient:
      "from-[#06C755] to-[#05B34C] hover:from-[#05B34C] hover:to-[#049B42] text-[#052E16]",
  },
  {
    id: "vip-24",
    code: "STK-24",
    name: "รับทำสติกเกอร์ LINE 3D ส่วนตัว 24 รูป (คละ 2–3 ชุด) — ครบพร้อมส่งตรวจ สำหรับครู/วิทยากร",
    countLabel: "สติกเกอร์ภาพนิ่ง 3D 24 รูป (คละชุดได้ 2-3 ชุด)",
    count: 24,
    price: "1,990 ฿",
    priceNum: 1990,
    originalPrice: "3,490 ฿",
    badge: "👑 แนะนำหลัก • คละชุดคุ้มสุดระดับ VIP / องค์กร",
    badgeColor: "bg-amber-50 text-amber-800 border-amber-200",
    deliveryDays: "ผลิตภาพ 3–4 วัน (LINE ตรวจอนุมัติเฉลี่ย 1–3 วัน)",
    tagline: "คละชุดทำงาน + ชุดลำลอง + ชุดยูนิฟอร์มร้าน/องค์กร ในเซ็ตเดียว",
    description:
      "สำหรับเจ้าของแบรนด์ ผู้บริหาร คุณครู หรือคู่รัก/ครอบครัว ที่ต้องการสติกเกอร์ชุดใหญ่ 24 รูป สามารถคละชุดแต่งกายได้ถึง 3 สไตล์ในคอลเลกชันเดียว",
    features: [
      "ปั้นคาแรกเตอร์ 3D คละชุดแต่งกายได้ 2–3 ชุด (เช่น ชุดสูทผู้บริหาร + ชุดยูนิฟอร์มร้าน + ชุดลำลองไปเที่ยว)",
      "สติกเกอร์ภาพนิ่ง 3D ชุดใหญ่ 24 ท่าทาง + 24 คำพูด ครอบคลุมทั้งแชทงาน แชทลูกค้า และแชทครอบครัว",
      "ไดคัทพื้นหลังใส ตีขอบขาว + ออกแบบป้ายข้อความแยกโทนสีหรือคุมโทนสีแบรนด์ (CI Color)",
      "ดูแลส่งตรวจอนุมัติขึ้น LINE STORE ครบวงจร (พร้อมออกใบเสนอราคา/ใบเสร็จรับเงินสำหรับองค์กรได้)",
      "ส่งสติกเกอร์ชุดจริงเป็นของขวัญ (Gift) ให้คุณและคนสนิทรวม 2 ชุดฟรีทันทีที่อนุมัติ!",
      "แถมฟรี! คลังภาพ PNG คาแรกเตอร์ 24 แอ็กชัน สำหรับสร้าง Personal Branding & การตลาดครบวงจร",
    ],
    borderClass:
      "border-[#FDE68A] hover:border-amber-400 hover:shadow-md",
    btnGradient:
      "from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-[#0F172A]",
  },
];

const SET1_CAPTIONS = [
  "สุดยอดไปเลย!",
  "ช็อกเลยครับ!",
  "ปูเสื่อรอดู...",
  "แอบส่องแป๊บ",
  "อุ๊ย! ขำไม่ไหว",
  "หมดสภาพ...",
  "ไฟลุกพร้อมลุย!",
  "สวัสดี / ขอบคุณครับ",
  "เดี๋ยวก่อน! งานเข้าแล้ว",
  "ร้องไห้หนักมาก",
  "เลิฟเลยครับ!",
  "เย้! ยินดีด้วยคร้าบ!",
  "ขอบคุณจากใจครับ",
  "ขอคิดดูก่อนนะ...",
  "เฮ้อ... โล่งอก!",
  "ฝันดี ราตรีสวัสดิ์",
];

const SET2_CAPTIONS = [
  "พร้อมลุย!",
  "1.. 2.. 3.. ไป!",
  "เช็กซาวด์ OK!",
  "ตั้งสายแป๊บ...",
  "เอาไป 10 เต็ม!",
  "ผิดคอร์ด!!",
  "เข้าห้องซ้อมด่วน!",
  "ส่งคลิปซ้อมด้วย!",
  "อินเนอร์มาเต็ม!",
  "รัวกลองรอเลย!",
  "ขอบคุณครับ",
  "ตรวจงานโต้รุ่ง...",
  "รวมวงด่วน!",
  "รับทราบ จัดให้!",
  "555+ ขำไม่ไหว",
  "เจอกันคาบหน้า!",
];

type PortfolioSetId = "set4_yadom" | "set5_football" | "set3_khaotom" | "set2" | "set1";

interface PortfolioSetConfig {
  id: PortfolioSetId;
  folder: string;
  tabLabel: string;
  title: string;
  statusBadge: string;
  isLive: boolean;
  storeUrl: string;
  activeTabClass: string;
  captions: string[];
}

const PORTFOLIO_SETS: PortfolioSetConfig[] = [
  {
    id: "set4_yadom",
    folder: "set4_yadom",
    tabLabel: "🌿 น้องยาดมเขียว 3D (24 รูป)",
    title: "น้องยาดมเขียว 3D พลังชีวิตคนไทย (Nong Yadom 3D • มาสคอต)",
    statusBadge: "🟡 ส่งตรวจ LINE Creators แล้ว (ID: 49404291)",
    isLive: false,
    storeUrl: "https://line.me/S/shop/sticker/author/6844942",
    activeTabClass: "bg-linear-to-r from-emerald-400 to-teal-500 text-zinc-950 shadow-[0_0_20px_rgba(16,185,129,0.4)]",
    captions: [
      "ขอสูดแป๊บ!", "ชื่นใจสุดๆ", "รับทราบจ้า!", "ขอบคุณมากนะ",
      "สวัสดีเช้าวันใหม่", "ความดันขึ้นแล้วนะ!", "จะเป็นลม...", "งานเข้าจนหน้ามืด",
      "ใจเย็นๆ สูดลึกๆ", "รอดเพราะอันนี้แหละ", "ประชุมยาวมาก!", "สู้ชีวิต แต่ชีวิตสู้กลับ",
      "ขอพักสมอง 5 นาที", "โอเค จัดไป!", "สู้ๆ นะ เดี๋ยวก็ผ่านไป", "หิวแล้ว กินไรดี?",
      "เงินเดือนออกยัง?", "สภาพตอนบ่ายสาม", "ปวดหัวตุ้บๆ", "ช็อกเลยดิ!",
      "5555 ขำจนหอบ", "กำลังรีบไป!", "เติมพลังสมุนไพร!", "หมดแรงแล้ว ฝันดีนะ",
    ],
  },
  {
    id: "set5_football",
    folder: "set5_football",
    tabLabel: "⚽ ไอ้ลูกบอลสายปั่น (24 รูป)",
    title: "ไอ้ลูกบอลสายปั่น ขิงเพื่อนบอล (Troll Football 3D • มาสคอต)",
    statusBadge: "🟡 กำลังตรวจ LINE Creators (ID: 49399480)",
    isLive: false,
    storeUrl: "https://line.me/S/shop/sticker/author/6844942",
    activeTabClass: "bg-linear-to-r from-amber-400 to-orange-500 text-zinc-950 shadow-[0_0_20px_rgba(245,158,11,0.4)]",
    captions: [
      "รับปี๊บไหมเพื่อน?", "ออกจากรูได้แล้ว!", "เงียบกริบเลยนะกลุ่มนี้", "สภาพ!",
      "คาบ้านเลยนะ!", "ข้างบนหนาวจัง!", "ปีหน้าว่ากันใหม่นะ", "แชมป์ว่าวอีกแล้ว!",
      "เช็กตารางคะแนนแป๊บ", "ตื่นยัง? บอลจบแล้ว", "ไหนบอกจะถล่ม?", "เซฟโค้ชด้วยนะ!",
      "ยับเลยเพื่อนรัก!", "ขอเสียงคนแพ้หน่อย!", "ไม่ได้โม้ แค่เรื่องจริง", "ทีมคนจริง ไม่พูดเยอะ",
      "VAR เช็กด่วน!", "กรรมการเข้าข้างป่ะเนี่ย!", "โดนทดเจ็บอีกแล้ว!", "ปลดโค้ชเถอะ!",
      "คืนนี้เจอกัน อย่าหนี!", "ขอคลุมปี๊บแป๊บ...", "ขอมุดหลุมก่อนนะ", "ปิดไฟนอนดีกว่า...",
    ],
  },
  {
    id: "set3_khaotom",
    folder: "set3_khaotom",
    tabLabel: "🐾 ข้าวต้มแมวแฉ็ง (สัตว์เลี้ยง 3D)",
    title: "ข้าวต้มแมวแฉ็ง (Khao Tom - Cute Daily Life • สัตว์เลี้ยง)",
    statusBadge: "🟢 ผ่านอนุมัติแล้ว บน LINE STORE (ID: 49380562)",
    isLive: true,
    storeUrl: "https://line.me/S/sticker/38176379",
    activeTabClass: "bg-linear-to-r from-pink-400 to-rose-500 text-zinc-950 shadow-[0_0_20px_rgba(244,63,94,0.4)]",
    captions: [
      "สวัสดีวันสดใสจ้า", "คิดถึงที่สุดเลย!", "เป็นห่วงนะรู้ไหม", "ทานข้าวหรือยังจ๊ะ?",
      "รักที่สุดในโลก!", "กอดๆ เติมพลังนะ", "กลับบ้านดีๆ น้า", "สู้ๆ นะคนเก่ง!",
      "ขอบคุณที่ดูแลกันนะ", "โอเค ตามใจเลยจ้า!", "งอนแล้วนะ ง้อด้วย!", "โชคดี มีความสุขนะ",
      "เฮงๆ รวยๆ ตลอดไป", "สุขภาพแข็งแรงนะจ๊ะ", "พักผ่อนบ้างนะ เป็นห่วง", "ฝันดี ราตรีสวัสดิ์จ้า",
    ],
  },
  {
    id: "set2",
    folder: "set2",
    tabLabel: "🎸 ครูดนตรีสากล (On Sale)",
    title: "iAon - ครูดนตรีสากลสายลุย (iAon - Western Music Teacher)",
    statusBadge: "🟢 ON SALE บน LINE STORE (ID: 49349839)",
    isLive: true,
    storeUrl: "https://line.me/S/sticker/38159226",
    activeTabClass: "bg-linear-to-r from-[#06C755] to-emerald-500 text-zinc-950 shadow-[0_0_20px_rgba(6,199,85,0.35)]",
    captions: SET2_CAPTIONS,
  },
  {
    id: "set1",
    folder: "set1",
    tabLabel: "😊 Daily Expressions (On Sale)",
    title: "iAon - Daily Expressions (ไอ้อ้น สติกเกอร์พูดได้รายวัน)",
    statusBadge: "🟢 ON SALE บน LINE STORE (ID: 49318083)",
    isLive: true,
    storeUrl: "https://line.me/S/sticker/38143374",
    activeTabClass: "bg-linear-to-r from-cyan-400 to-blue-500 text-zinc-950 shadow-[0_0_20px_rgba(6,182,212,0.35)]",
    captions: SET1_CAPTIONS,
  },
];

const PRESET_CAPTION_PACKS: Record<string, { label: string; words: string[] }> = {
  office: {
    label: "🏢 โพยออฟฟิศ: พนักงานออฟฟิศ / สายทำงาน / WFH ยอดฮิต",
    words: [
      "สวัสดีคร้าบ/ค่ะ",
      "รับทราบ! จัดให้",
      "โอเค ตามนี้เลย!",
      "ขอบคุณมากจ้า",
      "สุดยอดไปเลย!",
      "กำลังปั่นงาน...",
      "ติดประชุมด่วน!",
      "ส่งไฟล์แล้วนะ!",
      "รออนุมัติจ้า",
      "ตามงานหน่อยนะ!",
      "งานเข้าอีกแล้ว!",
      "กาแฟเยียวยาใจ",
      "เคลียร์งานเสร็จ!",
      "สู้ๆ นะทีมเรา!",
      "เลิกงานแล้ว บาย!",
      "ฝันดี พักผ่อนนะ",
      "ขอแก้แป๊บเดียว!",
      "ไฟลุกท่วมโต๊ะ!",
      "เดดไลน์มารอแล้ว",
      "เงินเดือนออกแล้ว!",
      "พักเที่ยงกันเถอะ",
      "ฝากดูอันนี้หน่อย",
      "ยินดีด้วยนะ!",
      "กลับบ้านปลอดภัย!",
    ],
  },
  general: {
    label: "📚 โพยคุณครู: คำพูดครูยอดฮิตทั่วไป (ใช้ได้ทุกวัน)",
    words: [
      "สวัสดีจ้า",
      "รับทราบ!",
      "ขอบคุณมากจ้า",
      "สุดยอดไปเลย!",
      "ส่งงานด้วยนะ!",
      "กำลังปั่นงาน...",
      "ติดประชุมด่วน!",
      "สอนอยู่จ้า",
      "เอาไปเลย เกรด 4!",
      "สู้ๆ นะทุกคน!",
      "งานเข้าอีกแล้ว!",
      "พักเบรกเติมพลัง",
      "ตรวจงานเรียบร้อย!",
      "โอเค จัดไป!",
      "เหนื่อยจัง พักแป๊บ",
      "ฝันดี ราตรีสวัสดิ์",
      "ตรงเวลาด้วยนะ!",
      "เก่งมากลูกศิษย์!",
      "ฝากดูแลด้วยนะ",
      "กำลังเดินทางจ้า",
      "เช็กชื่อหน่อยจ้า!",
      "เลิฟเลย!",
      "ยินดีด้วยนะ!",
      "เจอกันพรุ่งนี้!",
    ],
  },
  executive: {
    label: "🏛️ โพยผู้บริหาร: หัวหน้างาน / ผู้บริหาร / ผอ. / เจ้าของธุรกิจ",
    words: [
      "สวัสดีครับ/ค่ะ",
      "รับทราบ ดำเนินการเลย",
      "อนุมัติ! จัดไป",
      "ขอบคุณทีมงานทุกคน",
      "ติดประชุมผู้บริหาร",
      "ฝากติดตามเรื่องด้วย",
      "เอกสารเรียบร้อยดีมาก",
      "ด่วนที่สุด!",
      "ยอดเยี่ยมมากครับ",
      "เป็นกำลังใจให้นะครับ",
      "เดินทางปลอดภัย",
      "พักดื่มกาแฟก่อน",
      "สรุปผลส่งด้วยนะครับ",
      "โอเค ตามนี้เลย",
      "สู้ไปด้วยกัน!",
      "พักผ่อนนะครับ",
      "รบกวนตรวจทานด้วย",
      "ขอบคุณสำหรับความร่วมมือ",
      "เจอกันที่ห้องประชุม",
      "พร้อมลุยงานใหญ่!",
      "ภูมิใจในทีมนี้!",
      "จัดส่งตามกำหนด",
      "ยินดีด้วยครับ!",
      "ราตรีสวัสดิ์ครับ",
    ],
  },
  activity: {
    label: "🎸 โพยครูสายลุย: ครูสายกิจกรรม (ดนตรี / พละ / วิทย์ / คอมฯ)",
    words: [
      "เข้าคาบเรียนด่วน!",
      "ซ้อมหรือยังพวกเรา?",
      "ส่งคลิปสอบด้วยนะ!",
      "ตั้งใจฟังครูหน่อย!",
      "เอาไปเลย เกรด 4!",
      "เก็บอุปกรณ์ด้วย!",
      "ขออีกเทคเดียว!",
      "พร้อมลุยสนามจริง!",
      "ใครยังไม่ส่งงาน?",
      "สุดยอดฝีมือเลย!",
      "ครูสอนอยู่นะครับ",
      "รับทราบ จัดให้!",
      "สู้ๆ ว่าที่แชมป์!",
      "เหนื่อยแต่คุ้ม!",
      "ขอบคุณมากครับ",
      "เจอกันคาบหน้า!",
      "วอร์มร่างกายก่อน!",
      "ตั้งสติหน่อยพวกเรา!",
      "ผลงานคุณภาพ!",
      "ปั่นโปรเจกต์ไฟลุก!",
      "พักดื่มน้ำก่อน",
      "ปรบมือให้เลย!",
      "โอเค ผ่านฉลุย!",
      "กลับบ้านปลอดภัย!",
    ],
  },
  student: {
    label: "🎒 โพยนักเรียน/นักศึกษา: วัยเรียนสายปั่นงาน / ส่งครู / คุยกับเพื่อน",
    words: [
      "สวัสดีครับ/ค่ะ",
      "รับทราบค้าบ!",
      "ส่งงานแล้วนะครับ!",
      "ขอบคุณมากค้าบ",
      "กำลังปั่นการบ้าน...",
      "อ่านหนังสือสอบ!",
      "ขอเกรด 4 นะครับ!",
      "ไปเรียนก่อนนะ!",
      "งานกลุ่มไฟลุก!",
      "สู้ๆ นะเพื่อน!",
      "การบ้านท่วมหัว!",
      "พักกินหนมแป๊บ",
      "เข้าใจแล้วค้าบ!",
      "โอเค จัดไป!",
      "ง่วงไม่ไหวแล้ว...",
      "ฝันดี ราตรีสวัสดิ์",
      "รอก่อนกำลังไป!",
      "เลิฟเลยค้าบ!",
      "สอบผ่านแล้วเย้!",
      "เลิกเรียนแล้ว!",
      "จดสรุปแป๊บนะ",
      "ขอถามหน่อยค้าบ",
      "ยินดีด้วยนะ!",
      "เจอกันที่โรงเรียน!",
    ],
  },
  seller: {
    label: "🛍️ โพยแม่ค้าออนไลน์ / เซลส์ / เจ้าของแบรนด์ (ปิดการขาย & ตอบลูกค้า)",
    words: [
      "สวัสดีจ้า ยินดีต้อนรับ",
      "รับออเดอร์จ้า!",
      "ขอบคุณที่อุดหนุนน้า",
      "จัดส่งเรียบร้อยจ้า!",
      "แจ้งเลขพัสดุจ้า",
      "พร้อมส่งมากๆ เลย!",
      "โอนแล้วแจ้งสลิปน้า",
      "กำลังแพ็กของจ้า...",
      "สนใจชิ้นไหนทักเลย!",
      "โปรคุ้มมาก ห้ามพลาด!",
      "ของเข้าใหม่จ้า!",
      "รอรับความปังได้เลย",
      "เฮงๆ รวยๆ ปังๆ จ้า",
      "โอเค จัดให้เลย!",
      "ขอเช็กสต็อกแป๊บน้า",
      "ฝันดี ขอบคุณนะจ๊ะ",
      "ลดพิเศษให้เลย!",
      "รีวิวให้ด้วยน้า",
      "เลิฟลูกค้าที่สุด!",
      "ตอบช้าขออภัยจ้า",
      "ยอดเข้าแล้ว ขอบคุณจ้า",
      "ส่งด่วนให้วันนี้เลย!",
      "มีของแถมให้ด้วยน้า",
      "ไว้แวะมาอุดหนุนใหม่นะ",
    ],
  },
  medical: {
    label: "🩺 โพยคุณหมอ / พยาบาล / เภสัชกร / สายสุขภาพ (อยู่เวร & ดูแลสุขภาพ)",
    words: [
      "สวัสดีจ้า",
      "รับทราบเคสจ้า!",
      "ขึ้นเวรแล้วจ้า!",
      "ลงเวรแล้ว เย้!",
      "รับเวรต่อเลยจ้า",
      "คนไข้เต็มวอร์ดเลย!",
      "ดูแลสุขภาพด้วยนะ",
      "ทานยาให้ครบนะจ๊ะ",
      "เคสด่วนเข้าจ้า!",
      "สู้ๆ นะทีมเวรเรา!",
      "พักเติมกาแฟแป๊บ",
      "ตรวจเรียบร้อยดีมาก",
      "โอเค จัดการให้เลย",
      "ขอบคุณมากนะคะ/ครับ",
      "ง่วงไม่ไหว กาแฟด่วน",
      "นอนพักผ่อนเยอะๆ นะ",
      "ดื่มน้ำเยอะๆ น้า",
      "หายไวๆ นะคะ/ครับ",
      "เป็นกำลังใจให้นะ!",
      "ติดตรวจคนไข้อยู่จ้า",
      "ผลตรวจปกติ เยี่ยมมาก!",
      "ส่งเวรเรียบร้อย!",
      "ยินดีด้วยนะจ๊ะ!",
      "ราตรีสวัสดิ์ พักผ่อนนะ",
    ],
  },
  family: {
    label: "💕 โพยสายอ้อนแฟน / ครอบครัว / อวยพรมงคล (ส่งความรัก & พลังบวกทุกวัน)",
    words: [
      "สวัสดีวันสดใสจ้า",
      "คิดถึงที่สุดเลย!",
      "เป็นห่วงนะรู้ไหม",
      "ทานข้าวหรือยังจ๊ะ?",
      "รักที่สุดในโลก!",
      "กอดๆ เติมพลังนะ",
      "กลับบ้านดีๆ น้า",
      "สู้ๆ นะคนเก่ง!",
      "ขอบคุณที่ดูแลกันนะ",
      "โอเค ตามใจเลยจ้า!",
      "งอนแล้วนะ ง้อด้วย!",
      "โชคดี มีความสุขนะ",
      "เฮงๆ รวยๆ ตลอดไป",
      "สุขภาพแข็งแรงนะจ๊ะ",
      "พักผ่อนบ้างนะ เป็นห่วง",
      "ฝันดี ราตรีสวัสดิ์จ้า",
      "ถึงบ้านแล้วบอกด้วยนะ",
      "รออยู่นะจ๊ะ!",
      "เลิฟยู จุ๊บๆ!",
      "เหนื่อยไหม กอดกัน",
      "บุญรักษา พระคุ้มครอง",
      "วันนี้สดใสจังเลย",
      "ยินดีด้วยนะคนเก่ง!",
      "บ๊ายบาย เจอกันนะ!",
    ],
  },
};

function extractShortNickname(rawName: string): string {
  const cleaned = rawName
    .trim()
    .replace(/^(คุณครู|ครู|อาจารย์|ผอ\.|รองฯ|คุณหมอ|หมอ|พยาบาล|เภสัช|คุณ|พี่|น้อง|เด็กชาย|เด็กหญิง|ด\.ช\.|ด\.ญ\.|แม่ค้า|บอส|เฮีย|เจ๊)\s*/i, "")
    .trim();
  return cleaned || "อ้น";
}

function buildNicknameCaptions(rawName: string): string[] {
  const n = extractShortNickname(rawName);
  return [
    `${n}สวัสดีจ้า`,
    `${n}รับทราบ!`,
    `${n}โอเค!`,
    `${n}ขอบคุณจ้า`,
    `สุดยอดไปเลย!`,
    `${n}จัดให้เลย!`,
    `${n}ปั่นงานอยู่...`,
    `${n}ติดประชุม!`,
    `${n}สอนอยู่จ้า`,
    `${n}ทวงงานนะ!`,
    `${n}ให้เกรด 4!`,
    `สู้ๆ นะทุกคน!`,
    `${n}งานเข้าแล้ว!`,
    `${n}พักเบรกแป๊บ`,
    `ตรวจงานเสร็จแล้ว!`,
    `ฝันดีราตรีสวัสดิ์`,
    `${n}เลิฟเลย!`,
    `${n}เหนื่อยจัง...`,
    `${n}พร้อมลุย!`,
    `ยินดีด้วยนะ!`,
    `${n}รอแป๊บนะ`,
    `${n}กำลังไปจ้า`,
    `เก่งมากเลย!`,
    `บ๊ายบาย เจอกัน!`,
  ];
}

function buildOfficeNicknameCaptions(rawName: string): string[] {
  const n = extractShortNickname(rawName);
  return [
    `${n}สวัสดีจ้า`,
    `${n}รับทราบ!`,
    `${n}โอเคจัดไป!`,
    `${n}ขอบคุณจ้า`,
    `สุดยอดไปเลย!`,
    `${n}จัดให้เลย!`,
    `${n}ปั่นงานอยู่...`,
    `${n}ติดประชุม!`,
    `${n}ส่งงานแล้วนะ!`,
    `${n}ตามงานนะ!`,
    `อนุมัติผ่าน!`,
    `สู้ๆ นะทีมเรา!`,
    `${n}งานเข้าแล้ว!`,
    `${n}พักจิบกาแฟ`,
    `${n}เคลียร์งานจบ!`,
    `${n}เลิกงานแล้ว!`,
    `${n}เลิฟเลย!`,
    `${n}เหนื่อยจัง...`,
    `${n}พร้อมลุย!`,
    `ยินดีด้วยนะ!`,
    `${n}รอแป๊บนะ`,
    `${n}กำลังไปจ้า`,
    `เก่งมากเลย!`,
    `ฝันดี พักผ่อนนะ`,
  ];
}

function buildStudentNicknameCaptions(rawName: string): string[] {
  const n = extractShortNickname(rawName);
  return [
    `${n}สวัสดีจ้า`,
    `${n}รับทราบ!`,
    `${n}โอเคจัดไป!`,
    `${n}ขอบคุณจ้า`,
    `${n}ส่งงานแล้วนะ!`,
    `${n}ปั่นการบ้านอยู่`,
    `${n}ตั้งใจเรียนอยู่!`,
    `${n}อ่านหนังสือสอบ`,
    `${n}ขอเกรด 4 นะ!`,
    `สู้ๆ นะทุกคน!`,
    `การบ้านท่วมหัว!`,
    `${n}พักกินหนมแป๊บ`,
    `${n}สอบผ่านแล้วเย้!`,
    `${n}เลิกเรียนแล้ว!`,
    `${n}ง่วงจังเลย...`,
    `ฝันดีราตรีสวัสดิ์`,
    `${n}เลิฟเลย!`,
    `สุดยอดไปเลย!`,
    `${n}พร้อมลุย!`,
    `ยินดีด้วยนะ!`,
    `${n}รอแป๊บนะ`,
    `${n}กำลังไปเรียน!`,
    `เก่งมากเลย!`,
    `บ๊ายบาย เจอกัน!`,
  ];
}

function buildSellerNicknameCaptions(rawName: string): string[] {
  const n = extractShortNickname(rawName);
  return [
    `${n}สวัสดีจ้า`,
    `${n}รับออเดอร์จ้า!`,
    `${n}ขอบคุณที่อุดหนุน`,
    `${n}จัดส่งแล้วจ้า!`,
    `แจ้งเลขพัสดุน้า`,
    `พร้อมส่งมาก!`,
    `${n}กำลังแพ็กของจ้า`,
    `โอนแล้วแจ้งสลิปน้า`,
    `${n}เช็กสต็อกแป๊บจ้า`,
    `โปรคุ้มมาก!`,
    `${n}ลดพิเศษให้เลย!`,
    `ยอดเข้าแล้ว ขอบคุณจ้า!`,
    `เฮงๆ รวยๆ น้า!`,
    `${n}โอเค จัดให้เลย!`,
    `รีวิวให้ด้วยน้า`,
    `ฝันดี ขอบคุณน้า`,
    `${n}เลิฟลูกค้าที่สุด!`,
    `ของเข้าใหม่จ้า!`,
    `${n}พร้อมลุยส่งด่วน!`,
    `${n}ยินดีให้บริการ!`,
    `รอรับได้เลยจ้า`,
    `มีของแถมให้น้า`,
    `สุดยอดไปเลย!`,
    `แวะมาอุดหนุนใหม่นะ`,
  ];
}

function buildMedicalNicknameCaptions(rawName: string): string[] {
  const n = extractShortNickname(rawName);
  return [
    `${n}สวัสดีจ้า`,
    `${n}รับทราบเคสจ้า!`,
    `${n}ขึ้นเวรแล้วจ้า!`,
    `${n}ลงเวรแล้ว เย้!`,
    `${n}รับเวรต่อเลย!`,
    `คนไข้เต็มเลย!`,
    `ดูแลสุขภาพด้วยนะ`,
    `ทานยาให้ครบนะจ๊ะ`,
    `เคสด่วนเข้าจ้า!`,
    `สู้ๆ นะทีมเรา!`,
    `${n}พักเติมกาแฟแป๊บ`,
    `${n}ตรวจเรียบร้อยจ้า`,
    `${n}โอเค จัดให้เลย!`,
    `${n}ขอบคุณมากจ้า`,
    `หายไวๆ นะจ๊ะ!`,
    `นอนพักผ่อนเยอะๆ นะ`,
    `${n}เลิฟเลย!`,
    `ผลตรวจเยี่ยมมาก!`,
    `${n}พร้อมลุยเวรดึก!`,
    `ยินดีด้วยจ้า!`,
    `${n}ติดตรวจอยู่น้า`,
    `ดื่มน้ำเยอะๆ นะ`,
    `${n}ส่งเวรเรียบร้อย!`,
    `ฝันดี พักผ่อนนะ`,
  ];
}

function buildFamilyNicknameCaptions(rawName: string): string[] {
  const n = extractShortNickname(rawName);
  return [
    `${n}สวัสดีวันสดใส`,
    `${n}คิดถึงจังเลย!`,
    `${n}เป็นห่วงนะจ๊ะ`,
    `ทานข้าวหรือยัง?`,
    `${n}รักที่สุดเลย!`,
    `กอดเติมพลังนะ`,
    `กลับบ้านดีๆ น้า`,
    `สู้ๆ นะคนเก่ง!`,
    `${n}ขอบคุณนะจ๊ะ`,
    `${n}โอเค ตามใจเลย!`,
    `${n}งอนแล้ว ง้อด้วย!`,
    `โชคดี มีสุขนะ`,
    `เฮงๆ รวยๆ จ้า!`,
    `สุขภาพแข็งแรงนะ`,
    `พักผ่อนบ้างน้า`,
    `ฝันดีนะ จุ๊บๆ`,
    `${n}เลิฟยูที่สุด!`,
    `${n}รออยู่นะจ๊ะ`,
    `ถึงบ้านบอกด้วยนะ`,
    `ยินดีด้วยนะ!`,
    `เหนื่อยไหม กอดกัน`,
    `บุญรักษานะจ๊ะ`,
    `เก่งมากเลย!`,
    `บ๊ายบาย เจอกันนะ!`,
  ];
}

const OUTFIT_STYLES = [
  { id: "office-smart", label: "💼 ชุดพนักงานออฟฟิศ / สมาร์ทแคชชวล / สูทเบลเซอร์วัยทำงาน" },
  { id: "office-casual", label: "👕 ชุดลำลองสบายๆ / เสื้อโปโลบริษัท / ยูนิฟอร์มองค์กร / WFH" },
  { id: "seller-shop", label: "🛍️ ชุดแม่ค้าออนไลน์ / เจ้าของแบรนด์ / เซลส์ (ถือกล่องพัสดุ/ป้ายโปร/ถุงช้อป)" },
  { id: "medical-coat", label: "🩺 ชุดคุณหมอ / ชุดพยาบาล / เภสัชกร / ชุดสครับ (Scrub) สายสุขภาพ" },
  { id: "family-casual", label: "💕 ชุดไปเที่ยวคาเฟ่ / ชุดลำลองน่ารักอ้อนแฟน / ชุดผ้าไทยอวยพรมงคล" },
  { id: "student-uniform", label: "🎒 ชุดนักเรียน / ชุดนักศึกษา / ชุดพละโรงเรียน / ชุดรับปริญญา" },
  { id: "subject", label: "🎸 ชุดคุณครูประจำวิชา / สายลุย (ดนตรี, พละ, วิทย์, คอมฯ, ศิลปะ)" },
  { id: "khaki", label: "👔 ชุดข้าราชการสีกากี / ชุดสูทผู้บริหารเนี๊ยบๆ" },
  { id: "casual", label: "🏫 ชุดครูวัยรุ่น สมาร์ทแคชชวล / เสื้อโปโลโรงเรียน" },
  { id: "mixed", label: "✨ คละหลายชุดในเซ็ตเดียว (สำหรับแพ็กเกจ 16 หรือ 24 รูป)" },
];

const CHARACTER_TYPES = [
  { id: "female", label: "👩 ผู้หญิง (Female)" },
  { id: "male", label: "👨 ผู้ชาย (Male)" },
  { id: "couple", label: "💑 คู่รัก / 2 คนในเซ็ตเดียว" },
  { id: "kid", label: "👶 เด็ก / ลูกน้อย" },
  { id: "pet-mascot", label: "🐾 สัตว์เลี้ยง / มาสคอตแบรนด์" },
];

const PUBLISH_MODES = [
  {
    id: "iaon-store-public",
    title: "🌐 ฝากวางขายสาธารณะบนร้าน iAon Tech (แนะนำ • สะดวกที่สุด 100%)",
    desc: "ไม่ต้องสมัครบัญชี LINE Creators หรือกรอกภาษีญี่ปุ่นเอง ครูอ้นอัปโหลดขึ้นร้าน iAon Tech ให้ครบวงจร พออนุมัติปุ๊บ ส่งสติกเกอร์เป็น Gift เข้า LINE ให้คุณใช้ฟรีทันที และเพื่อนๆ สามารถค้นหาหรือกดซื้อจากลิงก์ได้ทั่วโลก!",
  },
  {
    id: "iaon-store-private",
    title: "🔒 ฝากอัปโหลดแบบส่วนตัว (ซ่อนจากหน้าร้าน • โหลดได้เฉพาะคนที่มีลิงก์)",
    desc: "เหมาะสำหรับผู้ที่ต้องการความเป็นส่วนตัว คู่รัก ลูกน้อย หรือใช้เฉพาะในองค์กร สติกเกอร์จะไม่แสดงในหน้าค้นหาสาธารณะของ LINE STORE เฉพาะคนที่คุณส่งลิงก์ให้เท่านั้นถึงจะเห็นและดาวน์โหลดได้ (ครูอ้นส่ง Gift ให้ใช้ฟรีเหมือนเดิม!)",
  },
  {
    id: "own-account",
    title: "💼 อัปโหลดเข้าบัญชี LINE Creators ของลูกค้า/บริษัทเอง (รับรายได้จากยอดขาย 100%)",
    desc: "ครูอ้นส่งมอบไฟล์ ZIP มาตรฐาน LINE (ครบทั้ง 01-16.png, main.png, tab.png) พร้อมโพยชื่อและคำอธิบาย 2 ภาษา ให้คุณกดอัปโหลดเข้าบัญชีตัวเองเพื่อรับส่วนแบ่งยอดขายเข้าบัญชีของคุณหรือบริษัทโดยตรง",
  },
];

export function LineStickersView() {
  const { lang, t } = useSiteLang();
  const [modalSetId, setModalSetId] = useState<PortfolioSetId | null>(null);
  const [zoomStickerIdx, setZoomStickerIdx] = useState<number | null>(null);
  const [beforeAfterPos, setBeforeAfterPos] = useState<number>(52);
  const [heroStickerLook, setHeroStickerLook] = useState<"set1" | "set2">("set1");
  const [expandedPkgId, setExpandedPkgId] = useState<string | null>(null);
  const [briefStep, setBriefStep] = useState<1 | 2 | 3>(1);
  const [showOptionalDetails, setShowOptionalDetails] = useState<boolean>(false);
  const [selectedPkgId, setSelectedPkgId] = useState<string>("vip-24");
  const [selectedOutfit, setSelectedOutfit] = useState<string>("office-smart");
  const [selectedPublishMode, setSelectedPublishMode] = useState<string>("iaon-store-public");

  // Full Brief Form States
  const [teacherName, setTeacherName] = useState<string>("");
  const [contactInfo, setContactInfo] = useState<string>("");
  const [characterType, setCharacterType] = useState<string>("female");
  const [colorTheme, setColorTheme] = useState<string>("");
  const [propsAndTrait, setPropsAndTrait] = useState<string>("");
  const [stickerTitleTh, setStickerTitleTh] = useState<string>("");
  const [stickerTitleEn, setStickerTitleEn] = useState<string>("");
  const [selectedPresetKey, setSelectedPresetKey] = useState<string>("office-nickname");
  const [captions, setCaptions] = useState<string[]>(
    buildOfficeNicknameCaptions("")
  );
  const [photoBase64, setPhotoBase64] = useState<string>("");
  const [photoFileName, setPhotoFileName] = useState<string>("");
  const [isSubmittingBrief, setIsSubmittingBrief] = useState<boolean>(false);
  const [submittedOrderId, setSubmittedOrderId] = useState<string>("");
  const [submitError, setSubmitError] = useState<string>("");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { openLineModal } = useLineModal();

  const selectedPkg =
    STICKER_PACKAGES.find((p) => p.id === selectedPkgId) || STICKER_PACKAGES[2];
  const selectedOutfitObj =
    OUTFIT_STYLES.find((o) => o.id === selectedOutfit) || OUTFIT_STYLES[0];
  const selectedPublishObj =
    PUBLISH_MODES.find((m) => m.id === selectedPublishMode) || PUBLISH_MODES[0];

  // Client-side image compression via HTML5 Canvas (Max 900px, JPEG 75% quality per iaon_coding_dna.md)
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFileName(file.name);

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const MAX_DIM = 800;
        let width = img.width;
        let height = img.height;
        if (width > height && width > MAX_DIM) {
          height = Math.round((height * MAX_DIM) / width);
          width = MAX_DIM;
        } else if (height > MAX_DIM) {
          width = Math.round((width * MAX_DIM) / height);
          height = MAX_DIM;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL("image/jpeg", 0.72);
          setPhotoBase64(compressed);
        }
      };
      if (typeof ev.target?.result === "string") {
        img.src = ev.target.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const applyPresetCaptions = (presetKey: string) => {
    setSelectedPresetKey(presetKey);
    if (presetKey === "nickname") {
      setCaptions(buildNicknameCaptions(teacherName));
      return;
    }
    if (presetKey === "office-nickname") {
      setCaptions(buildOfficeNicknameCaptions(teacherName));
      return;
    }
    if (presetKey === "student-nickname") {
      setCaptions(buildStudentNicknameCaptions(teacherName));
      return;
    }
    if (presetKey === "seller-nickname") {
      setCaptions(buildSellerNicknameCaptions(teacherName));
      return;
    }
    if (presetKey === "medical-nickname") {
      setCaptions(buildMedicalNicknameCaptions(teacherName));
      return;
    }
    if (presetKey === "family-nickname") {
      setCaptions(buildFamilyNicknameCaptions(teacherName));
      return;
    }
    const pack = PRESET_CAPTION_PACKS[presetKey];
    if (pack) {
      setCaptions([...pack.words]);
    }
  };

  const handleOutfitSelect = (outfitId: string) => {
    setSelectedOutfit(outfitId);
    if (outfitId === "office-smart" || outfitId === "office-casual") {
      setSelectedPresetKey("office-nickname");
      setCaptions(buildOfficeNicknameCaptions(teacherName));
    } else if (outfitId === "seller-shop") {
      setSelectedPresetKey("seller-nickname");
      setCaptions(buildSellerNicknameCaptions(teacherName));
    } else if (outfitId === "medical-coat") {
      setSelectedPresetKey("medical-nickname");
      setCaptions(buildMedicalNicknameCaptions(teacherName));
    } else if (outfitId === "family-casual") {
      setSelectedPresetKey("family-nickname");
      setCaptions(buildFamilyNicknameCaptions(teacherName));
    } else if (outfitId === "student-uniform") {
      setSelectedPresetKey("student-nickname");
      setCaptions(buildStudentNicknameCaptions(teacherName));
    } else if (outfitId === "subject" || outfitId === "casual" || outfitId === "khaki") {
      setSelectedPresetKey("nickname");
      setCaptions(buildNicknameCaptions(teacherName));
    }
  };

  const handleTeacherNameChange = (val: string) => {
    setTeacherName(val);
    if (selectedPresetKey === "nickname") {
      setCaptions(buildNicknameCaptions(val));
    } else if (selectedPresetKey === "office-nickname") {
      setCaptions(buildOfficeNicknameCaptions(val));
    } else if (selectedPresetKey === "student-nickname") {
      setCaptions(buildStudentNicknameCaptions(val));
    } else if (selectedPresetKey === "seller-nickname") {
      setCaptions(buildSellerNicknameCaptions(val));
    } else if (selectedPresetKey === "medical-nickname") {
      setCaptions(buildMedicalNicknameCaptions(val));
    } else if (selectedPresetKey === "family-nickname") {
      setCaptions(buildFamilyNicknameCaptions(val));
    }
  };

  const updateSingleCaption = (index: number, value: string) => {
    setCaptions((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const selectedCharTypeObj =
    CHARACTER_TYPES.find((c) => c.id === characterType) || CHARACTER_TYPES[0];

  const buildStickerOrderMsg = (pkg: StickerPackage, orderId?: string) => {
    const activeCaps = captions
      .slice(0, pkg.count)
      .map((c, idx) => `${String(idx + 1).padStart(2, "0")}.${c}`)
      .join(", ");
    const orderTag = orderId ? `\n🆔 รหัสใบสั่งทำ: ${orderId}` : "";
    const nameTag = teacherName.trim() ? `\n👤 ชื่อบนสติกเกอร์: ${teacherName.trim()} (${selectedCharTypeObj.label})` : "";
    const colorLine = colorTheme.trim() ? `\n🎨 สีชุด/สีแบรนด์ (CI): ${colorTheme.trim()}` : "";
    const noteLine = propsAndTrait.trim()
      ? `\n🎸 อาชีพ/พร็อพ/จุดเด่น: ${propsAndTrait.trim()}`
      : "";
    return `สวัสดีครับครูอ้น สนใจจ้างทำสติกเกอร์ LINE คาแรกเตอร์ 3D ครบวงจรครับ 🎨✨${orderTag}${nameTag}
📦 แพ็กเกจ: [${pkg.code}] ${pkg.name} (${pkg.countLabel})
💰 ราคาโปรเปิดตัว: ${pkg.price}
👔 สไตล์ชุดที่ต้องการ: ${selectedOutfitObj.label}${colorLine}
🏪 รูปแบบการวางขาย: ${selectedPublishObj.title}${noteLine}
💬 คำพูดที่เลือก (${pkg.count} คำ): ${activeCaps}

รบกวนขอเลขบัญชี / PromptPay QR Code เพื่อชำระเงินและเริ่มผลิตสติกเกอร์ได้เลยครับ 🙏`;
  };

  const handleOrderClick = (e: React.MouseEvent, pkg: StickerPackage) => {
    const msg = buildStickerOrderMsg(pkg);
    if (!isMobileDevice()) {
      e.preventDefault();
      openLineModal({
        title: `รับทำสติกเกอร์ LINE: ${pkg.name} (${pkg.count} รูป)`,
        price: pkg.price,
        itemCode: pkg.code,
        message: msg,
      });
    }
  };

  const handleBriefFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    if (!teacherName.trim()) {
      setSubmitError("กรุณากรอกชื่อเล่นหรือชื่อที่ใช้บนสติกเกอร์ก่อนกดส่งบรีฟครับ");
      return;
    }

    setIsSubmittingBrief(true);
    try {
      const activeCaptions = captions
        .slice(0, selectedPkg.count)
        .map((c, i) => c.trim() || `คำพูดที่ ${i + 1}`);

      const combinedTrait = [
        `เพศ/รูปแบบ: ${selectedCharTypeObj.label}`,
        colorTheme.trim() ? `สีเสื้อ/สีแบรนด์: ${colorTheme.trim()}` : "",
        propsAndTrait.trim() ? `พร็อพ/จุดเด่น: ${propsAndTrait.trim()}` : "ตามรูปถ่ายต้นแบบ",
      ]
        .filter(Boolean)
        .join(" | ");

      const res = await fetch("/api/sticker-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teacherName: teacherName.trim(),
          contactInfo: contactInfo.trim(),
          packageCode: selectedPkg.code,
          packageName: selectedPkg.name,
          packagePrice: selectedPkg.price,
          stickerCount: selectedPkg.count,
          outfitStyle: selectedOutfitObj.label,
          publishMode: selectedPublishObj.title,
          propsAndTrait: combinedTrait,
          stickerTitleTh:
            stickerTitleTh.trim() || `${teacherName.trim()} สดใสทุกวัน`,
          stickerTitleEn:
            stickerTitleEn.trim() || `${teacherName.trim()} Cute Daily Life`,
          captions: activeCaptions,
          photoBase64: photoBase64 || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "ส่งบรีฟไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      } else {
        setSubmittedOrderId(data.orderId || "STK-READY");
      }
    } catch {
      setSubmitError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsSubmittingBrief(false);
    }
  };

  const handleQuickLineClick = (
    e: React.MouseEvent,
    title: string,
    price: string,
    itemCode: string,
    msg: string
  ) => {
    if (!isMobileDevice()) {
      e.preventDefault();
      openLineModal({
        title,
        price,
        itemCode,
        message: msg,
      });
    }
  };

  const quickConsultMsg = `สวัสดีครับครูอ้น สนใจทำสติกเกอร์ LINE 3D จากรูปถ่ายครับ ขอส่งรูปประเมินสไตล์และสอบถามรายละเอียดเพิ่มเติมครับ 🎨✨`;

  const modalPortfolio = modalSetId
    ? PORTFOLIO_SETS.find((p) => p.id === modalSetId) || PORTFOLIO_SETS[0]
    : null;
  const featuredSets = PORTFOLIO_SETS.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#FAF8FF] text-[#1E293B] overflow-x-hidden relative pb-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 relative z-10">
        {/* ─── PLAYFUL 3D TOY & CREATIVE GALLERY HERO (COMPACT RESPONSIVE) ─── */}
        <section className="mb-10 rounded-3xl bg-white border border-[#E2E8F0] p-5 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#7C3AED]/[0.07] blur-3xl rounded-full pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-[#DB2777]/[0.06] blur-3xl rounded-full pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left: Brand Lockup, Copy & 3-Step Order Journey */}
            <div className="lg:col-span-7 space-y-4 text-left">
              <div className="flex flex-wrap items-center gap-2.5">
                <img
                  src="/brand/svg/aiaon-studio_lockup_horizontal_fullcolor-on-light.svg"
                  alt="AiAon Studio by AiAon Tech"
                  className="h-8 sm:h-10 w-auto"
                />
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#DDD6FE] bg-[#FAF5FF] text-[#6D28D9] font-prompt text-[11px] font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
                  <span>30+ LINE STORE ON SALE</span>
                </span>
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="font-prompt text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0F172A] leading-[1.18]"
              >
                {t("เปลี่ยนรูปถ่ายธรรมดา เป็น", "Turn Any Real Photo Into")}{" "}
                <span className="text-transparent bg-clip-text bg-linear-to-r from-[#7C3AED] to-[#DB2777]">
                  {t("สติกเกอร์ LINE 3D หน้าเหมือนเป๊ะ", "Custom 3D LINE Stickers")}
                </span>
              </motion.h1>

              <p className="font-prompt text-xs sm:text-sm text-[#475569] leading-relaxed max-w-2xl">
                {lang === "en" ? (
                  <>
                    Sculpted 3D characters from your real photo for{" "}
                    <strong className="text-[#0F172A]">Teachers • Office • Shops • Couples • Kids • Pets</strong>.
                    Preview your character before full production — end-to-end LINE STORE approval + free high-res PNGs!
                  </>
                ) : (
                  <>
                    ส่งทีไรคนทักทั้งกลุ่ม! ปั้นคาแรกเตอร์ 3D จากรูปถ่ายจริง รองรับทั้ง{" "}
                    <strong className="text-[#0F172A]">คุณครู • ออฟฟิศ • แม่ค้าออนไลน์ • คู่รัก • ลูกน้อย • สัตว์เลี้ยง</strong>{" "}
                    ดูแลครบจนผ่านขึ้น LINE STORE พร้อมแถมไฟล์ PNG พื้นใสฟรีทุกท่า
                  </>
                )}
              </p>

              {/* Micro-Trust Badges (3-Second Risk Reducers) */}
              <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs font-prompt font-bold text-[#334155]">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{t("เห็นต้นแบบก่อนผลิตครบชุด", "Preview #1 before full set")}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF5FF] border border-[#DDD6FE] text-[#6D28D9]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                  <span>{t("ยื่นขึ้น LINE STORE ให้ฟรี", "Free LINE STORE submission")}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FEF9EF] border border-[#FDE68A] text-[#92400E]">
                  <Gift className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{t("แถมไฟล์ PNG พื้นใสครบชุด", "Free transparent PNG pack")}</span>
                </span>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 pt-1">
                <a
                  href={getLineOrderUrl(quickConsultMsg)}
                  onClick={(e) =>
                    handleQuickLineClick(
                      e,
                      "ส่งรูปประเมินทำสติกเกอร์ LINE 3D ฟรี",
                      "เริ่ม 990 ฿",
                      "STK-CONSULT",
                      quickConsultMsg
                    )
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3.5 min-h-[44px] rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-prompt font-black text-sm flex items-center justify-center gap-2 shadow-sm transition-all hover:scale-[1.01]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t("ส่งรูปทักปรึกษาฟรีทาง LINE (เริ่ม 990 ฿)", "Send Photo on LINE Free (From 990 ฿)")}</span>
                </a>

                <a
                  href="#brief-form"
                  className="px-5 py-3.5 min-h-[44px] rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0] hover:border-[#7C3AED] hover:bg-[#FAF5FF] text-[#0F172A] font-prompt font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all"
                >
                  <Wand2 className="w-4 h-4 text-[#6D28D9]" />
                  <span>{t("กรอกบรีฟเลือกคำพูดเอง (1 นาที)", "Customize Brief & Phrases")}</span>
                </a>
              </div>
            </div>

            {/* Right: Interactive Before -> After Real Photo to 3D Sticker Slider */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#DDD6FE] bg-[#FAF5FF]/70 p-3 sm:p-4 shadow-xs">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-prompt font-extrabold text-[#6D28D9]">
                    <MoveHorizontal className="w-3.5 h-3.5" />
                    <span>{t("รูดเทียบของจริง: รูปถ่าย ↔ สติกเกอร์ 3D", "Drag to Compare: Real Photo ↔ 3D")}</span>
                  </span>
                  <div className="inline-flex items-center rounded-lg bg-white border border-[#E2E8F0] p-0.5">
                    <button
                      type="button"
                      onClick={() => setHeroStickerLook("set1")}
                      className={`px-2 py-0.5 rounded-md font-prompt text-[10px] font-bold transition-colors cursor-pointer ${
                        heroStickerLook === "set1"
                          ? "bg-[#7C3AED] text-white"
                          : "text-[#64748B] hover:text-[#0F172A]"
                      }`}
                    >
                      {t("ชุดรายวัน", "Daily")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroStickerLook("set2")}
                      className={`px-2 py-0.5 rounded-md font-prompt text-[10px] font-bold transition-colors cursor-pointer ${
                        heroStickerLook === "set2"
                          ? "bg-[#7C3AED] text-white"
                          : "text-[#64748B] hover:text-[#0F172A]"
                      }`}
                    >
                      {t("ชุดครูดนตรี", "Music")}
                    </button>
                  </div>
                </div>

                <div className="relative w-full aspect-square max-w-[300px] mx-auto rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#E7DAD2] select-none">
                  {/* Base Layer: Pixel-Aligned 3D LINE Sticker (1:1 800x800) */}
                  <img
                    src={`/images/stickers/compare/after_${heroStickerLook}.webp`}
                    alt="ผลงานสติกเกอร์ LINE 3D จริง"
                    className="absolute inset-0 w-full h-full object-cover"
                  />

                  {/* Clipped Top Layer: Pixel-Aligned Real Original Photo (1:1 800x800) */}
                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - beforeAfterPos}% 0 0)` }}
                  >
                    <img
                      src={`/images/stickers/compare/before_${heroStickerLook}.webp`}
                      alt="รูปถ่ายต้นฉบับครูอ้น"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Corner Labels */}
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/90 border border-[#E2E8F0] text-[#0F172A] font-prompt text-[10px] font-extrabold shadow-2xs pointer-events-none">
                    {t("📷 รูปถ่ายจริง", "📷 Real Photo")}
                  </span>
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#06C755] text-[#052E16] font-prompt text-[10px] font-extrabold shadow-2xs pointer-events-none">
                    {t("✨ สติกเกอร์ 3D จริง", "✨ Real 3D Sticker")}
                  </span>

                  {/* Vertical Divider & Drag Knob */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(15,23,42,0.4)] pointer-events-none"
                    style={{ left: `${beforeAfterPos}%` }}
                  >
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-white border-2 border-[#7C3AED] shadow-md flex items-center justify-center text-[#7C3AED]">
                      <MoveHorizontal className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Accessible Native Range Input Overlay (Works Smoothly on Touch & Mouse) */}
                  <input
                    type="range"
                    min={8}
                    max={92}
                    value={beforeAfterPos}
                    onChange={(e) => setBeforeAfterPos(Number(e.target.value))}
                    aria-label={t("เลื่อนเปรียบเทียบรูปถ่ายจริงกับสติกเกอร์ 3D", "Slide to compare real photo and 3D sticker")}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
                  />
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] font-prompt text-[#475569]">
                  <span>{t("ผลงานขายจริงบน LINE STORE • ID 49318083", "Live on LINE STORE • ID 49318083")}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setModalSetId(heroStickerLook);
                      setZoomStickerIdx(0);
                    }}
                    className="font-bold text-[#6D28D9] hover:text-[#5B21B6] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <span>{t("ลองส่งในแชทจำลอง", "Try in chat")}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── LIVE PORTFOLIO SHOWCASE (COMPACT LINE STORE 4-PACK SHELF + MODAL) ─── */}
        <div className="mb-14 rounded-3xl border border-[#E2E8F0] bg-white p-5 sm:p-7 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5 pb-4 border-b border-[#E2E8F0]">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-prompt font-bold mb-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t("LINE STORE GALLERY • ผลงานจริงที่ผ่านระบบ LINE Creators", "LINE STORE GALLERY • APPROVED REAL SETS")}</span>
              </div>
              <h2 className="font-prompt text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                {t("ตัวอย่างผลงานจริง 4 ชุดหลัก (กดที่รูปเพื่อดูครบทุกตัว)", "4 Featured Sticker Sets (Tap Any Set to View All)")}
              </h2>
              <p className="font-prompt text-xs sm:text-sm text-[#475569] mt-0.5">
                {t(
                  "จัดวางกะทัดรัดแบบ LINE STORE — แตะที่ชุดที่ชอบเพื่อเปิดดูสติกเกอร์ครบ 16–24 ตัวขนาดจริง",
                  "Compact LINE STORE shelf — tap any pack to inspect all 16–24 stickers at store preview size"
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setModalSetId(PORTFOLIO_SETS[0].id);
                setZoomStickerIdx(null);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#FAF8F5] hover:bg-emerald-50 border border-[#E2E8F0] hover:border-emerald-300 text-xs font-prompt font-bold text-[#0F172A] transition-colors shrink-0 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#06C755]" />
              <span>{t(`ดูครบทั้ง ${PORTFOLIO_SETS.length} ชุด`, `View All ${PORTFOLIO_SETS.length} Sets`)}</span>
            </button>
          </div>

          {/* 4 Main Featured Packs (LINE Store Shelf Style) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {featuredSets.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setModalSetId(item.id);
                  setZoomStickerIdx(0);
                }}
                className="group text-left rounded-2xl border border-[#E2E8F0] hover:border-[#06C755] bg-[#FAF8F5] hover:bg-white p-3.5 sm:p-4 flex flex-col items-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
              >
                <div className="w-full flex items-center justify-between mb-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-prompt font-bold border ${
                      item.isLive
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-800 border-amber-200"
                    }`}
                  >
                    {item.isLive ? "● ON SALE" : "● รอตรวจ LINE"}
                  </span>
                  <span className="text-[11px] font-prompt font-semibold text-[#64748B]">
                    {item.captions.length} {t("รูป", "pcs")}
                  </span>
                </div>

                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white border border-[#E2E8F0]/80 flex items-center justify-center p-2 mb-3 shadow-2xs">
                  <img
                    src={`/images/stickers/${item.folder}/main.png`}
                    alt={item.title}
                    loading="lazy"
                    className="max-w-full max-h-full object-contain drop-shadow-[0_4px_10px_rgba(15,23,42,0.14)] group-hover:scale-105 transition-transform duration-200"
                  />
                </div>

                <h3 className="font-prompt text-xs sm:text-sm font-extrabold text-[#0F172A] text-center line-clamp-2 leading-snug">
                  {item.tabLabel}
                </h3>
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-prompt font-bold text-[#059669] group-hover:text-[#047857]">
                  <span>{t("กดลองส่งในแชท", "Try in LINE chat")}</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </button>
            ))}
          </div>

          {/* Identity Mirroring Bar (1-Tap Niche -> Preview + Pre-select Brief Preset) */}
          <div className="mt-4 pt-4 border-t border-[#F1F5F9] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <span className="font-prompt text-xs font-bold text-[#475569] shrink-0">
              {t("🎯 อยากทำแนวไหน? จิ้มดูตัวอย่างตรงสาย:", "🎯 Pick your vibe to preview:")}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: t("💼 ออฟฟิศ / คุณครู", "💼 Office / Teacher"), setId: "set1" as PortfolioSetId, outfit: "office-smart" },
                { label: t("🎸 สายกิจกรรม / ครีเอเตอร์", "🎸 Creator / Activity"), setId: "set2" as PortfolioSetId, outfit: "subject" },
                { label: t("🐾 สัตว์เลี้ยง / ลูกน้อย", "🐾 Pets / Kids"), setId: "set3_khaotom" as PortfolioSetId, outfit: "family-casual" },
                { label: t("🌿 มาสคอตแบรนด์ / สายฮา", "🌿 Brand Mascot / Fun"), setId: "set4_yadom" as PortfolioSetId, outfit: "seller-shop" },
              ].map((niche) => (
                <button
                  key={niche.setId}
                  type="button"
                  onClick={() => {
                    handleOutfitSelect(niche.outfit);
                    setModalSetId(niche.setId);
                    setZoomStickerIdx(0);
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#FAF5FF] border border-[#E2E8F0] hover:border-[#7C3AED] font-prompt text-xs font-bold text-[#334155] hover:text-[#6D28D9] transition-colors cursor-pointer"
                >
                  {niche.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ─── LINE STORE STYLE STICKER SET PREVIEW MODAL ─── */}
        <AnimatePresence>
          {modalPortfolio && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setModalSetId(null);
                setZoomStickerIdx(null);
              }}
              className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 12 }}
                transition={{ duration: 0.18 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-xl max-h-[88vh] rounded-3xl bg-white border border-[#E2E8F0] shadow-2xl flex flex-col overflow-hidden"
              >
                {/* Modal Header (LINE Store Top Card) */}
                <div className="p-4 sm:p-5 border-b border-[#E2E8F0] bg-[#FAF8F5] flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={`/images/stickers/${modalPortfolio.folder}/main.png`}
                      alt={modalPortfolio.title}
                      className="w-16 h-16 rounded-2xl bg-white p-1.5 border border-[#E2E8F0] object-contain shrink-0 shadow-2xs"
                    />
                    <div className="min-w-0">
                      <h3 className="font-prompt text-sm sm:text-base font-extrabold text-[#0F172A] leading-snug line-clamp-2">
                        {modalPortfolio.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-prompt font-bold border ${
                            modalPortfolio.isLive
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : "bg-amber-50 text-amber-800 border-amber-200"
                          }`}
                        >
                          {modalPortfolio.statusBadge}
                        </span>
                        <span className="text-[11px] font-prompt text-[#64748B]">
                          • {modalPortfolio.captions.length} {t("รูป (370×320 px)", "stickers")}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="ปิดหน้าต่างตัวอย่างสติกเกอร์"
                    onClick={() => {
                      setModalSetId(null);
                      setZoomStickerIdx(null);
                    }}
                    className="w-10 h-10 rounded-full bg-white hover:bg-slate-100 border border-[#E2E8F0] flex items-center justify-center text-[#475569] shrink-0 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Quick Set Switcher (All 5 Sets) */}
                <div className="px-4 py-2.5 border-b border-[#E2E8F0] bg-white flex items-center gap-1.5 overflow-x-auto">
                  {PORTFOLIO_SETS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setModalSetId(item.id);
                        setZoomStickerIdx(null);
                      }}
                      className={`px-3 py-1.5 rounded-full font-prompt text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer border ${
                        modalPortfolio.id === item.id
                          ? "bg-[#06C755] text-[#052E16] border-[#059669]"
                          : "bg-[#FAF8F5] text-[#475569] border-[#E2E8F0] hover:bg-slate-100"
                      }`}
                    >
                      {item.tabLabel}
                    </button>
                  ))}
                </div>

                {/* Scrollable LINE Store 4-Column Sticker Grid + Interactive LINE Chat Simulator */}
                <div className="p-4 sm:p-5 overflow-y-auto flex-1 bg-white">
                  {zoomStickerIdx !== null ? (
                    <div className="mb-4 rounded-2xl border border-[#BBD0EB] bg-[#8CABD9]/25 p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#8CABD9]/35">
                        <span className="font-prompt text-[11px] font-extrabold text-[#1E3A5F]">
                          💬 {t("จำลองการส่งในห้องแชท LINE จริง", "Live LINE Chat Simulation")} • #{String(zoomStickerIdx + 1).padStart(2, "0")}
                        </span>
                        <button
                          type="button"
                          onClick={() => setZoomStickerIdx(null)}
                          className="p-1 rounded-full bg-white/80 hover:bg-white text-[#475569] cursor-pointer"
                          aria-label="ซ่อนพรีวิวแชท"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Right: User Sent Sticker */}
                      <div className="flex items-end justify-end gap-2">
                        <div className="text-right font-prompt text-[10px] text-[#475569] leading-tight pb-1">
                          <div>{t("อ่านแล้ว", "Read")}</div>
                          <div>10:24</div>
                        </div>
                        <motion.div
                          key={`${modalPortfolio.folder}-${zoomStickerIdx}`}
                          initial={{ scale: 0.72, opacity: 0, y: 6 }}
                          animate={{ scale: 1, opacity: 1, y: 0 }}
                          transition={{ type: "spring", stiffness: 420, damping: 22 }}
                          className="bg-transparent"
                        >
                          <img
                            src={`/images/stickers/${modalPortfolio.folder}/${String(zoomStickerIdx + 1).padStart(2, "0")}.png`}
                            alt={modalPortfolio.captions[zoomStickerIdx]}
                            className="w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-[0_6px_12px_rgba(15,23,42,0.18)]"
                          />
                        </motion.div>
                      </div>

                      {/* Left: Friend Reaction Bubble */}
                      <div className="flex items-end gap-2">
                        <div className="w-7 h-7 rounded-full bg-white border border-[#CBD5E1] flex items-center justify-center text-xs shrink-0 shadow-2xs">
                          😊
                        </div>
                        <div className="rounded-2xl rounded-bl-sm bg-white px-3 py-2 shadow-2xs border border-[#E2E8F0] max-w-[82%]">
                          <p className="font-prompt text-xs font-bold text-[#0F172A]">
                            {t(
                              "น่ารักมากกก หน้าเหมือนเป๊ะ! ทำที่ไหนอ่ะ 😍",
                              "OMG so cute!! Looks just like you! Where did you get it? 😍"
                            )}
                          </p>
                          <p className="font-prompt text-[10px] text-[#059669] font-semibold mt-0.5">
                            “{modalPortfolio.captions[zoomStickerIdx]}” • {t("เปลี่ยนคำพูด/ชุดเป็นของคุณได้ทุกตัว", "100% customizable captions & outfit")}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mb-3 px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] text-center font-prompt text-xs font-semibold text-[#475569]">
                      👆 {t("แตะที่สติกเกอร์ตัวไหนก็ได้ เพื่อลองส่งในห้องแชท LINE จำลอง", "Tap any sticker below to test it in a simulated LINE chat")}
                    </div>
                  )}

                  <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
                    {modalPortfolio.captions.map((caption, idx) => {
                      const numStr = String(idx + 1).padStart(2, "0");
                      const isSelected = zoomStickerIdx === idx;
                      return (
                        <button
                          key={`${modalPortfolio.folder}-${numStr}`}
                          type="button"
                          onClick={() => setZoomStickerIdx(idx)}
                          title={caption}
                          className={`group rounded-xl p-1.5 flex items-center justify-center aspect-square transition-all cursor-pointer border ${
                            isSelected
                              ? "bg-emerald-50 border-[#06C755] ring-2 ring-[#06C755]/25"
                              : "bg-[#FAF8F5]/60 hover:bg-white border-transparent hover:border-[#E2E8F0]"
                          }`}
                        >
                          <img
                            src={`/images/stickers/${modalPortfolio.folder}/${numStr}.png`}
                            alt={caption}
                            loading="lazy"
                            className="w-16 h-16 sm:w-20 sm:h-20 object-contain group-hover:scale-105 transition-transform duration-150"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Modal Footer Contextual Conversion CTA */}
                <div className="p-3.5 sm:p-4 border-t border-[#E2E8F0] bg-[#FAF8F5] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                  <a
                    href={getLineOrderUrl(
                      `สวัสดีครับครูอ้น สนใจทำสติกเกอร์ LINE 3D สไตล์คล้ายชุด "${modalPortfolio.tabLabel}" เป็นหน้าตัวเองครับ ขอส่งรูปประเมินต้นแบบได้เลยไหมครับ 🎨✨`
                    )}
                    onClick={(e) =>
                      handleQuickLineClick(
                        e,
                        `สั่งทำสติกเกอร์สไตล์: ${modalPortfolio.tabLabel}`,
                        "เริ่ม 990 ฿",
                        "STK-STYLE",
                        `สวัสดีครับครูอ้น สนใจทำสติกเกอร์ LINE 3D สไตล์คล้ายชุด "${modalPortfolio.tabLabel}" เป็นหน้าตัวเองครับ ขอส่งรูปประเมินต้นแบบได้เลยไหมครับ 🎨✨`
                      )
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-prompt text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{t("อยากได้สไตล์นี้ → ทักส่งรูปทาง LINE", "Order This Style on LINE")}</span>
                  </a>
                  <a
                    href={modalPortfolio.storeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 min-h-[44px] rounded-xl bg-white hover:bg-slate-50 border border-[#CBD5E1] text-[#0F172A] font-prompt text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>{t("ดูบน LINE STORE", "LINE STORE")}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ─── 3 PRICING PACKAGES (COMPACT SCANNABLE COMPARISON FOR MOBILE / IPAD / DESKTOP) ─── */}
        <div id="packages" className="mb-14 scroll-mt-24">
          <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-prompt font-bold">
              <Award className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t("SPECIAL LAUNCH PRICING • โปรโมชันเปิดตัวสุดคุ้ม", "SPECIAL LAUNCH PRICING • ALL-INCLUSIVE")}</span>
            </div>
            <h2 className="font-prompt text-xl sm:text-3xl font-extrabold text-[#0F172A]">
              {t("เลือกแพ็กเกจสติกเกอร์ LINE 3D", "Choose Your 3D LINE Sticker Pack")}{" "}
              <span className="text-[#059669]">
                {t("ราคาเดียวจบครบวงจร", "All-Inclusive Price")}
              </span>
            </h2>
            <p className="font-prompt text-xs sm:text-sm text-[#475569]">
              {t(
                "ไม่มีบวกเพิ่ม ได้ทั้งสติกเกอร์ขึ้น LINE STORE + แถมไฟล์ PNG พื้นใสความละเอียดสูงทุกท่า (ออกใบเสร็จ/ใบเสนอราคาองค์กรได้)",
                "Zero hidden fees — includes LINE STORE submission plus high-resolution transparent PNG files."
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-5 items-stretch">
            {STICKER_PACKAGES.filter((p) => p.code !== "STK-16").map((pkg) => {
              const isExpanded = expandedPkgId === pkg.id;
              const visibleFeatures = isExpanded ? pkg.features : pkg.features.slice(0, 3);
              return (
                <div
                  key={pkg.id}
                  className={`relative rounded-3xl p-5 sm:p-6 border bg-white shadow-sm flex flex-col justify-between transition-all duration-200 ${pkg.borderClass}`}
                >
                  {pkg.badge && (
                    <div
                      className={`absolute -top-3 left-1/2 -translate-x-1/2 px-3.5 py-0.5 rounded-full text-[11px] font-prompt font-extrabold shadow-xs border whitespace-nowrap ${pkg.badgeColor}`}
                    >
                      {pkg.badge}
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5 pt-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#FAF8F5] border border-[#E2E8F0] text-[#475569] font-mono text-[11px] font-bold">
                        {pkg.code}
                      </span>
                      <span className="font-prompt text-[11px] font-bold text-[#059669]">
                        {pkg.count} {t("รูป + ปกแชท", "stickers + cover")}
                      </span>
                    </div>

                    <h3 className="font-prompt text-lg sm:text-xl font-extrabold text-[#0F172A] leading-snug">
                      {pkg.name}
                    </h3>
                    <p className="font-prompt text-xs text-[#64748B] mt-0.5 mb-3.5 line-clamp-2">
                      {pkg.tagline}
                    </p>

                    <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0] mb-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-2">
                          <span className="font-prompt text-2xl sm:text-3xl font-black text-[#0F172A]">
                            {pkg.price}
                          </span>
                          <span className="font-prompt text-xs sm:text-sm text-[#94A3B8] line-through">
                            {pkg.originalPrice}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-md font-prompt text-[11px] font-extrabold ${
                            pkg.isPopular
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-white border border-[#E2E8F0] text-[#475569]"
                          }`}
                        >
                          {t(
                            `เฉลี่ย ${Math.round(pkg.priceNum / pkg.count)} ฿/รูป`,
                            `${Math.round(pkg.priceNum / pkg.count)} ฿/pc`
                          )}
                        </span>
                      </div>
                      <p className="font-prompt text-[11px] text-[#0E7490] font-medium mt-1">
                        ⏱️ {pkg.deliveryDays}
                      </p>
                    </div>

                    <div className="space-y-2 mb-3">
                      {visibleFeatures.map((feat, fIdx) => (
                        <div
                          key={fIdx}
                          className="flex items-start gap-2 text-xs font-prompt text-[#1E293B] leading-snug"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>

                    {pkg.features.length > 3 && (
                      <button
                        type="button"
                        onClick={() => setExpandedPkgId(isExpanded ? null : pkg.id)}
                        className="mb-4 inline-flex items-center gap-1 text-[11px] font-prompt font-bold text-[#6D28D9] hover:text-[#5B21B6] cursor-pointer"
                      >
                        <span>
                          {isExpanded
                            ? t("ซ่อนรายละเอียดเพิ่มเติม", "Show less")
                            : t(`ดูรายละเอียดครบทั้ง ${pkg.features.length} ข้อ`, `See all ${pkg.features.length} benefits`)}
                        </span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                      </button>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#F1F5F9] space-y-2">
                    <a
                      href="#brief-form"
                      onClick={() => {
                        setSelectedPkgId(pkg.id);
                        setBriefStep(1);
                      }}
                      className={`w-full py-3 px-4 min-h-[44px] rounded-2xl font-prompt font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all hover:scale-[1.01] active:scale-95 bg-linear-to-r ${pkg.btnGradient}`}
                    >
                      <Wand2 className="w-4 h-4" />
                      <span>{t(`เลือกชุดนี้ (${pkg.price})`, `Select Pack (${pkg.price})`)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <a
                      href={getLineOrderUrl(buildStickerOrderMsg(pkg))}
                      onClick={(e) => handleOrderClick(e, pkg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2 px-3 rounded-xl text-[11px] font-prompt font-bold text-[#059669] hover:text-[#047857] hover:bg-emerald-50 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{t("หรือทักส่งรูปสั่งชุดนี้ทาง LINE ทันที", "Or order directly via LINE")}</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3-Layer Risk Reversal Guarantee Box */}
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="w-10 h-10 rounded-xl bg-[#06C755] text-[#052E16] flex items-center justify-center shadow-2xs">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-prompt text-sm font-extrabold text-[#0F172A]">
                    {t("การันตีความสบายใจ 3 ชั้น", "3-Layer Peace of Mind Guarantee")}
                  </div>
                  <div className="font-prompt text-[11px] text-emerald-800 font-semibold">
                    {t("ไม่มีค่าใช้จ่ายแอบแฝง 100%", "Zero hidden fees")}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                {[
                  t("1. เห็นหน้าต้นแบบก่อน ปรับจนถูกใจค่อยผลิตครบชุด", "1. Approve character #1 before full production"),
                  t("2. ติดรีเจกต์ LINE Store แก้ไขยื่นใหม่ให้ฟรีจนผ่าน", "2. Free fixes & resubmission until LINE approves"),
                  t("3. ได้ไฟล์ PNG พื้นใสครบทุกตัว ใช้เชิงพาณิชย์ได้", "3. Full transparent PNGs with commercial rights"),
                ].map((rule, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-white/90 border border-emerald-200/80 px-3 py-2 font-prompt text-xs font-bold text-[#1E293B] leading-snug"
                  >
                    {rule}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ─── COMPACT 3-STEP INTERACTIVE BRIEF WIZARD ─── */}
        <div
          id="brief-form"
          className="mb-14 max-w-4xl mx-auto rounded-3xl border border-[#E2E8F0] bg-white p-5 sm:p-8 shadow-sm scroll-mt-24"
        >
          <div className="text-center max-w-2xl mx-auto mb-6 space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-prompt font-bold">
              <Wand2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t("3-STEP QUICK BRIEF • ส่งบรีฟตรงเข้าห้องผลิตครูอ้นใน 1 นาที", "3-STEP QUICK BRIEF • READY IN 1 MINUTE")}</span>
            </div>
            <h3 className="font-prompt text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              {t("แบบฟอร์มสั่งทำสติกเกอร์ LINE 3D", "3D Sticker Order Brief")}
            </h3>
            <p className="font-prompt text-xs sm:text-sm text-[#475569]">
              {t(
                `แพ็กเกจที่เลือก: ${selectedPkg.name} (${selectedPkg.price}) • กดทำทีละขั้นตอนสั้นๆ ได้เลยครับ`,
                `Selected: ${selectedPkg.name} (${selectedPkg.price}) • Complete 3 quick steps below`
              )}
            </p>
          </div>

          {/* Zero-Friction LINE OA Fast-Track for Chat-First Buyers */}
          <div className="mb-5 p-3 sm:p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <div className="font-prompt text-xs text-[#334155]">
              <strong className="text-[#0F172A]">{t("ไม่อยากกรอกฟอร์มเอง?", "Prefer chatting directly?")}</strong>{" "}
              {t(
                "ส่งแค่รูปถ่าย 1 ใบทาง LINE OA @deu6776s ครูอ้นช่วยเลือกคำพูดและสรุปชุดให้ได้เลยครับ",
                "Send 1 photo on LINE OA @deu6776s and we will help you pick phrases & style."
              )}
            </div>
            <a
              href={getLineOrderUrl(buildStickerOrderMsg(selectedPkg))}
              onClick={(e) => handleOrderClick(e, selectedPkg)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 min-h-[40px] rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-prompt text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{t("ทักส่งรูปทาง LINE เลย", "Chat on LINE Now")}</span>
            </a>
          </div>

          {submittedOrderId ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-6 sm:p-8 rounded-3xl border border-emerald-300 bg-emerald-50 text-center space-y-4"
            >
              <div className="w-14 h-14 rounded-full bg-[#06C755] text-[#052E16] flex items-center justify-center mx-auto shadow-sm">
                <Check className="w-8 h-8 stroke-[3]" />
              </div>
              <div className="space-y-1.5">
                <span className="px-3 py-1 rounded-full bg-white border border-emerald-200 text-emerald-800 font-mono text-xs font-bold">
                  รหัสใบสั่งทำ: {submittedOrderId}
                </span>
                <h4 className="font-prompt text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                  ส่งบรีฟและรูปถ่ายถึงห้องผลิตครูอ้นเรียบร้อยแล้วครับ! 🎉
                </h4>
                <p className="font-prompt text-xs sm:text-sm text-[#475569] max-w-xl mx-auto leading-relaxed">
                  ข้อมูลและรูปถ่ายของ <strong className="text-[#0F172A]">{teacherName}</strong> เข้าคิวเรียบร้อยแล้ว กดปุ่มด้านล่างเพื่อรับ <strong className="text-[#0F172A]">QR พร้อมเพย์ ({selectedPkg.price})</strong> และตรวจรูปคาแรกเตอร์ต้นแบบใน LINE OA ได้เลยครับ!
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href={getLineOrderUrl(
                    buildStickerOrderMsg(selectedPkg, submittedOrderId)
                  )}
                  onClick={(e) => {
                    const msg = buildStickerOrderMsg(
                      selectedPkg,
                      submittedOrderId
                    );
                    if (!isMobileDevice()) {
                      e.preventDefault();
                      openLineModal({
                        title: `ชำระเงินสติกเกอร์ LINE (${submittedOrderId})`,
                        price: selectedPkg.price,
                        itemCode: selectedPkg.code,
                        message: msg,
                      });
                    }
                  }}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3.5 min-h-[44px] rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-prompt font-black text-sm sm:text-base flex items-center gap-2 shadow-sm hover:scale-[1.02] transition-all"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>กดยืนยันใน LINE &amp; รับ QR พร้อมเพย์ ({selectedPkg.price})</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={() => setSubmittedOrderId("")}
                  className="px-4 py-3 min-h-[44px] rounded-2xl bg-white hover:bg-[#FAF8F5] border border-[#E2E8F0] text-[#475569] font-prompt text-xs font-bold flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>แก้ไขข้อมูลบรีฟอีกครั้ง</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleBriefFormSubmit} className="space-y-5">
              {/* 3-Step Wizard Progress Tabs */}
              <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0]">
                {[
                  { num: 1 as const, label: t("1. ชื่อ & รูป", "1. Info & Photo") },
                  { num: 2 as const, label: t("2. ชุด & แพ็กเกจ", "2. Pack & Outfit") },
                  { num: 3 as const, label: t(`3. คำพูด (${selectedPkg.count})`, `3. Phrases (${selectedPkg.count})`) },
                ].map((st) => {
                  const isActive = briefStep === st.num;
                  const isDone = briefStep > st.num;
                  return (
                    <button
                      key={st.num}
                      type="button"
                      onClick={() => {
                        setSubmitError("");
                        setBriefStep(st.num);
                      }}
                      className={`py-2.5 px-2 rounded-xl font-prompt text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#0F172A] text-white shadow-xs"
                          : isDone
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "text-[#64748B] hover:text-[#0F172A]"
                      }`}
                    >
                      {isDone && <Check className="w-3.5 h-3.5 text-[#059669] shrink-0" />}
                      <span className="truncate">{st.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* STEP 1: Customer Info & Photo Upload */}
              {briefStep === 1 && (
                <div className="p-4 sm:p-6 rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-prompt text-xs font-bold text-[#334155] mb-1">
                        ชื่อเล่น / ชื่อแบรนด์บนสติกเกอร์ *
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#94A3B8] absolute left-3 top-3" />
                        <input
                          type="text"
                          required
                          value={teacherName}
                          onChange={(e) => {
                            setSubmitError("");
                            handleTeacherNameChange(e.target.value);
                          }}
                          placeholder="เช่น เมย์, บอย, ร้านพลอยสวย, ครูอ้น..."
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] placeholder:text-[#94A3B8] font-prompt text-sm focus:outline-none focus:border-[#06C755]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-prompt text-xs font-bold text-[#334155] mb-1">
                        เบอร์โทร หรือ ชื่อ LINE (ไว้ส่งรูปต้นแบบให้ตรวจ)
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[#94A3B8] absolute left-3 top-3" />
                        <input
                          type="text"
                          value={contactInfo}
                          onChange={(e) => setContactInfo(e.target.value)}
                          placeholder="เช่น 08x-xxx-xxxx หรือชื่อ LINE..."
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] placeholder:text-[#94A3B8] font-prompt text-sm focus:outline-none focus:border-[#06C755]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Character Gender / Type Pills */}
                  <div>
                    <label className="block font-prompt text-xs font-bold text-[#334155] mb-1.5">
                      รูปแบบคาแรกเตอร์:
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {CHARACTER_TYPES.map((ct) => {
                        const isSel = characterType === ct.id;
                        return (
                          <button
                            key={ct.id}
                            type="button"
                            onClick={() => setCharacterType(ct.id)}
                            className={`px-3 py-1.5 rounded-xl font-prompt text-xs font-bold transition-all cursor-pointer border ${
                              isSel
                                ? "bg-[#06C755] text-[#052E16] border-[#059669]"
                                : "bg-white text-[#475569] border-[#E2E8F0] hover:border-[#CBD5E1]"
                            }`}
                          >
                            {ct.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Compact Photo Upload Row */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <div className="flex-1">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoSelect}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full p-3.5 rounded-2xl border-2 border-dashed border-[#06C755]/60 hover:border-[#06C755] bg-white hover:bg-emerald-50/40 text-left flex items-center justify-between gap-3 transition-all cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                            <Upload className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-prompt text-xs sm:text-sm font-bold text-[#0F172A] truncate">
                              {photoFileName ? `เลือกรูปแล้ว: ${photoFileName}` : "อัปโหลดรูปถ่ายต้นแบบ (หรือส่งใน LINE ภายหลังได้)"}
                            </p>
                            <p className="font-prompt text-[11px] text-[#64748B]">
                              รูปเซลฟี่เห็นหน้าชัด / รูปคู่ / สัตว์เลี้ยง / โลโก้ร้าน
                            </p>
                          </div>
                        </div>
                        <span className="px-3 py-1.5 rounded-xl bg-[#06C755] text-[#052E16] font-prompt text-xs font-black shrink-0">
                          เลือกรูป
                        </span>
                      </button>
                    </div>

                    {photoBase64 && (
                      <div className="flex items-center gap-2 shrink-0">
                        <img
                          src={photoBase64}
                          alt="Customer Reference Preview"
                          className="w-16 h-16 rounded-xl object-cover border-2 border-[#06C755]"
                        />
                        <span className="text-[11px] font-prompt text-emerald-700 font-bold sm:hidden">
                          ✓ พร้อมส่ง
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Collapsible Optional Customizations */}
                  <div className="pt-1 border-t border-[#E2E8F0]/80">
                    <button
                      type="button"
                      onClick={() => setShowOptionalDetails((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-xs font-prompt font-bold text-[#6D28D9] hover:text-[#5B21B6] cursor-pointer"
                    >
                      <span>
                        {t(
                          "⚙️ ระบุสีเสื้อ / พร็อพ / ชื่อชุดสติกเกอร์เพิ่มเติม (ไม่บังคับ)",
                          "⚙️ Optional: Brand colors, props & custom set title"
                        )}
                      </span>
                      <ChevronDown className={`w-4 h-4 transition-transform ${showOptionalDetails ? "rotate-180" : ""}`} />
                    </button>

                    {showOptionalDetails && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                        <input
                          type="text"
                          value={colorTheme}
                          onChange={(e) => setColorTheme(e.target.value)}
                          placeholder="🎨 สีเสื้อ / สีแบรนด์ (เช่น สูทชมพู, เขียว-ทอง)"
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] placeholder:text-[#94A3B8] font-prompt text-xs focus:outline-none focus:border-[#06C755]"
                        />
                        <input
                          type="text"
                          value={propsAndTrait}
                          onChange={(e) => setPropsAndTrait(e.target.value)}
                          placeholder="🎸 พร็อพ/จุดเด่น (เช่น แก้วกาแฟ, แว่นกลม, อุ้มแมว)"
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] placeholder:text-[#94A3B8] font-prompt text-xs focus:outline-none focus:border-[#06C755]"
                        />
                        <input
                          type="text"
                          value={stickerTitleTh}
                          onChange={(e) => setStickerTitleTh(e.target.value)}
                          placeholder="ชื่อชุดภาษาไทย (เว้นว่างให้ครูอ้นตั้งให้ได้)"
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] placeholder:text-[#94A3B8] font-prompt text-xs focus:outline-none focus:border-[#06C755]"
                        />
                        <input
                          type="text"
                          value={stickerTitleEn}
                          onChange={(e) => setStickerTitleEn(e.target.value)}
                          placeholder="ชื่อชุดภาษาอังกฤษ (เว้นว่างได้เลย ตั้งให้ฟรี)"
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] placeholder:text-[#94A3B8] font-prompt text-xs focus:outline-none focus:border-[#06C755]"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (!teacherName.trim()) {
                          setSubmitError("กรุณากรอกชื่อเล่นหรือชื่อแบรนด์ก่อนไปขั้นตอนถัดไปครับ");
                          return;
                        }
                        setSubmitError("");
                        setBriefStep(2);
                      }}
                      className="w-full sm:w-auto px-6 py-3 min-h-[44px] rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-prompt text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>{t("ถัดไป: เลือกแพ็กเกจ & ชุดแต่งกาย", "Next: Pack & Outfit")}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: Package, Outfit & Publishing Mode */}
              {briefStep === 2 && (
                <div className="p-4 sm:p-6 rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-5">
                  <div>
                    <label className="block font-prompt text-xs font-bold text-[#334155] mb-2">
                      1. เลือกขนาดชุดสติกเกอร์:
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      {STICKER_PACKAGES.filter((p) => p.code !== "STK-16").map((pkg) => {
                        const isSel = selectedPkgId === pkg.id;
                        return (
                          <button
                            key={pkg.id}
                            type="button"
                            onClick={() => setSelectedPkgId(pkg.id)}
                            className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                              isSel
                                ? "border-[#06C755] bg-emerald-50 ring-1 ring-[#06C755]"
                                : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1]"
                            }`}
                          >
                            <div className="font-prompt text-xs sm:text-sm font-extrabold text-[#0F172A]">
                              {pkg.count} รูป
                            </div>
                            <div className="font-prompt text-sm sm:text-base font-black text-[#059669]">
                              {pkg.price}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block font-prompt text-xs font-bold text-[#334155] mb-2">
                      2. เลือกสไตล์ชุดแต่งกายหลัก:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {OUTFIT_STYLES.map((outfit) => {
                        const isSel = selectedOutfit === outfit.id;
                        return (
                          <button
                            key={outfit.id}
                            type="button"
                            onClick={() => handleOutfitSelect(outfit.id)}
                            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                              isSel
                                ? "border-[#2563EB] bg-[#EFF6FF] ring-1 ring-[#2563EB]"
                                : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1]"
                            }`}
                          >
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                isSel
                                  ? "bg-[#2563EB] border-[#2563EB] text-white"
                                  : "border-[#CBD5E1]"
                              }`}
                            >
                              {isSel && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                            <span className="font-prompt text-xs text-[#0F172A] leading-snug">
                              {outfit.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block font-prompt text-xs font-bold text-[#334155] mb-2">
                      3. รูปแบบการนำขึ้น LINE STORE:
                    </label>
                    <div className="grid grid-cols-1 gap-2">
                      {PUBLISH_MODES.map((mode) => {
                        const isSel = selectedPublishMode === mode.id;
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => setSelectedPublishMode(mode.id)}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                              isSel
                                ? "border-amber-400 bg-[#FEF9EF] ring-1 ring-amber-400"
                                : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1]"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <div
                                className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                  isSel
                                    ? "bg-amber-500 border-amber-500 text-white"
                                    : "border-[#CBD5E1]"
                                }`}
                              >
                                {isSel && <Check className="w-3 h-3 stroke-[3]" />}
                              </div>
                              <span className="font-prompt text-xs sm:text-sm font-bold text-[#0F172A]">
                                {mode.title}
                              </span>
                            </div>
                            <p className="font-prompt text-[11px] text-[#475569] pl-6 mt-0.5 leading-snug">
                              {mode.desc}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setBriefStep(1)}
                      className="px-4 py-3 min-h-[44px] rounded-xl bg-white hover:bg-slate-50 border border-[#CBD5E1] text-[#475569] font-prompt text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>{t("ย้อนกลับ", "Back")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBriefStep(3)}
                      className="flex-1 sm:flex-none px-6 py-3 min-h-[44px] rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-prompt text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>{t(`ถัดไป: เลือกคำพูด ${selectedPkg.count} รูป`, `Next: ${selectedPkg.count} Phrases`)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: Compact 1-Click Preset Picker + Caption Grid + Submit */}
              {briefStep === 3 && (
                <div className="p-4 sm:p-6 rounded-2xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-prompt text-xs font-bold text-[#0F172A]">
                        💡 จิ้มโพยสำเร็จรูปเติมครบ {selectedPkg.count} คำใน 1 คลิก (หรือพิมพ์แก้เองได้):
                      </p>
                      <div className="inline-flex items-center gap-1 rounded-xl bg-white border border-[#E2E8F0] p-0.5">
                        {STICKER_PACKAGES.filter((p) => p.code !== "STK-16").map((pkg) => (
                          <button
                            key={`step3-pkg-${pkg.id}`}
                            type="button"
                            onClick={() => setSelectedPkgId(pkg.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                              selectedPkgId === pkg.id
                                ? "bg-[#0F172A] text-white"
                                : "text-[#475569] hover:text-[#0F172A]"
                            }`}
                          >
                            {pkg.count} รูป
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Short Scannable Preset Chips */}
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { key: "office-nickname", label: "💼 ออฟฟิศ (ชื่อเล่น)" },
                        { key: "seller-nickname", label: "🛍️ แม่ค้า/เซลส์" },
                        { key: "medical-nickname", label: "🩺 หมอ/พยาบาล" },
                        { key: "family-nickname", label: "💕 แฟน/ครอบครัว" },
                        { key: "student-nickname", label: "🎒 นักเรียน/นศ." },
                        { key: "nickname", label: "✨ คุณครู (ชื่อเล่น)" },
                        { key: "office", label: "🏢 ออฟฟิศทั่วไป" },
                        { key: "general", label: "📚 คุณครูทั่วไป" },
                        { key: "executive", label: "🏛️ ผู้บริหาร/ผอ." },
                      ].map((preset) => (
                        <button
                          key={preset.key}
                          type="button"
                          onClick={() => applyPresetCaptions(preset.key)}
                          className={`px-3 py-1.5 rounded-full font-prompt text-xs font-bold transition-all cursor-pointer border ${
                            selectedPresetKey === preset.key
                              ? "bg-amber-400 text-[#0F172A] border-amber-500 shadow-2xs"
                              : "bg-white text-[#475569] border-[#E2E8F0] hover:border-[#CBD5E1]"
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                    {Array.from({ length: selectedPkg.count }, (_, idx) => {
                      const numStr = String(idx + 1).padStart(2, "0");
                      return (
                        <div
                          key={idx}
                          className="flex items-center gap-1.5 bg-white border border-[#CBD5E1] rounded-xl px-2.5 py-1.5 focus-within:border-[#06C755]"
                        >
                          <span className="font-mono text-[11px] font-bold text-[#059669] shrink-0">
                            {numStr}
                          </span>
                          <input
                            type="text"
                            maxLength={22}
                            value={captions[idx] || ""}
                            onChange={(e) => updateSingleCaption(idx, e.target.value)}
                            placeholder={`คำที่ ${numStr}`}
                            className="w-full bg-transparent text-[#0F172A] placeholder:text-[#94A3B8] font-prompt text-xs focus:outline-none"
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Submit Brief Bar */}
                  <div className="p-4 rounded-2xl bg-white border border-emerald-300 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div>
                      <p className="font-prompt text-xs text-[#475569]">
                        <strong className="text-[#0F172A]">{selectedPkg.name}</strong> ({selectedPkg.count} รูป)
                      </p>
                      <div className="flex items-baseline gap-2">
                        <span className="font-prompt text-2xl font-black text-[#059669]">
                          {selectedPkg.price}
                        </span>
                        <span className="font-prompt text-[11px] text-[#64748B]">
                          ปั้นรูปต้นแบบให้ตรวจก่อนทำครบเซ็ต
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setBriefStep(2)}
                        className="px-3.5 py-3 min-h-[44px] rounded-xl bg-[#FAF8F5] hover:bg-slate-100 border border-[#CBD5E1] text-[#475569] font-prompt text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>{t("กลับ", "Back")}</span>
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmittingBrief}
                        className="flex-1 sm:flex-none px-5 py-3 min-h-[44px] rounded-xl bg-[#06C755] hover:bg-[#05b34c] disabled:opacity-50 text-[#052E16] font-prompt font-black text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer shrink-0"
                      >
                        {isSubmittingBrief ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>{t("กำลังส่งบรีฟ...", "Sending...")}</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            <span>{t("🚀 ส่งบรีฟสั่งทำทันที", "🚀 Submit Order Brief")}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {submitError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-prompt text-xs text-center font-semibold">
                  ⚠️ {submitError}
                </div>
              )}
            </form>
          )}
        </div>

        {/* ─── COMPACT TRUST STRIP (3 VALUE PILLARS) ─── */}
        <div className="mb-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              icon: Palette,
              title: t("1. ปั้น 3D จากหน้าจริง", "1. Custom 3D From Your Photo"),
              desc: t(
                "เลือกชุด สีแบรนด์ (CI) โลโก้ และพร็อพคู่ใจได้ตามสั่ง พร้อมตรวจต้นแบบก่อนผลิต",
                "Custom outfits, brand colors, logos & props — preview character #1 before full set."
              ),
              iconClass: "bg-[#FAF5FF] border-[#DDD6FE] text-[#6D28D9]",
            },
            {
              icon: ShieldCheck,
              title: t("2. ดูแลส่งตรวจ LINE 100%", "2. 100% LINE Review Handling"),
              desc: t(
                "จัดการแพ็กไฟล์และส่งตรวจจนอนุมัติ เลือกเปิดสาธารณะหรือซ่อนลิงก์ส่วนตัวได้",
                "We handle every LINE Creators Market guideline until approved (public or private)."
              ),
              iconClass: "bg-emerald-50 border-emerald-200 text-emerald-700",
            },
            {
              icon: Gift,
              title: t("3. แถมไฟล์ PNG คมชัดสูง", "3. Free High-Res PNG Files"),
              desc: t(
                "รับไฟล์พื้นหลังใสครบทุกท่า ใช้ทำปกร้าน สไลด์ หรือคลิป TikTok เชิงพาณิชย์ได้ทันที",
                "Receive full transparent PNGs of every pose with commercial usage rights."
              ),
              iconClass: "bg-[#FEF9EF] border-[#FDE68A] text-[#92400E]",
            },
          ].map((item, i) => {
            const IconComp = item.icon;
            return (
              <div
                key={i}
                className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs flex items-start gap-3.5"
              >
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${item.iconClass}`}>
                  <IconComp className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-prompt text-sm sm:text-base font-extrabold text-[#0F172A]">
                    {item.title}
                  </h3>
                  <p className="font-prompt text-xs text-[#475569] leading-relaxed mt-0.5">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* ─── COMPACT FAQ SECTION ─── */}
        <div className="max-w-3xl mx-auto mb-10">
          <div className="text-center mb-5">
            <h3 className="font-prompt text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              {t("คำถามที่พบบ่อย (FAQ)", "Frequently Asked Questions (FAQ)")}
            </h3>
          </div>

          <div className="space-y-2.5">
            {[
              {
                q: t(
                  "ต้องสมัครบัญชี LINE Creators Market หรือกรอกเอกสารภาษีเองไหม?",
                  "Do I need my own LINE Creators Market account?"
                ),
                a: t(
                  "ไม่ต้องเลยครับ! คุณสามารถเลือกแบบ 'ฝากวางขายบนร้าน iAon Tech' ได้เลย ครูอ้นจัดการอัปโหลดและส่งตรวจให้ทั้งหมด พออนุมัติปุ๊บ ครูอ้นกดส่งสติกเกอร์ชุดนั้นเป็นของขวัญ (Gift) เข้า LINE ให้คุณใช้งานฟรี 1 ชุดทันที และเพื่อนๆ หรือลูกค้าก็กดดาวน์โหลดจากลิงก์ได้ตามปกติครับ",
                  "Not at all! Choose our hosted publishing option — we handle upload and review, then gift the approved sticker pack directly to your LINE account."
                ),
              },
              {
                q: t(
                  "ใช้เวลาผลิตและรอ LINE ตรวจอนุมัตินานแค่ไหน? (สำหรับคนรีบใช้งาน / ส่งเป็นของขวัญ)",
                  "How long does production and LINE review take?"
                ),
                a: t(
                  "ครูอ้นปั้นภาพคาแรกเตอร์ต้นแบบรูปที่ 1 ให้คุณตรวจภายใน 24 ชม. หลังยืนยันออเดอร์ เมื่อคุณอนุมัติต้นแบบแล้ว จะผลิตครบทั้ง 8/16/24 รูปและส่งตรวจขึ้นระบบ LINE ทันที โดยปกติทีมงาน LINE ใช้เวลาตรวจอนุมัติเพียง 1–3 วันทำการเท่านั้นครับ!",
                  "You'll receive your first 3D character preview within 24 hours. Once approved, we finish all 8/16/24 stickers and submit immediately — LINE review usually takes 1–3 business days."
                ),
              },
              {
                q: t(
                  "ไม่อยากให้คนแปลกหน้าค้นเจอรูปเราบน LINE STORE ตั้งเป็นแบบส่วนตัวได้ไหม?",
                  "Can I keep my sticker set private so strangers can't search it?"
                ),
                a: t(
                  "ทำได้ 100% ครับ! ในฟอร์มส่วนที่ 2 คุณสามารถเลือก '🔒 ฝากอัปโหลดแบบส่วนตัว (ซ่อนจากหน้าร้าน)' ได้เลย สติกเกอร์ของคุณจะไม่แสดงในระบบค้นหาสาธารณะของ LINE STORE เฉพาะครอบครัว เพื่อน หรือคนที่คุณส่งลิงก์ให้เท่านั้นถึงจะมองเห็นและดาวน์โหลดได้ครับ",
                  "Yes, 100%! Select the private unlisted mode in Step 2 — only people with your direct link can see or download the stickers."
                ),
              },
              {
                q: t(
                  "สั่งทำในนามบริษัท / แบรนด์ร้านค้า ออกใบเสนอราคาและใบเสร็จรับเงินได้ไหม? และใครเป็นเจ้าของลิขสิทธิ์ภาพ?",
                  "Can you issue official quotes/receipts and commercial PNG rights?"
                ),
                a: t(
                  "ออกเอกสารใบเสนอราคาและใบเสร็จรับเงินให้ได้ครบถ้วนครับ! และไฟล์ภาพ PNG พื้นหลังใสความละเอียดสูงทั้งหมดที่แถมให้ ลูกค้าสามารถนำไปใช้งานเชิงพาณิชย์ โพสต์โปรโมตร้านค้า ติดป้ายโฆษณา พิมพ์สติกเกอร์ หรือแต่งสไลด์ได้โดยไม่ติดลิขสิทธิ์ 100% ครับ",
                  "Yes! We provide official quotes and receipts, and all high-resolution transparent PNG files include full commercial usage rights for your brand."
                ),
              },
              {
                q: t(
                  "อยากทำสติกเกอร์คู่รัก 2 คน, รูปลูกน้อย, สัตว์เลี้ยง หรือชุดใหญ่ 32–40 รูป รับทำไหม?",
                  "Do you make couple, kids, pet, or custom 32–40 sticker sets?"
                ),
                a: t(
                  "รับทำทั้งหมดครับ! คุณสามารถติ๊กเลือกรูปแบบ 'คู่รัก / เด็ก / สัตว์เลี้ยง / มาสคอต' ในฟอร์มส่วนที่ 1 ได้เลย ส่วนถ้าต้องการชุดใหญ่พิเศษ 32 หรือ 40 รูป หรือต้องการส่งรูปถ่ายหลายมุม สามารถกดส่งบรีฟเบื้องต้นแล้วส่งรูปเพิ่มเติมใน LINE OA ได้ทันทีครับ",
                  "Absolutely! Pick Couples, Kids, Pets, or Mascots in Step 1, or message us on LINE OA for custom 32–40 sticker sets."
                ),
              },
            ].map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#E2E8F0] bg-white shadow-2xs overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full p-4 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FAF8F5] transition-colors"
                  >
                    <span className="font-prompt text-xs sm:text-sm font-bold text-[#0F172A] flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-[#6D28D9] shrink-0" />
                      <span>{faq.q}</span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-4 pb-4 font-prompt text-xs sm:text-sm text-[#475569] leading-relaxed border-t border-[#F1F5F9] pt-2.5"
                      >
                        {faq.a}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
