"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  Flame,
  Radar,
  RotateCcw,
  Share2,
  Sparkles,
  Target,
  Trophy,
  XCircle,
} from "lucide-react";

type MiniTrackId = "gorporpro" | "krurank" | "policepro";

interface MiniQuestion {
  id: string;
  axisLabel: string;
  axisShort: string;
  question: string;
  choices: [string, string, string, string];
  correctIndex: number;
  whyCorrect: string;
  trapWarning: string;
  reference: string;
}

interface MiniTrackConfig {
  id: MiniTrackId;
  badge: string;
  name: string;
  subtitle: string;
  accentHex: string;
  softBg: string;
  borderHex: string;
  fullArenaHref: string;
  fullArenaLabel: string;
  questions: [MiniQuestion, MiniQuestion, MiniQuestion];
}

const MINI_TRACKS: MiniTrackConfig[] = [
  {
    id: "gorporpro",
    badge: "ก.พ. ภาค ก 2570",
    name: "GorPorPro — ก.พ. e-Exam",
    subtitle: "กฎหมาย 6 ฉบับ · คิดวิเคราะห์ · ภาษาไทย",
    accentHex: "#C2410C",
    softBg: "#FFF7ED",
    borderHex: "#FED7AA",
    fullArenaHref: "/GorPorPro",
    fullArenaLabel: "ซ้อมสนามเต็ม GorPorPro ฟรี 15 ข้อ/วัน",
    questions: [
      {
        id: "gp-1",
        axisLabel: "กฎหมาย ก.พ. 2570",
        axisShort: "กฎหมาย",
        question:
          "ตาม พ.ร.บ.วิธีปฏิบัติราชการทางปกครองฯ หากเจ้าหน้าที่ออกคำสั่งทางปกครองโดยไม่แจ้งสิทธิอุทธรณ์ ผู้รับคำสั่งมีสิทธิยื่นอุทธรณ์ภายในกี่วันนับแต่วันที่ได้รับแจ้งคำสั่ง?",
        choices: [
          "15 วัน นับแต่วันที่ได้รับแจ้งคำสั่ง",
          "30 วัน นับแต่วันที่ได้รับแจ้งคำสั่ง",
          "90 วัน นับแต่วันที่ได้รับแจ้งคำสั่ง",
          "1 ปี นับแต่วันที่ได้รับแจ้งคำสั่ง",
        ],
        correctIndex: 3,
        whyCorrect:
          "มาตรา 40 วรรคสอง กำหนดว่าหากคำสั่งทางปกครองไม่แจ้งระยะเวลาอุทธรณ์ ให้ขยายระยะเวลาอุทธรณ์เป็น 1 ปี นับแต่วันที่ได้รับแจ้งคำสั่ง",
        trapWarning:
          "กับดักยอดฮิต: หลายคนจำแค่หลักทั่วไป '15 วัน' แต่ลืมเงื่อนไข 'ไม่ได้แจ้งสิทธิอุทธรณ์' ซึ่งขยายเป็น 1 ปี!",
        reference: "พ.ร.บ.วิธีปฏิบัติราชการทางปกครอง พ.ศ. 2539 มาตรา 40",
      },
      {
        id: "gp-2",
        axisLabel: "คิดวิเคราะห์เชิงปริมาณ",
        axisShort: "คิดวิเคราะห์",
        question:
          "อนุกรมต่อไปนี้ ควรเติมตัวเลขใดลงในช่องว่าง:  3,  7,  15,  31,  63,  ___",
        choices: ["95", "115", "127", "129"],
        correctIndex: 2,
        whyCorrect:
          "รูปแบบคือ (ตัวหน้า × 2) + 1 หรือผลต่างเพิ่มทีละ 2 เท่า (+4, +8, +16, +32, +64) ดังนั้น 63 + 64 = 127",
        trapWarning:
          "กับดัก: อย่าเผลอเอา 63 × 2 = 126 แล้วปัดเป็น 129 เพราะต้อง +1 ไม่ใช่ +3",
        reference: "อนุกรมพหุคูณ ก.พ. ภาค ก (ออกแทบทุกรอบ)",
      },
      {
        id: "gp-3",
        axisLabel: "ภาษาไทย & จริยธรรม",
        axisShort: "ภาษาไทย",
        question:
          "ประโยคใดใช้ภาษาได้กระชับ ชัดเจน และถูกต้องตามหลักภาษาไทยราชการมากที่สุด?",
        choices: [
          "ทางหน่วยงานจะทำการดำเนินการจัดส่งเอกสารให้ในวันพรุ่งนี้",
          "หน่วยงานจะจัดส่งเอกสารให้ท่านภายในวันพรุ่งนี้",
          "ในส่วนของเอกสารนั้น ทางเราจะรีบทำการส่งมอบให้โดยเร็วที่สุด",
          "เอกสารดังกล่าวจะถูกทำการจัดส่งโดยทางหน่วยงานของเรา",
        ],
        correctIndex: 1,
        whyCorrect:
          "ตัดคำฟุ่มเฟือย ('ทาง', 'ทำการ', 'ดำเนินการ', 'ในส่วนของ') ออกทั้งหมด สื่อสารตรงประเด็นตามมาตรฐานหนังสือราชการ",
        trapWarning:
          "กับดัก: ข้ออื่นใช้คำซ้ำซ้อน ('ทำการดำเนินการ') และสำนวนภาษาต่างประเทศ ('จะถูกทำการ...')",
        reference: "หลักการใช้ภาษาไทยเพื่อการสื่อสารราชการ ก.พ.",
      },
    ],
  },
  {
    id: "krurank",
    badge: "ครูผู้ช่วย 2570",
    name: "KruRank — สอบครูผู้ช่วย",
    subtitle: "กฎหมายการศึกษา · วิชาชีพครู · ว.PA",
    accentHex: "#1D4ED8",
    softBg: "#EFF6FF",
    borderHex: "#BFDBFE",
    fullArenaHref: "/krurank",
    fullArenaLabel: "ซ้อมสนามเต็ม KruRank ฟรี 15 ข้อ/วัน",
    questions: [
      {
        id: "kr-1",
        axisLabel: "กฎหมายการศึกษา",
        axisShort: "กฎหมายครู",
        question:
          "ตามเกณฑ์ ว 9/2564 (ว.PA) ข้าราชการครูต้องจัดทำข้อตกลงในการพัฒนางาน (PA) ต่อผู้อำนวยการสถานศึกษาในรอบใด?",
        choices: [
          "ทุกภาคเรียน (ปีละ 2 ครั้ง)",
          "ทุกปีงบประมาณ (1 ต.ค. – 30 ก.ย. ของปีถัดไป)",
          "ทุกปีการศึกษา (16 พ.ค. – 15 พ.ค. ของปีถัดไป)",
          "ทุก 2 ปีปฏิทิน",
        ],
        correctIndex: 1,
        whyCorrect:
          "ข้อตกลงในการพัฒนางาน (PA) ประเมินเป็นรายปีงบประมาณ ตั้งแต่วันที่ 1 ตุลาคม ถึง 30 กันยายน ของปีถัดไป",
        trapWarning:
          "กับดัก: หลายคนสับสนระหว่าง 'ปีการศึกษา' (พ.ค.) กับ 'ปีงบประมาณ' (ต.ค.) ซึ่ง ว.PA ยึดปีงบประมาณ!",
        reference: "หนังสือสำนักงาน ก.ค.ศ. ที่ ศธ 0206.3/ว 9 ลงวันที่ 20 พ.ค. 2564",
      },
      {
        id: "kr-2",
        axisLabel: "จิตวิทยา & การสอน",
        axisShort: "การสอน",
        question:
          "การประเมินผลระหว่างเรียนเพื่อนำข้อมูลมาปรับปรุงการสอนและช่วยเหลือนักเรียนทันที โดยไม่เน้นตัดสินเกรด เรียกว่าอะไร?",
        choices: [
          "Summative Assessment",
          "Formative Assessment",
          "Placement Assessment",
          "Norm-Referenced Assessment",
        ],
        correctIndex: 1,
        whyCorrect:
          "Formative Assessment (การประเมินเพื่อพัฒนา) มุ่งให้ Feedback ระหว่างเรียนเพื่อพัฒนาผู้เรียนทันที",
        trapWarning:
          "กับดัก: Summative คือการประเมินสรุปผลปลายภาค/ตัดสินเกรด อย่าสลับกับ Formative",
        reference: "หลักการวัดและประเมินผลการเรียนรู้ วิชาชีพครู ภาค ข",
      },
      {
        id: "kr-3",
        axisLabel: "จรรยาบรรณวิชาชีพ",
        axisShort: "จรรยาบรรณ",
        question:
          "ข้อบังคับคุรุสภาว่าด้วยจรรยาบรรณของวิชาชีพ พ.ศ. 2556 กำหนดจรรยาบรรณของวิชาชีพครูไว้กี่ด้าน กี่ข้อ?",
        choices: [
          "4 ด้าน 8 ข้อ",
          "5 ด้าน 9 ข้อ",
          "5 ด้าน 10 ข้อ",
          "6 ด้าน 12 ข้อ",
        ],
        correctIndex: 1,
        whyCorrect:
          "จรรยาบรรณวิชาชีพครูมี 5 ด้าน (ต่อตนเอง, วิชาชีพ, ผู้รับบริการ, ผู้ร่วมประกอบวิชาชีพ, สังคม) รวมทั้งหมด 9 ข้อ",
        trapWarning:
          "กับดัก: ตัวเลข 5 ด้าน 9 ข้อ ออกสอบบ่อยมาก อย่าจำสลับเป็น 5 ด้าน 10 ข้อ!",
        reference: "ข้อบังคับคุรุสภา ว่าด้วยจรรยาบรรณของวิชาชีพ พ.ศ. 2556",
      },
    ],
  },
  {
    id: "policepro",
    badge: "นสต. 2570",
    name: "PolicePro — นายสิบตำรวจ",
    subtitle: "กฎหมายตำรวจ · คณิต/เหตุผล · สังคม/คอมฯ",
    accentHex: "#B91C1C",
    softBg: "#FEF2F2",
    borderHex: "#FECACA",
    fullArenaHref: "/PolicePro",
    fullArenaLabel: "ซ้อมสนามเต็ม PolicePro ฟรี 15 ข้อ/วัน",
    questions: [
      {
        id: "pl-1",
        axisLabel: "กฎหมาย & อาญา",
        axisShort: "กฎหมาย",
        question:
          "การป้องกันโดยชอบด้วยกฎหมายตามประมวลกฎหมายอาญา มาตรา 68 ต้องเป็นภยันตรายที่มีลักษณะอย่างไร?",
        choices: [
          "ภยันตรายที่คาดว่าจะเกิดขึ้นในเดือนหน้า",
          "ภยันตรายซึ่งเกิดจากการประทุษร้ายอันละเมิดต่อกฎหมาย และเป็นภยันตรายที่ใกล้จะถึง",
          "ภยันตรายที่เกิดจากภัยธรรมชาติเท่านั้น",
          "ภยันตรายที่ผู้กระทำเป็นฝ่ายก่อเหตุก่อนเสมอ",
        ],
        correctIndex: 1,
        whyCorrect:
          "ป.อ. ม.68 บัญญัติชัดว่าต้องเป็นภยันตรายจากการประทุษร้ายอันละเมิดต่อกฎหมาย ใกล้จะถึง และได้กระทำพอสมควรแก่เหตุ",
        trapWarning:
          "กับดัก: ถ้าเหตุการณ์จบลงไปแล้ว (เช่น โจรวิ่งหนีไปแล้ว) ไปทำร้ายคืน ไม่ใช่การป้องกันโดยชอบด้วยกฎหมาย!",
        reference: "ประมวลกฎหมายอาญา มาตรา 68",
      },
      {
        id: "pl-2",
        axisLabel: "ความสามารถทั่วไป",
        axisShort: "คณิต/เหตุผล",
        question:
          "รถสายตรวจวิ่งด้วยอัตราเร็วเฉลี่ย 80 กิโลเมตร/ชั่วโมง หากต้องเดินทางระยะทาง 200 กิโลเมตร จะใช้เวลากี่ชั่วโมงกี่นาที?",
        choices: [
          "2 ชั่วโมง 15 นาที",
          "2 ชั่วโมง 20 นาที",
          "2 ชั่วโมง 30 นาที",
          "2 ชั่วโมง 40 นาที",
        ],
        correctIndex: 2,
        whyCorrect:
          "เวลา = ระยะทาง ÷ อัตราเร็ว = 200 ÷ 80 = 2.5 ชั่วโมง = 2 ชั่วโมง 30 นาที",
        trapWarning:
          "กับดัก: 0.5 ชั่วโมง คือ 30 นาที ไม่ใช่ 50 นาที! ข้อสอบ นสต. ชอบลวงเลขทศนิยมชั่วโมง",
        reference: "โจทย์อัตราเร็ว-ระยะทาง สอบ นสต. ปราบปราม/อำนวยการ",
      },
      {
        id: "pl-3",
        axisLabel: "เทคโนโลยีสารสนเทศ",
        axisShort: "คอมฯ/ไซเบอร์",
        question:
          "การหลอกลวงผ่าน SMS หรืออีเมลปลอมที่แนบลิงก์เว็บธนาคารปลอมเพื่อขโมยรหัสผ่าน เรียกว่าการโจมตีแบบใด?",
        choices: ["DDoS Attack", "Phishing", "Defacement", "Brute Force"],
        correctIndex: 1,
        whyCorrect:
          "Phishing คือการหลอกลวงด้วยข้อความ/เว็บปลอมเพื่อให้เหยื่อกรอกข้อมูลสำคัญหรือรหัสผ่าน",
        trapWarning:
          "กับดัก: DDoS คือการยิงทราฟฟิกให้เว็บล่ม ส่วน Brute Force คือการสุ่มรหัสผ่านซ้ำๆ",
        reference: "ความรู้ด้านเทคโนโลยีสารสนเทศและภัยไซเบอร์ นสต. 2570",
      },
    ],
  },
];

interface StoredAttempt {
  trackId: MiniTrackId;
  score: number;
  total: number;
  axes: { label: string; pct: number }[];
  playedAt: string;
}

interface MiniArenaStorage {
  totalRuns: number;
  bestByTrack: Partial<Record<MiniTrackId, number>>;
  lastAttempt?: StoredAttempt;
}

const STORAGE_KEY = "aiaon_mini_arena_v3";

function getScoreVerdict(score: number) {
  if (score === 3) {
    return {
      title: "ตัวจริงพร้อมลงสนาม! 🏆",
      badge: "3/3 คะแนนเต็ม • ผ่านฉลุย",
      advice: "พื้นฐานแม่นมาก! แนะนำลุยโหมดจับเวลา OMR 2B ในสนามเต็มเพื่อล็อกความเร็วให้ทันเวลาจริง",
    };
  }
  if (score === 2) {
    return {
      title: "ใกล้ผ่านเกณฑ์แล้ว! 🔥",
      badge: "2/3 คะแนน • เหลือปิดจุดหลอกอีกนิด",
      advice: "คุณพลาดแค่ 1 มิติที่เป็นจุดหลอกยอดฮิต ลองกดซ้อมโหมดตีบอสจุดหลอกในสนามเต็มเพื่อเก็บแต้มส่วนนี้",
    };
  }
  return {
    title: "เจอจุดอ่อนก่อนวันสอบจริง! 🎯",
    badge: `${score}/3 คะแนน • โชคดีที่เช็กก่อน`,
    advice: "ดีมากที่ได้เห็นจุดหลอกวันนี้! แนะนำอ่านชีตสรุปลายมือ ShortNote แล้วซ้อมฟรีวันละ 15 ข้อในสนามเต็ม",
  };
}

/** 3-Axis SVG Radar Chart — Pure Vector, 0 Dependencies */
function WeaknessRadarSvg({
  axes,
  accentHex,
}: {
  axes: { label: string; pct: number }[];
  accentHex: string;
}) {
  const cx = 130;
  const cy = 122;
  const maxR = 76;
  const angles = [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];

  const pointAt = (angle: number, ratio: number) => ({
    x: cx + Math.cos(angle) * maxR * ratio,
    y: cy + Math.sin(angle) * maxR * ratio,
  });

  const rings = [0.33, 0.66, 1];
  const dataPoints = axes.map((a, idx) => {
    const clamped = Math.max(0.18, Math.min(1, a.pct / 100));
    return pointAt(angles[idx] ?? 0, clamped);
  });

  const polygonPoints = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  return (
    <svg
      viewBox="0 0 260 232"
      className="mx-auto h-auto w-full max-w-[260px]"
      role="img"
      aria-label="กราฟเรดาร์วิเคราะห์จุดแข็งและจุดอ่อน 3 มิติ"
    >
      {/* Concentric Triangle Grid */}
      {rings.map((r) => {
        const pts = angles
          .map((ang) => {
            const p = pointAt(ang, r);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(" ");
        return (
          <polygon
            key={r}
            points={pts}
            fill={r === 1 ? "#FAF8F5" : "none"}
            stroke="#E7E2DA"
            strokeWidth="1.2"
          />
        );
      })}

      {/* Axis Spokes */}
      {angles.map((ang, i) => {
        const end = pointAt(ang, 1);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={end.x}
            y2={end.y}
            stroke="#D6D3D1"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        );
      })}

      {/* Score Polygon */}
      <polygon
        points={polygonPoints}
        fill={accentHex}
        fillOpacity="0.22"
        stroke={accentHex}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Vertex Dots */}
      {dataPoints.map((p, idx) => (
        <circle
          key={idx}
          cx={p.x}
          cy={p.y}
          r="5"
          fill="#FFFFFF"
          stroke={accentHex}
          strokeWidth="2.5"
        />
      ))}

      {/* Axis Labels */}
      {axes.map((axis, idx) => {
        const pos = pointAt(angles[idx] ?? 0, 1.24);
        const anchor = idx === 0 ? "middle" : idx === 1 ? "start" : "end";
        const dy = idx === 0 ? -4 : 6;
        return (
          <g key={axis.label}>
            <text
              x={pos.x}
              y={pos.y + dy}
              textAnchor={anchor}
              className="fill-[#1C1917] text-[11px] font-bold"
            >
              {axis.label}
            </text>
            <text
              x={pos.x}
              y={pos.y + dy + 14}
              textAnchor={anchor}
              className="fill-[#57534E] text-[10px] font-bold"
            >
              {axis.pct}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function MiniArenaRadarLab() {
  const [activeTrackId, setActiveTrackId] = useState<MiniTrackId>("gorporpro");
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null]);
  const [showResult, setShowResult] = useState(false);
  const [storage, setStorage] = useState<MiniArenaStorage>({
    totalRuns: 0,
    bestByTrack: {},
  });
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const track = useMemo(
    () => MINI_TRACKS.find((t) => t.id === activeTrackId) ?? MINI_TRACKS[0],
    [activeTrackId]
  );

  // Load localStorage history (client-only, zero impact on standalone arenas)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as MiniArenaStorage;
        if (parsed && typeof parsed.totalRuns === "number") {
          setStorage(parsed);
        }
      }
    } catch {
      // Ignore storage read errors in private browsing
    }
  }, []);

  const currentQ = track.questions[qIndex];
  const selectedChoice = answers[qIndex];
  const isAnswered = selectedChoice !== null;

  const score = useMemo(() => {
    return track.questions.reduce((acc, q, i) => {
      return acc + (answers[i] === q.correctIndex ? 1 : 0);
    }, 0);
  }, [answers, track.questions]);

  const radarAxes = useMemo(() => {
    return track.questions.map((q, i) => ({
      label: q.axisShort,
      fullLabel: q.axisLabel,
      pct: answers[i] === q.correctIndex ? 100 : 28,
      passed: answers[i] === q.correctIndex,
    }));
  }, [answers, track.questions]);

  const weakestAxis = useMemo(
    () => radarAxes.find((a) => !a.passed) ?? null,
    [radarAxes]
  );

  const switchTrack = (nextId: MiniTrackId) => {
    setActiveTrackId(nextId);
    setQIndex(0);
    setAnswers([null, null, null]);
    setShowResult(false);
    setShareFeedback(null);
  };

  const handleChoose = (choiceIdx: number) => {
    if (isAnswered) return;
    setAnswers((prev) => {
      const copy = [...prev];
      copy[qIndex] = choiceIdx;
      return copy;
    });
  };

  const finishAttempt = () => {
    const finalScore = track.questions.reduce(
      (acc, q, i) => acc + (answers[i] === q.correctIndex ? 1 : 0),
      0
    );
    const attempt: StoredAttempt = {
      trackId: track.id,
      score: finalScore,
      total: 3,
      axes: track.questions.map((q, i) => ({
        label: q.axisShort,
        pct: answers[i] === q.correctIndex ? 100 : 28,
      })),
      playedAt: new Date().toISOString(),
    };

    setStorage((prev) => {
      const prevBest = prev.bestByTrack[track.id] ?? 0;
      const next: MiniArenaStorage = {
        totalRuns: prev.totalRuns + 1,
        bestByTrack: {
          ...prev.bestByTrack,
          [track.id]: Math.max(prevBest, finalScore),
        },
        lastAttempt: attempt,
      };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
    setShowResult(true);
  };

  const handleNext = () => {
    if (qIndex < 2) {
      setQIndex((prev) => prev + 1);
    } else {
      finishAttempt();
    }
  };

  const handleRetry = () => {
    setQIndex(0);
    setAnswers([null, null, null]);
    setShowResult(false);
    setShareFeedback(null);
  };

  /** Generate a crisp 1080×1920 9:16 Story Card PNG on Canvas */
  const handleDownloadStoryCard = () => {
    const canvas = canvasRef.current ?? document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const verdict = getScoreVerdict(score);

    // Warm Editorial Paper Background
    ctx.fillStyle = "#FAF8F5";
    ctx.fillRect(0, 0, 1080, 1920);

    // Top Chameleon Ribbon
    ctx.fillStyle = track.accentHex;
    ctx.fillRect(0, 0, 1080, 28);

    // Brand Pill
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#E7E2DA";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(120, 110, 840, 86, 43);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1C1917";
    ctx.font = "bold 34px Prompt, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("AIAON EXAM ARENA • MINI-TEST 3 ข้อ", 540, 165);

    // Track Name
    ctx.fillStyle = track.accentHex;
    ctx.font = "bold 46px Prompt, sans-serif";
    ctx.fillText(track.name, 540, 290);

    ctx.fillStyle = "#57534E";
    ctx.font = "500 30px Prompt, sans-serif";
    ctx.fillText(track.subtitle, 540, 345);

    // Main Score Card
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#E7E2DA";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(96, 410, 888, 1080, 48);
    ctx.fill();
    ctx.stroke();

    // Score Circle
    ctx.fillStyle = track.softBg;
    ctx.beginPath();
    ctx.arc(540, 595, 130, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = track.accentHex;
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.fillStyle = track.accentHex;
    ctx.font = "bold 104px Prompt, sans-serif";
    ctx.fillText(`${score}/3`, 540, 628);

    ctx.fillStyle = "#1C1917";
    ctx.font = "bold 46px Prompt, sans-serif";
    ctx.fillText(verdict.title, 540, 795);

    // 3-Axis Radar inside Story Card
    const rcx = 540;
    const rcy = 1090;
    const rMax = 185;
    const angles = [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];
    const pt = (ang: number, ratio: number) => ({
      x: rcx + Math.cos(ang) * rMax * ratio,
      y: rcy + Math.sin(ang) * rMax * ratio,
    });

    [0.33, 0.66, 1].forEach((r) => {
      ctx.beginPath();
      angles.forEach((ang, idx) => {
        const p = pt(ang, r);
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.strokeStyle = "#E7E2DA";
      ctx.lineWidth = 3;
      ctx.stroke();
    });

    ctx.beginPath();
    radarAxes.forEach((ax, idx) => {
      const p = pt(angles[idx], Math.max(0.2, ax.pct / 100));
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fillStyle = `${track.accentHex}38`;
    ctx.fill();
    ctx.strokeStyle = track.accentHex;
    ctx.lineWidth = 7;
    ctx.stroke();

    radarAxes.forEach((ax, idx) => {
      const p = pt(angles[idx], 1.24);
      ctx.fillStyle = "#1C1917";
      ctx.font = "bold 32px Prompt, sans-serif";
      ctx.textAlign = idx === 0 ? "center" : idx === 1 ? "left" : "right";
      ctx.fillText(`${ax.label} (${ax.pct}%)`, p.x, p.y + 10);
    });

    // Weakness Summary Strip
    ctx.textAlign = "center";
    ctx.fillStyle = track.softBg;
    ctx.beginPath();
    ctx.roundRect(148, 1340, 784, 96, 24);
    ctx.fill();
    ctx.fillStyle = "#1C1917";
    ctx.font = "bold 28px Prompt, sans-serif";
    ctx.fillText(
      weakestAxis
        ? `จุดที่ต้องรีบอุด: ${weakestAxis.fullLabel}`
        : "สมดุลครบทั้ง 3 มิติ พร้อมลงสนามเต็ม!",
      540,
      1398
    );

    // Footer CTA
    ctx.fillStyle = "#1C1917";
    ctx.beginPath();
    ctx.roundRect(148, 1570, 784, 128, 36);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 38px Prompt, sans-serif";
    ctx.fillText("ลองวัดจุดอ่อนฟรี 3 ข้อ ไม่ต้องล็อกอิน", 540, 1628);
    ctx.fillStyle = "#FDE68A";
    ctx.font = "bold 34px Prompt, sans-serif";
    ctx.fillText("www.aiaon.tech/arenas", 540, 1676);

    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `aiaon-mini-arena-${track.id}-${score}of3.png`;
    a.click();
    setShareFeedback("บันทึกรูปการ์ดสตอรี 9:16 เรียบร้อย! พร้อมโพสต์อวดเพื่อนได้เลย 🎉");
  };

  const handleShareScore = async () => {
    const text = `ฉันเพิ่งลองทำ Mini-Arena 3 ข้อ (${track.name}) ได้ ${score}/3 คะแนน! ${
      weakestAxis ? `เจอจุดต้องอุดเรื่อง "${weakestAxis.fullLabel}"` : "ผ่านครบ 3 มิติ!"
    } ลองวัดจุดอ่อนฟรีไม่ต้องล็อกอินที่ https://www.aiaon.tech/arenas#mini-arena-radar`;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `ผลสอบ Mini-Arena ${score}/3 — AiAon Exam Arena`,
          text,
          url: "https://www.aiaon.tech/arenas#mini-arena-radar",
        });
        setShareFeedback("แชร์ผลคะแนนเรียบร้อย!");
        return;
      } catch {
        // User cancelled or share unsupported -> fallback copy
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      setShareFeedback("คัดลอกข้อความผลคะแนนแล้ว! กดวางแชร์ลง LINE / FB ได้เลย");
    } catch {
      setShareFeedback("คัดลอกไม่สำเร็จ กรุณากดบันทึกรูปการ์ดสตอรีแทนครับ");
    }
  };

  const verdict = getScoreVerdict(score);
  const bestForTrack = storage.bestByTrack[track.id];

  return (
    <section
      id="mini-arena-radar"
      aria-labelledby="mini-arena-heading"
      className="border-b border-[#E7E2DA] bg-[#FAF8F5] py-12 sm:py-16"
    >
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-3 py-1 text-xs font-bold text-[#C2410C]">
              <Radar className="h-3.5 w-3.5" />
              <span>MINI-ARENA 3 ข้อ • วัดจุดอ่อนใน 60 วินาที (ไม่ต้องล็อกอิน)</span>
            </span>
            <h2
              id="mini-arena-heading"
              className="font-prompt text-2xl font-bold tracking-tight text-[#1C1917] sm:text-3xl"
            >
              ลองทำข้อสอบจริง 3 ข้อ + ดูเรดาร์จุดอ่อนทันที
            </h2>
            <p className="max-w-2xl text-sm text-[#57534E] sm:text-base">
              เลือกสนามที่กำลังเตรียมตัว แล้วลองจับจุดหลอก 3 มิติ ระบบเก็บประวัติไว้ในเครื่องคุณอัตโนมัติ พร้อมสร้างการ์ดผลคะแนนแชร์สตอรี 9:16 ได้ทันที
            </p>
          </div>

          {storage.totalRuns > 0 && (
            <div className="inline-flex items-center gap-2 self-start rounded-2xl border border-[#E7E2DA] bg-white px-3.5 py-2 text-xs font-bold text-[#1C1917] shadow-2xs sm:self-auto">
              <Trophy className="h-4 w-4 text-[#C2410C]" />
              <span className="score-num">
                ซ้อมไปแล้ว {storage.totalRuns} รอบ
                {typeof bestForTrack === "number" ? ` · สูงสุดสนามนี้ ${bestForTrack}/3` : ""}
              </span>
            </div>
          )}
        </div>

        {/* 3 Track Selector Pills */}
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="เลือกสนามสอบ Mini-Arena">
          {MINI_TRACKS.map((item) => {
            const active = item.id === activeTrackId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => switchTrack(item.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl border px-4 py-2 text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? "border-transparent text-white shadow-sm"
                    : "border-[#E7E2DA] bg-white text-[#1C1917] hover:border-[#D6D3D1] hover:bg-[#F5F2EC]"
                }`}
                style={active ? { backgroundColor: item.accentHex } : undefined}
              >
                <Target className="h-4 w-4 shrink-0" />
                <span>{item.badge}</span>
              </button>
            );
          })}
        </div>

        {/* Main Interactive Card */}
        <div className="mt-5 overflow-hidden rounded-3xl border border-[#E7E2DA] bg-white shadow-[0_12px_32px_rgba(28,25,23,0.06)]">
          {/* Top Status Bar */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E2DA] px-5 py-3.5 sm:px-7"
            style={{ backgroundColor: track.softBg }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white"
                style={{ backgroundColor: track.accentHex }}
              >
                3Q
              </span>
              <div className="min-w-0">
                <div className="truncate font-prompt text-sm font-bold text-[#1C1917] sm:text-base">
                  {track.name}
                </div>
                <div className="truncate text-xs text-[#57534E]">{track.subtitle}</div>
              </div>
            </div>

            {/* 3 Step Dots */}
            <div className="flex items-center gap-1.5">
              {track.questions.map((q, idx) => {
                const ans = answers[idx];
                const isCurrent = !showResult && idx === qIndex;
                let dotClass = "bg-white border-[#D6D3D1] text-[#57534E]";
                if (ans !== null) {
                  dotClass =
                    ans === q.correctIndex
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : "bg-rose-600 border-rose-600 text-white";
                } else if (isCurrent) {
                  dotClass = "bg-[#1C1917] border-[#1C1917] text-white";
                }
                return (
                  <span
                    key={q.id}
                    className={`score-num inline-flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold ${dotClass}`}
                  >
                    {idx + 1}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Body: Question Flow OR Radar Result + Story Card */}
          {!showResult ? (
            <div className="p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold"
                  style={{
                    backgroundColor: track.softBg,
                    borderColor: track.borderHex,
                    color: track.accentHex,
                  }}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>
                    ข้อที่ {qIndex + 1}/3 · มิติ: {currentQ.axisLabel}
                  </span>
                </span>
                <span className="text-xs font-semibold text-[#57534E]">
                  แตะคำตอบเพื่อดูเฉลย 4 มิติทันที
                </span>
              </div>

              <h3 className="thai-exam-body mt-4 text-base font-semibold text-[#1C1917] sm:text-lg">
                {currentQ.question}
              </h3>

              {/* Choices */}
              <div className="mt-5 grid grid-cols-1 gap-2.5">
                {currentQ.choices.map((choice, idx) => {
                  const labels = ["ก", "ข", "ค", "ง"];
                  const isPicked = selectedChoice === idx;
                  const isRight = idx === currentQ.correctIndex;

                  let cardStyle =
                    "border-[#E7E2DA] bg-white hover:border-[#1C1917]/40 hover:bg-[#FAF8F5] text-[#1C1917]";
                  if (isAnswered) {
                    if (isRight) {
                      cardStyle =
                        "border-emerald-500 bg-emerald-50/80 text-emerald-950 font-semibold";
                    } else if (isPicked && !isRight) {
                      cardStyle =
                        "border-rose-400 bg-rose-50/80 text-rose-950";
                    } else {
                      cardStyle =
                        "border-[#E7E2DA] bg-white/70 text-[#78716C] opacity-75";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleChoose(idx)}
                      className={`flex min-h-[52px] w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                        isAnswered ? "cursor-default" : "cursor-pointer active:scale-[0.995]"
                      } ${cardStyle}`}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                          isAnswered && isRight
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : isAnswered && isPicked
                              ? "border-rose-600 bg-rose-600 text-white"
                              : "border-[#D6D3D1] bg-[#FAF8F5] text-[#1C1917]"
                        }`}
                      >
                        {labels[idx]}
                      </span>
                      <span className="thai-exam-body flex-1 text-sm sm:text-[15px]">
                        {choice}
                      </span>
                      {isAnswered && isRight && (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                      )}
                      {isAnswered && isPicked && !isRight && (
                        <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* 4-Dimension Instant Explanation Box */}
              {isAnswered && (
                <div className="mt-5 space-y-3 rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-4 sm:p-5">
                  <div className="flex items-center gap-2 font-prompt text-sm font-bold text-[#1C1917]">
                    {selectedChoice === currentQ.correctIndex ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span className="text-emerald-800">ตอบถูก! แม่นประเด็นมากครับ</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-4 w-4 text-rose-600" />
                        <span className="text-rose-800">
                          ติดกับดักจุดหลอก! เฉลยที่ถูกคือข้อ{" "}
                          {["ก", "ข", "ค", "ง"][currentQ.correctIndex]}
                        </span>
                      </>
                    )}
                  </div>

                  <p className="thai-exam-body text-sm text-[#1C1917]">
                    <strong className="font-bold">💡 เฉลยละเอียด: </strong>
                    {currentQ.whyCorrect}
                  </p>

                  <p className="thai-exam-body rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-950 sm:text-sm">
                    <strong className="font-bold">⚠️ จุดหลอกที่คนพลาดบ่อย: </strong>
                    {currentQ.trapWarning}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="text-xs font-medium text-[#57534E]">
                      📚 อ้างอิง: {currentQ.reference}
                    </span>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:brightness-95 active:scale-[0.98] cursor-pointer"
                      style={{ backgroundColor: track.accentHex }}
                    >
                      <span>{qIndex < 2 ? "ข้อถัดไป" : "ดูเรดาร์วิเคราะห์จุดอ่อน"}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Result + Weakness Radar + Shareable 9:16 Story Card */
            <div className="grid grid-cols-1 gap-6 p-5 sm:p-7 lg:grid-cols-12 lg:items-center">
              {/* Left: SVG Radar */}
              <div className="rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-5 lg:col-span-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#57534E]">
                    <Radar className="h-4 w-4" style={{ color: track.accentHex }} />
                    เรดาร์วิเคราะห์จุดอ่อน 3 มิติ
                  </span>
                  <span
                    className="score-num rounded-full px-2.5 py-0.5 text-xs font-extrabold text-white"
                    style={{ backgroundColor: track.accentHex }}
                  >
                    {score}/3 คะแนน
                  </span>
                </div>

                <div className="mt-2">
                  <WeaknessRadarSvg axes={radarAxes} accentHex={track.accentHex} />
                </div>

                <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
                  {radarAxes.map((ax) => (
                    <div
                      key={ax.label}
                      className={`rounded-xl border px-2 py-1.5 text-[11px] font-bold ${
                        ax.passed
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-rose-200 bg-rose-50 text-rose-800"
                      }`}
                    >
                      <div className="truncate">{ax.label}</div>
                      <div className="score-num mt-0.5">{ax.passed ? "ผ่าน ✓" : "ต้องอุด !"}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Verdict + Story Card Download + CTA */}
              <div className="space-y-4 lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-3 py-1 text-xs font-bold text-[#C2410C]">
                  <Award className="h-3.5 w-3.5" />
                  <span>{verdict.badge}</span>
                </div>

                <h3 className="font-prompt text-2xl font-bold text-[#1C1917]">
                  {verdict.title}
                </h3>

                <p className="thai-exam-body text-sm text-[#57534E] sm:text-[15px]">
                  {verdict.advice}
                </p>

                {weakestAxis && (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/70 p-3.5 text-sm text-rose-950">
                    <Flame className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <div>
                      <strong className="font-bold">จุดอ่อนที่ตรวจพบ:</strong>{" "}
                      {weakestAxis.fullLabel} — แนะนำลงซ้อมโหมดตีบอสจุดหลอกในสนามเต็มเพื่อปิดช่องโหว่นี้ก่อนวันสอบจริง
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadStoryCard}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#1C1917] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#292524] active:scale-[0.98] cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>บันทึกการ์ดแชร์สตอรี 9:16 (PNG)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShareScore}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#E7E2DA] bg-white px-4 py-2.5 text-sm font-bold text-[#1C1917] transition hover:bg-[#FAF8F5] active:scale-[0.98] cursor-pointer"
                  >
                    <Share2 className="h-4 w-4" />
                    <span>แชร์ผลคะแนน</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRetry}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-[#E7E2DA] bg-white px-3.5 py-2.5 text-sm font-bold text-[#57534E] transition hover:bg-[#FAF8F5] cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>ลองใหม่</span>
                  </button>
                </div>

                {shareFeedback && (
                  <p className="text-xs font-semibold text-emerald-700" role="status">
                    ✓ {shareFeedback}
                  </p>
                )}

                {/* Direct Bridge to Full Standalone Arena */}
                <div className="border-t border-[#E7E2DA] pt-4">
                  <a
                    href={track.fullArenaHref}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-95 sm:w-auto"
                    style={{ backgroundColor: track.accentHex }}
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{track.fullArenaLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
