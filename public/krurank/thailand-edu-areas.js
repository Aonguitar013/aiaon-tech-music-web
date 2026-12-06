// Official Thailand OBEC Education Service Areas (62 สพม. + 183 สพป. = 245 เขต, 77 จังหวัด) & ก.ค.ศ. Majors
(function (global) {
  const KRURANK_MAJORS = [
    { value: "เอกปฐมวัย", label: "🧸 เอกปฐมวัย" },
    { value: "เอกประถมศึกษา", label: "🧑‍🏫 เอกการประถมศึกษา" },
    { value: "เอกภาษาไทย", label: "📖 เอกภาษาไทย" },
    { value: "เอกคณิตศาสตร์", label: "📐 เอกคณิตศาสตร์" },
    { value: "เอกภาษาอังกฤษ", label: "🇬🇧 เอกภาษาอังกฤษ" },
    { value: "เอกวิทยาศาสตร์", label: "🔬 เอกวิทยาศาสตร์ทั่วไป" },
    { value: "เอกฟิสิกส์", label: "⚛️ เอกฟิสิกส์" },
    { value: "เอกเคมี", label: "🧪 เอกเคมี" },
    { value: "เอกชีววิทยา", label: "🧬 เอกชีววิทยา" },
    { value: "เอกสังคมศึกษา", label: "🏛️ เอกสังคมศึกษา" },
    { value: "เอกคอมพิวเตอร์", label: "💻 เอกคอมพิวเตอร์" },
    { value: "เอกพลศึกษา", label: "🏃 เอกพลศึกษา / สุขศึกษา" },
    { value: "เอกศิลปศึกษา", label: "🎨 เอกศิลปศึกษา / ทัศนศิลป์" },
    { value: "เอกดนตรีสากล", label: "🎵 เอกดนตรีสากล" },
    { value: "เอกดนตรีไทย", label: "🪕 เอกดนตรีไทย" },
    { value: "เอกนาฏศิลป์", label: "💃 เอกนาฏศิลป์" },
    { value: "เอกการงานอาชีพ", label: "🛠️ เอกการงานอาชีพ / เกษตร / คหกรรม" },
    { value: "เอกแนะแนว", label: "🧭 เอกจิตวิทยาและการแนะแนว" },
    { value: "เอกการศึกษาพิเศษ", label: "💙 เอกการศึกษาพิเศษ" },
    { value: "เอกภาษาจีน", label: "🀄 เอกภาษาจีน" },
    { value: "เอกภาษาญี่ปุ่น", label: "🇯🇵 เอกภาษาญี่ปุ่น / ภาษาต่างประเทศอื่น" },
    { value: "เอกวัดผลการศึกษา", label: "📊 เอกวัดผล / เทคโนโลยีการศึกษา" },
    { value: "เอกอุตสาหกรรมศิลป์", label: "⚙️ เอกอุตสาหกรรมศิลป์ / ช่างอุตสาหกรรม" },
    { value: "เอกอื่นๆ", label: "📚 วิชาเอกอื่นๆ" }
  ];

  // 77 Provinces sorted in Thai alphabetical order (ก-ฮ)
  // spm: Official 62 สพม. (MOE Announcement 28 Jan 2021)
  // spp: Official 183 สพป. counts per province
  const KRURANK_THAILAND_PROVINCES = [
    { province: "กรุงเทพมหานคร", spm: ["สพม.กรุงเทพมหานคร เขต 1", "สพม.กรุงเทพมหานคร เขต 2"], spp: 1 },
    { province: "กระบี่", spm: ["สพม.ตรัง กระบี่"], spp: 1 },
    { province: "กาญจนบุรี", spm: ["สพม.กาญจนบุรี"], spp: 4 },
    { province: "กาฬสินธุ์", spm: ["สพม.กาฬสินธุ์"], spp: 3 },
    { province: "กำแพงเพชร", spm: ["สพม.กำแพงเพชร"], spp: 2 },
    { province: "ขอนแก่น", spm: ["สพม.ขอนแก่น"], spp: 5 },
    { province: "จันทบุรี", spm: ["สพม.จันทบุรี ตราด"], spp: 2 },
    { province: "ฉะเชิงเทรา", spm: ["สพม.ฉะเชิงเทรา"], spp: 2 },
    { province: "ชลบุรี", spm: ["สพม.ชลบุรี ระยอง"], spp: 3 },
    { province: "ชัยนาท", spm: ["สพม.อุทัยธานี ชัยนาท"], spp: 1 },
    { province: "ชัยภูมิ", spm: ["สพม.ชัยภูมิ"], spp: 3 },
    { province: "ชุมพร", spm: ["สพม.สุราษฎร์ธานี ชุมพร"], spp: 2 },
    { province: "เชียงราย", spm: ["สพม.เชียงราย"], spp: 4 },
    { province: "เชียงใหม่", spm: ["สพม.เชียงใหม่"], spp: 6 },
    { province: "ตรัง", spm: ["สพม.ตรัง กระบี่"], spp: 2 },
    { province: "ตราด", spm: ["สพม.จันทบุรี ตราด"], spp: 1 },
    { province: "ตาก", spm: ["สพม.ตาก"], spp: 2 },
    { province: "นครนายก", spm: ["สพม.ปราจีนบุรี นครนายก"], spp: 1 },
    { province: "นครปฐม", spm: ["สพม.นครปฐม"], spp: 2 },
    { province: "นครพนม", spm: ["สพม.นครพนม"], spp: 2 },
    { province: "นครราชสีมา", spm: ["สพม.นครราชสีมา"], spp: 7 },
    { province: "นครศรีธรรมราช", spm: ["สพม.นครศรีธรรมราช"], spp: 4 },
    { province: "นครสวรรค์", spm: ["สพม.นครสวรรค์"], spp: 3 },
    { province: "นนทบุรี", spm: ["สพม.นนทบุรี"], spp: 2 },
    { province: "นราธิวาส", spm: ["สพม.นราธิวาส"], spp: 3 },
    { province: "น่าน", spm: ["สพม.น่าน"], spp: 2 },
    { province: "บึงกาฬ", spm: ["สพม.บึงกาฬ"], spp: 1 },
    { province: "บุรีรัมย์", spm: ["สพม.บุรีรัมย์"], spp: 4 },
    { province: "ปทุมธานี", spm: ["สพม.ปทุมธานี"], spp: 2 },
    { province: "ประจวบคีรีขันธ์", spm: ["สพม.ประจวบคีรีขันธ์"], spp: 2 },
    { province: "ปราจีนบุรี", spm: ["สพม.ปราจีนบุรี นครนายก"], spp: 2 },
    { province: "ปัตตานี", spm: ["สพม.ปัตตานี"], spp: 3 },
    { province: "พระนครศรีอยุธยา", spm: ["สพม.พระนครศรีอยุธยา"], spp: 2 },
    { province: "พะเยา", spm: ["สพม.พะเยา"], spp: 2 },
    { province: "พังงา", spm: ["สพม.พังงา ภูเก็ต ระนอง"], spp: 1 },
    { province: "พัทลุง", spm: ["สพม.พัทลุง"], spp: 2 },
    { province: "พิจิตร", spm: ["สพม.พิจิตร"], spp: 2 },
    { province: "พิษณุโลก", spm: ["สพม.พิษณุโลก อุตรดิตถ์"], spp: 3 },
    { province: "เพชรบุรี", spm: ["สพม.เพชรบุรี"], spp: 2 },
    { province: "เพชรบูรณ์", spm: ["สพม.เพชรบูรณ์"], spp: 3 },
    { province: "แพร่", spm: ["สพม.แพร่"], spp: 2 },
    { province: "ภูเก็ต", spm: ["สพม.พังงา ภูเก็ต ระนอง"], spp: 1 },
    { province: "มหาสารคาม", spm: ["สพม.มหาสารคาม"], spp: 3 },
    { province: "มุกดาหาร", spm: ["สพม.มุกดาหาร"], spp: 1 },
    { province: "แม่ฮ่องสอน", spm: ["สพม.แม่ฮ่องสอน"], spp: 2 },
    { province: "ยโสธร", spm: ["สพม.ศรีสะเกษ ยโสธร"], spp: 2 },
    { province: "ยะลา", spm: ["สพม.ยะลา"], spp: 3 },
    { province: "ร้อยเอ็ด", spm: ["สพม.ร้อยเอ็ด"], spp: 3 },
    { province: "ระนอง", spm: ["สพม.พังงา ภูเก็ต ระนอง"], spp: 1 },
    { province: "ระยอง", spm: ["สพม.ชลบุรี ระยอง"], spp: 2 },
    { province: "ราชบุรี", spm: ["สพม.ราชบุรี"], spp: 2 },
    { province: "ลพบุรี", spm: ["สพม.ลพบุรี"], spp: 2 },
    { province: "ลำปาง", spm: ["สพม.ลำปาง ลำพูน"], spp: 3 },
    { province: "ลำพูน", spm: ["สพม.ลำปาง ลำพูน"], spp: 2 },
    { province: "เลย", spm: ["สพม.เลย หนองบัวลำภู"], spp: 3 },
    { province: "ศรีสะเกษ", spm: ["สพม.ศรีสะเกษ ยโสธร"], spp: 4 },
    { province: "สกลนคร", spm: ["สพม.สกลนคร"], spp: 3 },
    { province: "สงขลา", spm: ["สพม.สงขลา สตูล"], spp: 3 },
    { province: "สตูล", spm: ["สพม.สงขลา สตูล"], spp: 1 },
    { province: "สมุทรปราการ", spm: ["สพม.สมุทรปราการ"], spp: 2 },
    { province: "สมุทรสงคราม", spm: ["สพม.สมุทรสาคร สมุทรสงคราม"], spp: 1 },
    { province: "สมุทรสาคร", spm: ["สพม.สมุทรสาคร สมุทรสงคราม"], spp: 1 },
    { province: "สระแก้ว", spm: ["สพม.สระแก้ว"], spp: 2 },
    { province: "สระบุรี", spm: ["สพม.สระบุรี"], spp: 2 },
    { province: "สิงห์บุรี", spm: ["สพม.สิงห์บุรี อ่างทอง"], spp: 1 },
    { province: "สุโขทัย", spm: ["สพม.สุโขทัย"], spp: 2 },
    { province: "สุพรรณบุรี", spm: ["สพม.สุพรรณบุรี"], spp: 3 },
    { province: "สุราษฎร์ธานี", spm: ["สพม.สุราษฎร์ธานี ชุมพร"], spp: 3 },
    { province: "สุรินทร์", spm: ["สพม.สุรินทร์"], spp: 3 },
    { province: "หนองคาย", spm: ["สพม.หนองคาย"], spp: 2 },
    { province: "หนองบัวลำภู", spm: ["สพม.เลย หนองบัวลำภู"], spp: 2 },
    { province: "อ่างทอง", spm: ["สพม.สิงห์บุรี อ่างทอง"], spp: 1 },
    { province: "อำนาจเจริญ", spm: ["สพม.อุบลราชธานี อำนาจเจริญ"], spp: 1 },
    { province: "อุดรธานี", spm: ["สพม.อุดรธานี"], spp: 4 },
    { province: "อุตรดิตถ์", spm: ["สพม.พิษณุโลก อุตรดิตถ์"], spp: 2 },
    { province: "อุทัยธานี", spm: ["สพม.อุทัยธานี ชัยนาท"], spp: 2 },
    { province: "อุบลราชธานี", spm: ["สพม.อุบลราชธานี อำนาจเจริญ"], spp: 5 }
  ];

  const KRURANK_OTHER_AGENCIES = [
    "สังกัด กทม. (สำนักการศึกษา)",
    "สังกัด อปท. (เทศบาล / อบจ. / อบต.)",
    "สังกัด สอศ. (อาชีวศึกษา)",
    "สังกัด สศศ. (การศึกษาพิเศษ / สงเคราะห์)",
    "สังกัด สช. / เอกชน / อื่นๆ"
  ];

  function getSppOptionsForProvince(provinceName) {
    const rec = KRURANK_THAILAND_PROVINCES.find((p) => p.province === provinceName);
    if (!rec) return [];
    if (rec.spp <= 1) return [`สพป.${rec.province}`];
    const list = [];
    for (let i = 1; i <= rec.spp; i++) {
      list.push(`สพป.${rec.province} เขต ${i}`);
    }
    return list;
  }

  function getSpmOptionsForProvince(provinceName) {
    const rec = KRURANK_THAILAND_PROVINCES.find((p) => p.province === provinceName);
    return rec ? rec.spm.slice() : [];
  }

  function parseAreaToSelection(areaStr) {
    const raw = String(areaStr || "").trim();
    if (!raw) {
      return { agency: "spm", province: "สงขลา", area: "สพม.สงขลา สตูล" };
    }
    if (KRURANK_OTHER_AGENCIES.includes(raw)) {
      return { agency: "other", province: "กรุงเทพมหานคร", area: raw };
    }
    if (raw.startsWith("สพป.")) {
      for (const rec of KRURANK_THAILAND_PROVINCES) {
        const opts = getSppOptionsForProvince(rec.province);
        if (opts.includes(raw)) {
          return { agency: "spp", province: rec.province, area: raw };
        }
        if (raw.includes(rec.province)) {
          return { agency: "spp", province: rec.province, area: opts[0] };
        }
      }
      return { agency: "spp", province: "สงขลา", area: "สพป.สงขลา เขต 1" };
    }
    if (raw.startsWith("สพม.")) {
      for (const rec of KRURANK_THAILAND_PROVINCES) {
        if (rec.spm.includes(raw)) {
          return { agency: "spm", province: rec.province, area: raw };
        }
      }
      for (const rec of KRURANK_THAILAND_PROVINCES) {
        if (raw.includes(rec.province)) {
          return { agency: "spm", province: rec.province, area: rec.spm[0] };
        }
      }
    }
    // Fallback if legacy free-text contains province name
    for (const rec of KRURANK_THAILAND_PROVINCES) {
      if (raw.includes(rec.province)) {
        return { agency: "spm", province: rec.province, area: rec.spm[0] };
      }
    }
    return { agency: "spm", province: "สงขลา", area: "สพม.สงขลา สตูล" };
  }

  global.KRURANK_EDU_AREAS = {
    MAJORS: KRURANK_MAJORS,
    PROVINCES: KRURANK_THAILAND_PROVINCES,
    OTHER_AGENCIES: KRURANK_OTHER_AGENCIES,
    getSppOptionsForProvince,
    getSpmOptionsForProvince,
    parseAreaToSelection
  };
})(typeof window !== "undefined" ? window : globalThis);
