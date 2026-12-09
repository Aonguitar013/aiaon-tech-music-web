// ทำเนียบนักเรียนเตรียมสอบเข้า ม.1 แบบสด (Live Leaderboard State — ดึงข้อมูลจริงจาก /api/m1pro/leaderboard)
// ไม่มีรายชื่อจำลอง (Zero Fake Bots): เริ่มต้นเฉพาะแถวของผู้ใช้งานปัจจุบัน แล้วเติมรายชื่อผู้สอบจริงจาก Supabase
const MOCK_LEADERBOARD = [
  {
    rank: 1,
    name: "นักเรียนเตรียมสอบ ม.1 (คุณเอง)",
    major: "ห้องเรียนพิเศษ Gifted (วิทย์-คณิต)",
    area: "เตรียมสอบเข้า ม.1 โรงเรียนดัง",
    scoreRate: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    streak: 1,
    badge: "เริ่มต้นซ้อมสอบเข้า ม.1",
    isVIP: false,
    isCurrentPlayer: true,
    avatar: "⭐"
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { MOCK_LEADERBOARD };
}
