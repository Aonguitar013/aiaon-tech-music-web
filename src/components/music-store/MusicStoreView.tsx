"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Headphones,
  Play,
  Pause,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  FileAudio,
  Disc,
  Mic2,
  Sliders,
  ArrowRight,
  MessageCircle,
  GraduationCap,
  Film,
  Plus,
  Check,
  BookOpen,
  Volume2,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useLineModal, isMobileDevice } from "@/components/ui/LineOrderModal";
import { getLineOrderUrl } from "@/lib/line";
import {
  MUSIC_STORE_PRODUCTS_DATA,
  MusicStoreProductItem,
} from "@/components/music-store/musicDataHelper";
import { VinylRecordMockup } from "@/components/music-store/VinylRecordMockup";
import { MusicDetailSection } from "@/components/music-store/MusicDetailSection";
import { HIDDEN_MUSIC_STORE_CODES } from "@/config/catalogVisibility";
import { useSiteLang } from "@/components/providers/LanguageProvider";
import { KidsMusicSpotifyPlayer } from "@/components/edu/KidsMusicSpotifyPlayer";
import { ZeroBandwidthWaveformPlayer } from "@/components/audio/ZeroBandwidthWaveformPlayer";

type MusicCategory = "ALL" | "MNEMONIC" | "BGM_PA" | "BACKING_STUDIO" | "CUSTOM";

const MUSIC_PRODUCTS = MUSIC_STORE_PRODUCTS_DATA.filter(
  (p) => !HIDDEN_MUSIC_STORE_CODES.includes(p.code)
);

const CATEGORIES: {
  id: MusicCategory;
  labelTh: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "ALL", labelTh: "ทั้งหมด", labelEn: "All Tracks", icon: Disc },
  { id: "MNEMONIC", labelTh: "เพลงช่วยจำสอบครู", labelEn: "Exam Study Songs", icon: GraduationCap },
  { id: "BGM_PA", labelTh: "BGM คลิป ว.PA", labelEn: "Royalty-Free BGM", icon: Film },
  { id: "CUSTOM", labelTh: "รับแต่งเพลงตามสั่ง", labelEn: "Custom Song", icon: Mic2 },
];

export function MusicStoreView() {
  const { lang, t } = useSiteLang();
  const [selectedCategory, setSelectedCategory] = useState<MusicCategory>("ALL");
  const [playingTrack, setPlayingTrack] = useState<MusicStoreProductItem | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [synthProgress, setSynthProgress] = useState<number>(0);
  const [cart, setCart] = useState<MusicStoreProductItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<MusicStoreProductItem | null>(null);

  const { openLineModal } = useLineModal();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const filteredProducts =
    selectedCategory === "ALL"
      ? MUSIC_PRODUCTS
      : MUSIC_PRODUCTS.filter((p) => p.category === selectedCategory);

  const featuredDeckTrack = playingTrack || MUSIC_PRODUCTS[0];

  const stopAudioPreview = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPlaying(false);
    setSynthProgress(0);
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const handleTogglePlay = (track: MusicStoreProductItem) => {
    if (playingTrack?.id === track.id && isPlaying) {
      stopAudioPreview();
      return;
    }

    stopAudioPreview();
    setPlayingTrack(track);
    setIsPlaying(true);

    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContextClass();
      }
      const ctx = audioCtxRef.current;
      let step = 0;

      const playStep = () => {
        const chordIdx = Math.floor(step / 4) % track.chordProgression.length;
        const noteIdx = step % 4;
        const freq = track.chordProgression[chordIdx][noteIdx];

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = track.category === "BGM_PA" ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (track.tempoMs / 1000) * 1.4);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + (track.tempoMs / 1000) * 1.4);

        step++;
        setSynthProgress(Math.min(100, Math.round((step / 16) * 100)));
        if (step >= 16) {
          stopAudioPreview();
        }
      };

      playStep();
      intervalRef.current = setInterval(playStep, track.tempoMs);
    } catch {
      setTimeout(() => setIsPlaying(false), 5000);
    }
  };

  const toggleCartItem = (item: MusicStoreProductItem) => {
    setCart((prev) =>
      prev.some((x) => x.id === item.id)
        ? prev.filter((x) => x.id !== item.id)
        : [...prev, item]
    );
  };

  const totalCartPrice = cart.reduce((sum, item) => sum + item.price, 0);

  const handleSingleBuyClick = (e: React.MouseEvent, item: MusicStoreProductItem) => {
    if (!isMobileDevice()) {
      e.preventDefault();
      openLineModal({
        title: `เพลงลิขสิทธิ์: [${item.code}] ${item.title}`,
        price: item.price,
        message: item.lineOrderMsg,
      });
    }
  };

  const handleCartCheckoutClick = (e: React.MouseEvent) => {
    if (!isMobileDevice()) {
      e.preventDefault();
      const listText = cart
        .map((item, idx) => `${idx + 1}. [${item.code}] ${item.title} (${item.price.toLocaleString()} ฿)`)
        .join("\n");
      const msg = `สวัสดีครับครูอ้น สนใจสั่งซื้อแพ็กเกจเพลง/สื่อเสียงรวม ${cart.length} รายการครับ 🎵\n${listText}\n\n💵 ยอดรวมทั้งหมด: ${totalCartPrice.toLocaleString()} บาท\nรบกวนขอ QR พร้อมเพย์สำหรับชำระเงินด้วยครับ 🙏`;
      openLineModal({
        title: `สั่งซื้อเพลงในตะกร้า (${cart.length} รายการ)`,
        price: totalCartPrice,
        message: msg,
      });
    }
  };

  const handleBundleBuyClick = (e: React.MouseEvent) => {
    if (!isMobileDevice()) {
      e.preventDefault();
      const bundleMsg =
        "สวัสดีครับครูอ้น สนใจโปรโมชันเหมา '🎵 Super Audio Bundle (เพลงช่วยจำ 10 เพลง + BGM ปลอดลิขสิทธิ์ 27 แทร็ก + Backing Track)' ราคาพิเศษ 590 บาทครับ รบกวนขอ QR พร้อมเพย์ด้วยครับ 🙏";
      openLineModal({
        title: "Super Audio Bundle (เหมาคลังเพลง 590 ฿)",
        price: 590,
        message: bundleMsg,
      });
    }
  };

  const customConsultMsg =
    "สวัสดีครับครูอ้น สนใจสอบถามเพลงช่วยจำ / BGM คลิป ว.PA หรือสั่งแต่งเพลงเฉพาะโรงเรียน/แบรนด์ครับ 🎵✨";

  const handleCustomConsultClick = (e: React.MouseEvent) => {
    if (!isMobileDevice()) {
      e.preventDefault();
      openLineModal({
        title: "ปรึกษาเลือกเพลง / สั่งแต่งเพลงเฉพาะทาง LINE",
        price: "ฟรี",
        message: customConsultMsg,
      });
    }
  };

  const jumpToMusicCategory = (cat: MusicCategory) => {
    setSelectedCategory(cat);
    document
      .getElementById("album-filter")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="w-full min-h-screen bg-[#F5FAF9] text-[#1E293B] font-prompt overflow-x-hidden pb-36">
      {/* =================================================================
          1. BOUTIQUE VINYL & RECORDING STUDIO HERO (AUDIO_V2_BANNER_16x9_01)
      ================================================================= */}
      <section className="relative pt-8 pb-14 sm:pt-12 sm:pb-16 border-b border-[#99F6E4]/70 bg-[#F5FAF9] overflow-hidden">
        {/* Official Brand V2.0 Audio Boutique Hero Background (AUDIO_V2_BANNER_16x9_01) */}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          <Image
            src="/images/v2/audio-banner-16x9-01.webp"
            alt=""
            fill
            priority
            fetchPriority="high"
            className="object-cover object-right opacity-95"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#F5FAF9] via-[#F5FAF9]/92 to-[#F5FAF9]/35 lg:to-transparent" />
        </div>

        <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 space-y-5"
            >
              <div className="flex flex-wrap items-center gap-3">
                <img
                  src="/brand/svg/aiaon-audio_lockup_horizontal_fullcolor-on-light.svg"
                  alt="AiAon Audio by AiAon Tech"
                  className="h-9 sm:h-10 w-auto"
                />
                <span className="px-3 py-1 rounded-full bg-[#FFF7ED] border border-[#FED7AA] text-[#C2410C] text-xs font-mono font-bold">
                  CUBASE 12 STUDIO • 100% ROYALTY-FREE
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] leading-[1.15] tracking-tight">
                {t("เพลงช่วยจำติดหู &", "Catchy Study Songs &")}{" "}
                <span className="text-[#EA580C]">
                  {t("BGM คลิป ว.PA ปลอดลิขสิทธิ์", "100% Royalty-Free Classroom BGM")}
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-2xl">
                {lang === "en" ? (
                  <>
                    Recorded and mastered in <strong className="text-[#0F172A]">Steinberg Cubase 12</strong> by Teacher Aon (Music Educator). EQ-sculpted to sit cleanly behind teacher narration — 100% copyright-safe for YouTube, TikTok, and educational videos.
                  </>
                ) : (
                  <>
                    บันทึกเสียงและมิกซ์มาสเตอร์จริงบน <strong className="text-[#0F172A]">Steinberg Cubase 12</strong> โดยครูอ้น (ครูดนตรีสากล ค.ศ.2 ร.ร.หาดใหญ่วิทยาลัย) ออกแบบย่านความถี่หลบเสียงพูดครูโดยเฉพาะ ใส่คลิปส่ง ว.PA ลง YouTube / TikTok ได้สบายใจไม่โดนเคลมเสียง
                  </>
                )}
              </p>

              {/* 3 Studio Spec Pills */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-xs font-semibold text-[#0F172A]">
                    {t("มีใบรับรองลิขสิทธิ์ 100%", "100% Copyright License")}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs">
                  <Sliders className="w-4 h-4 text-[#0D9488] shrink-0" />
                  <span className="text-xs font-semibold text-[#0F172A]">
                    {t("มิกซ์หลบเสียงพูดครู", "Voice-Friendly EQ Mix")}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs">
                  <Headphones className="w-4 h-4 text-[#EA580C] shrink-0" />
                  <span className="text-xs font-semibold text-[#0F172A]">
                    {t("กดฟังตัวอย่างสดได้ทุกชุด", "Live Audio Preview")}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <a
                  href="#tracklist"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold text-sm shadow-sm transition-all"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{t("ทดลองฟังแทร็กทั้งหมด", "Preview All Tracks")}</span>
                </a>
                <a
                  href={getLineOrderUrl(
                    "สวัสดีครับครูอ้น สนใจโปรโมชันเหมา '🎵 Super Audio Bundle (เพลงช่วยจำ 10 เพลง + BGM ปลอดลิขสิทธิ์ 27 แทร็ก + Backing Track)' ราคาพิเศษ 590 บาทครับ รบกวนขอ QR พร้อมเพย์ด้วยครับ 🙏"
                  )}
                  onClick={handleBundleBuyClick}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 rounded-2xl bg-white hover:bg-orange-50 text-[#0F172A] border border-[#FED7AA] font-bold text-sm transition-all"
                >
                  <Sparkles className="w-4 h-4 text-[#EA580C]" />
                  <span>{t("เหมาคลัง 37+ แทร็ก (590 ฿ • เฉลี่ย 16฿)", "All 37+ Tracks (590 ฿)")}</span>
                </a>
                <a
                  href={getLineOrderUrl(customConsultMsg)}
                  onClick={handleCustomConsultClick}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-3 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-extrabold text-xs sm:text-sm shadow-2xs transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t("ทัก LINE สั่งแต่งเพลง", "Chat on LINE")}</span>
                </a>
              </div>

              {/* Identity Mirroring Bar (1-Tap Audio Use-Case -> Instant Jump) */}
              <div className="pt-3 flex flex-col sm:flex-row sm:items-center gap-2">
                <span className="text-xs font-extrabold text-[#475569] shrink-0">
                  {t("🎯 หาเพลงไปใช้ทำอะไร? จิ้มตรงงาน:", "🎯 Jump to your use case:")}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <a
                    href="#kids-playlist"
                    className="px-3 py-1.5 rounded-full bg-white hover:bg-[#FFF7ED] border border-[#E2E8F0] hover:border-[#EA580C] text-xs font-bold text-[#334155] hover:text-[#C2410C] transition-colors"
                  >
                    {t("👶 เพลงเด็ก (9 เพลงจริง)", "👶 Kids Songs (9)")}
                  </a>
                  <button
                    type="button"
                    onClick={() => jumpToMusicCategory("MNEMONIC")}
                    className="px-3 py-1.5 rounded-full bg-white hover:bg-[#FFF7ED] border border-[#E2E8F0] hover:border-[#EA580C] text-xs font-bold text-[#334155] hover:text-[#C2410C] transition-colors cursor-pointer"
                  >
                    {t("🎧 สอบครูผู้ช่วย", "🎧 Exam Songs")}
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToMusicCategory("BGM_PA")}
                    className="px-3 py-1.5 rounded-full bg-white hover:bg-[#FFF7ED] border border-[#E2E8F0] hover:border-[#EA580C] text-xs font-bold text-[#334155] hover:text-[#C2410C] transition-colors cursor-pointer"
                  >
                    {t("🎬 BGM คลิป ว.PA", "🎬 Video BGM")}
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToMusicCategory("CUSTOM")}
                    className="px-3 py-1.5 rounded-full bg-white hover:bg-[#FFF7ED] border border-[#E2E8F0] hover:border-[#EA580C] text-xs font-bold text-[#334155] hover:text-[#C2410C] transition-colors cursor-pointer"
                  >
                    {t("🎸 สั่งแต่งเพลงเฉพาะ", "🎸 Custom Song")}
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Right: Interactive Live Turntable Studio Deck */}
            {featuredDeckTrack && (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08 }}
                className="lg:col-span-5"
              >
                <div className="rounded-3xl bg-white/90 backdrop-blur-md border border-[#99F6E4] p-5 shadow-[0_8px_22px_rgba(15,23,42,0.05)] space-y-4">
                  {/* Studio Artwork Preview Strip on Mobile/Tablet so 3D Teal Vinyl + Headphones art is visible everywhere */}
                  <div className="relative h-28 sm:h-32 rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#F5FAF9] lg:hidden">
                    <Image
                      src="/images/v2/audio-banner-16x9-01.webp"
                      alt="AiAon Audio Boutique — 3D Vinyl & Studio Headphones"
                      fill
                      className="object-cover object-right"
                      sizes="(max-width: 1024px) 100vw, 420px"
                    />
                    <div className="absolute inset-y-0 left-0 px-3.5 flex flex-col justify-center bg-gradient-to-r from-[#F5FAF9] via-[#F5FAF9]/85 to-transparent">
                      <span className="text-[10px] font-mono font-bold text-[#0F766E]">
                        AIAON AUDIO BOUTIQUE
                      </span>
                      <span className="text-xs font-extrabold text-[#0F172A]">
                        100% Royalty-Free Studio Master
                      </span>
                    </div>
                  </div>
                  {/* Deck Top Bar */}
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-2 font-mono font-bold text-[#0F172A]">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          isPlaying ? "bg-[#EA580C] animate-pulse" : "bg-emerald-500"
                        }`}
                      />
                      <span>{isPlaying ? "NOW PLAYING • LIVE SYNTH" : "STUDIO TURNTABLE DECK"}</span>
                    </span>
                    <span className="font-mono text-[#64748B]">
                      {featuredDeckTrack.code} • {featuredDeckTrack.bpm}
                    </span>
                  </div>

                  {/* Warm Vinyl Stage */}
                  <div className="rounded-2xl bg-linear-to-br from-[#FAF6EF] via-[#F4EDE2] to-[#ECE3D4] border border-[#E5DDD0] py-5 px-4 flex items-center justify-center overflow-hidden">
                    <VinylRecordMockup
                      code={featuredDeckTrack.code}
                      title={featuredDeckTrack.title}
                      categoryLabel={featuredDeckTrack.categoryLabel}
                      bpm={featuredDeckTrack.bpm}
                      duration={featuredDeckTrack.duration}
                      accentColor={featuredDeckTrack.accentColor}
                      isPlaying={isPlaying}
                      size="md"
                      isInteractive={true}
                      onPlayClick={() => handleTogglePlay(featuredDeckTrack)}
                    />
                  </div>

                  {/* Zero-Bandwidth Studio Waveform Preview */}
                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#FAF8F5] px-3.5 py-2.5">
                    <ZeroBandwidthWaveformPlayer
                      seed={`studio-${featuredDeckTrack.code}-${featuredDeckTrack.id}`}
                      progressPercent={
                        playingTrack?.id === featuredDeckTrack.id ? synthProgress : 0
                      }
                      isPlaying={isPlaying && playingTrack?.id === featuredDeckTrack.id}
                      currentTimeLabel={
                        isPlaying && playingTrack?.id === featuredDeckTrack.id
                          ? `${Math.round((synthProgress / 100) * 12)}s`
                          : "0:00"
                      }
                      durationLabel={featuredDeckTrack.duration}
                      activeColor="#EA580C"
                      inactiveColor="#FED7AA"
                      barCount={42}
                      height={34}
                      onSeekRatio={() => handleTogglePlay(featuredDeckTrack)}
                      ariaLabel={t("คลื่นเสียงตัวอย่างเพลง", "Track waveform preview")}
                      zeroBandwidthBadge={t(
                        "คลื่นเสียง 0 KB · โหลดเสียงเมื่อกดเล่น",
                        "0 KB waveform · Loads on Play"
                      )}
                    />
                  </div>

                  {/* Tactile Transport Controls */}
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-[#0F172A] truncate">
                        {featuredDeckTrack.title}
                      </div>
                      <div className="text-xs text-[#64748B] truncate">
                        {featuredDeckTrack.duration} • {featuredDeckTrack.format}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleTogglePlay(featuredDeckTrack)}
                      className={`shrink-0 px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-xs ${
                        isPlaying
                          ? "bg-rose-600 hover:bg-rose-700 text-white"
                          : "bg-[#0F172A] hover:bg-[#EA580C] text-white"
                      }`}
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-4 h-4 fill-current" />
                          <span>{t("หยุดฟัง", "Pause")}</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 fill-current" />
                          <span>{t("กดฟังสด", "Play Live")}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* =================================================================
          2. QUICK-LISTEN ALBUM TRACKLIST + CATEGORY FILTER BAR
      ================================================================= */}
      <section id="tracklist" className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-10 sm:pt-14 space-y-10 scroll-mt-20">
        {/* Featured Spotify-Style Real 9-Song Edu-Verse Kids Music Playlist */}
        <KidsMusicSpotifyPlayer
          id="kids-playlist"
          variant="editorial"
          ctaHref="/edu"
          ctaLabelTh="ดูสื่อ & นิทาน 6 แมว"
          ctaLabelEn="Explore Edu-Verse"
        />

        {/* Clean Category Bar */}
        <div
          id="album-filter"
          className="scroll-mt-24 rounded-3xl bg-white border border-[#E2E8F0] p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer border ${
                    isActive
                      ? "bg-[#0F766E] text-white border-[#0F766E]"
                      : "bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:text-[#0F172A] hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{lang === "en" ? cat.labelEn : cat.labelTh}</span>
                </button>
              );
            })}
          </div>
          <div className="text-xs font-prompt font-semibold text-[#64748B] flex items-center gap-1.5">
            <Volume2 className="w-4 h-4 text-[#EA580C]" />
            <span>
              {t(
                `${filteredProducts.length} อัลบั้มพร้อมดาวน์โหลด`,
                `${filteredProducts.length} albums ready to download`
              )}
            </span>
          </div>
        </div>

        {/* Apple Music / Bandcamp Style Quick-Listen Tracklist */}
        <div className="rounded-3xl bg-white border border-[#E2E8F0] overflow-hidden shadow-2xs">
          <div className="px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between text-[11px] font-prompt font-bold text-[#64748B] tracking-wide">
            <span>
              {t(
                "QUICK AUDITION TRACKLIST • กดฟังเทียบทุกชุดในคลิกเดียว",
                "QUICK AUDITION TRACKLIST • 1-CLICK LIVE PREVIEW"
              )}
            </span>
            <span className="hidden sm:inline font-mono">BPM / DURATION / PRICE</span>
          </div>
          <div className="divide-y divide-[#F1F5F9]">
            {filteredProducts.map((item, idx) => {
              const isThisPlaying = playingTrack?.id === item.id && isPlaying;
              const inCart = cart.some((x) => x.id === item.id);
              return (
                <div
                  key={`row-${item.id}`}
                  className={`px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 transition-colors ${
                    isThisPlaying ? "bg-[#FFF7ED]" : "hover:bg-[#F8FAFC]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="text-xs font-mono text-[#94A3B8] w-5 shrink-0 hidden sm:inline">
                      0{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleTogglePlay(item)}
                      aria-label={`ฟังตัวอย่าง ${item.title}`}
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                        isThisPlaying
                          ? "bg-[#EA580C] text-white shadow-sm"
                          : "bg-[#F8FAFC] hover:bg-[#0F172A] text-[#0F172A] hover:text-white border border-[#E2E8F0]"
                      }`}
                    >
                      {isThisPlaying ? (
                        <Pause className="w-4 h-4 fill-current" />
                      ) : (
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(item)}
                        className="w-full text-sm font-bold text-[#0F172A] hover:text-[#EA580C] truncate block text-left cursor-pointer"
                      >
                        {item.title}
                      </button>
                      <div className="text-[11px] text-[#64748B] truncate">
                        {item.code} • {item.categoryLabel}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <span className="hidden md:inline text-xs font-mono text-[#64748B] shrink-0">
                      {item.bpm} • {item.duration}
                    </span>
                    <span className="text-sm font-extrabold text-[#0F172A] font-mono shrink-0 whitespace-nowrap">
                      ฿{item.price.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleCartItem(item)}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                        inCart
                          ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                          : "bg-white border-[#E2E8F0] text-[#475569] hover:border-[#0F172A] hover:text-[#0F172A]"
                      }`}
                    >
                      {inCart ? t("✓ ในตะกร้า", "✓ In Cart") : t("+ ตะกร้า", "+ Cart")}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* =================================================================
            3. BOUTIQUE VINYL ALBUM SHELF (DETAILED 2-COL CARDS)
        ================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
          {filteredProducts.map((item) => {
            const isThisPlaying = playingTrack?.id === item.id && isPlaying;
            const inCart = cart.some((x) => x.id === item.id);

            return (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl p-6 sm:p-7 bg-white border border-[#E2E8F0] hover:border-[#EA580C]/50 transition-all flex flex-col justify-between space-y-5 shadow-2xs hover:shadow-md"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full border bg-[#FFF7ED] border-[#FED7AA] text-[#C2410C]">
                      {item.badge}
                    </span>
                    <span className="text-xs font-mono text-[#475569] bg-[#F8FAFC] px-2.5 py-1 rounded-lg border border-[#E2E8F0]">
                      {item.code} • {item.bpm}
                    </span>
                  </div>

                  {/* 3D Vinyl Stage */}
                  <div
                    onClick={() => setSelectedProduct(item)}
                    className="relative w-full cursor-pointer flex justify-center py-5 px-4 rounded-2xl bg-linear-to-br from-[#FAF6EF] via-[#F4EDE2] to-[#ECE3D4] border border-[#E5DDD0] overflow-hidden"
                    title="คลิกเพื่อเจาะลึก 7 องค์ประกอบของผลงานนี้"
                  >
                    <VinylRecordMockup
                      code={item.code}
                      title={item.title}
                      categoryLabel={item.categoryLabel}
                      bpm={item.bpm}
                      duration={item.duration}
                      accentColor={item.accentColor}
                      isPlaying={isThisPlaying}
                      size="md"
                      isInteractive={true}
                      onPlayClick={() => handleTogglePlay(item)}
                    />
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-[#0F766E] mb-1">
                      {item.categoryLabel}
                    </div>
                    <h2
                      onClick={() => setSelectedProduct(item)}
                      className="text-xl font-extrabold text-[#0F172A] leading-snug cursor-pointer hover:text-[#EA580C] transition-colors"
                    >
                      {item.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#475569] mt-1 leading-relaxed">
                      {item.subtitle}
                    </p>
                  </div>

                  {/* Sample Hook Preview */}
                  <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleTogglePlay(item)}
                        className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
                          isThisPlaying
                            ? "bg-rose-600 text-white"
                            : "bg-[#EA580C] hover:bg-[#C2410C] text-white"
                        }`}
                      >
                        {isThisPlaying ? (
                          <>
                            <Pause className="w-3.5 h-3.5 fill-current" />
                            <span>{t("หยุดฟัง", "Pause")}</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>{t("ฟังตัวอย่างเสียง", "Preview Audio")}</span>
                          </>
                        )}
                      </button>
                      <span className="text-[11px] font-mono text-[#64748B] flex items-center gap-1">
                        <FileAudio className="w-3.5 h-3.5 text-[#0F766E]" />
                        {item.duration}
                      </span>
                    </div>
                    <p className="text-xs text-[#1E293B] bg-white rounded-xl p-3 border border-[#E2E8F0] leading-relaxed">
                      {item.sampleHook}
                    </p>
                  </div>

                  <ul className="space-y-1.5">
                    {item.highlights.map((hl, hIdx) => (
                      <li key={hIdx} className="flex items-start gap-2 text-xs text-[#1E293B]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Price & Actions */}
                <div className="pt-4 border-t border-[#F1F5F9] space-y-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="text-[11px] text-[#64748B] block">
                        {t(`ไฟล์ที่ได้รับ: ${item.format}`, `Format: ${item.format}`)}
                      </span>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span className="text-2xl font-black text-[#0F172A]">
                          {item.price.toLocaleString()} ฿
                        </span>
                        {item.originalPrice && (
                          <span className="text-xs text-[#94A3B8] line-through">
                            {item.originalPrice.toLocaleString()} ฿
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleCartItem(item)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                        inCart
                          ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                          : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]"
                      }`}
                    >
                      {inCart ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      <span>{inCart ? t("อยู่ในตะกร้า", "In Cart") : t("ใส่ตะกร้า", "Add to Cart")}</span>
                    </button>
                  </div>

                  {item.id === "album-mnemonic-vol1" && (
                    <div className="rounded-xl p-2.5 bg-[#FEF9EF] border border-[#FDE68A] flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#92400E]">
                        {lang === "en" ? (
                          <>👑 <strong>Best Value Bundle:</strong> Included FREE with AI Exam Prep Group (390 ฿)</>
                        ) : (
                          <>👑 <strong>คุ้มกว่าเมื่อซื้อคู่:</strong> รับเพลงนี้ฟรีเมื่อสมัครกลุ่มติวสอบ AI (390 ฿)</>
                        )}
                      </span>
                      <Link
                        href="/teacher-prep#join-telegram"
                        className="shrink-0 whitespace-nowrap text-[11px] font-bold text-[#92400E] hover:text-[#0F172A] underline"
                      >
                        {t("ดูบันเดิล ➔", "View Bundle ➔")}
                      </Link>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(item)}
                      className="py-3 px-3.5 rounded-2xl bg-[#F8FAFC] hover:bg-slate-100 text-[#0F172A] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition border border-[#E2E8F0] cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4 text-[#0F766E]" />
                      <span>{t("เจาะลึก 7 ข้อ", "7-Point Details")}</span>
                    </button>

                    <a
                      href={getLineOrderUrl(item.lineOrderMsg)}
                      onClick={(e) => handleSingleBuyClick(e, item)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-3 px-4 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-2xs transition-all cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{t(`สั่งซื้อ (${item.price.toLocaleString()} ฿)`, `Buy Now (${item.price.toLocaleString()} ฿)`)}</span>
                    </a>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* =================================================================
            3.5 3-LAYER COPYRIGHT-FREE RISK REVERSAL GUARANTEE
        ================================================================= */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/75 p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-10 h-10 rounded-xl bg-[#06C755] text-[#052E16] flex items-center justify-center shadow-2xs">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-[#0F172A]">
                  {t("การันตีปลอดลิขสิทธิ์ 3 ชั้น 100%", "3-Layer 100% Copyright-Safe Guarantee")}
                </div>
                <div className="text-[11px] text-emerald-800 font-semibold">
                  {t("ใช้ลง YouTube / TikTok / คลิป ว.PA สบายใจ", "Safe for YouTube, TikTok & School Videos")}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
              {[
                t("1. แนบใบรับรองสิทธิ์ทุกชุด ไม่โดนดูดเสียงหรือติดเหลือง", "1. Includes copyright license — zero claims"),
                t("2. มิกซ์ EQ หลบเสียงพูดครูโดยเฉพาะ ใส่คลอคลิปสอนชัด 100%", "2. Voice-friendly EQ mix for clear narration"),
                t("3. โหลดไฟล์ WAV/MP3 เก็บใช้ตลอดชีพ ไม่มีค่ารายเดือน 0 ฿", "3. Lifetime WAV/MP3 download — 0 monthly fees"),
              ].map((rule, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-white/90 border border-emerald-200/80 px-3 py-2 text-xs font-bold text-[#1E293B] leading-snug"
                >
                  {rule}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* =================================================================
            4. SUPER AUDIO BUNDLE BANNER (UNIT-PRICE ANCHOR: 16 ฿ / TRACK)
        ================================================================= */}
        <section className="rounded-3xl p-8 sm:p-12 border-2 border-[#FED7AA] bg-linear-to-r from-[#FFF7ED] via-white to-[#F0FDFA] text-center space-y-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t("SUPER AUDIO BUNDLE • ประหยัด 60%", "SUPER AUDIO BUNDLE • SAVE 60%")}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-extrabold">
              <span>{t("เฉลี่ยเพียง 16 ฿ / แทร็ก (ครบ 37+ แทร็ก)", "Only 16 ฿ / track (37+ tracks)")}</span>
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] max-w-3xl mx-auto leading-tight">
            {t("เหมารวมเพลงช่วยจำ + BGM คลิป ว.PA ปลอดลิขสิทธิ์ทั้งหมด", "Get Every Study Song + 100% Royalty-Free BGM Track")}{" "}
            <span className="text-[#EA580C]">{t("เพียง 590 ฿", "Only 590 ฿")}</span>{" "}
            <span className="text-lg sm:text-2xl font-bold text-[#94A3B8] line-through">
              {t("1,470 ฿", "1,470 ฿")}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] max-w-2xl mx-auto leading-relaxed">
            {t(
              "ได้ครบทั้งอัลบั้มเพลงช่วยจำสอบครู 10 เพลง + เพลงบรรเลง Acoustic & Lo-Fi BGM 27 แทร็กพร้อมใบรับรองลิขสิทธิ์ + Backing Track ดาวน์โหลดเก็บใช้ได้ตลอดชีพ",
              "Includes all 10 exam memory tracks + 27 Acoustic & Lo-Fi royalty-free BGM tracks with copyright certificate + studio backing tracks for lifetime use."
            )}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <a
              href={getLineOrderUrl(
                "สวัสดีครับครูอ้น สนใจโปรโมชันเหมา '🎵 Super Audio Bundle (เพลงช่วยจำ 10 เพลง + BGM ปลอดลิขสิทธิ์ 27 แทร็ก + Backing Track)' ราคาพิเศษ 590 บาทครับ รบกวนขอ QR พร้อมเพย์ด้วยครับ 🙏"
              )}
              onClick={handleBundleBuyClick}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 min-h-[48px] px-7 py-3.5 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-extrabold text-sm sm:text-base shadow-sm transition-all cursor-pointer"
            >
              <Disc className="w-5 h-5" />
              <span>{t("รับโปรเหมาคลังเพลง 590 ฿ ทันที", "Get Super Audio Bundle (590 ฿)")}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={getLineOrderUrl(customConsultMsg)}
              onClick={handleCustomConsultClick}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[48px] px-5 py-3.5 rounded-2xl bg-white hover:bg-[#FFF7ED] border border-[#CBD5E1] text-[#0F172A] font-bold text-xs sm:text-sm transition-all"
            >
              <Mic2 className="w-4 h-4 text-[#EA580C]" />
              <span>{t("หรือทักสั่งแต่งเพลงเฉพาะโรงเรียน", "Or Request Custom Song")}</span>
            </a>
          </div>
        </section>
      </section>

      {/* STICKY NOW-PLAYING & CART BAR */}
      <AnimatePresence>
        {(isPlaying || cart.length > 0) && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-24 lg:bottom-4 left-4 right-4 z-50 max-w-5xl mx-auto rounded-2xl bg-white/95 backdrop-blur-xl border border-[#E2E8F0] p-4 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 font-prompt"
          >
            {playingTrack && isPlaying ? (
              <div className="flex items-center gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={stopAudioPreview}
                  className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Pause className="w-5 h-5 fill-current" />
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 animate-pulse">
                      {t("กำลังเล่นตัวอย่างเสียง 🎵", "Playing Preview 🎵")}
                    </span>
                    <span className="text-xs font-bold text-[#0F172A] truncate">
                      {playingTrack.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#475569] truncate mt-0.5">
                    {playingTrack.sampleHook}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-[#0F172A]">
                    {t(`เลือกไว้ในตะกร้า ${cart.length} รายการ`, `${cart.length} item(s) in cart`)}
                  </div>
                  <div className="text-xs text-amber-700 font-semibold">
                    {t(`ยอดรวมทั้งหมด: ${totalCartPrice.toLocaleString()} บาท`, `Total: ${totalCartPrice.toLocaleString()} ฿`)}
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              {cart.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => setCart([])}
                    className="px-3 py-2.5 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] text-xs text-[#475569] hover:text-[#0F172A] cursor-pointer"
                  >
                    {t("ล้างตะกร้า", "Clear")}
                  </button>
                  <a
                    href={getLineOrderUrl(
                      `สวัสดีครับครูอ้น สนใจสั่งซื้อแพ็กเกจเพลง/สื่อเสียงรวม ${cart.length} รายการครับ 🎵\n` +
                        cart
                          .map((item, idx) => `${idx + 1}. [${item.code}] ${item.title} (${item.price.toLocaleString()} ฿)`)
                          .join("\n") +
                        `\n\n💵 ยอดรวมทั้งหมด: ${totalCartPrice.toLocaleString()} บาท\nรบกวนขอ QR พร้อมเพย์สำหรับชำระเงินด้วยครับ 🙏`
                    )}
                    onClick={handleCartCheckoutClick}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-[#052E16] font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-sm cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>
                      {t(
                        `สั่งซื้อ ${cart.length} เพลง (${totalCartPrice.toLocaleString()} ฿)`,
                        `Checkout ${cart.length} item(s) (${totalCartPrice.toLocaleString()} ฿)`
                      )}
                    </span>
                  </a>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 7-PILLARS MUSIC PRODUCT DETAIL MODAL */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0F172A]/50 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-[#F8FAFC] border border-[#E2E8F0] rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto p-4 sm:p-8 shadow-2xl"
            >
              <div className="sticky top-0 z-50 flex items-center justify-between pb-3 bg-[#F8FAFC]/95 backdrop-blur-sm border-b border-[#E2E8F0] mb-6">
                <span className="text-xs sm:text-sm font-bold text-[#0F172A] flex items-center gap-2">
                  <Disc className="w-4 h-4 text-amber-600 animate-spin" style={{ animationDuration: "8s" }} />
                  <span>
                    [{selectedProduct.code}] {t("เจาะลึก 7 องค์ประกอบหลัก", "7-Point Breakdown")} • {selectedProduct.title}
                  </span>
                </span>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] hover:bg-slate-100 text-[#475569] hover:text-[#0F172A] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  {t("✕ ปิดหน้าต่าง", "✕ Close")}
                </button>
              </div>

              <MusicDetailSection
                product={selectedProduct}
                isPlaying={playingTrack?.id === selectedProduct.id && isPlaying}
                onTogglePlay={() => handleTogglePlay(selectedProduct)}
                onClose={() => setSelectedProduct(null)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
