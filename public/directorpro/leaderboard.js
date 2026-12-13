// ทำเนียบผู้เตรียมสอบ DirectorPro (ผู้บริหารสถานศึกษา รอง ผอ./ผอ. สพฐ.) แบบสด (Live Leaderboard State — ดึงข้อมูลจริงจาก /api/directorpro/leaderboard)
// ไม่มีรายชื่อจำลอง (Zero Fake Bots): เริ่มต้นเฉพาะแถวของผู้ใช้งานปัจจุบัน แล้วเติมรายชื่อผู้สอบจริงจาก Supabase
// Dual-Tab V2: ทุกแถวมีทั้งสถิติความแม่นยำ (scoreRate/totalCorrect/streak) และแรงก์ดวล 1v1 (battleRp/Div 5→1)
const MOCK_LEADERBOARD = [
  {
    rank: 1,
    name: "ผู้เตรียมสอบผู้บริหารสถานศึกษา (คุณเอง)",
    major: "รองผู้อำนวยการสถานศึกษา (สพป./สพม.)",
    area: "ภาคกลางและกรุงเทพมหานคร",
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
    badge: "เริ่มต้นไต่อันดับสนามสอบผู้บริหาร สพฐ.",
    isVIP: false,
    isCurrentPlayer: true,
    avatar: "🏛️"
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { MOCK_LEADERBOARD };
}
