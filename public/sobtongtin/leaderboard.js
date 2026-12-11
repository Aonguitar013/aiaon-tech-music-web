/* SobTongtin Dual-Tab Leaderboard Controller (Engine V2.5 — PDPA-Safe 0 PII) */
(function () {
  "use strict";

  const DIV_META = {
    5: { badge: "🥉", label: "D5 ผู้สมัครสอบท้องถิ่น", pill: "bg-amber-50 text-amber-800 border-amber-200" },
    4: { badge: "🥈", label: "D4 ว่าที่ข้าราชการ อปท.", pill: "bg-slate-100 text-slate-700 border-slate-300" },
    3: { badge: "🥇", label: "D3 นักปฏิบัติการท้องถิ่น", pill: "bg-yellow-50 text-yellow-800 border-yellow-300" },
    2: { badge: "💎", label: "D2 ชำนาญการท้องถิ่น", pill: "bg-purple-50 text-purple-800 border-purple-200" },
    1: { badge: "👑", label: "D1 ปลัด อปท. ระดับสูง", pill: "bg-amber-100 text-amber-900 border-amber-300" },
  };

  let allRows = [];
  let activeTab = "battle"; // "battle" | "accuracy"
  let isLoading = false;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function $(id) {
    return document.getElementById(id);
  }

  function getDivInfo(divNum) {
    return DIV_META[divNum] || DIV_META[5];
  }

  function updateTabButtons() {
    const btnBattle = $("lbTabBattle");
    const btnAcc = $("lbTabAccuracy");
    const activeCls = "bg-plum text-white shadow-sm border-plum";
    const idleCls = "bg-white text-muted border-slate-200 hover:bg-plumSoft hover:text-plum";

    if (btnBattle) {
      btnBattle.className =
        "flex-1 min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer " +
        (activeTab === "battle" ? activeCls : idleCls);
    }
    if (btnAcc) {
      btnAcc.className =
        "flex-1 min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer " +
        (activeTab === "accuracy" ? activeCls : idleCls);
    }
  }

  function getSortedList() {
    if (activeTab === "battle") {
      return allRows
        .filter(function (r) {
          return (r.battleMatches || 0) > 0 || (r.battleRp || 0) > 0;
        })
        .sort(function (a, b) {
          return (
            (b.battleRp || 0) - (a.battleRp || 0) ||
            (b.battleWins || 0) - (a.battleWins || 0) ||
            (b.scoreRate || 0) - (a.scoreRate || 0)
          );
        });
    }
    return allRows
      .filter(function (r) {
        return (r.totalAnswered || 0) > 0;
      })
      .sort(function (a, b) {
        return (
          (b.scoreRate || 0) - (a.scoreRate || 0) ||
          (b.totalCorrect || 0) - (a.totalCorrect || 0) ||
          (b.battleRp || 0) - (a.battleRp || 0)
        );
      });
  }

  function renderPodium(list) {
    const podiumEl = $("lbPodium");
    if (!podiumEl) return;
    const top3 = list.slice(0, 3);
    if (top3.length === 0) {
      podiumEl.innerHTML = "";
      return;
    }

    const medals = ["🥇", "🥈", "🥉"];
    const borders = ["border-amber-300 bg-amber-50/60", "border-slate-300 bg-slate-50/80", "border-orange-200 bg-orange-50/50"];

    podiumEl.innerHTML = top3
      .map(function (row, idx) {
        const divInfo = getDivInfo(row.battleDiv);
        const metricHtml =
          activeTab === "battle"
            ? '<div class="font-num text-lg font-extrabold text-plum">' +
              esc(row.battleRp) +
              ' <span class="text-xs font-bold">RP</span></div>' +
              '<div class="text-[11px] text-muted">ชนะ ' +
              esc(row.battleWins) +
              " / แพ้ " +
              esc(row.battleLosses) +
              "</div>"
            : '<div class="font-num text-lg font-extrabold text-plum">' +
              esc(row.scoreRate) +
              "%</div>" +
              '<div class="text-[11px] text-muted">ถูก ' +
              esc(row.totalCorrect) +
              "/" +
              esc(row.totalAnswered) +
              " ข้อ</div>";

        return (
          '<div class="rounded-2xl border p-3.5 text-center ' +
          borders[idx] +
          (row.isCurrentPlayer ? " ring-2 ring-plum" : "") +
          '">' +
          '<div class="text-xl mb-1">' +
          medals[idx] +
          "</div>" +
          '<div class="text-sm font-extrabold text-ink truncate">' +
          esc(row.name) +
          (row.isVIP ? ' <span class="text-amberGold">👑</span>' : "") +
          "</div>" +
          '<div class="text-[11px] text-muted truncate mb-2">' +
          esc(row.area) +
          "</div>" +
          '<div class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold mb-2 ' +
          divInfo.pill +
          '">' +
          divInfo.badge +
          " D" +
          esc(row.battleDiv) +
          "</div>" +
          metricHtml +
          "</div>"
        );
      })
      .join("");
  }

  function renderList(list) {
    const listEl = $("lbList");
    const emptyEl = $("lbEmpty");
    const stickyEl = $("lbStickyPlayer");
    if (!listEl) return;

    if (list.length === 0) {
      listEl.innerHTML = "";
      if (emptyEl) emptyEl.classList.remove("hidden");
      if (stickyEl) stickyEl.classList.add("hidden");
      return;
    }

    if (emptyEl) emptyEl.classList.add("hidden");

    listEl.innerHTML = list
      .slice(0, 50)
      .map(function (row, idx) {
        const rank = idx + 1;
        const divInfo = getDivInfo(row.battleDiv);
        const rightStat =
          activeTab === "battle"
            ? '<div class="text-right shrink-0">' +
              '<div class="font-num text-sm font-extrabold text-plum">' +
              esc(row.battleRp) +
              " RP</div>" +
              '<div class="text-[11px] text-muted">W' +
              esc(row.battleWins) +
              "-L" +
              esc(row.battleLosses) +
              "</div></div>"
            : '<div class="text-right shrink-0">' +
              '<div class="font-num text-sm font-extrabold text-plum">' +
              esc(row.scoreRate) +
              "%</div>" +
              '<div class="text-[11px] text-muted">' +
              esc(row.totalCorrect) +
              "/" +
              esc(row.totalAnswered) +
              " ข้อ</div></div>";

        return (
          '<div class="flex items-center gap-3 p-3 rounded-2xl border ' +
          (row.isCurrentPlayer
            ? "bg-plumSoft border-purple-300"
            : "bg-white border-slate-200") +
          '">' +
          '<div class="w-8 h-8 rounded-xl bg-slate-100 text-ink font-num text-xs font-extrabold flex items-center justify-center shrink-0">#' +
          rank +
          "</div>" +
          '<div class="min-w-0 flex-1">' +
          '<div class="flex items-center gap-1.5 flex-wrap">' +
          '<span class="text-sm font-bold text-ink truncate">' +
          esc(row.name) +
          "</span>" +
          (row.isVIP
            ? '<span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-goldSoft text-amber-900 border border-amber-300">PRO</span>'
            : "") +
          (row.isCurrentPlayer
            ? '<span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-plum text-white">คุณ</span>'
            : "") +
          "</div>" +
          '<div class="text-[11px] text-muted truncate">' +
          esc(row.major) +
          " • " +
          esc(row.area) +
          " • " +
          divInfo.badge +
          " D" +
          esc(row.battleDiv) +
          (row.streak > 0 ? " • 🔥" + esc(row.streak) + " วัน" : "") +
          "</div></div>" +
          rightStat +
          "</div>"
        );
      })
      .join("");

    if (stickyEl) {
      const meIdx = list.findIndex(function (r) {
        return r.isCurrentPlayer;
      });
      if (meIdx >= 0) {
        const me = list[meIdx];
        const divInfo = getDivInfo(me.battleDiv);
        stickyEl.classList.remove("hidden");
        stickyEl.innerHTML =
          '<div class="flex items-center justify-between gap-3">' +
          '<div class="min-w-0">' +
          '<div class="text-[11px] font-bold text-plum">อันดับของคุณในกระดานนี้: #' +
          (meIdx + 1) +
          "</div>" +
          '<div class="text-sm font-extrabold text-ink truncate">' +
          esc(me.name) +
          " • " +
          divInfo.badge +
          " " +
          esc(me.battleTitle || divInfo.label) +
          "</div></div>" +
          '<div class="text-right shrink-0 font-num font-extrabold text-plum text-sm">' +
          (activeTab === "battle"
            ? esc(me.battleRp) + " RP"
            : esc(me.scoreRate) + "%") +
          "</div></div>";
      } else {
        stickyEl.classList.add("hidden");
      }
    }
  }

  function render() {
    updateTabButtons();
    const list = getSortedList();
    renderPodium(list);
    renderList(list);
  }

  async function load(force) {
    if (isLoading && !force) return;
    isLoading = true;
    const statusEl = $("lbStatus");
    if (statusEl) statusEl.textContent = "กำลังโหลดทำเนียบผู้สอบท้องถิ่น...";

    try {
      const res = await fetch("/api/sobtongtin/leaderboard", {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      allRows = Array.isArray(data.data) ? data.data : [];
      if (statusEl) {
        statusEl.textContent =
          "อัปเดตสด • ผู้เข้าแข่งขัน " + allRows.length + " คน (PDPA-Safe)";
      }
      render();
    } catch (_err) {
      // Offline / Demo fallback
      allRows = [
        {
          publicId: "demo1",
          name: "ว่าที่ปลัดนนท์ (Demo)",
          major: "ประเภทวิชาการ (ปริญญาตรี)",
          area: "ภาคกลาง เขต 1",
          scoreRate: 88.5,
          totalCorrect: 88,
          totalAnswered: 100,
          streak: 14,
          battleRp: 720,
          battleWins: 18,
          battleLosses: 3,
          battleMatches: 21,
          battleDiv: 1,
          battleTitle: "ปลัด อปท. ระดับสูง",
          isVIP: true,
          isCurrentPlayer: false,
        },
        {
          publicId: "demo2",
          name: "มิ้นท์ นิติกร อปท. (Demo)",
          major: "ประเภทวิชาการ (ปริญญาตรี)",
          area: "ภาคใต้ เขต 1",
          scoreRate: 82.0,
          totalCorrect: 41,
          totalAnswered: 50,
          streak: 7,
          battleRp: 480,
          battleWins: 12,
          battleLosses: 4,
          battleMatches: 16,
          battleDiv: 2,
          battleTitle: "ชำนาญการท้องถิ่น",
          isVIP: true,
          isCurrentPlayer: false,
        },
        {
          publicId: "demo3",
          name: "ต้นกล้า อบต. (Demo)",
          major: "ประเภททั่วไป (ปวช./ปวส.)",
          area: "ภาคตะวันออกเฉียงเหนือ เขต 1",
          scoreRate: 74.0,
          totalCorrect: 37,
          totalAnswered: 50,
          streak: 3,
          battleRp: 290,
          battleWins: 8,
          battleLosses: 5,
          battleMatches: 13,
          battleDiv: 3,
          battleTitle: "นักปฏิบัติการท้องถิ่น",
          isVIP: false,
          isCurrentPlayer: false,
        },
      ];
      if (statusEl) {
        statusEl.textContent = "โหมดจำลอง (Offline Demo) • เชื่อมต่อเซิร์ฟเวอร์เพื่อดูอันดับจริง";
      }
      render();
    } finally {
      isLoading = false;
    }
  }

  function setTab(tab) {
    activeTab = tab === "accuracy" ? "accuracy" : "battle";
    render();
  }

  window.SobTongtinLeaderboard = {
    ready: true,
    load: load,
    setTab: setTab,
  };
})();
