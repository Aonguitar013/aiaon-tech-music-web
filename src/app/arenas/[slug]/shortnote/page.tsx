import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PillarThemeWrapper } from "@/components/layout/PillarThemeWrapper";
import { ArenaShortNoteShowcase } from "@/components/arenas/ArenaShortNoteShowcase";
import { getShortNoteConfig } from "@/data/arena-shortnotes";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const config = getShortNoteConfig(slug);
  if (!config) {
    return {
      title: "ไม่พบชีตสรุปลายมือ | AiAon Arena",
    };
  }

  return {
    title: `${config.title} | ${config.arenaName} — AiAon Arena`,
    description: config.subtitle,
    openGraph: {
      title: `${config.title} (ดูฟรี 2 หน้าแรก)`,
      description: config.subtitle,
      images: [{ url: config.previewImages[0], width: 1200, height: 1697 }],
    },
  };
}

export default async function ArenaShortNotePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const config = getShortNoteConfig(slug);
  if (!config) {
    notFound();
  }

  return (
    <PillarThemeWrapper pillar="edu">
      <ArenaShortNoteShowcase initialConfig={config} />
    </PillarThemeWrapper>
  );
}
