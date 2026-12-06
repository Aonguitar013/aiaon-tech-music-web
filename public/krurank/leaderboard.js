// ทำเนียบว่าที่ครูผู้ช่วยแบบสด (Live Leaderboard State — ดึงข้อมูลจริงจาก /api/krurank/leaderboard)
// ไม่มีรายชื่อจำลอง (Zero Fake Bots): เริ่มต้นเฉพาะแถวของผู้ใช้งานปัจจุบัน แล้วเติมรายชื่อผู้สอบจริงจาก Supabase
const MOCK_LEADERBOARD = [
  {
    rank: 1,
    name: "คุณครู (คุณเอง)",
    major: "เอกดนตรีสากล",
    area: "สพม.สงขลา สตูล",
    scoreRate: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    streak: 1,
    badge: "เริ่มต้นไต่อันดับครูผู้ช่วย",
    isVIP: false,
    isCurrentPlayer: true,
    avatar: "⭐"
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { MOCK_LEADERBOARD };
}
