// kiln-gacha.js - 1200°C 柴窯升溫開盲盒與窯溫釉色實驗室
(function () {
  const POTS = [
    { id: "ash", name: "柴灰青瓷茶碗", color: "#6c8c82", desc: "高溫柴灰自然落釉，呈現溫潤灰綠色澤。" },
    { id: "rust", name: "鐵鏽斑陶杯", color: "#8c4a32", desc: "含鐵胎土在窯火中析出深褐色斑紋，手感厚實。" },
    { id: "amber", name: "琥珀流釉小壺", color: "#c27d38", desc: "受熱熔融的琥珀色釉藥沿壺身緩緩流淌。" },
    { id: "ivory", name: "胚土米白點心盤", color: "#dfd3c3", desc: "保留原始陶土的樸素質感，最適合盛裝客家米食。" },
    { id: "cobalt", name: "釉藍對杯", color: "#2f5d7c", desc: "沉靜的藍色釉彩，襯托熱茶湯色格外迷人。" },
    { id: "charcoal", name: "窯變黑曜花器", color: "#36312e", desc: "火痕與煙燻交織的深色器身，插上一枝綠葉就很有氣質。" }
  ];

  const LAB_DATA = {
    "800": {
      title: "800°C 素燒階段",
      text: "去除陶土中殘餘水分並固定形狀。此時器物仍具吸水性、質地偏粉霧，適合用來彩繪或準備上釉。"
    },
    "1050": {
      title: "1050°C 低溫釉燒",
      text: "釉藥開始熔融並附著在表面，色彩活潑明亮，常見於裝飾性陶藝與彩繪作品。"
    },
    "1200": {
      title: "1200°C 高溫柴燒",
      text: "坯體完全瓷化、堅硬不滲水。柴火灰燼與熱流在器表留下獨一無二的自然火痕，這就是柴燒最迷人的地方！"
    }
  };

  const STORAGE_KEY = "wugu_kiln_collection_v1";
  let temp = 20;
  let heatTimer = null;
  let collected = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

  const tempEl = document.getElementById("kiln-temp");
  const statusEl = document.getElementById("kiln-status");
  const barEl = document.getElementById("temp-bar");
  const heatBtn = document.getElementById("heat-btn");
  const openBtn = document.getElementById("open-kiln-btn");
  const countEl = document.getElementById("collection-count");
  const gridEl = document.getElementById("collection-grid");
  const gachaModal = document.getElementById("gacha-modal");
  const gachaBody = document.getElementById("gacha-modal-body");
  const labOutput = document.getElementById("lab-output");

  function renderCollection() {
    if (!gridEl || !countEl) return;
    countEl.textContent = String(collected.length);
    gridEl.innerHTML = POTS.map((pot) => {
      const unlocked = collected.includes(pot.id);
      return `
        <div class="pot-tile ${unlocked ? "" : "locked"}">
          <div class="pot-dot" style="background:${unlocked ? pot.color : "#bfb4a3"}"></div>
          <strong>${unlocked ? pot.name : "尚未解鎖"}</strong>
        </div>
      `;
    }).join("");
  }

  function updateKilnUI() {
    if (!tempEl || !barEl || !statusEl || !openBtn) return;
    tempEl.textContent = `${temp}°C`;
    const pct = Math.min(100, Math.round((temp / 1200) * 100));
    barEl.style.width = `${Math.max(2, pct)}%`;

    if (temp >= 1200) {
      statusEl.textContent = "已達出窯溫度！";
      openBtn.disabled = false;
    } else if (temp > 500) {
      statusEl.textContent = "窯火旺燒中…";
      openBtn.disabled = true;
    } else if (temp > 20) {
      statusEl.textContent = "預熱升溫中";
      openBtn.disabled = true;
    } else {
      statusEl.textContent = "待點火";
      openBtn.disabled = true;
    }
  }

  function addHeat(amount) {
    temp = Math.min(1200, temp + amount);
    updateKilnUI();
  }

  function startHolding() {
    if (heatTimer) clearInterval(heatTimer);
    addHeat(90);
    heatTimer = setInterval(() => {
      addHeat(110);
      if (temp >= 1200) {
        clearInterval(heatTimer);
        heatTimer = null;
      }
    }, 120);
  }

  function stopHolding() {
    if (heatTimer) {
      clearInterval(heatTimer);
      heatTimer = null;
    }
  }

  if (heatBtn) {
    heatBtn.addEventListener("pointerdown", startHolding);
    heatBtn.addEventListener("pointerup", stopHolding);
    heatBtn.addEventListener("pointerleave", stopHolding);
    heatBtn.addEventListener("click", () => addHeat(120));
  }

  if (openBtn) {
    openBtn.addEventListener("click", () => {
      const pick = POTS[Math.floor(Math.random() * POTS.length)];
      if (!collected.includes(pick.id)) {
        collected.push(pick.id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(collected));
      }
      renderCollection();
      if (gachaBody && gachaModal) {
        gachaBody.innerHTML = `
          <div class="pot-dot" style="width:76px;height:76px;background:${pick.color};margin-bottom:0.75rem;"></div>
          <h4>${pick.name}</h4>
          <p>${pick.desc}</p>
        `;
        gachaModal.hidden = false;
      }
      temp = 20;
      updateKilnUI();
    });
  }

  function renderLab(key) {
    if (!labOutput || !LAB_DATA[key]) return;
    const item = LAB_DATA[key];
    labOutput.innerHTML = `<strong>${item.title}</strong><p style="margin:0.4rem 0 0;">${item.text}</p>`;
  }

  document.querySelectorAll(".temp-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".temp-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderLab(btn.dataset.temp);
    });
  });

  // Subtle ember particles
  const canvas = document.getElementById("ember-canvas");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const particles = [];
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 24; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 2.2 + 0.8,
        vy: Math.random() * 0.45 + 0.2,
        a: Math.random() * 0.5 + 0.2
      });
    }

    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.y -= p.vy;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(184, 93, 67, ${p.a})`;
        ctx.fill();
      });
      requestAnimationFrame(tick);
    }
    tick();
  }

  updateKilnUI();
  renderCollection();
  renderLab("800");
})();
