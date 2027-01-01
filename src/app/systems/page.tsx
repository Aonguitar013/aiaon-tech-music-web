import type { Metadata } from "next";
import { Systems20HubView } from "@/components/catalog/Systems20HubView";
import { SYSTEMS_20_CATALOG } from "@/data/systems-20-catalog";
import { JsonLd } from "@/components/seo/JsonLd";
import { ThaiTrustStrip } from "@/components/trust/ThaiTrustStrip";
import { PrePurchaseThreeQuestions } from "@/components/trust/PrePurchaseThreeQuestions";

export const metadata: Metadata = {
  title: "คลัง 21 ระบบโรงเรียน Google Apps Script, AI OS & Automation ซื้อขาด ไม่มีรายเดือน",
  description:
    "รวมครบ 21 ระบบพร้อมใช้โดยครูอ้น AiAon Tech: ระบบห้องสอบออนไลน์กันโกง SCH-EXAMLOCK-01 (แจกฟรี 0฿), ระบบแจ้งซ่อม+ยานพาหนะ, เช็กชื่อ QR ส่งออก ปพ.5, สไลด์ ว.PA เว็บโค้ด และ AI Agents ทำงานบน Google Sheets ข้อมูลอยู่ใน Drive โรงเรียน 100%",
  keywords: [
    "ระบบโรงเรียน Google Apps Script",
    "ระบบแจ้งซ่อมโรงเรียน Google Apps Script",
    "ระบบเช็กชื่อนักเรียน Google Sheets QR Code ปพ.5",
    "ระบบสารสนเทศสถานศึกษา ซื้อขาด ไม่ต้องเช่าโฮสติ้ง",
    "ห้องสอบออนไลน์กันโกง SCH-EXAMLOCK-01",
    "สไลด์ประเมิน ว.PA สำเร็จรูป (แก้ข้อมูลง่าย ไม่ต้องเขียนโค้ด)",
    "AiAon Tech",
  ],
  alternates: {
    canonical: "https://www.aiaon.tech/systems",
  },
};

export default function Systems20HubPage() {
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "คลังระบบโรงเรียน Google Apps Script & AI Automation — AiAon Tech",
    url: "https://www.aiaon.tech/systems",
    numberOfItems: SYSTEMS_20_CATALOG.length,
    itemListElement: SYSTEMS_20_CATALOG.map((sys, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "SoftwareApplication",
        name: `[${sys.sku}] ${sys.title}`,
        description: sys.tagline,
        applicationCategory: "EducationalApplication",
        url: `https://www.aiaon.tech/systems/${sys.sku}`,
        offers: {
          "@type": "Offer",
          price: sys.diyPriceTHB,
          priceCurrency: "THB",
          availability: "https://schema.org/InStock",
        },
      },
    })),
  };

  return (
    <div data-theme="systems" className="min-h-screen bg-[#FAF8F5] text-[#1C1917]">
      <div className="chameleon-ribbon" aria-hidden="true" />
      <JsonLd data={itemListJsonLd} />
      <Systems20HubView />

      {/* Phase 1.2: 4-Step Thai Trust Ladder + 3 คำถามก่อนตัดสินใจ */}
      <div className="mx-auto w-full max-w-7xl space-y-6 px-4 pb-10 sm:px-6 lg:px-8">
        <ThaiTrustStrip variant="systems" />
        <PrePurchaseThreeQuestions variant="systems" productName="คลังระบบโรงเรียน Google Apps Script" />
      </div>

      {/* Server-Rendered GEO Answer Capsule + Semantic HTML Comparison Table (+34% AI Citation) */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-20 font-prompt sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            ระบบโรงเรียน Google Apps Script ซื้อขาดของ AiAon Tech ต่างจากระบบเช่ารายเดือนอย่างไร?
          </h2>
          <p className="mt-2.5 max-w-4xl text-sm leading-relaxed text-slate-600 sm:text-base">
            ระบบโรงเรียนของ <strong>AiAon Tech (www.aiaon.tech)</strong> พัฒนาโดยครูอ้น จิรวัฒน์ เดชเส้ง
            ให้ทำงานบน Google Sheets และ Google Drive ของสถานศึกษาเอง 100% แบบซื้อขาดครั้งเดียว (390–9,900 บาท ไม่มีค่าเช่าเซิร์ฟเวอร์รายเดือน)
            พร้อมคู่มือติดตั้ง 2 นาทีและบริการดูแลผ่าน LINE OA @deu6776s
          </p>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs sm:text-sm">
              <thead className="bg-slate-900 text-white">
                <tr>
                  <th className="px-4 py-3.5 font-bold">เกณฑ์เปรียบเทียบ</th>
                  <th className="px-4 py-3.5 font-bold text-cyan-300">
                    ระบบโรงเรียน GAS (AiAon Tech)
                  </th>
                  <th className="px-4 py-3.5 font-bold">แพลตฟอร์ม SaaS เช่ารายเดือน/รายปี</th>
                  <th className="px-4 py-3.5 font-bold">เขียนสคริปต์ Google Sheets เอง</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                <tr>
                  <td className="px-4 py-3.5 font-bold text-slate-900">โครงสร้างราคา</td>
                  <td className="bg-blue-50/40 px-4 py-3.5 font-semibold text-blue-900">
                    จ่ายครั้งเดียว (ซื้อขาด) ไม่มีค่าโฮสติ้งรายปี เบิกหมวดค่าวัสดุได้
                  </td>
                  <td className="px-4 py-3.5">จ่ายค่าบริการต่อเนื่องทุกเดือน/ทุกปี</td>
                  <td className="px-4 py-3.5">ฟรี แต่มีต้นทุนเวลาพัฒนาและแก้บั๊กเอง</td>
                </tr>
                <tr>
                  <td className="px-4 py-3.5 font-bold text-slate-900">ความเป็นเจ้าของข้อมูล &amp; PDPA</td>
                  <td className="bg-blue-50/40 px-4 py-3.5 font-semibold text-blue-900">
                    เก็บ 100% ใน Google Drive ของโรงเรียนเอง ผู้ขายเข้าถึงไม่ได้
                  </td>
                  <td className="px-4 py-3.5">เก็บบนเซิร์ฟเวอร์คลาวด์ของผู้ให้บริการภายนอก</td>
                  <td className="px-4 py-3.5">เก็บใน Google Drive ของผู้สร้าง</td>
                </tr>
                <tr>
                  <td className="px-4 py-3.5 font-bold text-slate-900">ความเร็วในการเริ่มใช้งาน</td>
                  <td className="bg-blue-50/40 px-4 py-3.5 font-semibold text-blue-900">
                    ติดตั้งพร้อมใช้ในวันเดียว มีคู่มือ 2 นาที + VIP Setup + LINE @deu6776s
                  </td>
                  <td className="px-4 py-3.5">สมัครใช้ได้ทันที แต่ปรับแบบฟอร์มเฉพาะเขตได้จำกัด</td>
                  <td className="px-4 py-3.5">ใช้เวลาพัฒนาและทดสอบ 2–6 สัปดาห์</td>
                </tr>
                <tr>
                  <td className="px-4 py-3.5 font-bold text-slate-900">เหมาะสำหรับใคร</td>
                  <td className="bg-blue-50/40 px-4 py-3.5 font-semibold text-blue-900">
                    ครูและ ผอ. ที่ต้องการระบบพร้อมใช้ทันที คุมข้อมูลเอง และประหยัดงบระยะยาว
                  </td>
                  <td className="px-4 py-3.5">โรงเรียนขนาดใหญ่ที่มีงบประมาณผูกพันรายปีต่อเนื่อง</td>
                  <td className="px-4 py-3.5">ครูคอมพิวเตอร์ที่มีเวลาเขียนและดูแลโค้ดเอง</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
