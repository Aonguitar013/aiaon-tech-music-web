export interface KidsPlaylistTrack {
  id: string;
  code: string;
  titleTh: string;
  titleEn: string;
  tagTh: string;
  tagEn: string;
  durationLabel: string;
  cover: string;
  audioSrc: string;
  companionStoryTh: string;
  companionStoryEn: string;
  companionActivityTh: string;
  companionActivityEn: string;
  companionHref: string;
}

/**
 * Single Source of Truth (SSOT) for the 9-song real studio kids music playlist.
 * All audio files are 35-second Hook previews with smooth fade-in (1.8s) & fade-out (2.5s).
 * Edit here ONCE -> automatically updates /go, Mobile /, Desktop /, /edu, and /music-store.
 */
export const KIDS_PLAYLIST_TRACKS: KidsPlaylistTrack[] = [
  {
    id: "mus-ac02",
    code: "MUS-AC02",
    titleTh: "วางจอแล้วมาขยับตัว (ท่อนฮุค)",
    titleEn: "Screen-Free Move & Groove (Hook)",
    tagTh: "กิจกรรมไร้จอ • ขยับร่างกาย",
    tagEn: "Screen-Free Action Song",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-ac02.webp",
    audioSrc: "/audio/kids-preview/mus-ac02.mp3?v=hook",
    companionStoryTh: "นิทานวางจอมาขยับตัว (แก๊ง 6 แมว)",
    companionStoryEn: "Screen-Free Move & Groove Storybook",
    companionActivityTh: "ใบงานกิจกรรมไร้จอทำร่วมกับพ่อแม่ (BB01)",
    companionActivityEn: "Parent-Child Screen-Free Activity Kit (BB01)",
    companionHref: "/edu/bb01",
  },
  {
    id: "mus-rt01",
    code: "MUS-RT01",
    titleTh: "แปรงฟันชึกๆ ชั่กๆ (ท่อนฮุค)",
    titleEn: "Sparkly Toothbrushing Song (Hook)",
    tagTh: "กิจวัตรเช้า-ก่อนนอน • แก๊ง 6 แมว",
    tagEn: "Morning & Bedtime Routine • 6 Cats",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-rt01.webp",
    audioSrc: "/audio/kids-preview/mus-rt01.mp3?v=hook",
    companionStoryTh: "นิทานกิจวัตรแปรงฟัน & สุขอนามัย",
    companionStoryEn: "Toothbrushing & Hygiene Routine Story",
    companionActivityTh: "ตารางกิจวัตร & ใบงานติดดาวทำคู่พ่อแม่ (RT01)",
    companionActivityEn: "Daily Routine Chart & Sticker Kit (RT01)",
    companionHref: "/edu/rt01",
  },
  {
    id: "mus-ac01",
    code: "MUS-AC01",
    titleTh: "กลองหัวใจตึกตัก (ท่อนฮุค)",
    titleEn: "Heartbeat Drum Rhythm (Hook)",
    tagTh: "ดนตรี & จังหวะ • ข้าวต้ม",
    tagEn: "Music & Rhythm • KhaoTom",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-ac01.webp",
    audioSrc: "/audio/kids-preview/mus-ac01.mp3?v=hook",
    companionStoryTh: "นิทาน 2 ภาษา กลองหัวใจน้องข้าวต้ม (ST04)",
    companionStoryEn: "Bilingual Storybook: KhaoTom's Heartbeat Drum (ST04)",
    companionActivityTh: "ใบงานฝึกจังหวะ & กิจกรรมดนตรีครอบครัว",
    companionActivityEn: "Family Rhythm & Music Activity Sheets",
    companionHref: "/edu/st04",
  },
  {
    id: "mus-ef01",
    code: "MUS-EF01",
    titleTh: "ไปโรงเรียนไม่ร้องไห้ (ท่อนฮุค)",
    titleEn: "Brave First Day at School (Hook)",
    tagTh: "EF เปิดเทอม • น้องบ็อบ",
    tagEn: "Brave School Prep • Bob",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-ef01.webp",
    audioSrc: "/audio/kids-preview/mus-ef01.mp3?v=hook",
    companionStoryTh: "นิทาน 2 ภาษา น้องบ็อบไปโรงเรียน (ST05)",
    companionStoryEn: "Bilingual Storybook: Brave Bob's First Day (ST05)",
    companionActivityTh: "ใบงานเตรียมความพร้อมเปิดเทอมคู่พ่อแม่",
    companionActivityEn: "Parent-Child School Readiness Worksheets",
    companionHref: "/edu/st05",
  },
  {
    id: "mus-rt02",
    code: "MUS-RT02",
    titleTh: "ล้างมือฟองนุ่ม ปุ๊งๆ (ท่อนฮุค)",
    titleEn: "7-Step Happy Handwashing (Hook)",
    tagTh: "สุขอนามัยก่อนกินข้าว",
    tagEn: "Hygiene & Handwashing",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-rt02.webp",
    audioSrc: "/audio/kids-preview/mus-rt02.mp3?v=hook",
    companionStoryTh: "นิทาน 2 ภาษา ฟองสบู่ 7 ขั้น (ST02)",
    companionStoryEn: "Bilingual Storybook: 7-Step Soap Bubbles (ST02)",
    companionActivityTh: "โปสเตอร์ & ใบงานฝึกสุขอนามัยในบ้าน",
    companionActivityEn: "Home Hygiene Poster & Practice Sheets",
    companionHref: "/edu/st02",
  },
  {
    id: "mus-rt03",
    code: "MUS-RT03",
    titleTh: "เก็บของเล่นเข้ากล่อง (ท่อนฮุค)",
    titleEn: "Tidy Up Toys Together (Hook)",
    tagTh: "ฝึกวินัย & รับผิดชอบ",
    tagEn: "Clean-Up & Discipline",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-rt03.webp",
    audioSrc: "/audio/kids-preview/mus-rt03.mp3?v=hook",
    companionStoryTh: "นิทาน 2 ภาษา ภารกิจเก็บของเล่น (ST03)",
    companionStoryEn: "Bilingual Storybook: Toy Tidy-Up Mission (ST03)",
    companionActivityTh: "ใบงานฝึกวินัย & เกมจัดระเบียบคู่พ่อแม่",
    companionActivityEn: "Parent-Child Tidy-Up & Discipline Kit",
    companionHref: "/edu/st03",
  },
  {
    id: "mus-ef02",
    code: "MUS-EF02",
    titleTh: "นักสืบจิ๋วส่องหาสมาธิ (ท่อนฮุค)",
    titleEn: "Little Detective Focus Song (Hook)",
    tagTh: "EF สมาธิ ป.1 • แซลมอน",
    tagEn: "Grade 1 EF Focus • Salmon",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-ef02.webp",
    audioSrc: "/audio/kids-preview/mus-ef02.mp3?v=hook",
    companionStoryTh: "นิทาน 2 ภาษา นักสืบจิ๋วแซลมอน (ST06)",
    companionStoryEn: "Bilingual Storybook: Detective Salmon (ST06)",
    companionActivityTh: "ใบงานฝึกสมาธิ EF เตรียมพร้อมเข้า ป.1",
    companionActivityEn: "Grade 1 EF Focus & Logic Worksheets",
    companionHref: "/edu/st06",
  },
  {
    id: "mus-rt04",
    code: "MUS-RT04",
    titleTh: "ตื่นเช้าจัดกระเป๋าไปโรงเรียน (ท่อนฮุค)",
    titleEn: "Morning Backpack Ready (Hook)",
    tagTh: "กิจวัตรตอนเช้า • ทำเองได้",
    tagEn: "Morning Independence Routine",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-rt04.webp",
    audioSrc: "/audio/kids-preview/mus-rt04.mp3?v=hook",
    companionStoryTh: "ชุดนิทาน & กิจวัตรเช้าทำเองได้",
    companionStoryEn: "Morning Independence Story & Routine",
    companionActivityTh: "ใบงานฝึก EF วางแผน & จัดกระเป๋า (EF01)",
    companionActivityEn: "EF Planning & Morning Checklist Kit (EF01)",
    companionHref: "/edu/ef01",
  },
  {
    id: "mus-ed01",
    code: "MUS-ED01",
    titleTh: "สงกรานต์แสนดี (ท่อนฮุค)",
    titleEn: "Sweet Songkran Manners (Hook)",
    tagTh: "มารยาทไทย • น้องดำ & มามิ",
    tagEn: "Thai Manners & Family",
    durationLabel: "0:35",
    cover: "/audio/kids-preview/covers/mus-ed01.webp",
    audioSrc: "/audio/kids-preview/mus-ed01.mp3?v=hook",
    companionStoryTh: "นิทานสงกรานต์แสนดี & มารยาทไทย",
    companionStoryEn: "Sweet Songkran & Thai Manners Story",
    companionActivityTh: "ชุดใบงานเรียนรู้วัฒนธรรมคู่ผู้ปกครอง (SN01)",
    companionActivityEn: "Family Culture & Learning Sheets (SN01)",
    companionHref: "/edu/sn01",
  },
];
