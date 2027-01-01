import React from "react";
import type { PillarId } from "@/config/navigationRegistry";
import { cn } from "@/lib/utils";

export type ChameleonTheme = "systems" | "arenas" | "edu" | "studio";

interface PillarThemeWrapperProps {
  pillar: PillarId;
  theme?: ChameleonTheme;
  eduWorld?: string;
  surface?: "light" | "dark";
  children: React.ReactNode;
  className?: string;
}

function resolveChameleonTheme(pillar: PillarId, explicit?: ChameleonTheme): ChameleonTheme {
  if (explicit) return explicit;
  switch (pillar) {
    case "edu":
      return "edu";
    case "studio":
    case "audio":
      return "studio";
    case "tech":
    case "about":
    default:
      return "systems";
  }
}

/**
 * 🏛️ 3-Layer Theme Governance Wrapper (Brand Bible V2.0 + Phase 2.2 Chameleon 4 Pillars)
 * Opts any page or section cleanly into the Warm Premium Editorial shell
 * and applies both [data-pillar] and zero-JS [data-theme="systems|arenas|edu|studio"].
 */
export function PillarThemeWrapper({
  pillar,
  theme,
  eduWorld,
  surface = "light",
  children,
  className,
}: PillarThemeWrapperProps) {
  const isEdu = pillar === "edu";
  const resolvedTheme = resolveChameleonTheme(pillar, theme);
  return (
    <div
      data-aiaon-shell=""
      data-pillar={pillar}
      data-theme={resolvedTheme}
      {...(surface === "dark" ? { "data-surface": "dark" } : {})}
      {...(isEdu ? { "data-edu-theme": "" } : {})}
      {...(eduWorld ? { "data-edu-world": eduWorld } : {})}
      className={cn(
        "min-h-screen w-full transition-colors duration-300",
        isEdu ? "bg-[#FFFDF7] text-[#1C1917]" : "bg-[#FAF8F5] text-[#1C1917]",
        className
      )}
    >
      {children}
    </div>
  );
}
