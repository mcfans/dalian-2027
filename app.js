(() => {
  // 1. Live countdown to arrival (2026-12-30 23:20 CST) -> New Year (2027-01-01 00:00 CST)
  const DEPARTURE_TS = new Date("2026-12-30T23:20:00+08:00").getTime();
  const NEW_YEAR_TS = new Date("2027-01-01T00:00:00+08:00").getTime();
  const END_TS = new Date("2027-01-03T23:59:59+08:00").getTime();

  const elTitle = document.getElementById("cdTitle");
  const elStatus = document.getElementById("cdStatus");
  const elD = document.getElementById("cdDays");
  const elH = document.getElementById("cdHours");
  const elM = document.getElementById("cdMins");
  const elS = document.getElementById("cdSecs");

  const pad = (n) => String(Math.max(0, Math.floor(n))).padStart(2, "0");

  function updateCountdown() {
    const now = Date.now();
    let target = DEPARTURE_TS;

    if (now < DEPARTURE_TS) {
      elTitle.textContent = "距离 12月30日 23:20 抵达大连";
      elStatus.textContent = "行前筹备中";
    } else if (now < NEW_YEAR_TS) {
      target = NEW_YEAR_TS;
      elTitle.textContent = "距离 2027 跨年零点";
      elStatus.textContent = "已在大连 🎉";
    } else if (now <= END_TS) {
      elTitle.textContent = "2027 新年快乐！";
      elStatus.textContent = "大连度假进行中";
      elD.textContent = "20";
      elH.textContent = "27";
      elM.textContent = "01";
      elS.textContent = "01";
      return;
    } else {
      elTitle.textContent = "2027 大连跨年回忆";
      elStatus.textContent = "旅程已圆满结束";
      elD.textContent = "00";
      elH.textContent = "00";
      elM.textContent = "00";
      elS.textContent = "00";
      return;
    }

    const diff = Math.max(0, target - now);
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    elD.textContent = String(days);
    elH.textContent = pad(hours);
    elM.textContent = pad(mins);
    elS.textContent = pad(secs);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 2. Day tabs & Single/All view switcher
  const dayTabs = document.querySelectorAll("#dayTabs .day-tab");
  const dayPanels = document.querySelectorAll(".day-panel");
  const viewBtns = document.querySelectorAll(".day-view-toggle button");
  let currentDay = "day0";
  let viewMode = "single";

  function renderDays() {
    dayTabs.forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.day === currentDay);
    });
    dayPanels.forEach((panel) => {
      if (viewMode === "all") {
        panel.classList.remove("hidden");
      } else {
        panel.classList.toggle("hidden", panel.dataset.day !== currentDay);
      }
    });
  }

  dayTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      currentDay = tab.dataset.day;
      if (viewMode === "all") {
        const target = document.querySelector(`.day-panel[data-day="${currentDay}"]`);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      renderDays();
    });
  });

  viewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      viewMode = btn.dataset.view;
      viewBtns.forEach((b) => b.classList.toggle("active", b === btn));
      renderDays();
    });
  });

  // 3. Day 3 Plan A / Plan B toggle
  const subBtns = document.querySelectorAll("#day3Switch button");
  const subPlans = document.querySelectorAll(".sub-plan");
  subBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.sub;
      subBtns.forEach((b) => b.classList.toggle("active", b === btn));
      subPlans.forEach((p) => p.classList.toggle("hidden", p.dataset.sub !== target));
    });
  });

  // 4. Food filter chips
  const filterChips = document.querySelectorAll("#foodFilters .filter-chip");
  const foodCards = document.querySelectorAll("#foodGrid .food-card");
  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const cat = chip.dataset.cat;
      filterChips.forEach((c) => c.classList.toggle("active", c === chip));
      foodCards.forEach((card) => {
        card.classList.toggle("hidden", cat !== "all" && card.dataset.cat !== cat);
      });
    });
  });

  // 5. Persistent Checklist (localStorage)
  const STORAGE_KEY = "dalian_2027_checklist_v1";
  const checkboxes = document.querySelectorAll('.check-item input[type="checkbox"]');
  const progressText = document.getElementById("progressText");
  const progressFill = document.getElementById("progressFill");

  let savedState = {};
  try {
    savedState = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch (_) {
    savedState = {};
  }

  function updateProgress() {
    let checked = 0;
    checkboxes.forEach((box) => {
      const parent = box.closest(".check-item");
      if (box.checked) {
        checked += 1;
        parent.classList.add("checked");
      } else {
        parent.classList.remove("checked");
      }
    });
    const total = checkboxes.length;
    const pct = total ? Math.round((checked / total) * 100) : 0;
    progressText.textContent = `${checked} / ${total} 已完成`;
    progressFill.style.width = `${pct}%`;
  }

  checkboxes.forEach((box) => {
    const id = box.dataset.id;
    if (savedState[id]) box.checked = true;
    box.addEventListener("change", () => {
      savedState[id] = box.checked;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(savedState));
      } catch (_) {}
      updateProgress();
    });
  });
  updateProgress();

  // 6. Scroll spy for sticky desktop & mobile navs
  const sections = ["overview", "hotel", "itinerary", "fireworks", "bathhouse", "food", "prep"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const allNavLinks = document.querySelectorAll(".sticky-nav a, .mobile-bar a");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          allNavLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-25% 0px -65% 0px" }
  );
  sections.forEach((sec) => observer.observe(sec));

  // 7. Copy plain-text itinerary summary
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  const PLAIN_SUMMARY = [
    "【大连跨年 4 晚 3 整天行程｜2026.12.30 23:20到 — 2027.01.03 早班机回】",
    "住宿首选：中山广场—友好广场—青泥洼桥（地铁2/5号线核心，备选港湾广场）",
    "",
    "• 12/30(三 23:20到)：地铁已停运，直接正规网约车进市区酒店入住（备注00:00晚到留房），点热乎外卖早点睡",
    "• 12/31(四·跨年)：星海广场喂海鸥 → 银沙滩/莲花山拍大桥 → 喜鼎海胆水饺或海味当家蒸海鲜 → 菱角湾 & 渔人码头 16:30 日落 → 品海楼/君霖私房菜/6886总店 → 跨年主场（东关街冷焰火 / 梭鱼湾派对 / 星海东港倒计时三选一）",
    "• 01/01(五·元旦)：睡懒觉 → 10:50 港东五街看大船 → 东港/东方水城 → 杉木豪华海胆饭或喜鼎东港 → 中山广场 + 201 老电车 + 白日东关街（顺路水仙拉面）→ 老道海鲜烧烤/君霖私房菜（需订座）+ 元旦 19:30/20:30 灯光秀",
    "• 01/02(六·收官解乏)：上午马栏子农贸市场现开海胆买干货寄冷链 + 温暖室内馆（自然博物馆/大连博物馆/熊洞街，无动物表演）→ 6886总店/老姬焖子/小平岛日丰园/活海肠火锅 → 15:00–21:00 漫·汤泉/青水瓦台/蔷萝花潭 泡澡搓澡炫水果彻底解乏，21:00 回酒店打包早睡",
    "• 01/03(日·早班机)：清晨退房预约网约车 20–25 分钟直奔周水子机场返程（地铁 2 号线往机场首班约 05:42）",
    "",
    "本地人美食彩蛋：活海肠套筷子上火锅烫几秒最绝（别夹容易掉锅变老）；12 月中旬盯紧「大连本地宝」跨年最终官宣；防风羽绒+帽围手+防滑鞋+手机暖宝宝必带！"
  ].join("\n");

  const copyBtn = document.getElementById("copySummaryBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(PLAIN_SUMMARY);
        showToast("已复制纯文字版行程，可直接发群里 ✨");
      } catch (_) {
        const ta = document.createElement("textarea");
        ta.value = PLAIN_SUMMARY;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        showToast("已复制纯文字版行程 ✨");
      }
    });
  }
})();
