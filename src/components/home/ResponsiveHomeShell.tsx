"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { LayoutGrid, Smartphone } from "lucide-react";

const LazyGoMobileHubView = dynamic(
  () =>
    import("@/components/go/GoMobileHubView").then((m) => ({
      default: m.GoMobileHubView,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF8F5] text-sm font-bold text-[#57534E]">
        กำลังเปิดโหมดแอปมือถือ (AiAon Hub)...
      </div>
    ),
  }
);

interface ResponsiveHomeShellProps {
  editorialHome: React.ReactNode;
}

/**
 * Phase 2.1 ResponsiveHomeShell (Zero Duplicate DOM):
 * - Renders ONLY ONE view in the DOM at any time (never mounts GoMobileHubView + HomeView together).
 * - Default: Unified Mobile-First Editorial Homepage (Server-composed slots + PillarSandboxSwitcher + EcosystemBento).
 * - Optional Mobile App Hub mode: Lazy-loaded via next/dynamic ONLY when requested (?hub=1 or mobile toggle).
 */
export function ResponsiveHomeShell({ editorialHome }: ResponsiveHomeShellProps) {
  const [useMobileAppHub, setUseMobileAppHub] = useState(false);

  useEffect(() => {
    const syncFromUrl = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        setUseMobileAppHub(params.get("hub") === "1");
      } catch {
        setUseMobileAppHub(false);
      }
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  const switchToMobileHub = () => {
    setUseMobileAppHub(true);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("hub", "1");
      window.history.pushState({}, "", url.toString());
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      // ignore
    }
  };

  const switchToEditorialHome = () => {
    setUseMobileAppHub(false);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("hub");
      window.history.pushState({}, "", url.toString());
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      // ignore
    }
  };

  if (useMobileAppHub) {
    return (
      <>
        <div className="sticky top-[64px] z-30 flex justify-center border-b border-[#E7E2DA] bg-[#FAF8F5]/95 px-3 py-2 backdrop-blur-md">
          <button
            type="button"
            onClick={switchToEditorialHome}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#1E40AF] px-4 py-1.5 text-xs font-bold text-white shadow-xs transition active:scale-95 cursor-pointer"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>กลับหน้าแรกแบบเต็ม (Interactive Sandbox)</span>
          </button>
        </div>
        <LazyGoMobileHubView
          embeddedOnHome
          onRequestFullSite={switchToEditorialHome}
        />
      </>
    );
  }

  return (
    <>
      {editorialHome}
      {/* Optional lightweight toggle on mobile only for users who prefer the App Hub */}
      <div className="lg:hidden flex justify-center bg-[#FAF8F5] pb-8 px-4">
        <button
          type="button"
          onClick={switchToMobileHub}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E7E2DA] bg-white px-4 py-2 text-xs font-bold text-[#1C1917] shadow-2xs transition hover:border-[#1E40AF] cursor-pointer"
        >
          <Smartphone className="h-4 w-4 text-[#1E40AF]" />
          <span>สลับไปโหมดเมนูลัดแอปมือถือ (AiAon Hub)</span>
        </button>
      </div>
    </>
  );
}
