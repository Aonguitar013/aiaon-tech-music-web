import "server-only";
import type { OmrQuestion } from "./omrDemoExam";

/**
 * Server-only question bank & answer keys (NEVER shipped to client JS bundle).
 * Passcode & Teacher PIN can be rotated anytime via Vercel Environment Variables:
 *   - EXAM_ROOM_CODE       : Single active passcode (e.g. "YW301", default "MUS302")
 *   - EXAM_ROOM_CODES      : Optional per-classroom map (e.g. "ม.3/1:3019,ม.3/2:3025")
 *   - EXAM_LOCKED          : Set "true" to close the exam room completely between classes
 *   - EXAM_TEACHER_PIN     : Teacher unlock PIN when student hits 3/3 Focus Guard strikes (default "1234")
 */
export const SERVER_OMR_QUESTIONS: OmrQuestion[] = [
  // =========================================================================
  // ตอนที่ 1: องค์ประกอบดนตรีสากล (Music Autopsy — 10 ข้อ)
  // =========================================================================
  {
    id: "Q01",
    topic: "ตอนที่ 1 • องค์ประกอบดนตรี",
    prompt:
      "หากเพลงป๊อปบัลลาดเศร้าๆ มีความเร็ว 70 BPM แต่เพลงแดนซ์ EDM มีความเร็ว 128 BPM ค่า BPM ที่แตกต่างกันนี้สะท้อนองค์ประกอบดนตรีด้านใด?",
    choices: [
      { id: "c1", text: "จังหวะและความเร็ว (Rhythm / Tempo)" },
      { id: "c2", text: "สีสันของเสียง (Timbre)" },
      { id: "c3", text: "เสียงประสาน (Harmony)" },
      { id: "c4", text: "พื้นผิวของเสียง (Texture)" },
    ],
    correctChoiceId: "c1",
    explanation:
      "BPM (Beats Per Minute) คือหน่วยวัดความเร็วของจังหวะ (Tempo) ใน 1 นาที ยิ่งเลขมากเพลงยิ่งเร็ว",
  },
  {
    id: "Q02",
    topic: "ตอนที่ 1 • องค์ประกอบดนตรี",
    prompt:
      "เสียงของกีตาร์เบสที่ทุ้มลึก กับเสียงของขลุ่ยฟลูตที่แหลมใส แตกต่างกันอย่างชัดเจนในองค์ประกอบดนตรีด้านใดมากที่สุด?",
    choices: [
      { id: "c1", text: "ความยาวของเพลง (Form)" },
      { id: "c2", text: "ระดับเสียง (Pitch)" },
      { id: "c3", text: "ความเร็วของเพลง (Tempo)" },
      { id: "c4", text: "การซ้ำท่อน (Repeat)" },
    ],
    correctChoiceId: "c2",
    explanation:
      "Pitch คือระดับเสียงสูง-ต่ำ (ความถี่ของเสียง) โดยเบสอยู่ในย่านความถี่ต่ำ ส่วนฟลูตอยู่ในย่านความถี่สูง",
  },
  {
    id: "Q03",
    topic: "ตอนที่ 1 • องค์ประกอบดนตรี",
    prompt:
      'เมื่อเราได้ยินเพลงฮิตแล้วสามารถ "ฮัมตาม" หรือผิวปากตามแนวนำของเพลงได้ทันที เรากำลังจดจำองค์ประกอบใดของบทเพลง?',
    choices: [
      { id: "c1", text: "จังหวะกลอง (Beat)" },
      { id: "c2", text: "ความดัง-เบา (Dynamics)" },
      { id: "c3", text: "ทำนอง (Melody)" },
      { id: "c4", text: "พื้นผิวของเสียง (Texture)" },
    ],
    correctChoiceId: "c3",
    explanation:
      "Melody (ทำนอง) คือการเรียงร้อยระดับเสียงสูง-ต่ำและสั้น-ยาวต่อกันจนกลายเป็นแนวหลักที่ผู้ฟังฮัมตามได้",
  },
  {
    id: "Q04",
    topic: "ตอนที่ 1 • องค์ประกอบดนตรี",
    prompt:
      "การดีดคอร์ดกีตาร์หรือกดคอร์ดเปียโนตั้งแต่ 2–3 เสียงขึ้นไปพร้อมกัน เพื่อช่วยเสริมอารมณ์เพลงให้สดใสหรือเศร้า ตรงกับองค์ประกอบใด?",
    choices: [
      { id: "c1", text: "จังหวะ (Rhythm)" },
      { id: "c2", text: "สีสันเสียง (Timbre)" },
      { id: "c3", text: "ความดัง-เบา (Dynamics)" },
      { id: "c4", text: "เสียงประสาน (Harmony)" },
    ],
    correctChoiceId: "c4",
    explanation:
      "Harmony คือการบรรเลงหรือขับร้องเสียงตั้งแต่ 2 เสียงขึ้นไปพร้อมกัน เช่น คอร์ด Major (สดใส) หรือ Minor (เศร้า)",
  },
  {
    id: "Q05",
    topic: "ตอนที่ 1 • องค์ประกอบดนตรี",
    prompt:
      "โปรดิวเซอร์ออกแบบให้ท่อน Verse ร้องด้วยน้ำเสียงแผ่วเบา (p) แล้วเร่งพลังเสียงให้ดังกระหึ่ม (f) ในท่อน Chorus เทคนิคนี้คือการใช้องค์ประกอบใด?",
    choices: [
      { id: "c1", text: "ความดัง-เบา (Dynamics)" },
      { id: "c2", text: "ระดับเสียง (Pitch)" },
      { id: "c3", text: "พื้นผิวเสียง (Texture)" },
      { id: "c4", text: "ความเร็ว (Tempo)" },
    ],
    correctChoiceId: "c1",
    explanation:
      "Dynamics คือการควบคุมความดัง-เบาของเสียง (เช่น p = Piano/เบา, f = Forte/ดัง) เพื่อสร้างมิติอารมณ์ให้เพลงไม่แบนราบ",
  },
  {
    id: "Q06",
    topic: "ตอนที่ 1 • องค์ประกอบดนตรี",
    prompt:
      "แม้เปียโนและกีตาร์โปร่งจะเล่นโน้ตตัวเดียวกัน (เช่น โน้ต C) ที่ความดังเท่ากัน แต่หูของเรายังแยกออกได้ทันทีว่าเป็นคนละเครื่องดนตรี เป็นเพราะองค์ประกอบใด?",
    choices: [
      { id: "c1", text: "จังหวะ (Rhythm)" },
      { id: "c2", text: "สีสันของเสียง (Timbre / Tone Color)" },
      { id: "c3", text: "เสียงประสาน (Harmony)" },
      { id: "c4", text: "โครงสร้างเพลง (Form)" },
    ],
    correctChoiceId: "c2",
    explanation:
      "Timbre (สีสันของเสียง) คือเอกลักษณ์เฉพาะตัวของแหล่งกำเนิดเสียงแต่ละชนิด ทำให้เราแยกเสียงเครื่องดนตรีและเสียงนักร้องแต่ละคนออก",
  },
  {
    id: "Q07",
    topic: "ตอนที่ 1 • องค์ประกอบดนตรี",
    prompt:
      "นักร้องเดี่ยวยืนร้องเพลงชาติไทยสดๆ กลางสนามโดยไม่มีเสียงดนตรีหรือเสียงประสานใดๆ คลอเลย ลักษณะพื้นผิวของเสียง (Texture) แบบนี้เรียกว่าอะไร?",
    choices: [
      { id: "c1", text: "Polyphonic Texture" },
      { id: "c2", text: "Homophonic Texture" },
      { id: "c3", text: "Monophonic Texture" },
      { id: "c4", text: "Symphonic Texture" },
    ],
    correctChoiceId: "c3",
    explanation:
      "Monophonic (Mono = หนึ่ง) คือพื้นผิวเสียงที่มีแนวทำนองเดียวโดดๆ ไม่มีเสียงคอร์ดหรือแนวอื่นมาคลอ",
  },
  {
    id: "Q08",
    topic: "ตอนที่ 1 • องค์ประกอบดนตรี",
    prompt:
      "การแสดงโฟล์กซองที่มีนักร้อง 1 คนร้องแนวทำนองหลัก และมีเพื่อนอีก 1 คนดีดคอร์ดกีตาร์คลอตาม เป็นลักษณะพื้นผิวของเสียง (Texture) แบบใด?",
    choices: [
      { id: "c1", text: "Monophonic Texture" },
      { id: "c2", text: "Polyphonic Texture" },
      { id: "c3", text: "Electronic Texture" },
      { id: "c4", text: "Homophonic Texture" },
    ],
    correctChoiceId: "c4",
    explanation:
      "Homophonic คือพื้นผิวเสียงที่มีทำนองหลัก 1 แนวเด่นชัด โดยมีเสียงคอร์ด/ดนตรีคลอประสาน เป็นรูปแบบที่พบมากที่สุดในเพลงป๊อป",
  },
  {
    id: "Q09",
    topic: "ตอนที่ 1 • องค์ประกอบดนตรี",
    prompt:
      "บทเพลงที่มีแนวทำนองอิสระตั้งแต่ 2 แนวขึ้นไปบรรเลงหรือร้องสอดประสานโต้ตอบกันพร้อมๆ กัน โดยทุกแนวมีความสำคัญเท่าเทียมกัน เรียกว่าพื้นผิวเสียงแบบใด?",
    choices: [
      { id: "c1", text: "Polyphonic Texture" },
      { id: "c2", text: "Monophonic Texture" },
      { id: "c3", text: "Homophonic Texture" },
      { id: "c4", text: "Solo Texture" },
    ],
    correctChoiceId: "c1",
    explanation:
      "Polyphonic (Poly = หลาย) คือพื้นผิวเสียงที่มีหลายทำนองอิสระเดินคู่ขนานและสอดประสานกันพร้อมๆ กัน",
  },
  {
    id: "Q10",
    topic: "ตอนที่ 1 • องค์ประกอบดนตรี",
    prompt:
      "จากการทดลองแยกแทร็กดนตรี (Music Autopsy) ในแอป Moises หากนักเรียนกดปิดเสียง (Mute) แทร็ก Drums และ Bass พร้อมกัน สิ่งใดจะหายไปจากเพลงมากที่สุด?",
    choices: [
      { id: "c1", text: "เนื้อร้องและความหมายของเพลง" },
      { id: "c2", text: "ชีพจรจังหวะ (Groove) และฐานความหนักแน่นในย่านเสียงต่ำ" },
      { id: "c3", text: "ทำนองหลักของนักร้องนำ" },
      { id: "c4", text: "ชื่อเพลงและท่อนจบ" },
    ],
    correctChoiceId: "c2",
    explanation:
      "Drums และ Bass คือกลุ่มเครื่องให้จังหวะ (Rhythm Section) ที่เป็นกระดูกสันหลังและชีพจรหลักของบทเพลง",
  },

  // =========================================================================
  // ตอนที่ 2: โครงสร้างของบทเพลง (Song Form Lab — 10 ข้อ)
  // =========================================================================
  {
    id: "Q11",
    topic: "ตอนที่ 2 • โครงสร้างบทเพลง",
    prompt:
      "เหตุใดเพลงป๊อปยุคสตรีมมิ่งและ TikTok ในปัจจุบันจึงนิยมออกแบบท่อน Intro ให้สั้นลง (เหลือเพียง 2–4 บาร์) หรือเข้าเสียงร้องทันที?",
    choices: [
      { id: "c1", text: "เพราะเครื่องดนตรีสมัยใหม่เล่นท่อนยาวไม่ได้" },
      { id: "c2", text: "เพราะกฎของแอปห้ามมีดนตรีนำเกิน 3 วินาที" },
      { id: "c3", text: "เพื่อดึงดูดความสนใจผู้ฟังได้ทันที ป้องกันคนฟังกดปัดข้ามเพลง" },
      { id: "c4", text: "เพราะเพลงยุคใหม่ไม่นิยมมีท่อน Chorus" },
    ],
    correctChoiceId: "c3",
    explanation:
      "ผู้ฟังยุคสตรีมมิ่งตัดสินใจฟังต่อหรือกดข้ามภายในไม่กี่วินาทีแรก Intro จึงมักสั้นกระชับเพื่อดึงความสนใจทันที",
  },
  {
    id: "Q12",
    topic: "ตอนที่ 2 • โครงสร้างบทเพลง",
    prompt:
      'ข้อใดเปรียบเทียบความสัมพันธ์ระหว่างท่อน "Verse 1" และ "Verse 2" ในเพลงป๊อปมาตรฐานได้ถูกต้องที่สุด?',
    choices: [
      { id: "c1", text: "ต้องใช้เนื้อร้องเดิมซ้ำกันทุกคำห้ามเปลี่ยน" },
      { id: "c2", text: "Verse 2 จะไม่มีเสียงร้อง มีแต่เสียงกลอง" },
      { id: "c3", text: "Verse 1 ต้องดังกว่าท่อน Chorus เสมอ" },
      {
        id: "c4",
        text: "โครงทำนองและคอร์ดคล้ายเดิม แต่เปลี่ยนเนื้อร้องเพื่อเล่าเรื่องต่อ และมักเติมดนตรีให้แน่นขึ้น",
      },
    ],
    correctChoiceId: "c4",
    explanation:
      "Verse 2 ใช้โครงทำนองเดิมเพื่อความคุ้นหู แต่เปลี่ยนเนื้อร้องเพื่อขยายเรื่องราว และมักเพิ่มเครื่องดนตรีให้ Energy สูงขึ้นกว่า Verse 1",
  },
  {
    id: "Q13",
    topic: "ตอนที่ 2 • โครงสร้างบทเพลง",
    prompt:
      "ขณะฟังเพลงหนึ่ง นักเรียนสังเกตว่าช่วงรอยต่อก่อนเข้าท่อนฮุค มีการรัวกลองสแนร์และคอร์ดไต่ระดับขึ้นเรื่อยๆ เพื่อบิ้วอารมณ์ ช่วงดังกล่าวคือท่อนใด?",
    choices: [
      { id: "c1", text: "Pre-Chorus" },
      { id: "c2", text: "Outro" },
      { id: "c3", text: "Verse 1" },
      { id: "c4", text: "Intro" },
    ],
    correctChoiceId: "c1",
    explanation:
      "Pre-Chorus ทำหน้าที่สร้างแรงส่งและความตึงเครียด (Tension) เพื่อยกอารมณ์ก่อนระเบิดเข้าสู่ท่อน Chorus",
  },
  {
    id: "Q14",
    topic: "ตอนที่ 2 • โครงสร้างบทเพลง",
    prompt: 'คำว่า "ท่อนฮุค (Hook)" ในวงการแต่งเพลงหมายถึงสิ่งใดมากที่สุด?',
    choices: [
      { id: "c1", text: "เสียงดนตรีช่วงจบเพลงที่ค่อยๆ เบาลง" },
      {
        id: "c2",
        text: "ประโยคทำนองหรือคำร้องที่ติดหูและจดจำง่ายที่สุด มักเป็นหัวใจของท่อน Chorus",
      },
      { id: "c3", text: "ท่อนพูดคุยของศิลปินก่อนเริ่มเพลง" },
      { id: "c4", text: "จังหวะกลองเปล่าๆ ที่ไม่มีเสียงร้อง" },
    ],
    correctChoiceId: "c2",
    explanation:
      "Hook (ตะขอเกี่ยวหู) คือประโยคดนตรีหรือเนื้อร้องที่จำง่ายและติดหูที่สุด มักวางเป็นจุดขายหลักในท่อน Chorus",
  },
  {
    id: "Q15",
    topic: "ตอนที่ 2 • โครงสร้างบทเพลง",
    prompt:
      "หากนักเรียนกำลังแต่งเพลงใน GarageBand แล้วรู้สึกว่าเพลงวนซ้ำเดิมจนน่าเบื่อ หลังจบ Chorus รอบที่ 2 ควรแทรกท่อนใดเพื่อเปลี่ยนคอร์ดและอารมณ์ให้สดใหม่?",
    choices: [
      { id: "c1", text: "Intro" },
      { id: "c2", text: "Outro" },
      { id: "c3", text: "Bridge" },
      { id: "c4", text: "Fade Out" },
    ],
    correctChoiceId: "c3",
    explanation:
      "Bridge (สะพานเชื่อม) ช่วยเปลี่ยนทางเดินคอร์ดและมุมมองเนื้อหาเพื่อพักหูผู้ฟัง ก่อนส่งกลับเข้า Final Chorus อย่างทรงพลัง",
  },
  {
    id: "Q16",
    topic: "ตอนที่ 2 • โครงสร้างบทเพลง",
    prompt:
      "ในเพลงร็อกหรือป๊อป ช่วงคั่นกลางเพลงที่หยุดเสียงร้องไว้ชั่วคราว แล้วเปิดพื้นที่ให้กีตาร์ไฟฟ้าหรือเปียโนบรรเลงเมโลดี้เด่นๆ โชว์ฝีมือ เรียกว่าท่อนใด?",
    choices: [
      { id: "c1", text: "Verse" },
      { id: "c2", text: "Pre-Chorus" },
      { id: "c3", text: "Outro" },
      { id: "c4", text: "Instrumental Solo (โซโล่)" },
    ],
    correctChoiceId: "c4",
    explanation:
      "Instrumental Solo คือท่อนโชว์การบรรเลงเดี่ยวของเครื่องดนตรีโดยไม่มีเสียงร้อง เพื่อเพิ่มสีสันและจุดพีคทางดนตรี",
  },
  {
    id: "Q17",
    topic: "ตอนที่ 2 • โครงสร้างบทเพลง",
    prompt:
      'หากเปรียบเทียบกราฟพลังงาน (Energy Curve) ของเพลงป๊อปมาตรฐาน ข้อใดเรียงลำดับระดับพลังงานจาก "ต่ำ → กลาง (บิ้วอารมณ์) → พีคสูงสุด" ได้ถูกต้อง?',
    choices: [
      { id: "c1", text: "Verse → Pre-Chorus → Chorus" },
      { id: "c2", text: "Chorus → Verse → Outro" },
      { id: "c3", text: "Outro → Intro → Verse" },
      { id: "c4", text: "Chorus → Pre-Chorus → Intro" },
    ],
    correctChoiceId: "c1",
    explanation:
      "เพลงป๊อปมาตรฐานจะปูเรื่องแบบนุ่มๆ ใน Verse → ยกระดับแรงส่งใน Pre-Chorus → ปล่อยพลังงานพีคสุดใน Chorus",
  },
  {
    id: "Q18",
    topic: "ตอนที่ 2 • โครงสร้างบทเพลง",
    prompt:
      'ในดนตรีแนว EDM ท่อน "Breakdown" ที่ตัดจังหวะกลองหนักๆ ออกให้เหลือเสียงสังเคราะห์นุ่มๆ เพื่อพักหูผู้ฟัง มีหน้าที่คล้ายท่อนใดในเพลงป๊อปมากที่สุด?',
    choices: [
      { id: "c1", text: "Chorus" },
      { id: "c2", text: "Bridge" },
      { id: "c3", text: "Pre-Chorus" },
      { id: "c4", text: "Hook" },
    ],
    correctChoiceId: "c2",
    explanation:
      "Breakdown ในเพลง EDM ช่วยดรอปอารมณ์พักหูและสร้างความแตกต่างก่อนบิ้วเข้า Drop รอบใหม่ คล้ายบทบาทของ Bridge ในเพลงป๊อป",
  },
  {
    id: "Q19",
    topic: "ตอนที่ 2 • โครงสร้างบทเพลง",
    prompt:
      "เทคนิคการจบเพลงในท่อน Outro ที่ค่อยๆ ลดระดับความดังของเสียงดนตรีลงทีละน้อยจนเงียบสนิท เรียกว่าอะไร?",
    choices: [
      { id: "c1", text: "Build-Up" },
      { id: "c2", text: "Drop" },
      { id: "c3", text: "Fade Out" },
      { id: "c4", text: "Solo" },
    ],
    correctChoiceId: "c3",
    explanation:
      "Fade Out คือเทคนิคการค่อยๆ หรี่ระดับเสียงในท่อน Outro ให้จางหายไปอย่างนุ่มนวล",
  },
  {
    id: "Q20",
    topic: "ตอนที่ 2 • โครงสร้างบทเพลง",
    prompt:
      'เมื่อนักเรียนอ่านใบคอร์ดเพลงไทยทั่วไป แล้วพบเครื่องหมายดอกจัน (*) กำกับไว้หน้าท่อน Pre-Chorus และท้ายท่อนโซโล่เขียนคำสั่งว่า "ซ้ำ (*)" หมายความว่าอย่างไร?',
    choices: [
      { id: "c1", text: "ให้ข้ามท่อนนั้นไปโดยไม่ต้องเล่น" },
      { id: "c2", text: "ให้หยุดเล่นและจบเพลงทันที" },
      { id: "c3", text: "ให้เล่นเฉพาะเสียงกลองเท่านั้น" },
      {
        id: "c4",
        text: "ให้ย้อนกลับไปร้องและเล่นซ้ำตั้งแต่ท่อนที่ติดเครื่องหมายดอกจัน (*)",
      },
    ],
    correctChoiceId: "c4",
    explanation:
      "ในใบคอร์ดเพลงไทย เครื่องหมาย (*) ใช้ระบุจุดเริ่มต้นของการเล่นวนซ้ำ เมื่อเจอคำสั่ง ซ้ำ (*) ให้กระโดดย้อนไปเริ่มเล่นตรงจุด (*) ทันที",
  },
];

/**
 * Validates room passcode on the server.
 * Supports:
 * 1) EXAM_LOCKED="true" -> closes exam room completely
 * 2) EXAM_ROOM_CODES="ม.3/1:3019,ม.3/2:3025" -> per-classroom passcodes
 * 3) EXAM_ROOM_CODE="YW302" -> single active passcode (defaults to "MUS302")
 */
export function verifyExamPasscode(
  inputCode: string,
  classroom: string
): { allowed: boolean; error?: string } {
  if (process.env.EXAM_LOCKED?.trim().toLowerCase() === "true") {
    return {
      allowed: false,
      error: "ขณะนี้ครูยังปิดห้องสอบอยู่ กรุณารอสัญญาณเปิดสอบจากครูผู้สอนในคาบเรียน",
    };
  }

  const normalizedInput = inputCode.trim().toUpperCase();
  if (!normalizedInput) {
    return {
      allowed: false,
      error: "กรุณากรอกรหัสเข้าห้องสอบที่ครูแจ้งหน้าห้อง",
    };
  }

  // Optional per-classroom passcodes: e.g. "ม.3/1:3019,ม.3/2:3025"
  const perRoomRaw = process.env.EXAM_ROOM_CODES?.trim();
  if (perRoomRaw) {
    const map: Record<string, string> = {};
    perRoomRaw.split(",").forEach((pair) => {
      const [room, code] = pair.split(":").map((s) => s?.trim());
      if (room && code) {
        map[room] = code.toUpperCase();
      }
    });
    if (map[classroom]) {
      if (normalizedInput === map[classroom]) {
        return { allowed: true };
      }
      return {
        allowed: false,
        error: `รหัสเข้าห้องสอบของห้อง ${classroom} ไม่ถูกต้อง กรุณาตรวจสอบรหัสจากครูผู้สอน`,
      };
    }
  }

  const expectedCode = (process.env.EXAM_ROOM_CODE?.trim() || "MUS302").toUpperCase();
  if (normalizedInput !== expectedCode) {
    return {
      allowed: false,
      error: "รหัสเข้าห้องสอบไม่ถูกต้อง กรุณารอรหัสจากครูผู้สอนหน้าห้อง",
    };
  }

  return { allowed: true };
}

export function verifyTeacherUnlockPin(inputPin: string): boolean {
  const expectedPin = process.env.EXAM_TEACHER_PIN?.trim() || "1234";
  return inputPin.trim() === expectedPin;
}
