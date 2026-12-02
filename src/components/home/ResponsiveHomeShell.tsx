"use client";

import React, { useEffect, useState } from "react";
import { HomeView } from "@/components/home/HomeView";
import { GoMobileHubView } from "@/components/go/GoMobileHubView";
import { Smartphone } from "lucide-react";

/**
 * ResponsiveHomeShell:
 * - Desktop (>= 1024px): Always renders the full desktop <HomeView />.
 * - Mobile (< 1024px): Automatically renders the TorraOS-style <GoMobileHubView />
 *   unless the user explicitly requested the full site (?full=1) or a pillar deep-link (?pillar=...).
 */
export function ResponsiveHomeShell() {
  const [forceFullSite, setForceFullSite] = useState(false);

  useEffect(() => {
    const syncFromUrl = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const wantsFull =
          params.get("full") === "1" || Boolean(params.get("pillar"));
        setForceFullSite(wantsFull);
      } catch {
        setForceFullSite(false);
      }
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  const handleRequestFullSite = () => {
    setForceFullSite(true);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("full", "1");
      window.history.pushState({}, "", url.toString());
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      // ignore
    }
  };

  const handleBackToMobileHub = () => {
    setForceFullSite(false);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("full");
      url.searchParams.delete("pillar");
      window.history.pushState({}, "", url.toString());
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      // ignore
    }
  };

  if (forceFullSite) {
    return (
      <>
        {/* Floating shortcut on mobile to return to App Hub mode */}
        <div className="lg:hidden sticky top-[64px] z-30 flex justify-center bg-[#F4F8FE]/90 py-2 px-3 backdrop-blur-md border-b border-[#E4EEFA]">
          <button
            type="button"
            onClick={handleBackToMobileHub}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#2570FF] to-[#165DFC] px-4 py-1.5 text-xs font-bold text-white shadow-[0_6px_16px_-4px_rgba(22,93,252,0.4)] active:scale-95 cursor-pointer"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>กลับโหมดแอปมือถือ (AiAon Hub)</span>
          </button>
        </div>
        <HomeView />
      </>
    );
  }

  return (
    <>
      {/* Mobile (< 1024px): Auto Sunlit Pastel Bento App Hub */}
      <div className="lg:hidden">
        <GoMobileHubView
          embeddedOnHome
          onRequestFullSite={handleRequestFullSite}
        />
      </div>

      {/* Desktop (>= 1024px): Full Original Homepage */}
      <div className="hidden lg:block">
        <HomeView />
      </div>
    </>
  );
}
