// ทำเนียบผู้เตรียมสอบ KuruPro (ใบอนุญาตประกอบวิชาชีพครู คุรุสภา 5 มาตรฐาน) แบบสด (Live Leaderboard State — ดึงข้อมูลจริงจาก /api/kurupro/leaderboard)
// ไม่มีรายชื่อจำลอง (Zero Fake Bots): เริ่มต้นเฉพาะแถวของผู้ใช้งานปัจจุบัน แล้วเติมรายชื่อผู้สอบจริงจาก Supabase
// Dual-Tab V2: ทุกแถวมีทั้งสถิติความแม่นยำ (scoreRate/totalCorrect/streak) และแรงก์ดวล 1v1 (battleRp/Div 5→1)
const MOCK_LEADERBOARD = [
  {
    rank: 1,
    name: "ผู้เตรียมสอบวิชาครู (คุณเอง)",
    major: "หลักสูตร ป.บัณฑิต วิชาชีพครู",
    area: "รอบสอบปี 2570 (มุ่งคว้า B-License)",
    scoreRate: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    streak: 0,
    battleRp: 0,
    battleWins: 0,
    battleLosses: 0,
    battleDraws: 0,
    battleMatches: 0,
    battleWinStreak: 0,
    battleBestStreak: 0,
    battleDiv: 5,
    badge: "เริ่มต้นไต่อันดับสนามสอบ วิชาครู 5 มาตรฐาน",
    isVIP: false,
    isCurrentPlayer: true,
    avatar: "🎓"
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { MOCK_LEADERBOARD };
}
