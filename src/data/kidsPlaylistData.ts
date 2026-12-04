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
  companionStoryHookTh: string;
  companionStoryHookEn: string;
  companionStoryCover: string;
  companionActivityTh: string;
  companionActivityEn: string;
  companionWorksheetPreview: string;
  companionFreebiePdfTh: string;
  companionFreebiePdfEn: string;
  companionHref: string;
}

/**
 * Single Source of Truth (SSOT) for the 9-song real studio kids music playlist
 * + paired Bilingual Storybooks + paired Parent-Child Freebie PDFs.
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
    companionStoryHookTh:
      "“วางจอลงก่อน พักสายตานิดนึง... ชูมือขึ้นฟ้า ยืดเส้นซ้ายขวา มาเล่นด้วยกันนะ!”",
    companionStoryHookEn:
      "“Put the screen down, rest your eyes... stretch up high and play together!”",
    companionStoryCover: "/edu/bb01/mockup-01-cover.webp",
    companionActivityTh: "ใบงานกิจกรรมไร้จอทำร่วมกับพ่อแม่ (BB01)",
    companionActivityEn: "Parent-Child Screen-Free Activity Kit (BB01)",
    companionWorksheetPreview: "/edu/bb01/mockup-02-kit.webp",
    companionFreebiePdfTh: "/edu/bb01/EDU-BB01_Freebie_5Pages_TH.pdf",
    companionFreebiePdfEn: "/edu/bb01/EDU-BB01_Freebie_5Pages_EN.pdf",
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
    companionStoryHookTh:
      "“แปรงขึ้น แปรงลง ชึกๆ ชั่กๆ... ไล่เจ้าแมงฟันให้หนีไกล ยิ้มฟันขาววิ้งวับ!”",
    companionStoryHookEn:
      "“Brush up, brush down, swish and shine... bright white smiles every morning!”",
    companionStoryCover: "/edu/rt01/mockup-01-cover.webp",
    companionActivityTh: "ตารางกิจวัตร & ใบงานติดดาวทำคู่พ่อแม่ (RT01)",
    companionActivityEn: "Daily Routine Chart & Sticker Kit (RT01)",
    companionWorksheetPreview: "/edu/rt01/mockup-02-kit.webp",
    companionFreebiePdfTh: "/edu/rt01/EDU-RT01_Freebie_5Pages_TH.pdf",
    companionFreebiePdfEn: "/edu/rt01/EDU-RT01_Freebie_5Pages_EN.pdf",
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
    companionStoryHookTh:
      "“เอามือแตะอก ตึกตัก ตึกตัก... ตบมือแปะๆ หยุดนิ่งเป็นรูปปั้น สมาธิดีจัง!”",
    companionStoryHookEn:
      "“Feel your heartbeat thump-thump... clap along and freeze like a statue!”",
    companionStoryCover: "/edu/st04/01_cover.webp",
    companionActivityTh: "ใบงานฝึกจังหวะ & กิจกรรมดนตรีครอบครัว",
    companionActivityEn: "Family Rhythm & Music Activity Sheets",
    companionWorksheetPreview: "/edu/mu01/mockup-02-chapters.webp",
    companionFreebiePdfTh: "/edu/st04/EDU-ST04_Freebie_5Pages_TH.pdf",
    companionFreebiePdfEn: "/edu/st04/EDU-ST04_Freebie_5Pages_EN.pdf",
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
    companionStoryHookTh:
      "“กอดแม่แน่นๆ โบกมือบ๊ายบาย... ก้าวหนึ่งยิ้มกว้าง สวัสดีคุณครู วันนี้ไม่ร้องไห้เลย!”",
    companionStoryHookEn:
      "“Big hug for Mom, wave goodbye... step in with a smile, brave and happy!”",
    companionStoryCover: "/edu/st05/01_cover.webp",
    companionActivityTh: "ใบงานเตรียมความพร้อมเปิดเทอมคู่พ่อแม่",
    companionActivityEn: "Parent-Child School Readiness Worksheets",
    companionWorksheetPreview: "/edu/ef01/mockup-02-missions.webp",
    companionFreebiePdfTh: "/edu/st05/EDU-ST05_Freebie_5Pages_TH.pdf",
    companionFreebiePdfEn: "/edu/st05/EDU-ST05_Freebie_5Pages_EN.pdf",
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
    companionStoryHookTh:
      "“ถูฝ่ามือ ปุ๊งๆ ฟองนุ่มจัง... ถูหลังมือ ถูนิ้วโป้ง หมุนวนข้อมือ สะอาดวิ้งวับ!”",
    companionStoryHookEn:
      "“Rub your palms with fluffy bubbles... clean hands ready before every meal!”",
    companionStoryCover: "/edu/st02/01_cover.webp",
    companionActivityTh: "โปสเตอร์ & ใบงานฝึกสุขอนามัยในบ้าน",
    companionActivityEn: "Home Hygiene Poster & Practice Sheets",
    companionWorksheetPreview: "/edu/rt01/mockup-03-color-bw.webp",
    companionFreebiePdfTh: "/edu/st02/EDU-ST02_Freebie_5Pages_TH.pdf",
    companionFreebiePdfEn: "/edu/st02/EDU-ST02_Freebie_5Pages_EN.pdf",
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
    companionStoryHookTh:
      "“เก็บ เก็บ เก็บ ใส่กล่องไวๆ... หยิบชิ้นเล็ก ชิ้นใหญ่ ของเล่นยิ้มวิ้งวับกลับบ้านแล้ว!”",
    companionStoryHookEn:
      "“Tidy up, put toys away... big and small, every toy goes safely home!”",
    companionStoryCover: "/edu/st03/01_cover.webp",
    companionActivityTh: "ใบงานฝึกวินัย & เกมจัดระเบียบคู่พ่อแม่",
    companionActivityEn: "Parent-Child Tidy-Up & Discipline Kit",
    companionWorksheetPreview: "/edu/ac01/mockup-02-chapters.webp",
    companionFreebiePdfTh: "/edu/st03/EDU-ST03_Freebie_5Pages_TH.pdf",
    companionFreebiePdfEn: "/edu/st03/EDU-ST03_Freebie_5Pages_EN.pdf",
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
    companionStoryHookTh:
      "“หยุด หายใจ แล้วส่องมองดู... สมาธิจิ๋วหนูทำได้ดี ไม่ยอมแพ้ ลองใหม่อีกที!”",
    companionStoryHookEn:
      "“Stop, breathe, and look closely... little detective focus helps us solve it!”",
    companionStoryCover: "/edu/st06/01_cover.webp",
    companionActivityTh: "ใบงานฝึกสมาธิ EF เตรียมพร้อมเข้า ป.1",
    companionActivityEn: "Grade 1 EF Focus & Logic Worksheets",
    companionWorksheetPreview: "/edu/ef01/mockup-05-flatlay.webp",
    companionFreebiePdfTh: "/edu/st06/EDU-ST06_Freebie_5Pages_TH.pdf",
    companionFreebiePdfEn: "/edu/st06/EDU-ST06_Freebie_5Pages_EN.pdf",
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
    companionStoryHookTh:
      "“ตื่นเช้าจัดกระเป๋า เราทำเองได้... สมุดดินสอ ขวดน้ำครบไม่ลืม รูดซิปพร้อมไปโรงเรียน!”",
    companionStoryHookEn:
      "“Pack my backpack all by myself... books, bottle, zip it up, ready for school!”",
    companionStoryCover: "/edu/ef01/mockup-01-cover.webp",
    companionActivityTh: "ใบงานฝึก EF วางแผน & จัดกระเป๋า (EF01)",
    companionActivityEn: "EF Planning & Morning Checklist Kit (EF01)",
    companionWorksheetPreview: "/edu/ef01/mockup-02-missions.webp",
    companionFreebiePdfTh: "/edu/ef01/EDU-EF01_Freebie_5Pages_TH.pdf",
    companionFreebiePdfEn: "/edu/ef01/EDU-EF01_Freebie_5Pages_EN.pdf",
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
    companionStoryHookTh:
      "“สงกรานต์แสนดี เด็กดีมีมารยาท... ขออนุญาตก่อนประพรมเบาๆ สุขใจทั้งบ้าน!”",
    companionStoryHookEn:
      "“Kind Songkran manners... polite greetings and gentle splashes for the whole family!”",
    companionStoryCover: "/edu/sn01/mockup-01-cover.webp",
    companionActivityTh: "ชุดใบงานเรียนรู้วัฒนธรรมคู่ผู้ปกครอง (SN01)",
    companionActivityEn: "Family Culture & Learning Sheets (SN01)",
    companionWorksheetPreview: "/edu/sn01/mockup-02-domains.webp",
    companionFreebiePdfTh: "/edu/sn01/EDU-SN01_Freebie_5Pages_TH.pdf",
    companionFreebiePdfEn: "/edu/sn01/EDU-SN01_Freebie_5Pages_EN.pdf",
    companionHref: "/edu/sn01",
  },
];
