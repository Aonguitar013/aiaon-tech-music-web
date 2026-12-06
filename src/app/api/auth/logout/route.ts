import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST() {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[Auth Logout] unexpected error:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
