// ทำเนียบว่าที่นายสิบตำรวจแบบสด (Live Leaderboard State — ดึงข้อมูลจริงจาก /api/policepro/leaderboard)
// ไม่มีรายชื่อจำลอง (Zero Fake Bots): เริ่มต้นเฉพาะแถวของผู้ใช้งานปัจจุบัน แล้วเติมรายชื่อผู้สอบจริงจาก Supabase
const MOCK_LEADERBOARD = [
  {
    rank: 1,
    name: "ว่าที่นายสิบตำรวจ (คุณเอง)",
    major: "สายปราบปราม",
    area: "สอบนายสิบตำรวจ (นสต.)",
    scoreRate: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    streak: 1,
    badge: "เริ่มต้นซ้อมสอบ นสต.",
    isVIP: false,
    isCurrentPlayer: true,
    avatar: "🛡️"
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { MOCK_LEADERBOARD };
}
