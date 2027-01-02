"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    ttq?: { page?: () => void };
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * MarketingPixels Component
 * Dynamically loads Meta Pixel, TikTok Pixel, and Google Analytics 4
 * safely via Next.js <Script /> only when corresponding environment variables are present.
 * Tracks client-side App Router route changes (e.g. /go -> /arenas, /edu, /digital-vault)
 * so URL-path Custom Audience segmentation works accurately.
 * Zero console errors or network calls when IDs are undefined.
 */
export function MarketingPixels() {
  const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const tiktokPixelId = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID;
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  const pathname = usePathname();
  const isFirstRender = useRef(true);
  const lastTrackedPath = useRef<string>("");

  const sendTelemetry = (eventType: "page_view" | "line_cta" | "checkout_click", path: string) => {
    try {
      const payload = JSON.stringify({
        event_type: eventType,
        path,
        referrer: typeof document !== "undefined" ? document.referrer : "",
      });
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/telemetry/track", blob);
      } else {
        fetch("/api/telemetry/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // Never block UI on telemetry
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Zero-PII first-party pageview beacon for AiAon CEO Radar
    if (pathname && lastTrackedPath.current !== pathname) {
      lastTrackedPath.current = pathname;
      sendTelemetry("page_view", pathname);
    }

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (metaPixelId && typeof window.fbq === "function") {
      window.fbq("track", "PageView");
    }
    if (tiktokPixelId && typeof window.ttq?.page === "function") {
      window.ttq.page();
    }
    if (gaId && typeof window.gtag === "function") {
      window.gtag("config", gaId, { page_path: pathname });
    }
  }, [pathname, metaPixelId, tiktokPixelId, gaId]);

  // Passive delegated listener for LINE OA & Checkout intent clicks
  useEffect(() => {
    if (typeof document === "undefined") return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href") || "";
      if (href.includes("line.me") || href.includes("lin.ee")) {
        sendTelemetry("line_cta", window.location.pathname || "/");
      } else if (href.includes("/checkout")) {
        sendTelemetry("checkout_click", window.location.pathname || "/");
      }
    };
    document.addEventListener("click", onClick, { passive: true, capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return (
    <>
      {/* ── 1. Google Analytics 4 (GA4) ── */}
      {gaId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaId}', {
                page_path: window.location.pathname,
              });
            `}
          </Script>
        </>
      )}

      {/* ── 2. Meta Pixel (Facebook & Instagram) ── */}
      {metaPixelId && (
        <>
          <Script id="meta-pixel-init" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${metaPixelId}');
              fbq('track', 'PageView');
            `}
          </Script>
          <noscript>
            <img
              height="1"
              width="1"
              style={{ display: "none" }}
              src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        </>
      )}

      {/* ── 3. TikTok Pixel ── */}
      {tiktokPixelId && (
        <Script id="tiktok-pixel-init" strategy="afterInteractive">
          {`
            !function (w, d, t) {
              w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var c=document.createElement("script");c.type="text/javascript",c.async=!0,c.src=r+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(c,a)};
              ttq.load('${tiktokPixelId}');
              ttq.page();
            }(window, document, 'ttq');
          `}
        </Script>
      )}
    </>
  );
}
