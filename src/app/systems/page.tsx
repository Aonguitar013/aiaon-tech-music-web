import type { Metadata } from "next";
import { Systems20HubView } from "@/components/catalog/Systems20HubView";

export const metadata: Metadata = {
  title: "คลัง 20 ระบบ AI, Automation & ระบบโรงเรียนพร้อมใช้ | AiAon Tech",
  description:
    "รวมครบ 20 ระบบพร้อมใช้งานจาก AiAon Tech ทั้งระบบโรงเรียน Google Apps Script, AI Agents, Telegram Bots, E-Commerce & Quant Engines เลือกได้ทั้งแบบ DIY โค้ดพร้อมคู่มือ 2 นาที และ VIP Setup",
};

export default function Systems20HubPage() {
  return <Systems20HubView />;
}
