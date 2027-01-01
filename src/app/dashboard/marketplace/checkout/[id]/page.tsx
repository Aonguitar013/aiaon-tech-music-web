import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SlipUploader } from "@/components/marketplace/SlipUploader";

export const metadata = {
  title: "ชำระเงิน & สั่งซื้อระบบ",
};

function getVipSetupPrice(title: string): number {
  const upper = (title || "").toUpperCase();

  // Tier 3: Enterprise Setup (+690 ฿)
  if (upper.includes("AONE09") || upper.includes("ห้องเรียนสีขาว") || upper.includes("AONA02") || upper.includes("ยานพาหนะ")) {
    return 690;
  }

  // Tier 2: Standard Setup (+350 ฿)
  if (
    upper.includes("AONA01") || upper.includes("AONA03") || upper.includes("เกียรติบัตร") ||
    upper.includes("AONE01") || upper.includes("AONE02") || upper.includes("AONE05") ||
    upper.includes("AONE08") || upper.includes("AONE10") || upper.includes("3D") ||
    upper.includes("AONM01") || upper.includes("AONA06")
  ) {
    return 350;
  }

  // Tier 1: Quick Setup (+190 ฿)
  return 190;
}

export default async function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Try to find the item in 'courses' first, then fall back to 'products'
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let item: any = null;
  let itemType: "course" | "product" = "product";
  let backHref = "/dashboard/marketplace";

  const { data: course } = await supabase.from('courses').select('*').eq('id', id).maybeSingle();
  if (course) {
    item = course;
    itemType = "course";
    backHref = `/dashboard/academy/${id}`;
  } else {
    const { data: product } = await supabase.from('products').select('*').eq('id', id).maybeSingle();
    if (product) {
      item = product;
      itemType = "product";
      backHref = `/dashboard/marketplace/${id}`;
    }
  }

  if (!item) {
    return (
      <div className="w-full min-h-[50vh] flex flex-col items-center justify-center text-[#57534E]">
        <p className="font-prompt text-xl font-bold text-[#1C1917] mb-4">ไม่พบสินค้าหรือคอร์สนี้</p>
        <Link href="/dashboard/marketplace" className="text-[#1E40AF] hover:underline font-prompt font-semibold">
          กลับสู่หน้าหลัก
        </Link>
      </div>
    );
  }
  
  // Parse the price text into a pure number e.g. "390 ฿" -> 390
  const parsePrice = (priceStr?: string) => {
      if (!priceStr) return 0;
      const clean = priceStr.replace(/[^0-9.]/g, '');
      const num = parseFloat(clean);
      return isNaN(num) ? 0 : num;
  };

  const parsedBaseAmount = parsePrice(item.price);
  const vipSetupAmount = getVipSetupPrice(item.title);

  return (
    <div className="w-full max-w-[1100px] mx-auto min-h-screen flex flex-col pb-20">
      <div className="mb-6">
        <Link
          href={backHref}
          className="inline-flex min-h-[40px] items-center gap-2 text-[#57534E] hover:text-[#1C1917] transition-colors font-prompt text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> กลับหน้าก่อนหน้า
        </Link>
      </div>

      <div className="mb-8 text-center">
        <h1 className="text-2xl sm:text-4xl font-extrabold font-prompt text-[#1C1917] mb-2">
          ดำเนินการชำระเงินผ่าน PromptPay
        </h1>
        <p className="text-[#57534E] max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
          ชำระเงินสำหรับ <strong className="text-[#1C1917]">{item.title}</strong>{" "}
          สแกนหรือบันทึกภาพ QR พร้อมเพย์ แล้วอัปโหลดสลิปเพื่อรับไฟล์อัตโนมัติใน 1–3 วินาที
        </p>
      </div>

      <SlipUploader
        itemId={item.id}
        itemType={itemType}
        productTitle={item.title}
        basePriceNumber={parsedBaseAmount}
        basePriceText={item.price}
        vipSetupPrice={vipSetupAmount}
        userId={user.id}
      />
    </div>
  );
}
