// paw-checklist.js - 賞陶集章清單、手機選單、預約彈窗與複製地址
(function () {
  const CHECK_KEY = "wugu_observation_checklist_v1";
  let state = JSON.parse(localStorage.getItem(CHECK_KEY) || "{}");

  const checkboxes = document.querySelectorAll('#observation-list input[type="checkbox"]');
  const progressText = document.getElementById("check-progress-text");
  const progressBar = document.getElementById("check-progress-bar");
  const resetBtn = document.getElementById("reset-checklist-btn");
  const badgeModal = document.getElementById("badge-modal");

  function updateChecklist(triggerModal) {
    let done = 0;
    checkboxes.forEach((cb) => {
      const checked = Boolean(state[cb.dataset.key]);
      cb.checked = checked;
      if (checked) done += 1;
    });
    const total = checkboxes.length || 3;
    if (progressText) progressText.textContent = `${done} / ${total}`;
    if (progressBar) progressBar.style.width = `${Math.round((done / total) * 100)}%`;

    if (triggerModal && done === total && badgeModal) {
      badgeModal.hidden = false;
    }
  }

  checkboxes.forEach((cb) => {
    cb.addEventListener("change", () => {
      state[cb.dataset.key] = cb.checked;
      localStorage.setItem(CHECK_KEY, JSON.stringify(state));
      updateChecklist(true);
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      state = {};
      localStorage.removeItem(CHECK_KEY);
      updateChecklist(false);
    });
  }

  updateChecklist(false);

  // Mobile menu
  const menuToggle = document.getElementById("menu-toggle");
  const siteNav = document.getElementById("site-nav");
  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = siteNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
    siteNav.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => {
        siteNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Generic modal close
  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", () => {
      const id = el.getAttribute("data-close-modal");
      const target = document.getElementById(id);
      if (target) target.hidden = true;
    });
  });

  // Booking modal
  const bookingModal = document.getElementById("booking-modal");
  const bookingForm = document.getElementById("booking-form");
  const bookingResult = document.getElementById("booking-result");

  document.querySelectorAll(".open-booking-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (bookingModal) {
        bookingModal.hidden = false;
        if (bookingResult) bookingResult.hidden = true;
      }
    });
  });

  if (bookingForm && bookingResult) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("book-name").value.trim();
      const type = document.getElementById("book-type").value;
      bookingResult.textContent = `已收到 ${name} 的「${type}」預約需求（展示模式，未實際送出資料）。`;
      bookingResult.hidden = false;
      bookingForm.reset();
    });
  }

  // Toast & Copy Address
  const toast = document.getElementById("toast");
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  const copyBtn = document.getElementById("copy-address-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const addr = "苗栗縣公館鄉玉谷村 117-5 號";
      try {
        await navigator.clipboard.writeText(addr);
        showToast("已複製地址：苗栗縣公館鄉玉谷村 117-5 號");
      } catch {
        showToast("請手動複製：苗栗縣公館鄉玉谷村 117-5 號");
      }
    });
  }

  // Reading progress & Back to top
  const readingBar = document.getElementById("reading-progress");
  const backBtn = document.getElementById("back-to-top");

  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (readingBar && docHeight > 0) {
      readingBar.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }
    if (backBtn) {
      backBtn.classList.toggle("show", scrollTop > 400);
    }
  });

  if (backBtn) {
    backBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
