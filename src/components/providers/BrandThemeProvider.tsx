"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type BrandTheme = "tech" | "music";

interface BrandThemeContextType {
  brandTheme: BrandTheme;
  toggleTheme: () => void;
  setBrandTheme: (theme: BrandTheme) => void;
}

const BrandThemeContext = createContext<BrandThemeContextType | undefined>(undefined);

export function BrandThemeProvider({ children }: { children: React.ReactNode }) {
  const [brandTheme, setBrandThemeState] = useState<BrandTheme>("tech");

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const saved = localStorage.getItem("aiaon-brand-theme") as BrandTheme;
        if (saved === "tech" || saved === "music") {
          setBrandThemeState(saved);
          document.documentElement.setAttribute("data-brand-theme", saved);
        }
      } catch {
        // ignore storage access errors
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const setBrandTheme = (theme: BrandTheme) => {
    setBrandThemeState(theme);
    localStorage.setItem("aiaon-brand-theme", theme);
    document.documentElement.setAttribute("data-brand-theme", theme);
  };

  const toggleTheme = () => {
    setBrandTheme(brandTheme === "tech" ? "music" : "tech");
  };

  return (
    <BrandThemeContext.Provider value={{ brandTheme, toggleTheme, setBrandTheme }}>
      {children}
    </BrandThemeContext.Provider>
  );
}

export function useBrandTheme() {
  const context = useContext(BrandThemeContext);
  if (context === undefined) {
    throw new Error("useBrandTheme must be used within a BrandThemeProvider");
  }
  return context;
}
