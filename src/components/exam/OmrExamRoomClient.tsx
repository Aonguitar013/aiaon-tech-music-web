"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BellOff,
  CheckCircle2,
  Clock,
  FileCheck2,
  Flag,
  Grid2X2,
  Lock,
  Maximize2,
  PhoneOff,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Unlock,
  X,
} from "lucide-react";
import {
  DEMO_OMR_EXAM,
  THAI_CHOICE_LABELS,
  type ChoiceKey,
  type OmrExamMeta,
  type PublicOmrQuestion,
} from "@/data/omrDemoExam";

type ExamPhase = "lobby" | "active" | "submitted";

interface ShuffledChoice {
  key: ChoiceKey;
  id: string;
  text: string;
}

interface PreparedQuestion {
  index: number;
  originalId: string;
  topic: string;
  prompt: string;
  choices: ShuffledChoice[];
}

interface FocusIncident {
  id: number;
  timeText: string;
  reason: string;
  awaySeconds: number;
}

interface SavedOmrSession {
  roomCode: string;
  classroom: string;
  studentNumber: string;
  studentId: string;
  studentName: string;
  examSetCode?: string;
  questions: PreparedQuestion[];
  currentIdx: number;
  answers: Record<number, ChoiceKey>;
  flagged: Record<number, boolean>;
  incidents: FocusIncident[];
  isLocked: boolean;
  startedAt: number;
  endAt: number;
}

const CHOICE_KEYS: ChoiceKey[] = ["A", "B", "C", "D"];

/** FNV-1a 32-bit hash to create a deterministic personal seed per student & exam room */
function hashSeedString(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Mulberry32 deterministic PRNG so each student gets a unique, reproducible exam set */
function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildPersonalSetCode(seedInput: string): string {
  const hash = hashSeedString(seedInput);
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  let val = hash;
  for (let i = 0; i < 4; i += 1) {
    code += alphabet[val % alphabet.length];
    val = Math.floor(val / alphabet.length);
  }
  return `#${code}`;
}

function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareQuestions(
  rawQuestions: PublicOmrQuestion[],
  shuffleQuestions: boolean,
  shuffleChoices: boolean,
  seedKey?: string
): PreparedQuestion[] {
  const baseRng = seedKey ? createSeededRng(hashSeedString(seedKey)) : Math.random;
  const orderedQuestions = shuffleQuestions ? shuffleArray(rawQuestions, baseRng) : [...rawQuestions];

  return orderedQuestions.map((q, idx) => {
    const choiceRng = seedKey
      ? createSeededRng(hashSeedString(`${seedKey}::${q.id}`))
      : Math.random;
    const orderedChoices = shuffleChoices ? shuffleArray(q.choices, choiceRng) : [...q.choices];
    const mappedChoices: ShuffledChoice[] = orderedChoices.map((ch, cIdx) => ({
      key: CHOICE_KEYS[cIdx],
      id: ch.id,
      text: ch.text,
    }));

    return {
      index: idx,
      originalId: q.id,
      topic: q.topic,
      prompt: q.prompt,
      choices: mappedChoices,
    };
  });
}

function escapeSvgText(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Generates a crisp diagonal SVG data-URI tile for the foreground anti-screenshot watermark */
function buildWatermarkSvgDataUri(line1: string, line2: string): string {
  const safe1 = escapeSvgText(line1);
  const safe2 = escapeSvgText(line2);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="210" viewBox="0 0 320 210">
    <g transform="rotate(-24 160 105)" fill="#0C448D" font-family="Prompt, sans-serif" text-anchor="middle">
      <text x="160" y="96" font-size="13" font-weight="700" fill-opacity="0.115">${safe1}</text>
      <text x="160" y="116" font-size="11" font-weight="600" fill-opacity="0.095">${safe2}</text>
    </g>
  </svg>`;
  return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`;
}

function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatThaiTime(date: Date): string {
  return date.toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

/** Synthesizes a soft 2B graphite pencil shading sound via Web Audio API (zero external files). */
function playPencilShadeSound(audioCtxRef: React.MutableRefObject<AudioContext | null>) {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const duration = 0.085;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      const progress = i / bufferSize;
      const env = Math.sin(progress * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.14;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1850;
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.value = 0.45;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  } catch {
    // Ignore audio context restriction errors gracefully
  }
}

export function OmrExamRoomClient({
  examMeta = DEMO_OMR_EXAM,
}: {
  examMeta?: OmrExamMeta;
}) {
  const storageKey = examMeta.storageKey;
  const defaultClassroom = examMeta.classroomOptions[0] || "ม.3/1";

  // --- Lobby / Student Profile State ---
  const [roomCode, setRoomCode] = useState("");
  const [classroom, setClassroom] = useState(defaultClassroom);
  const [studentNumber, setStudentNumber] = useState("");
  const [studentId, setStudentId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [acceptedRules, setAcceptedRules] = useState(true);
  const [formError, setFormError] = useState("");
  const [isVerifyingAccess, setIsVerifyingAccess] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);

  // --- Exam Security Settings (Managed by Teacher Console / Exam Config) ---
  const enableShuffle = true;
  const enableFocusGuard = true;
  const enablePencilSound = true;

  // --- Active Exam State ---
  const [phase, setPhase] = useState<ExamPhase>("lobby");
  const [questions, setQuestions] = useState<PreparedQuestion[]>([]);
  const [examSetCode, setExamSetCode] = useState<string>("");
  const [captureAlertMessage, setCaptureAlertMessage] = useState<string>("");
  const [isCaptureBlurred, setIsCaptureBlurred] = useState(false);
  const [watermarkClock, setWatermarkClock] = useState<string>("");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, ChoiceKey>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(examMeta.durationMinutes * 60);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [submittedAt, setSubmittedAt] = useState<number | null>(null);
  const [submitReason, setSubmitReason] = useState<"manual" | "timeout" | "locked">("manual");
  const [restoredFromSave, setRestoredFromSave] = useState(false);
  const [savedSession, setSavedSession] = useState<SavedOmrSession | null>(null);

  // --- Focus Guard & Lock State ---
  const [incidents, setIncidents] = useState<FocusIncident[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  const [teacherPinInput, setTeacherPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [latestWarning, setLatestWarning] = useState<FocusIncident | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSplitScreenBlocked, setIsSplitScreenBlocked] = useState(false);

  // --- Sheet Sync State ---
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"idle" | "synced" | "preview" | "error">("idle");
  const [syncMessage, setSyncMessage] = useState("");
  const [isDuplicateSubmit, setIsDuplicateSubmit] = useState(false);

  // --- Refs ---
  const audioCtxRef = useRef<AudioContext | null>(null);
  const leaveTimestampRef = useRef<number | null>(null);
  const lastIncidentAtRef = useRef<number>(0);
  const portalScrollRef = useRef<HTMLDivElement | null>(null);
  const omrSheetDialogRef = useRef<HTMLDialogElement | null>(null);
  const submitDialogRef = useRef<HTMLDialogElement | null>(null);
  const warningDialogRef = useRef<HTMLDialogElement | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    // Detect in-progress exam if browser refreshed or phone call interrupted
    // Show a Resume Banner on the Cover Sheet instead of skipping the Cover Sheet silently
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as SavedOmrSession;
      if (
        saved &&
        Array.isArray(saved.questions) &&
        saved.questions.length > 0 &&
        typeof saved.endAt === "number"
      ) {
        const remainingSec = Math.ceil((saved.endAt - Date.now()) / 1000);
        if (remainingSec > 0) {
          setSavedSession(saved);
          // If the session was already locked (3/3 strikes), enforce lock immediately
          if (saved.isLocked) {
            setRoomCode(saved.roomCode || "");
            setClassroom(saved.classroom || defaultClassroom);
            setStudentNumber(saved.studentNumber || "");
            setStudentId(saved.studentId || "");
            setStudentName(saved.studentName || "");
            setExamSetCode(
              saved.examSetCode ||
                buildPersonalSetCode(
                  `${examMeta.examSlug}|${saved.roomCode || ""}|${saved.classroom || ""}|${saved.studentId || ""}|${saved.studentNumber || ""}`
                )
            );
            setQuestions(saved.questions);
            setCurrentIdx(Math.min(saved.currentIdx || 0, saved.questions.length - 1));
            setAnswers(saved.answers || {});
            setFlagged(saved.flagged || {});
            setIncidents(saved.incidents || []);
            setIsLocked(true);
            setStartedAt(saved.startedAt || Date.now());
            setEndAt(saved.endAt);
            setSecondsLeft(remainingSec);
            setPhase("active");
          }
        } else {
          window.localStorage.removeItem(storageKey);
        }
      }
    } catch {
      // Ignore corrupted storage gracefully
    }
  }, []);

  const handleResumeSavedSession = () => {
    if (!savedSession) return;
    const remainingSec = Math.ceil((savedSession.endAt - Date.now()) / 1000);
    if (remainingSec <= 0) {
      window.localStorage.removeItem(storageKey);
      setSavedSession(null);
      return;
    }
    setRoomCode(savedSession.roomCode || "");
    setClassroom(savedSession.classroom || defaultClassroom);
    setStudentNumber(savedSession.studentNumber || "");
    setStudentId(savedSession.studentId || "");
    setStudentName(savedSession.studentName || "");
    setExamSetCode(
      savedSession.examSetCode ||
        buildPersonalSetCode(
          `${examMeta.examSlug}|${savedSession.roomCode || ""}|${savedSession.classroom || ""}|${savedSession.studentId || ""}|${savedSession.studentNumber || ""}`
        )
    );
    setQuestions(savedSession.questions);
    setCurrentIdx(Math.min(savedSession.currentIdx || 0, savedSession.questions.length - 1));
    setAnswers(savedSession.answers || {});
    setFlagged(savedSession.flagged || {});
    setIncidents(savedSession.incidents || []);
    setIsLocked(Boolean(savedSession.isLocked));
    setStartedAt(savedSession.startedAt || Date.now());
    setEndAt(savedSession.endAt);
    setSecondsLeft(remainingSec);
    setRestoredFromSave(true);
    setSavedSession(null);
    setPhase("active");
    void requestFullscreenSafe();
  };

  const handleDiscardSavedSession = () => {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignore
    }
    setSavedSession(null);
  };

  // Auto-save active exam progress, timer, and Focus Guard strikes to localStorage
  useEffect(() => {
    if (!isMounted || phase !== "active" || questions.length === 0 || !startedAt || !endAt) return;
    try {
      const payload: SavedOmrSession = {
        roomCode,
        classroom,
        studentNumber,
        studentId,
        studentName,
        examSetCode,
        questions,
        currentIdx,
        answers,
        flagged,
        incidents,
        isLocked,
        startedAt,
        endAt,
      };
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [
    isMounted,
    phase,
    roomCode,
    classroom,
    studentNumber,
    studentId,
    studentName,
    examSetCode,
    questions,
    currentIdx,
    answers,
    flagged,
    incidents,
    isLocked,
    startedAt,
    endAt,
  ]);

  // Always reset scroll to top when switching between cover / exam / receipt
  useEffect(() => {
    if (portalScrollRef.current) {
      portalScrollRef.current.scrollTop = 0;
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [phase]);

  const totalQuestions = questions.length || examMeta.questionCount;
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;
  const currentQuestion = questions[currentIdx];

  // --- Fullscreen status listener ---
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const requestFullscreenSafe = useCallback(async () => {
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // iOS Safari does not support Fullscreen API on documentElement; degrade gracefully
    }
  }, []);

  const exitFullscreenSafe = useCallback(async () => {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore
    }
  }, []);

  // --- Send OMR Sheet to Next.js Server -> GAS Webhook -> Google Sheet ---
  const postSubmissionToServer = useCallback(
    async (
      reason: "manual" | "timeout" | "locked",
      elapsedSec: number,
      currentQuestions: PreparedQuestion[],
      currentAnswers: Record<number, ChoiceKey>,
      currentIncidents: FocusIncident[]
    ) => {
      setIsSubmitting(true);
      setSyncStatus("idle");
      setSyncMessage("");

      // Map shuffled index answers back to original Question ID -> original Choice ID
      const answersByQuestionId: Record<string, string> = {};
      currentQuestions.forEach((q) => {
        const chosenKey = currentAnswers[q.index];
        if (chosenKey) {
          const matchedChoice = q.choices.find((c) => c.key === chosenKey);
          if (matchedChoice) {
            answersByQuestionId[q.originalId] = matchedChoice.id;
          }
        }
      });

      try {
        const res = await fetch("/api/exam/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            examSlug: examMeta.examSlug,
            roomCode: roomCode.trim().toUpperCase(),
            classroom,
            studentNumber: studentNumber.trim(),
            studentId: studentId.trim(),
            studentName: studentName.trim(),
            answersByQuestionId,
            incidents: currentIncidents,
            elapsedSeconds: elapsedSec,
            submitReason: reason,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          syncedToSheet?: boolean;
          duplicate?: boolean;
          message?: string;
          error?: string;
        };

        if (!res.ok || !data.ok) {
          setSyncStatus("error");
          setSyncMessage(data.error || "เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ กรุณากดลองส่งใหม่");
        } else if (data.syncedToSheet) {
          setSyncStatus("synced");
          setIsDuplicateSubmit(Boolean(data.duplicate));
          setSyncMessage(data.message || "บันทึกลงสมุดคะแนน Google Sheet เรียบร้อยแล้ว");
        } else {
          setSyncStatus("preview");
          setSyncMessage(data.message || "บันทึกในโหมดทดสอบ (ยังไม่ได้เชื่อม URL Google Sheet)");
        }
      } catch {
        setSyncStatus("error");
        setSyncMessage("อินเทอร์เน็ตขัดข้องขณะส่งกระดาษ กรุณากดปุ่มส่งใหม่อีกครั้ง");
      } finally {
        setIsSubmitting(false);
      }
    },
    [roomCode, classroom, studentNumber, studentId, studentName]
  );

  // --- Submit exam ---
  const finalizeExam = useCallback(
    (reason: "manual" | "timeout" | "locked") => {
      submitDialogRef.current?.close();
      omrSheetDialogRef.current?.close();
      warningDialogRef.current?.close();
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // Ignore
      }
      const now = Date.now();
      const elapsedSec = startedAt ? Math.max(1, Math.round((now - startedAt) / 1000)) : 0;
      setIsLocked(false);
      setRestoredFromSave(false);
      setSubmitReason(reason);
      setSubmittedAt(now);
      setPhase("submitted");
      void exitFullscreenSafe();
      void postSubmissionToServer(reason, elapsedSec, questions, answers, incidents);
    },
    [exitFullscreenSafe, startedAt, postSubmissionToServer, questions, answers, incidents]
  );

  // --- Countdown Timer (wall-clock anchored to endAt so refresh can't add time) ---
  useEffect(() => {
    if (phase !== "active" || isLocked || !endAt) return;
    const timer = window.setInterval(() => {
      const remaining = Math.ceil((endAt - Date.now()) / 1000);
      if (remaining <= 0) {
        window.clearInterval(timer);
        setSecondsLeft(0);
        finalizeExam("timeout");
      } else {
        setSecondsLeft(remaining);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, isLocked, endAt, finalizeExam]);

  // --- Focus Guard: Detect Real Tab/App Switch (Zero Mobile Scroll False Positives) ---
  const recordFocusLoss = useCallback(
    (reasonLabel: string) => {
      if (phase !== "active" || !enableFocusGuard || isLocked) return;
      const now = Date.now();
      if (now - lastIncidentAtRef.current < 1200) return;
      lastIncidentAtRef.current = now;

      const awayMs = leaveTimestampRef.current
        ? Math.max(1000, now - leaveTimestampRef.current)
        : 1000;
      leaveTimestampRef.current = null;
      const awaySeconds = Math.max(1, Math.round(awayMs / 1000));

      setIncidents((prev) => {
        const nextCount = prev.length + 1;
        const incident: FocusIncident = {
          id: nextCount,
          timeText: formatThaiTime(new Date(now)),
          reason: reasonLabel,
          awaySeconds,
        };
        setLatestWarning(incident);

        if (nextCount >= examMeta.maxStrikes) {
          warningDialogRef.current?.close();
          setIsLocked(true);
        } else {
          window.setTimeout(() => {
            if (warningDialogRef.current && !warningDialogRef.current.open) {
              warningDialogRef.current.showModal();
            }
          }, 40);
        }
        return [...prev, incident];
      });
    },
    [phase, enableFocusGuard, isLocked]
  );

  useEffect(() => {
    if (phase !== "active" || !enableFocusGuard) return;

    const isDesktopPointer =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(pointer: fine)").matches;

    let hiddenAt: number | null = null;
    let blurTimerId: number | null = null;
    let blurStartedAt: number | null = null;

    // Track initial viewport height & orientation to detect Android Split-Screen / Pop-up Window
    // Note: During phase === "active" (unlocked), there are ZERO text inputs so no keyboard opens.
    let baselineHeight = window.innerHeight;
    let baselinePortrait = window.innerHeight >= window.innerWidth;

    const checkSplitScreen = () => {
      if (isLocked) {
        setIsSplitScreenBlocked(false);
        return;
      }
      const curH = window.innerHeight;
      const curW = window.innerWidth;
      const curPortrait = curH >= curW;

      // If student rotated phone, reset baseline cleanly instead of false-flagging
      if (curPortrait !== baselinePortrait) {
        baselinePortrait = curPortrait;
        baselineHeight = curH;
        setIsSplitScreenBlocked(false);
        return;
      }

      // Expand baseline if browser address bar collapsed (made viewport taller)
      if (curH > baselineHeight) {
        baselineHeight = curH;
      }

      const dropPx = baselineHeight - curH;
      const dropRatio = baselineHeight > 0 ? dropPx / baselineHeight : 0;

      // Also catch students who entered Android Split-Screen BEFORE starting the exam
      const screenH = window.screen?.height || curH;
      const isAlreadySplitMobile =
        !isDesktopPointer && curPortrait && screenH >= 600 && curH / screenH < 0.6;

      const splitDetected = (dropPx >= 150 && dropRatio >= 0.22) || isAlreadySplitMobile;

      if (splitDetected) {
        setIsSplitScreenBlocked(true);
        leaveTimestampRef.current = Date.now();
        recordFocusLoss("แบ่งหน้าจอ / หน้าต่างลอย (Split-Screen)");
      } else {
        setIsSplitScreenBlocked(false);
      }
    };

    // Check immediately on entering active exam
    checkSplitScreen();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        hiddenAt = Date.now();
        leaveTimestampRef.current = hiddenAt;
      } else if (hiddenAt !== null) {
        const awayMs = Date.now() - hiddenAt;
        hiddenAt = null;
        if (awayMs >= 800) {
          recordFocusLoss("สลับแท็บหรือออกจากหน้าจอสอบ");
        } else {
          leaveTimestampRef.current = null;
        }
      }
    };

    // Works on BOTH Desktop (Alt+Tab) and Android Split-Screen (tapping the other half-screen app):
    // Requires sustained !document.hasFocus() (>= 1.8s) so iOS/Android scroll flickers NEVER false-trigger!
    const handleWindowBlur = () => {
      if (document.hidden || isLocked) return;
      blurStartedAt = Date.now();
      leaveTimestampRef.current = blurStartedAt;
      if (blurTimerId !== null) window.clearTimeout(blurTimerId);
      blurTimerId = window.setTimeout(() => {
        if (!document.hidden && !document.hasFocus() && !isLocked) {
          recordFocusLoss("แตะใช้งานแอปอื่น / แบ่งหน้าจอ (Split-Screen)");
        }
      }, isDesktopPointer ? 2200 : 1800);
    };

    const handleWindowFocus = () => {
      if (blurTimerId !== null) {
        window.clearTimeout(blurTimerId);
        blurTimerId = null;
      }
      if (blurStartedAt !== null && !document.hidden && !isLocked) {
        const awayMs = Date.now() - blurStartedAt;
        blurStartedAt = null;
        if (awayMs >= (isDesktopPointer ? 2200 : 1800)) {
          recordFocusLoss("แตะใช้งานแอปอื่น / แบ่งหน้าจอ (Split-Screen)");
        } else {
          leaveTimestampRef.current = null;
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("resize", checkSplitScreen);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("focus", handleWindowFocus);

    return () => {
      if (blurTimerId !== null) window.clearTimeout(blurTimerId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", checkSplitScreen);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, [phase, enableFocusGuard, isLocked, recordFocusLoss]);

  // --- Live Watermark Clock (updates every 30s) & Anti-Capture Keyboard Shield ---
  useEffect(() => {
    if (phase !== "active") {
      setIsCaptureBlurred(false);
      setCaptureAlertMessage("");
      return;
    }

    const updateClock = () => {
      setWatermarkClock(
        new Date().toLocaleTimeString("th-TH", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })
      );
    };
    updateClock();
    const clockInterval = window.setInterval(updateClock, 30000);

    let blurTimeout: number | null = null;
    const triggerCaptureShield = (msg: string) => {
      setCaptureAlertMessage(msg);
      setIsCaptureBlurred(true);
      if (blurTimeout !== null) window.clearTimeout(blurTimeout);
      blurTimeout = window.setTimeout(() => {
        setIsCaptureBlurred(false);
      }, 2400);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const isModifier = e.ctrlKey || e.metaKey;
      const isPrintScreen = e.key === "PrintScreen";
      const isBlockedShortcut =
        isPrintScreen ||
        e.key === "F12" ||
        (isModifier && (key === "p" || key === "s" || key === "c" || key === "u")) ||
        (isModifier && e.shiftKey && (key === "s" || key === "i" || key === "j" || key === "c"));

      if (isBlockedShortcut) {
        e.preventDefault();
        triggerCaptureShield(
          "ห้ามคัดลอก พิมพ์ หรือบันทึกภาพหน้าจอข้อสอบ — ระบบฝังลายน้ำระบุตัวตนไว้ทั่วหน้าจอแล้ว"
        );
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "PrintScreen") {
        triggerCaptureShield(
          "ตรวจพบการกด PrintScreen — ภาพหน้าจอมีลายน้ำระบุชื่อ-รหัสนักเรียนฝังอยู่"
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.clearInterval(clockInterval);
      if (blurTimeout !== null) window.clearTimeout(blurTimeout);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [phase]);

  // --- Start Exam (Zero-Trust Server Passcode Verification) ---
  const handleStartExam = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCode = roomCode.trim().toUpperCase();
    if (!cleanedCode) {
      setFormError("กรุณากรอกรหัสเข้าห้องสอบที่ครูแจ้งหน้าห้อง");
      return;
    }
    if (!studentNumber.trim()) {
      setFormError("กรุณากรอกเลขที่ (เฉพาะตัวเลข)");
      return;
    }
    if (!/^[0-9]{5}$/.test(studentId.trim())) {
      setFormError("กรุณากรอกรหัสนักเรียน 5 หลัก (เฉพาะตัวเลข เช่น 45123)");
      return;
    }
    if (!studentName.trim()) {
      setFormError("กรุณากรอกคำนำหน้า ชื่อ - นามสกุลให้ครบถ้วน");
      return;
    }
    if (!acceptedRules) {
      setFormError("กรุณาติ๊กยืนยันรับทราบคำชี้แจงและกติกาการสอบก่อนเริ่มทำข้อสอบ");
      return;
    }

    // Dismiss mobile keyboard cleanly before verifying & entering exam screen
    if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    setFormError("");
    setIsVerifyingAccess(true);

    try {
      const res = await fetch("/api/exam/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examSlug: examMeta.examSlug,
          roomCode: cleanedCode,
          classroom,
          studentNumber: studentNumber.trim(),
          studentId: studentId.trim(),
          studentName: studentName.trim(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        questions?: PublicOmrQuestion[];
        error?: string;
      };

      if (!res.ok || !data.ok || !Array.isArray(data.questions) || data.questions.length === 0) {
        setFormError(data.error || "รหัสเข้าห้องสอบไม่ถูกต้อง กรุณารอรหัสจากครูผู้สอนหน้าห้อง");
        return;
      }

      const personalSeed = `${examMeta.examSlug}|${cleanedCode}|${classroom}|${studentId.trim()}|${studentNumber.trim()}`;
      const personalSetCode = buildPersonalSetCode(personalSeed);
      const prepared = prepareQuestions(data.questions, enableShuffle, enableShuffle, personalSeed);
      setExamSetCode(personalSetCode);
      setQuestions(prepared);
      setCurrentIdx(0);
      setAnswers({});
      setFlagged({});
      setIncidents([]);
      setLatestWarning(null);
      setIsLocked(false);
      setTeacherPinInput("");
      setPinError("");
      const now = Date.now();
      const durationSec = examMeta.durationMinutes * 60;
      setSecondsLeft(durationSec);
      setStartedAt(now);
      setEndAt(now + durationSec * 1000);
      setSubmittedAt(null);
      setRestoredFromSave(false);
      leaveTimestampRef.current = null;
      lastIncidentAtRef.current = 0;
      setPhase("active");
      void requestFullscreenSafe();
    } catch {
      setFormError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อตรวจรหัสได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsVerifyingAccess(false);
    }
  };

  // --- Shade OMR Bubble ---
  const handleShadeBubble = (questionIndex: number, choiceKey: ChoiceKey, jumpToQuestion = false) => {
    if (isLocked) return;
    setAnswers((prev) => ({
      ...prev,
      [questionIndex]: choiceKey,
    }));
    if (enablePencilSound) {
      playPencilShadeSound(audioCtxRef);
    }
    if (jumpToQuestion) {
      setCurrentIdx(questionIndex);
    }
  };

  const handleToggleFlag = (questionIndex: number) => {
    setFlagged((prev) => ({
      ...prev,
      [questionIndex]: !prev[questionIndex],
    }));
  };

  // --- Unlock by Teacher PIN (Verified Server-Side) ---
  const handleTeacherUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherPinInput.trim()) {
      setPinError("กรุณากรอกรหัสครูผู้คุมสอบ");
      return;
    }
    setIsUnlocking(true);
    setPinError("");
    try {
      const res = await fetch("/api/exam/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: teacherPinInput.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        setIsLocked(false);
        setTeacherPinInput("");
        setPinError("");
        leaveTimestampRef.current = null;
        lastIncidentAtRef.current = Date.now();
      } else {
        setPinError(data.error || "รหัสครูผู้คุมสอบไม่ถูกต้อง กรุณาติดต่อครูผู้คุมสอบ");
      }
    } catch {
      setPinError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่");
    } finally {
      setIsUnlocking(false);
    }
  };

  // --- Elapsed Time Summary (Score is graded strictly server-side) ---
  const scoreSummary = useMemo(() => {
    const elapsedSec =
      startedAt && submittedAt ? Math.max(1, Math.round((submittedAt - startedAt) / 1000)) : 0;
    return {
      answered: Object.keys(answers).length,
      total: questions.length || examMeta.questionCount,
      elapsedSec,
    };
  }, [questions, answers, startedAt, submittedAt]);

  const watermarkLine1 = `${classroom} เลขที่ ${studentNumber} • รหัส ${studentId} • ${studentName}`;
  const watermarkLine2 = `${examMeta.schoolName} • ชุดสุ่ม ${examSetCode || "#OMR"} • ${watermarkClock || "LIVE"}`;
  const watermarkBgImage = useMemo(
    () => buildWatermarkSvgDataUri(watermarkLine1, watermarkLine2),
    [watermarkLine1, watermarkLine2]
  );

  // --- Reusable Official OMR Bubble Sheet (Porcelain Twin-Ring Style) ---
  const renderOmrSheet = (inModal = false) => (
    <div className="porcelain-card flex flex-col w-full">
      <div className="twin-ring-ribbon" />
      {/* OMR Official Header */}
      <div className="px-4 py-3 bg-gradient-to-r from-[#0074E0] to-[#0C448D] text-white flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-wider text-blue-100 font-semibold">
            OPTICAL MARK RECOGNITION (2B)
          </p>
          <h2 className="text-sm font-bold leading-tight truncate">
            กระดาษคำตอบ OMR ({answeredCount}/{totalQuestions})
          </h2>
        </div>
        {inModal ? (
          <button
            type="button"
            onClick={() => omrSheetDialogRef.current?.close()}
            aria-label="ปิดแผ่นกระดาษคำตอบ OMR"
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/15 text-white shrink-0">
            ดินสอ 2B
          </span>
        )}
      </div>

      {/* Student Metadata Strip */}
      <div className="px-4 py-2.5 bg-[#F6F9FE] border-b border-[#DCEBFC] flex items-center justify-between gap-2 text-xs text-slate-600">
        <span className="font-semibold text-[#0C448D] truncate">
          {classroom} เลขที่ {studentNumber} • {studentName}
        </span>
        {flaggedCount > 0 && (
          <span className="shrink-0 inline-flex items-center gap-1 text-[#D3151D] font-bold">
            <Flag className="w-3.5 h-3.5 fill-[#EF1018]/20 text-[#EF1018]" />
            {flaggedCount}
          </span>
        )}
      </div>

      {/* Column Header + Bubbles with Optical Timing Marks */}
      <div className="relative pl-4 pr-3 py-3 max-h-[60vh] lg:max-h-[calc(100dvh-235px)] overflow-y-auto">
        {/* Subtle Teacher Profile Crest Watermark behind OMR Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/kru_aon_profile.webp"
            alt=""
            className="w-40 h-40 rounded-full object-cover object-top grayscale opacity-[0.06] ring-4 ring-[#0074E0]/15"
          />
        </div>
        <div
          aria-hidden="true"
          className="omr-timing-track absolute left-1.5 top-3 bottom-3 w-1.5 rounded-sm opacity-65 pointer-events-none"
        />

        {/* Header Row */}
        <div className="grid grid-cols-[44px_1fr] items-center pb-2 mb-1 border-b border-[#DCEBFC] text-[11px] font-bold text-[#0C448D]">
          <span className="text-center">ข้อ</span>
          <div className="grid grid-cols-4 text-center">
            {CHOICE_KEYS.map((k) => (
              <span key={k}>{THAI_CHOICE_LABELS[k]}</span>
            ))}
          </div>
        </div>

        {/* Question Rows */}
        <div className="space-y-1">
          {questions.map((q) => {
            const selected = answers[q.index];
            const isCurrent = q.index === currentIdx;
            const isFlagged = Boolean(flagged[q.index]);

            return (
              <div
                key={q.originalId}
                className={`grid grid-cols-[44px_1fr] items-center py-1.5 px-1 rounded-xl transition ${
                  isCurrent
                    ? "bg-[#EFF6FF] ring-1 ring-[#0074E0]/40"
                    : "hover:bg-[#F6F9FE]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setCurrentIdx(q.index);
                    if (inModal) omrSheetDialogRef.current?.close();
                  }}
                  className="flex items-center justify-center gap-0.5 text-xs font-bold text-[#0C448D] hover:text-[#0074E0]"
                >
                  <span>{String(q.index + 1).padStart(2, "0")}</span>
                  {isFlagged && (
                    <Flag className="w-3 h-3 fill-[#EF1018] text-[#EF1018] shrink-0" />
                  )}
                </button>

                <div className="grid grid-cols-4 place-items-center gap-1">
                  {CHOICE_KEYS.map((choiceKey) => {
                    const isFilled = selected === choiceKey;
                    return (
                      <button
                        key={choiceKey}
                        type="button"
                        onClick={() => handleShadeBubble(q.index, choiceKey, true)}
                        aria-label={`ข้อ ${q.index + 1} ตัวเลือก ${THAI_CHOICE_LABELS[choiceKey]}`}
                        aria-pressed={isFilled}
                        className={`omr-bubble w-9 h-9 text-xs ${
                          isFilled ? "omr-bubble-filled" : ""
                        }`}
                      >
                        {THAI_CHOICE_LABELS[choiceKey]}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend Footer */}
      <div className="px-4 py-2.5 bg-[#F6F9FE] border-t border-[#DCEBFC] flex items-center justify-between text-[11px] text-slate-600">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-slate-900 inline-block" />
            ฝนแล้ว
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full border-2 border-[#93C5FD] bg-white inline-block" />
            ยังไม่ฝน
          </span>
        </div>
        <span className="font-bold text-[#0C448D]">เหลือ {totalQuestions - answeredCount} ข้อ</span>
      </div>
    </div>
  );

  // =========================================================================
  // PHASE 1: OFFICIAL EXAM PAPER COVER SHEET (หัวกระดาษชุดข้อสอบมาตรฐาน)
  // =========================================================================
  if (phase === "lobby") {
    const lobbyShell = (
      <div
        ref={portalScrollRef}
        className="fixed inset-0 z-[9999] h-[100dvh] w-full porcelain-bg font-prompt overflow-y-auto overflow-x-hidden py-5 md:py-10 px-3 sm:px-4"
      >
        <div className="max-w-2xl mx-auto space-y-4 pb-8">
          {/* OFFICIAL EXAM PAPER COVER CARD */}
          <form onSubmit={handleStartExam} className="porcelain-card">
            <div className="twin-ring-ribbon" />

            {/* Subtle Teacher Profile Crest Watermark behind Cover */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute top-14 right-[-20px] opacity-[0.055]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/kru_aon_profile.webp"
                alt=""
                className="w-40 h-40 rounded-full object-cover object-top grayscale ring-4 ring-[#0074E0]/20"
              />
            </div>

            <div className="relative z-10 p-5 sm:p-8 space-y-5">
              {/* Resume Banner if an unfinished exam draft exists in this browser */}
              {savedSession && (
                <div className="rounded-2xl bg-[#EFF6FF] border-2 border-[#0074E0]/40 p-4 space-y-2.5">
                  <div className="space-y-0.5">
                    <p className="text-xs sm:text-sm font-bold text-[#0C448D]">
                      💾 พบกระดาษคำตอบที่ทำค้างไว้ในเครื่องนี้
                    </p>
                    <p className="text-xs text-slate-600">
                      {savedSession.classroom} เลขที่ {savedSession.studentNumber} •{" "}
                      {savedSession.studentName} (ฝนแล้ว {Object.keys(savedSession.answers || {}).length}/
                      {savedSession.questions.length} ข้อ)
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={handleResumeSavedSession}
                      className="btn-porcelain-blue px-4 py-2 rounded-xl text-xs font-bold"
                    >
                      ทำข้อสอบต่อจากเดิม
                    </button>
                    <button
                      type="button"
                      onClick={handleDiscardSavedSession}
                      className="px-3 py-2 rounded-xl border border-[#DCEBFC] bg-white text-slate-600 hover:text-[#D3151D] text-xs font-semibold"
                    >
                      ล้างข้อมูลค้างไว้
                    </button>
                  </div>
                </div>
              )}

              {/* 1. Official Exam Paper Masthead */}
              <div className="text-center space-y-2 pb-4 border-b-2 border-dashed border-[#DCEBFC]">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#0C448D]">
                  <Link
                    href="/class"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F6F9FE] border border-[#DCEBFC] hover:bg-[#EFF6FF] text-[#0074E0] transition"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    <span>ห้องเรียน ญ.ว.</span>
                  </Link>
                  <span className="px-2.5 py-1 rounded-full bg-red-50 border border-red-200 text-[#D3151D]">
                    ห้ามเปิดก่อนได้รับอนุญาต
                  </span>
                </div>

                {/* Emblem + School Title */}
                <div className="pt-1 flex flex-col items-center">
                  <div className="w-14 h-14 rounded-full p-0.5 bg-gradient-to-tr from-[#0074E0] via-white to-[#EF1018] shadow-sm mb-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/kru_aon_profile.webp"
                      alt="ครูผู้สอน"
                      className="w-full h-full rounded-full object-cover object-top border-2 border-white"
                    />
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-[#0C448D]">
                    {examMeta.schoolName}
                  </p>
                  <h1 className="text-lg sm:text-2xl font-bold text-slate-900 mt-0.5 leading-snug">
                    {examMeta.title}
                  </h1>
                  <p className="text-xs sm:text-sm font-semibold text-[#0074E0]">
                    {examMeta.subject} • {examMeta.gradeLevel}
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                    {examMeta.department} • ผู้ออกข้อสอบ: {examMeta.teacherName}
                  </p>
                </div>
              </div>

              {/* 2. Standard Exam Spec Table (3 Columns: Questions / Time / Score) */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <div className="rounded-2xl bg-[#F6F9FE] border border-[#DCEBFC] p-3 text-center">
                  <p className="text-[11px] font-semibold text-slate-500">จำนวนข้อสอบ</p>
                  <p className="text-lg sm:text-xl font-bold text-[#0074E0] mt-0.5">
                    {examMeta.questionCount} ข้อ
                  </p>
                  <p className="text-[10px] text-slate-500">ปรนัย 4 ตัวเลือก</p>
                </div>

                <div className="rounded-2xl bg-[#F6F9FE] border border-[#DCEBFC] p-3 text-center">
                  <p className="text-[11px] font-semibold text-slate-500">เวลาทำข้อสอบ</p>
                  <p className="text-lg sm:text-xl font-bold text-[#EF1018] mt-0.5">
                    {examMeta.durationMinutes} นาที
                  </p>
                  <p className="text-[10px] text-slate-500">จับเวลาอัตโนมัติ</p>
                </div>

                <div className="rounded-2xl bg-[#F6F9FE] border border-[#DCEBFC] p-3 text-center">
                  <p className="text-[11px] font-semibold text-slate-500">คะแนนเต็ม</p>
                  <p className="text-lg sm:text-xl font-bold text-[#0C448D] mt-0.5">
                    {examMeta.totalPoints} คะแนน
                  </p>
                  <p className="text-[10px] text-slate-500">กระดาษ OMR 2B</p>
                </div>
              </div>

              {/* 3. Official Instructions & Exam Rules */}
              <div className="rounded-2xl bg-[#F6F9FE] border border-[#DCEBFC] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xs sm:text-sm font-bold text-[#0C448D] flex items-center gap-1.5">
                    <FileCheck2 className="w-4 h-4 text-[#0074E0]" />
                    <span>คำชี้แจงและกติกาการเข้าสอบ</span>
                  </h2>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#DCEBFC] text-[#0074E0]">
                    โปรดอ่านให้ครบ
                  </span>
                </div>

                <ol className="space-y-1.5 text-xs text-slate-700 leading-relaxed list-decimal pl-4">
                  <li>
                    ข้อสอบแบ่งเป็น <b>2 ตอน</b>: {examMeta.part1Description} และ{" "}
                    {examMeta.part2Description} รวม{" "}
                    <b>
                      {examMeta.questionCount} ข้อ {examMeta.totalPoints} คะแนน
                    </b>
                  </li>
                  <li>
                    ลำดับข้อสอบและตัวเลือกถูก <b>สุ่มใหม่เฉพาะบุคคลไม่ตรงกันทุกเครื่อง</b> และระบบจะ{" "}
                    <b>ฝังลายน้ำชื่อ–เลขที่–รหัสนักเรียนทั่วหน้าจอ</b> เพื่อป้องกันการบันทึกภาพส่งต่อ
                  </li>
                  <li>
                    <b className="text-[#D3151D]">กฎ Focus Guard กันทุจริต:</b> ห้ามสลับแท็บ ปัดออกจากหน้าจอสอบ
                    หรือเปิดแอป AI ระหว่างสอบ หากออกจากหน้าจอครบ{" "}
                    <b className="text-[#D3151D]">{examMeta.maxStrikes} ครั้ง</b> ระบบจะล็อกกระดาษคำตอบทันที
                  </li>
                  <li>
                    เมื่อทำครบแล้วให้กดปุ่ม <b>&quot;ส่งกระดาษ&quot;</b> หรือหากครบเวลา{" "}
                    <b>{examMeta.durationMinutes} นาที</b> ระบบจะเก็บกระดาษคำตอบอัตโนมัติ
                  </li>
                </ol>
              </div>

              {/* 3B. Mobile Pre-Exam Preparation Box (Do Not Disturb + Incoming Calls) */}
              <div className="rounded-2xl bg-red-50/75 border border-red-200/90 p-3.5 sm:p-4 space-y-2">
                <h2 className="text-xs sm:text-sm font-bold text-[#D3151D] flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-[#EF1018] shrink-0" />
                  <span>เตรียมมือถือก่อนเริ่มสอบ (ป้องกันการรบกวน)</span>
                </h2>
                <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <BellOff className="w-3.5 h-3.5 text-[#0074E0] mt-0.5 shrink-0" />
                    <span>
                      <b>เปิดโหมดห้ามรบกวน (🌙 Do Not Disturb / โหมดโฟกัส)</b> เพื่อปิดแจ้งเตือนแชท
                      LINE, IG, TikTok ไม่ให้เด้งบังจอหรือเผลอแตะโดน
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <PhoneOff className="w-3.5 h-3.5 text-[#EF1018] mt-0.5 shrink-0" />
                    <span>
                      <b>หากมีสายโทรเข้าระหว่างสอบ:</b> ให้กด <b>&quot;ปฏิเสธสายทันที&quot;</b> แล้วกลับมาทำสอบต่อ
                      (ระบบบันทึกคำตอบอัตโนมัติไม่หาย หากจอล็อกให้ยกมือแจ้งครูผู้คุมสอบ)
                    </span>
                  </li>
                </ul>
              </div>

              {/* 4. Student Identification Box */}
              <div className="space-y-3.5 pt-1">
                <h2 className="text-xs sm:text-sm font-bold text-[#0C448D]">
                  ข้อมูลผู้เข้าสอบ (กรอกให้ครบก่อนเปิดข้อสอบ)
                </h2>

                {formError && (
                  <div className="rounded-2xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-[#D3151D] font-medium flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label
                      htmlFor="omr-room-code"
                      className="block text-[11px] sm:text-xs font-semibold text-slate-600 mb-1"
                    >
                      รหัสห้องสอบ
                    </label>
                    <input
                      id="omr-room-code"
                      type="text"
                      value={roomCode}
                      onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                      placeholder="รหัสจากครู"
                      maxLength={12}
                      className="w-full h-11 px-3 rounded-xl border border-[#DCEBFC] bg-[#F6F9FE] text-[#0C448D] text-base font-bold tracking-wider uppercase focus:bg-white focus:border-[#0074E0] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="omr-classroom"
                      className="block text-[11px] sm:text-xs font-semibold text-slate-600 mb-1"
                    >
                      ห้องเรียน
                    </label>
                    <select
                      id="omr-classroom"
                      value={classroom}
                      onChange={(e) => setClassroom(e.target.value)}
                      className="omr-select w-full h-11 px-2.5 rounded-xl border border-[#DCEBFC] bg-white text-slate-900 text-base font-semibold focus:border-[#0074E0] focus:outline-none"
                    >
                      {examMeta.classroomOptions.map((room) => (
                        <option key={room} value={room}>
                          {room}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="omr-student-no"
                      className="block text-[11px] sm:text-xs font-semibold text-slate-600 mb-1"
                    >
                      เลขที่
                    </label>
                    <input
                      id="omr-student-no"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={60}
                      value={studentNumber}
                      onChange={(e) => setStudentNumber(e.target.value)}
                      placeholder="เช่น 15"
                      className="w-full h-11 px-3 rounded-xl border border-[#DCEBFC] bg-white text-slate-900 text-base font-bold focus:border-[#0074E0] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="omr-student-id"
                      className="block text-[11px] sm:text-xs font-semibold text-slate-600 mb-1"
                    >
                      รหัสนักเรียน 5 หลัก
                    </label>
                    <input
                      id="omr-student-id"
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="เช่น 45123"
                      className="w-full h-11 px-3 rounded-xl border border-[#DCEBFC] bg-white text-slate-900 text-base font-bold tracking-wider focus:border-[#0074E0] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="omr-student-name"
                    className="block text-[11px] sm:text-xs font-semibold text-slate-600 mb-1"
                  >
                    คำนำหน้า ชื่อ - นามสกุล
                  </label>
                  <input
                    id="omr-student-name"
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="เช่น เด็กชายสมชาย ใจดี"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#DCEBFC] bg-white text-slate-900 text-base font-medium focus:border-[#0074E0] focus:outline-none"
                  />
                </div>

                {/* Rules Acknowledgement Checkbox */}
                <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#EFF6FF]/70 border border-[#DCEBFC] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedRules}
                    onChange={(e) => setAcceptedRules(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#0074E0] shrink-0"
                  />
                  <span className="text-xs text-[#0C448D] font-medium leading-relaxed">
                    ข้าพเจ้าได้อ่านคำชี้แจงและยอมรับกติกาการเข้าสอบแล้ว (หากออกจากหน้าจอครบ{" "}
                    {examMeta.maxStrikes} ครั้ง ยินยอมให้ระบบล็อกกระดาษคำตอบทันที)
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={isVerifyingAccess}
                  className="btn-porcelain-blue w-full py-3.5 px-6 rounded-2xl disabled:opacity-60 font-bold text-sm sm:text-base flex items-center justify-center gap-2"
                >
                  <Maximize2 className="w-5 h-5" />
                  <span>
                    {isVerifyingAccess
                      ? "กำลังตรวจสอบรหัสเข้าห้องสอบ..."
                      : `เปิดข้อสอบ & เริ่มจับเวลา (${examMeta.durationMinutes} นาที)`}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    );

    return isMounted ? createPortal(lobbyShell, document.body) : lobbyShell;
  }

  // =========================================================================
  // PHASE 2: ACTIVE OMR EXAM ROOM (Porcelain Twin-Ring + Floating Dock)
  // =========================================================================
  if (phase === "active" && currentQuestion) {
    const selectedKey = answers[currentIdx];
    const isCurrentFlagged = Boolean(flagged[currentIdx]);
    const strikeCount = incidents.length;
    const isLowTime = secondsLeft <= 120;

    const activeExamShell = (
      <>
        {/* Print Blocker View (only visible if student triggers Ctrl+P / Save as PDF) */}
        <div className="omr-print-blocker hidden fixed inset-0 bg-white text-slate-900 items-center justify-center p-8 text-center font-prompt">
          <div className="space-y-2 border-2 border-red-600 rounded-2xl p-6 max-w-md">
            <p className="text-lg font-bold text-red-700">ห้ามพิมพ์หรือบันทึกข้อสอบเป็น PDF</p>
            <p className="text-sm text-slate-700">
              {examMeta.schoolName} • {examMeta.subject}
            </p>
            <p className="text-xs text-slate-500">{watermarkLine1}</p>
          </div>
        </div>

        <div
          className="omr-no-print omr-exam-shield fixed inset-0 z-[9999] h-[100dvh] w-full porcelain-bg font-prompt flex flex-col select-none overflow-hidden"
          onContextMenu={(e) => e.preventDefault()}
          onCopy={(e) => e.preventDefault()}
          onCut={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
        >
        {/* Foreground Anti-Screenshot Diagonal Watermark (renders ABOVE cards, clicks pass through) */}
        <div
          aria-hidden="true"
          className="omr-watermark-layer"
          style={{ backgroundImage: watermarkBgImage }}
        />

        {/* Anti-Capture Toast Banner (when PrintScreen / Ctrl+C / Ctrl+P pressed on desktop) */}
        {captureAlertMessage && (
          <div className="fixed top-16 inset-x-3 z-[45] max-w-lg mx-auto rounded-2xl bg-[#D3151D] text-white px-4 py-2.5 shadow-lg flex items-center justify-between gap-3 text-xs font-semibold">
            <span className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{captureAlertMessage}</span>
            </span>
            <button
              type="button"
              onClick={() => setCaptureAlertMessage("")}
              className="shrink-0 px-2 py-0.5 rounded-lg bg-white/20 hover:bg-white/30"
            >
              ปิด
            </button>
          </div>
        )}

        {/* Top Exam Header Bar (Glassmorphic + Twin-Ring Ribbon) */}
        <header className="relative z-20 bg-white/90 backdrop-blur-md border-b border-[#DCEBFC] shadow-[0_6px_20px_-10px_rgba(0,116,224,0.18)]">
          <div className="twin-ring-ribbon" />
          <div className="px-3 sm:px-5 py-2 flex items-center justify-between gap-2">
            <div className="min-w-0 flex items-center gap-2">
              <span className="shrink-0 px-2.5 py-1 rounded-xl bg-gradient-to-br from-[#0074E0] to-[#0C448D] text-white text-[11px] font-bold tracking-wider shadow-xs">
                {roomCode.toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  {classroom} เลขที่ {studentNumber} • {studentName}
                </p>
                <p className="text-[11px] text-slate-500 truncate hidden sm:block">
                  {examMeta.subject}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Focus Guard Pill */}
              {enableFocusGuard && (
                <div
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] sm:text-xs font-bold border ${
                    strikeCount === 0
                      ? "bg-[#EFF6FF] border-[#DCEBFC] text-[#0074E0]"
                      : "bg-red-50 border-red-200 text-[#D3151D]"
                  }`}
                >
                  {strikeCount === 0 ? (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  ) : (
                    <ShieldAlert className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden sm:inline">Focus</span>
                  <span>
                    {strikeCount}/{examMeta.maxStrikes}
                  </span>
                </div>
              )}

              {/* Timer */}
              <div
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs sm:text-sm font-bold border tabular-nums ${
                  isLowTime
                    ? "bg-red-50 border-red-300 text-[#D3151D] animate-pulse"
                    : "bg-[#F6F9FE] border-[#DCEBFC] text-[#0C448D]"
                }`}
              >
                <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>{formatTimer(secondsLeft)}</span>
              </div>

              {/* Submit Trigger */}
              <button
                type="button"
                onClick={() => submitDialogRef.current?.showModal()}
                className="btn-porcelain-blue px-3 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold"
              >
                ส่งกระดาษ
              </button>
            </div>
          </div>
        </header>

        {/* Auto-Restore Notice Banner (if browser refreshed or call interrupted) */}
        {restoredFromSave && (
          <div className="relative z-20 bg-[#EFF6FF] border-b border-[#DCEBFC] px-3 sm:px-5 py-1.5 flex items-center justify-between gap-2 text-xs text-[#0C448D]">
            <span className="font-semibold">
              💾 กู้คืนคำตอบที่ฝนไว้และเวลาที่เหลือให้อัตโนมัติแล้ว ทำสอบต่อได้เลยครับ
            </span>
            <button
              type="button"
              onClick={() => setRestoredFromSave(false)}
              className="text-[#0074E0] font-bold px-2 py-0.5 rounded-lg hover:bg-white/70"
            >
              ปิด
            </button>
          </div>
        )}

        {/* Main Workspace: Booklet (Left) + OMR Sheet (Right on Desktop/iPad) */}
        <div
          className={`relative z-20 flex-1 overflow-y-auto overflow-x-hidden px-3 sm:px-5 pt-3 pb-28 lg:py-5 transition-[filter] duration-200 ${
            isCaptureBlurred ? "blur-md" : ""
          }`}
        >
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-5 items-start">
            {/* LEFT: Exam Question Booklet (Porcelain Card) */}
            <section className="porcelain-card">
              <div className="twin-ring-ribbon" />
              {/* Subtle Teacher Profile Seal Watermark inside Exam Card */}
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
              >
                <div className="relative flex flex-col items-center justify-center opacity-[0.065]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/kru_aon_profile.webp"
                    alt=""
                    className="w-52 h-52 sm:w-64 sm:h-64 rounded-full object-cover object-top grayscale ring-4 ring-[#0074E0]/25"
                  />
                </div>
              </div>
              <div className="relative z-10 p-4 sm:p-7 space-y-3.5 sm:space-y-5">
                {/* Question Header */}
                <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-3 border-b border-[#DCEBFC]">
                  <div className="flex items-center gap-2 min-w-0 flex-wrap">
                    <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#0074E0] to-[#0C448D] text-white text-xs sm:text-sm font-bold shadow-xs">
                      ข้อที่ {currentIdx + 1} / {totalQuestions}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#F6F9FE] border border-[#DCEBFC] text-[#0C448D] text-[11px] sm:text-xs font-semibold truncate max-w-[145px] sm:max-w-none">
                      {currentQuestion.topic}
                    </span>
                    {examSetCode && (
                      <span
                        title="รหัสชุดสุ่มข้อสอบและตัวเลือกเฉพาะบุคคล"
                        className="px-2 py-0.5 rounded-full bg-red-50 border border-red-200 text-[#D3151D] text-[10px] sm:text-[11px] font-bold tracking-wider"
                      >
                        ชุดสุ่ม {examSetCode}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleFlag(currentIdx)}
                    className={`shrink-0 inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                      isCurrentFlagged
                        ? "bg-red-50 border-red-200 text-[#D3151D]"
                        : "bg-white border-[#DCEBFC] text-slate-600 hover:bg-[#F6F9FE]"
                    }`}
                  >
                    <Flag
                      className={`w-3.5 h-3.5 ${
                        isCurrentFlagged ? "fill-[#EF1018] text-[#EF1018]" : ""
                      }`}
                    />
                    <span>{isCurrentFlagged ? "ปักธงแล้ว" : "ปักธงทวน"}</span>
                  </button>
                </div>

                {/* Prompt */}
                <p className="text-[15px] sm:text-lg font-semibold text-slate-900 leading-relaxed">
                  {currentQuestion.prompt}
                </p>

                {/* Choice List */}
                <div className="space-y-2.5 sm:space-y-3">
                  {currentQuestion.choices.map((choice) => {
                    const isSelected = selectedKey === choice.key;
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => handleShadeBubble(currentIdx, choice.key)}
                        className={`w-full text-left p-3 sm:p-4 rounded-2xl border-2 flex items-start gap-3 transition ${
                          isSelected
                            ? "border-[#0074E0] bg-[#EFF6FF]/90 shadow-[0_6px_18px_-8px_rgba(0,116,224,0.35)]"
                            : "border-[#DCEBFC] bg-white/90 hover:border-[#0074E0]/60 hover:bg-[#F6F9FE]"
                        }`}
                      >
                        <span
                          className={`omr-bubble shrink-0 w-8 h-8 sm:w-9 sm:h-9 text-xs sm:text-sm mt-0.5 ${
                            isSelected ? "omr-bubble-filled" : ""
                          }`}
                        >
                          {THAI_CHOICE_LABELS[choice.key]}
                        </span>
                        <span className="text-sm sm:text-base text-slate-800 leading-snug sm:leading-relaxed pt-1">
                          {choice.text}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Mobile Quick 2B OMR Strip */}
                <div className="lg:hidden rounded-2xl bg-[#F6F9FE] border border-[#DCEBFC] px-3 py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-[#0C448D] uppercase tracking-wide">
                      ฝนคำตอบข้อ {currentIdx + 1} (2B)
                    </p>
                    <p className="text-xs text-slate-600 font-medium truncate">
                      {selectedKey
                        ? `ฝนวงกลม "${THAI_CHOICE_LABELS[selectedKey]}" แล้ว`
                        : "แตะวงกลมเพื่อฝนคำตอบ"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {CHOICE_KEYS.map((k) => {
                      const isFilled = selectedKey === k;
                      return (
                        <button
                          key={k}
                          type="button"
                          onClick={() => handleShadeBubble(currentIdx, k)}
                          aria-label={`ฝนข้อ ${currentIdx + 1} ตัวเลือก ${THAI_CHOICE_LABELS[k]}`}
                          className={`omr-bubble w-10 h-10 text-sm ${
                            isFilled ? "omr-bubble-filled" : ""
                          }`}
                        >
                          {THAI_CHOICE_LABELS[k]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Desktop Navigation Controls */}
                <div className="hidden lg:flex items-center justify-between pt-3 border-t border-[#DCEBFC]">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="btn-porcelain-red inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl disabled:opacity-45 text-sm font-semibold"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>ข้อก่อนหน้า</span>
                  </button>

                  {!isFullscreen && (
                    <button
                      type="button"
                      onClick={() => void requestFullscreenSafe()}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0C448D] hover:text-[#0074E0]"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>ขยายเต็มจอ</span>
                    </button>
                  )}

                  {currentIdx < totalQuestions - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((i) => Math.min(totalQuestions - 1, i + 1))}
                      className="btn-porcelain-blue inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold"
                    >
                      <span>ข้อถัดไป</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => submitDialogRef.current?.showModal()}
                      className="btn-porcelain-blue inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold"
                    >
                      <FileCheck2 className="w-4 h-4" />
                      <span>ตรวจทานและส่งกระดาษ</span>
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* RIGHT: Persistent Official OMR Sheet (Desktop / iPad) */}
            <aside className="hidden lg:block sticky top-4">{renderOmrSheet(false)}</aside>
          </div>
        </div>

        {/* MOBILE FLOATING DOCK (Porcelain Twin-Ring Glass Dock) */}
        <nav
          aria-label="แถบนำทางข้อสอบ"
          className="lg:hidden fixed bottom-4 inset-x-3 z-30 max-w-md mx-auto porcelain-dock p-2"
        >
          <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="btn-porcelain-red h-11 px-3.5 rounded-2xl disabled:opacity-45 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>ก่อน</span>
            </button>

            <button
              type="button"
              onClick={() => omrSheetDialogRef.current?.showModal()}
              className="h-11 px-3 rounded-2xl bg-[#F6F9FE] hover:bg-[#EFF6FF] border border-[#DCEBFC] text-[#0C448D] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition"
            >
              <Grid2X2 className="w-4 h-4 text-[#0074E0] shrink-0" />
              <span className="truncate">
                แผ่น OMR ({answeredCount}/{totalQuestions})
              </span>
            </button>

            {currentIdx < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(totalQuestions - 1, i + 1))}
                className="btn-porcelain-blue h-11 px-4 rounded-2xl font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1"
              >
                <span>ถัดไป</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => submitDialogRef.current?.showModal()}
                className="btn-porcelain-blue h-11 px-4 rounded-2xl font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1"
              >
                <FileCheck2 className="w-4 h-4" />
                <span>ส่งสอบ</span>
              </button>
            )}
          </div>
        </nav>

        {/* Native <dialog>: Mobile Full OMR Sheet Modal */}
        <dialog
          ref={omrSheetDialogRef}
          aria-labelledby="omr-sheet-dialog-title"
          className="omr-dialog w-full max-w-md"
        >
          <span id="omr-sheet-dialog-title" className="sr-only">
            กระดาษคำตอบ OMR รวมทุกข้อ
          </span>
          {renderOmrSheet(true)}
        </dialog>

        {/* Native <dialog>: Submit Confirmation Modal */}
        <dialog
          ref={submitDialogRef}
          aria-labelledby="omr-submit-dialog-title"
          className="omr-dialog w-full max-w-md"
        >
          <div className="porcelain-card w-full">
            <div className="twin-ring-ribbon" />
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#EFF6FF] border border-[#DCEBFC] text-[#0074E0] flex items-center justify-center shrink-0">
                  <FileCheck2 className="w-6 h-6" />
                </div>
                <div>
                  <h1 id="omr-submit-dialog-title" className="text-lg font-bold text-[#0C448D]">
                    ยืนยันการส่งกระดาษคำตอบ OMR?
                  </h1>
                  <p className="text-sm text-slate-600 mt-0.5">
                    ฝนคำตอบแล้ว <b>{answeredCount}</b> จาก <b>{totalQuestions}</b> ข้อ
                  </p>
                </div>
              </div>

              {answeredCount < totalQuestions && (
                <div className="rounded-2xl bg-red-50 border border-red-200 p-3.5 text-xs text-[#D3151D] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#EF1018]" />
                  <span>
                    ยังมีอีก <b>{totalQuestions - answeredCount} ข้อ</b> ที่ยังไม่ได้ฝนคำตอบ
                    คุณสามารถกลับไปตรวจสอบบนแผ่น OMR ก่อนส่งได้
                  </span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  autoFocus
                  onClick={() => submitDialogRef.current?.close()}
                  className="px-4 py-2.5 rounded-2xl border border-[#DCEBFC] bg-white hover:bg-[#F6F9FE] text-sm font-semibold text-[#0C448D]"
                >
                  กลับไปตรวจทาน
                </button>
                <button
                  type="button"
                  onClick={() => finalizeExam("manual")}
                  className="btn-porcelain-blue px-5 py-2.5 rounded-2xl text-sm font-bold"
                >
                  ยืนยันส่งกระดาษ
                </button>
              </div>
            </div>
          </div>
        </dialog>

        {/* Native <dialog>: Focus Guard Warning Modal (Strike 1 & 2) */}
        <dialog
          ref={warningDialogRef}
          aria-labelledby="omr-focus-warning-title"
          className="omr-dialog w-full max-w-md"
        >
          <div className="porcelain-card w-full border-red-200">
            <div className="twin-ring-ribbon" />
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 text-[#EF1018] flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-7 h-7" />
                </div>
                <div>
                  <h1 id="omr-focus-warning-title" className="text-lg font-bold text-[#D3151D]">
                    ตรวจพบการออกจากหน้าจอสอบ!
                  </h1>
                  <p className="text-xs font-semibold text-slate-600 mt-0.5">
                    เตือนครั้งที่ {incidents.length} / {examMeta.maxStrikes}
                  </p>
                </div>
              </div>

              {latestWarning && (
                <div className="rounded-2xl bg-red-50/80 border border-red-200 p-3.5 text-xs text-red-950 space-y-1">
                  <p>
                    <b>สาเหตุ:</b> {latestWarning.reason}
                  </p>
                  <p>
                    <b>เวลาที่บันทึก:</b> {latestWarning.timeText} (หายไปประมาณ{" "}
                    {latestWarning.awaySeconds} วินาที)
                  </p>
                  <p className="pt-1 font-bold text-[#D3151D]">
                    หากครบ {examMeta.maxStrikes} ครั้ง ระบบจะล็อกกระดาษคำตอบทันทีและต้องให้ครูปลดล็อก
                  </p>
                </div>
              )}

              <button
                type="button"
                autoFocus
                onClick={() => warningDialogRef.current?.close()}
                className="btn-porcelain-red w-full py-3 rounded-2xl font-bold text-sm"
              >
                รับทราบ • กลับเข้าสู่หน้าจอสอบ
              </button>
            </div>
          </div>
        </dialog>

        {/* SPLIT-SCREEN BLOCKER OVERLAY (Hides exam immediately on Android Split-Screen / Pop-up Window) */}
        {isSplitScreenBlocked && !isLocked && (
          <div className="fixed inset-0 z-40 bg-[#0C448D]/90 backdrop-blur-lg flex items-center justify-center p-4">
            <div className="porcelain-card max-w-sm w-full">
              <div className="twin-ring-ribbon" />
              <div className="p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 text-[#EF1018] mx-auto flex items-center justify-center">
                  <ShieldAlert className="w-7 h-7" />
                </div>
                <h2 className="text-lg font-bold text-[#D3151D]">
                  ห้ามแบ่งหน้าจอระหว่างสอบ!
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  ระบบตรวจพบโหมด <b>แบ่งหน้าจอ (Split-Screen)</b> หรือหน้าต่างลอย
                  กรุณาปิดแอปอื่นและขยายหน้าจอสอบกลับเป็นเต็มจอเพื่อทำข้อสอบต่อ
                </p>
                <p className="text-[11px] font-bold text-[#D3151D]">
                  บันทึกฟาวล์แล้ว {incidents.length} / {examMeta.maxStrikes} ครั้ง
                </p>
              </div>
            </div>
          </div>
        )}

        {/* LOCK SCREEN OVERLAY (Strike 3/3) */}
        {isLocked && (
          <div className="fixed inset-0 z-50 bg-[#0C448D]/85 backdrop-blur-md flex items-center justify-center p-4">
            <div className="porcelain-card max-w-md w-full">
              <div className="twin-ring-ribbon" />
              <div className="p-6 sm:p-7 space-y-5">
                <div className="text-center space-y-2">
                  <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-200 text-[#EF1018] mx-auto flex items-center justify-center">
                    <Lock className="w-8 h-8" />
                  </div>
                  <h2 className="text-xl font-bold text-[#D3151D]">ล็อกกระดาษคำตอบอัตโนมัติ</h2>
                  <p className="text-sm text-slate-600">
                    ระบบตรวจพบการออกจากหน้าจอสอบครบ <b>{examMeta.maxStrikes} ครั้ง</b>{" "}
                    กรุณาแจ้งครูผู้คุมสอบเพื่อปลดล็อก หรือกดส่งคำตอบเท่าที่ทำไว้
                  </p>
                </div>

                <form onSubmit={handleTeacherUnlock} className="space-y-3">
                  <label
                    htmlFor="teacher-unlock-pin"
                    className="block text-xs font-bold text-[#0C448D]"
                  >
                    รหัสครูผู้คุมสอบเพื่อปลดล็อก
                  </label>
                  <input
                    id="teacher-unlock-pin"
                    type="password"
                    inputMode="numeric"
                    value={teacherPinInput}
                    onChange={(e) => setTeacherPinInput(e.target.value)}
                    placeholder="กรอกรหัส 4 หลัก"
                    className="w-full h-12 px-4 rounded-2xl border border-[#DCEBFC] bg-[#F6F9FE] text-center text-lg font-bold tracking-[0.35em] text-[#0C448D] focus:bg-white focus:border-[#0074E0] focus:outline-none"
                  />
                  {pinError && <p className="text-xs font-semibold text-[#D3151D]">{pinError}</p>}

                  <button
                    type="submit"
                    disabled={isUnlocking}
                    className="btn-porcelain-blue w-full py-3 rounded-2xl disabled:opacity-60 font-bold text-sm inline-flex items-center justify-center gap-2"
                  >
                    <Unlock className="w-4 h-4" />
                    <span>{isUnlocking ? "กำลังตรวจสอบรหัส..." : "ครูปลดล็อกให้ทำสอบต่อ"}</span>
                  </button>
                </form>

                <div className="pt-2 border-t border-[#DCEBFC]">
                  <button
                    type="button"
                    onClick={() => finalizeExam("locked")}
                    className="btn-porcelain-red w-full py-2.5 rounded-2xl font-semibold text-xs"
                  >
                    ส่งกระดาษคำตอบเท่าที่ทำไว้ตอนนี้ ({answeredCount}/{totalQuestions} ข้อ)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        </div>
      </>
    );

    return isMounted ? createPortal(activeExamShell, document.body) : activeExamShell;
  }

  // =========================================================================
  // PHASE 3: SUBMITTED RECEIPT & INTEGRITY REPORT (Full-Screen Porcelain Receipt)
  // =========================================================================
  const isCleanIntegrity = incidents.length === 0;

  const submittedShell = (
    <div
      ref={portalScrollRef}
      className="fixed inset-0 z-[9999] h-[100dvh] w-full porcelain-bg font-prompt overflow-y-auto overflow-x-hidden py-6 md:py-12 px-3 sm:px-4"
    >
      <div className="max-w-3xl mx-auto space-y-6 pb-10">
        <div className="porcelain-card">
          <div className="twin-ring-ribbon" />
          <div className="bg-gradient-to-r from-[#0074E0] to-[#0C448D] text-white p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-8 h-8 text-blue-100 shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-blue-100 font-semibold">
                  OMR SUBMISSION RECEIPT
                </p>
                <h1 className="text-xl sm:text-2xl font-bold">ส่งกระดาษคำตอบเรียบร้อยแล้ว</h1>
                <p className="text-xs sm:text-sm text-blue-100 mt-0.5">
                  {classroom} เลขที่ {studentNumber} • รหัส {studentId} • {studentName}
                </p>
              </div>
            </div>
            <span
              className={`self-start sm:self-center px-3.5 py-1.5 rounded-full text-xs font-bold ${
                isCleanIntegrity
                  ? "bg-white/20 text-white border border-white/30"
                  : "bg-[#EF1018] text-white border border-red-300"
              }`}
            >
              {isCleanIntegrity ? "🛡️ โปร่งใส 0 ครั้ง" : `⚠️ หลุดจอ ${incidents.length} ครั้ง`}
            </span>
          </div>

          <div className="p-5 sm:p-7 space-y-6">
            {/* Google Sheet Sync Status Banner */}
            <div
              className={`rounded-2xl border p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isSubmitting
                  ? "bg-[#EFF6FF] border-[#DCEBFC] text-[#0C448D]"
                  : syncStatus === "synced"
                  ? isDuplicateSubmit
                    ? "bg-amber-50 border-amber-200 text-amber-900"
                    : "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : syncStatus === "error"
                  ? "bg-red-50 border-red-200 text-[#D3151D]"
                  : "bg-[#F6F9FE] border-[#DCEBFC] text-[#0C448D]"
              }`}
            >
              <div className="space-y-0.5">
                <p className="font-bold">
                  {isSubmitting
                    ? "⏳ กำลังส่งกระดาษคำตอบเข้าสมุดคะแนน Google Sheet..."
                    : syncStatus === "synced"
                    ? isDuplicateSubmit
                      ? "⚠️ พบการส่งซ้ำ (ระบบยึดคะแนนครั้งที่ 1 เป็นหลัก)"
                      : "✅ บันทึกคะแนนลง Google Sheet (DATA1) เรียบร้อยแล้ว"
                    : syncStatus === "error"
                    ? "❌ ส่งข้อมูลไม่สำเร็จ (คำตอบยังถูกเก็บไว้ในเครื่อง)"
                    : "ℹ️ โหมดทดสอบในเครื่อง (ยังไม่เชื่อม Webhook Google Sheet)"}
                </p>
                {syncMessage && <p className="opacity-90">{syncMessage}</p>}
              </div>

              {syncStatus === "error" && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() =>
                    void postSubmissionToServer(
                      submitReason,
                      scoreSummary.elapsedSec,
                      questions,
                      answers,
                      incidents
                    )
                  }
                  className="btn-porcelain-red shrink-0 px-4 py-2 rounded-xl font-bold text-xs"
                >
                  ลองส่งใหม่อีกครั้ง
                </button>
              )}
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <div className="rounded-2xl bg-[#F6F9FE] border border-[#DCEBFC] p-3.5 sm:p-4 text-center">
                <p className="text-[11px] sm:text-xs text-slate-500 font-medium">จำนวนที่ฝน</p>
                <p className="text-xl sm:text-3xl font-bold text-[#0074E0] mt-1">
                  {scoreSummary.answered}/{scoreSummary.total}
                </p>
                <p className="text-[11px] text-slate-500">บันทึกแล้ว</p>
              </div>

              <div className="rounded-2xl bg-[#F6F9FE] border border-[#DCEBFC] p-3.5 sm:p-4 text-center">
                <p className="text-[11px] sm:text-xs text-slate-500 font-medium">เวลาที่ใช้</p>
                <p className="text-xl sm:text-3xl font-bold text-[#0C448D] mt-1 tabular-nums">
                  {formatTimer(scoreSummary.elapsedSec)}
                </p>
                <p className="text-[11px] text-slate-500">
                  {submitReason === "timeout"
                    ? "หมดเวลา"
                    : submitReason === "locked"
                    ? "ส่งจากล็อก"
                    : "ส่งเอง"}
                </p>
              </div>

              <div className="rounded-2xl bg-[#F6F9FE] border border-[#DCEBFC] p-3.5 sm:p-4 text-center">
                <p className="text-[11px] sm:text-xs text-slate-500 font-medium">Focus Guard</p>
                <p
                  className={`text-xl sm:text-3xl font-bold mt-1 ${
                    isCleanIntegrity ? "text-[#0074E0]" : "text-[#EF1018]"
                  }`}
                >
                  {incidents.length}
                </p>
                <p className="text-[11px] text-slate-500">ครั้งที่หลุดจอ</p>
              </div>
            </div>

            {/* Focus Guard Audit Log */}
            <div className="rounded-2xl border border-[#DCEBFC] bg-[#F6F9FE] p-4 space-y-2.5">
              <h2 className="text-sm font-bold text-[#0C448D] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0074E0]" />
                <span>บันทึกความโปร่งใส (ส่งเข้าหน้าจอครูผู้คุมสอบ)</span>
              </h2>
              {incidents.length === 0 ? (
                <p className="text-xs text-[#0074E0] font-semibold">
                  ✅ ไม่พบการสลับแท็บหรือออกจากหน้าจอสอบตลอดการทำข้อสอบ
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {incidents.map((inc) => (
                    <li
                      key={inc.id}
                      className="flex items-center justify-between gap-2 bg-white border border-red-200 rounded-xl px-3 py-2"
                    >
                      <span>
                        <b className="text-[#D3151D]">ครั้งที่ {inc.id}:</b> {inc.reason}
                      </span>
                      <span className="shrink-0 font-mono text-slate-500">
                        {inc.timeText} ({inc.awaySeconds} วิ)
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Official Confirmation Message (Zero-Trust: answers & scores stay server-side) */}
            <div className="rounded-2xl bg-[#F6F9FE] border border-[#DCEBFC] p-4 space-y-1.5 text-xs text-[#0C448D]">
              <p className="font-bold">✅ {examMeta.confirmationMessage}</p>
              <p className="text-slate-600">
                🔒 ระบบตรวจคะแนนฝั่งเซิร์ฟเวอร์และซ่อนเฉลยไว้ชั่วคราวจนกว่าจะสอบครบทุกห้องเรียน
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-[#DCEBFC]">
              <Link
                href="/class"
                className="btn-porcelain-blue w-full sm:w-auto px-5 py-3 rounded-2xl font-bold text-sm inline-flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>กลับห้องเรียนดนตรี ญ.ว.</span>
              </Link>

              <p className="text-xs font-medium text-slate-500 text-center sm:text-right">
                {examMeta.schoolName} • {examMeta.subject}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return isMounted ? createPortal(submittedShell, document.body) : submittedShell;
}
