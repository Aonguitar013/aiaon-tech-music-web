"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

interface CyberBlueprintMockupProps {
  tierId: string;
  title: string;
  themeColor?: "cyan" | "purple" | "amber";
  isFeatured?: boolean;
  size?: "sm" | "md" | "lg";
  isInteractive?: boolean;
  className?: string;
}

/**
 * Brand Bible V2.0 — Light SaaS Architectural Blueprint Card
 * Replaces legacy dark neon cyberpunk HUD with crisp Ice-Paper (#F8FAFC) + White (#FFFFFF) + V2 3D Icons
 */
export function CyberBlueprintMockup({
  tierId,
  themeColor = "cyan",
  size = "md",
  isInteractive = true,
  className = "",
}: CyberBlueprintMockupProps) {
  const [isHovered, setIsHovered] = useState(false);

  const themes = {
    cyan: {
      primaryHex: "#2563EB",
      border: "border-[#BFDBFE]",
      pillBg: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
      nodeBorder: "border-[#93C5FD]",
      iconSrc: "/images/v2/icons/tech-icon-instant.webp",
    },
    purple: {
      primaryHex: "#7C3AED",
      border: "border-[#DDD6FE]",
      pillBg: "bg-[#FAF5FF] text-[#6D28D9] border-[#DDD6FE]",
      nodeBorder: "border-[#C4B5FD]",
      iconSrc: "/images/v2/icons/tech-icon-custom-dev.webp",
    },
    amber: {
      primaryHex: "#D97706",
      border: "border-[#FDE68A]",
      pillBg: "bg-[#FEF9EF] text-[#92400E] border-[#FDE68A]",
      nodeBorder: "border-[#FCD34D]",
      iconSrc: "/images/v2/icons/tech-icon-school.webp",
    },
  };

  const currentTheme = themes[themeColor] || themes.cyan;

  const dimensions = {
    sm: { w: "w-full max-w-[240px]", h: "h-[160px]" },
    md: { w: "w-full max-w-[288px]", h: "h-[188px]" },
    lg: { w: "w-full max-w-[340px]", h: "h-[224px]" },
  }[size];

  const blueprintNodes = {
    "quick-custom": [
      { label: "Google Sheet", icon: "/images/v2/icons/tech-icon-schedule.webp", x: "18%", y: "50%" },
      { label: "GAS Engine", icon: "/images/v2/icons/tech-icon-instant.webp", x: "50%", y: "50%" },
      { label: "PDF / Print", icon: "/images/v2/icons/tech-icon-pdf-report.webp", x: "82%", y: "50%" },
    ],
    "full-webapp": [
      { label: "Web App UI", icon: "/images/v2/icons/tech-icon-attendance.webp", x: "18%", y: "32%" },
      { label: "QR Scanner", icon: "/images/v2/icons/tech-icon-qr-box.webp", x: "18%", y: "72%" },
      { label: "GAS Core", icon: "/images/v2/icons/tech-icon-custom-dev.webp", x: "50%", y: "50%" },
      { label: "LINE / TG", icon: "/images/v2/icons/tech-icon-telegram.webp", x: "82%", y: "32%" },
      { label: "Analytics", icon: "/images/v2/icons/tech-icon-analytics.webp", x: "82%", y: "72%" },
    ],
    "school-suite": [
      { label: "School Hub", icon: "/images/v2/icons/tech-icon-school.webp", x: "18%", y: "30%" },
      { label: "PDPA Guard", icon: "/images/v2/icons/tech-icon-pdpa-shield.webp", x: "18%", y: "72%" },
      { label: "Workspace", icon: "/images/v2/icons/tech-icon-workspace.webp", x: "50%", y: "50%" },
      { label: "Dashboard", icon: "/images/v2/icons/tech-icon-analytics.webp", x: "82%", y: "30%" },
      { label: "Cert & PDF", icon: "/images/v2/icons/tech-icon-certificate.webp", x: "82%", y: "72%" },
    ],
  }[tierId] || [
    { label: "Form Input", icon: "/images/v2/icons/tech-icon-attendance.webp", x: "20%", y: "50%" },
    { label: "GAS Engine", icon: "/images/v2/icons/tech-icon-custom-dev.webp", x: "50%", y: "50%" },
    { label: "Auto Report", icon: "/images/v2/icons/tech-icon-pdf-report.webp", x: "80%", y: "50%" },
  ];

  return (
    <div
      className={`relative select-none flex items-center justify-center p-2 font-prompt ${className}`}
      onMouseEnter={() => isInteractive && setIsHovered(true)}
      onMouseLeave={() => isInteractive && setIsHovered(false)}
    >
      <motion.div
        animate={{
          y: isHovered ? -3 : 0,
          scale: isHovered ? 1.02 : 1,
        }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className={`relative ${dimensions.w} ${dimensions.h} rounded-2xl bg-white border ${currentTheme.border} overflow-hidden shadow-[0_8px_22px_rgba(15,23,42,0.05)] flex flex-col justify-between`}
      >
        {/* Crisp SaaS Window Header */}
        <div className="relative z-20 flex items-center justify-between px-3 py-2 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-400" />
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="ml-1 text-[10px] font-mono font-bold tracking-wider text-[#0F172A] uppercase">
              {tierId}
            </span>
          </div>

          <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold border ${currentTheme.pillBg}`}>
            0฿/MONTH
          </span>
        </div>

        {/* Light Blueprint Dot-Grid Schematic */}
        <div className="relative z-10 flex-1 w-full bg-[#F8FAFC] overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:14px_14px] opacity-65 pointer-events-none"
          />

          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
            <line
              x1="20%"
              y1="50%"
              x2="80%"
              y2="50%"
              stroke={currentTheme.primaryHex}
              strokeOpacity="0.35"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            {blueprintNodes.length > 3 && (
              <>
                <line x1="20%" y1="32%" x2="50%" y2="50%" stroke={currentTheme.primaryHex} strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="3 3" />
                <line x1="20%" y1="72%" x2="50%" y2="50%" stroke={currentTheme.primaryHex} strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="3 3" />
                <line x1="50%" y1="50%" x2="80%" y2="32%" stroke={currentTheme.primaryHex} strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="3 3" />
                <line x1="50%" y1="50%" x2="80%" y2="72%" stroke={currentTheme.primaryHex} strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="3 3" />
              </>
            )}
          </svg>

          {blueprintNodes.map((node, i) => (
            <div
              key={i}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-0.5 z-10"
              style={{ left: node.x, top: node.y }}
            >
              <div
                className={`w-8 h-8 rounded-xl bg-white border ${currentTheme.nodeBorder} flex items-center justify-center p-1 shadow-2xs`}
              >
                <img
                  src={node.icon}
                  alt={node.label}
                  className="w-full h-full object-contain"
                  loading="lazy"
                />
              </div>
              <span className="text-[8.5px] font-mono font-bold text-[#1E293B] whitespace-nowrap bg-white/95 border border-[#E2E8F0] px-1.5 py-0.2 rounded-md shadow-2xs">
                {node.label}
              </span>
            </div>
          ))}
        </div>

        {/* Clean Footer Status Strip */}
        <div className="relative z-20 flex items-center justify-between px-3 py-1.5 border-t border-[#E2E8F0] bg-white text-[9.5px] font-mono text-[#475569]">
          <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A]">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>GOOGLE WORKSPACE</span>
          </span>
          <span className="font-bold text-[#1D4ED8]">PDPA 100%</span>
        </div>
      </motion.div>
    </div>
  );
}
