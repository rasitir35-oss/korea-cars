/* KOREALINE — Client Interactivity */
(() => {
  "use strict";

  const PHONE_WA = "79640128722";
  const PHONE_TG = "+79640128722";
  const STORAGE_KEY = "korealine_request_draft_v1";
  const MAX_FILES = 5;

  const LIGHTBOX_ITEMS = [
    { src: "./assets/car_bmw_x5.webp", title: "BMW X5 — Кроссовер (Германия)" },
    { src: "./assets/car_mercedes_e_class.webp", title: "Mercedes-Benz E-Class — Седан (Германия)" },
    { src: "./assets/car_audi_q7.webp", title: "Audi Q7 — Кроссовер (Германия)" },
    { src: "./assets/car_porsche_cayenne.webp", title: "Porsche Cayenne — Кроссовер (Германия)" },
    { src: "./assets/car_kia_carnival.webp", title: "Kia Carnival — Минивэн (Корея)" },
    { src: "./assets/car_hyundai_palisade.webp", title: "Hyundai Palisade — Кроссовер (Корея)" },
    { src: "./assets/car_genesis_gv80.webp", title: "Genesis GV80 — Кроссовер (Корея)" },
    { src: "./assets/car_kia_sorento.webp", title: "Kia Sorento — Кроссовер (Корея)" },
    { src: "./assets/process_inspection.webp", title: "Проверка кузова, ЛКП и видеоотчёт до покупки" },
    { src: "./assets/gallery_interior_luxury.webp", title: "Уровень салонов и комплектаций в Корее" },
    { src: "./assets/process_logistics_port.webp", title: "Отправка автомобильным паромом из порта" }
  ];

  // ---------- Toast ----------
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg, duration = 3200) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, duration);
  }

  // ---------- Clipboard ----------
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {
      // Fallback below
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  // ---------- Header Scroll + Progress + Scroll Top ----------
  const header = document.getElementById("site-header");
  const progressBar = document.getElementById("scroll-progress");
  const scrollTopBtn = document.getElementById("scroll-top-btn");

  function onScroll() {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle("is-scrolled", y > 28);
    if (progressBar) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (y / max) * 100));
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }
    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle("is-visible", y > 480);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // ---------- Mobile Drawer ----------
  const burgerBtn = document.getElementById("burger-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");

  function setDrawerOpen(open) {
    if (!burgerBtn || !mobileDrawer) return;
    burgerBtn.setAttribute("aria-expanded", String(open));
    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
  }

  if (burgerBtn && mobileDrawer) {
    burgerBtn.addEventListener("click", () => {
      const expanded = burgerBtn.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!expanded);
    });
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileDrawer.classList.contains("is-open")) {
        setDrawerOpen(false);
      }
    });
  }

  // ---------- Marquee Tap Pause ----------
  const marqueeBand = document.getElementById("marquee-band");
  if (marqueeBand) {
    marqueeBand.addEventListener("click", () => {
      marqueeBand.classList.toggle("is-paused");
    });
  }

  // ---------- Reveal on Scroll ----------
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // ---------- Gallery Filters ----------
  const filterBtns = document.querySelectorAll(".filter-btn");
  const carCards = document.querySelectorAll(".car-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      carCards.forEach((card) => {
        const cats = (card.dataset.categories || "").split(" ");
        const show = filter === "all" || cats.includes(filter);
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  // ---------- Lightbox ----------
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-image");
  const lbTitle = document.getElementById("lb-title");
  const lbCounter = document.getElementById("lb-counter");
  const lbThumbs = document.getElementById("lb-thumbs");
  const lbClose = document.getElementById("lb-close");
  const lbPrev = document.getElementById("lb-prev");
  const lbNext = document.getElementById("lb-next");
  const lbStage = document.getElementById("lb-stage");

  let lbIndex = 0;
  let lastFocus = null;

  function buildThumbs() {
    if (!lbThumbs) return;
    lbThumbs.innerHTML = "";
    LIGHTBOX_ITEMS.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lb-thumb";
      btn.setAttribute("aria-label", item.title);
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.title;
      img.loading = "lazy";
      btn.appendChild(img);
      btn.addEventListener("click", () => showLightboxSlide(idx));
      lbThumbs.appendChild(btn);
    });
  }
  buildThumbs();
  if (lbCounter) lbCounter.textContent = LIGHTBOX_ITEMS.length ? `1 / ${LIGHTBOX_ITEMS.length}` : "0 / 0";

  function showLightboxSlide(idx) {
    if (!LIGHTBOX_ITEMS.length) return;
    lbIndex = (idx + LIGHTBOX_ITEMS.length) % LIGHTBOX_ITEMS.length;
    const item = LIGHTBOX_ITEMS[lbIndex];
    if (lbImg) {
      lbImg.src = item.src;
      lbImg.alt = item.title;
    }
    if (lbTitle) lbTitle.textContent = item.title;
    if (lbCounter) lbCounter.textContent = `${lbIndex + 1} / ${LIGHTBOX_ITEMS.length}`;
    if (lbThumbs) {
      const thumbBtns = lbThumbs.querySelectorAll(".lb-thumb");
      thumbBtns.forEach((b, i) => {
        const active = i === lbIndex;
        b.classList.toggle("is-active", active);
        if (active) b.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      });
    }
  }

  function openLightbox(idx) {
    if (!lightbox) return;
    lastFocus = document.activeElement;
    showLightboxSlide(idx);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  document.querySelectorAll("[data-lightbox-index]").forEach((el) => {
    el.addEventListener("click", () => {
      const idx = parseInt(el.dataset.lightboxIndex, 10);
      if (!Number.isNaN(idx)) openLightbox(idx);
    });
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", () => showLightboxSlide(lbIndex - 1));
  if (lbNext) lbNext.addEventListener("click", () => showLightboxSlide(lbIndex + 1));
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target === lbStage) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showLightboxSlide(lbIndex - 1);
    if (e.key === "ArrowRight") showLightboxSlide(lbIndex + 1);
  });

  // Touch swipe in lightbox
  let touchStartX = 0;
  let touchEndX = 0;
  if (lbStage) {
    lbStage.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );
    lbStage.addEventListener(
      "touchend",
      (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const delta = touchEndX - touchStartX;
        if (Math.abs(delta) > 45) {
          showLightboxSlide(delta > 0 ? lbIndex - 1 : lbIndex + 1);
        }
      },
      { passive: true }
    );
  }

  // ---------- Form State & Preview ----------
  const fields = {
    model: document.getElementById("f-model"),
    year: document.getElementById("f-year"),
    trim: document.getElementById("f-trim"),
    engineVolume: document.getElementById("f-engine-volume"),
    color: document.getElementById("f-color"),
    mileage: document.getElementById("f-mileage"),
    budget: document.getElementById("f-budget"),
    name: document.getElementById("f-name"),
    city: document.getElementById("f-city"),
    comment: document.getElementById("f-comment")
  };

  let chipValues = {
    engineType: "",
    gearbox: ""
  };

  const previewEl = document.getElementById("request-preview");
  const draftBadge = document.getElementById("draft-indicator");
  const formSection = document.getElementById("request-form");

  function valOrDefault(v) {
    const t = (v || "").trim();
    return t ? t : "Не принципиально";
  }

  function buildMessage() {
    const engType = chipValues.engineType.trim();
    const engVol = fields.engineVolume ? fields.engineVolume.value.trim() : "";
    let engineLine = "Не принципиально";
    if (engType && engVol) engineLine = `${engType}, ${engVol}`;
    else if (engType) engineLine = engType;
    else if (engVol) engineLine = engVol;

    const personName = fields.name ? fields.name.value.trim() : "";
    const personCity = fields.city ? fields.city.value.trim() : "";
    let nameCityLine = "Не принципиально";
    if (personName && personCity) nameCityLine = `${personName} / ${personCity}`;
    else if (personName) nameCityLine = personName;
    else if (personCity) nameCityLine = personCity;

    const lines = [
      "KOREALINE | Подбор автомобиля",
      `1. Марка и модель: ${valOrDefault(fields.model?.value)}`,
      `2. Год выпуска: ${valOrDefault(fields.year?.value)}`,
      `3. Комплектация: ${valOrDefault(fields.trim?.value)}`,
      `4. Двигатель (тип и объём): ${engineLine}`,
      `5. Коробка передач: ${valOrDefault(chipValues.gearbox)}`,
      `6. Цвет кузова и салона: ${valOrDefault(fields.color?.value)}`,
      `7. Максимальный пробег: ${valOrDefault(fields.mileage?.value)}`,
      `8. Бюджет: ${valOrDefault(fields.budget?.value)}`,
      `Имя / Город: ${nameCityLine}`,
      `Комментарий: ${valOrDefault(fields.comment?.value)}`
    ];
    if (attachedFiles.length > 0) {
      lines.push(`Фото-примеры: прикреплено ${attachedFiles.length} шт. (пришлю в чате)`);
    }
    return lines.join("\n");
  }

  function saveDraft() {
    try {
      const data = {
        fields: {},
        chipValues: { ...chipValues }
      };
      Object.keys(fields).forEach((k) => {
        data.fields[k] = fields[k] ? fields[k].value : "";
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      if (draftBadge) draftBadge.textContent = "Черновик сохранён";
    } catch (_) {
      // Storage unavailable
    }
  }

  function updateChipHighlights() {
    document.querySelectorAll("[data-chip-target]").forEach((btn) => {
      const target = btn.dataset.chipTarget;
      const value = btn.dataset.chipValue;
      let isSelected = false;
      if (target === "engineType" || target === "gearbox") {
        isSelected = chipValues[target] === value;
      } else if (fields[target]) {
        isSelected = fields[target].value.trim() === value;
      }
      btn.classList.toggle("is-selected", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });
  }

  function renderPreview() {
    if (previewEl) {
      previewEl.textContent = buildMessage();
    }
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data.fields) {
        Object.keys(fields).forEach((k) => {
          if (fields[k] && typeof data.fields[k] === "string") {
            fields[k].value = data.fields[k];
          }
        });
      }
      if (data.chipValues) {
        chipValues.engineType = typeof data.chipValues.engineType === "string" ? data.chipValues.engineType : "";
        chipValues.gearbox = typeof data.chipValues.gearbox === "string" ? data.chipValues.gearbox : "";
      }
      if (draftBadge) draftBadge.textContent = "Черновик восстановлен";
    } catch (_) {
      // Ignore corrupt draft
    }
  }

  // Bind input events
  Object.values(fields).forEach((el) => {
    if (!el) return;
    el.addEventListener("input", () => {
      updateChipHighlights();
      renderPreview();
      saveDraft();
    });
  });

  // Bind form chips
  document.querySelectorAll("[data-chip-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.chipTarget;
      const value = btn.dataset.chipValue;
      if (target === "engineType" || target === "gearbox") {
        chipValues[target] = chipValues[target] === value ? "" : value;
      } else if (fields[target]) {
        fields[target].value = fields[target].value.trim() === value ? "" : value;
      }
      updateChipHighlights();
      renderPreview();
      saveDraft();
    });
  });

  // Model pickers ("Хочу такую" + "Также часто привозим" chips)
  document.querySelectorAll("[data-select-model]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const modelName = btn.dataset.selectModel;
      if (fields.model && modelName) {
        fields.model.value = modelName;
        renderPreview();
        saveDraft();
        if (formSection) {
          formSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        setTimeout(() => {
          fields.model.classList.add("is-highlighted");
          fields.model.focus({ preventScroll: true });
          setTimeout(() => fields.model.classList.remove("is-highlighted"), 1600);
        }, 420);
        showToast(`Выбрана модель: ${modelName}`);
      }
    });
  });

  // Clear Form
  const clearBtn = document.getElementById("clear-form-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      Object.values(fields).forEach((el) => {
        if (el) el.value = "";
      });
      chipValues = { engineType: "", gearbox: "" };
      attachedFiles.forEach((item) => URL.revokeObjectURL(item.url));
      attachedFiles = [];
      renderThumbs();
      updateChipHighlights();
      renderPreview();
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (_) {}
      if (draftBadge) draftBadge.textContent = "Форма очищена";
      showToast("Анкета очищена");
    });
  }

  // ---------- File Attachments (up to 5) ----------
  const fileInput = document.getElementById("f-photos");
  const thumbsGrid = document.getElementById("photo-thumbs");
  const photoCountEl = document.getElementById("photo-count");
  const sharePhotosBtn = document.getElementById("share-photos-btn");
  let attachedFiles = []; // [{ file, url }]

  function renderThumbs() {
    if (!thumbsGrid) return;
    thumbsGrid.innerHTML = "";
    attachedFiles.forEach((item, idx) => {
      const wrap = document.createElement("div");
      wrap.className = "thumb-item";
      const img = document.createElement("img");
      img.src = item.url;
      img.alt = item.file.name || `Фото ${idx + 1}`;
      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "thumb-remove";
      rm.setAttribute("aria-label", `Удалить фото ${idx + 1}`);
      rm.textContent = "×";
      rm.addEventListener("click", () => {
        URL.revokeObjectURL(item.url);
        attachedFiles.splice(idx, 1);
        renderThumbs();
        renderPreview();
      });
      wrap.appendChild(img);
      wrap.appendChild(rm);
      thumbsGrid.appendChild(wrap);
    });
    if (photoCountEl) {
      photoCountEl.textContent = `${attachedFiles.length} / ${MAX_FILES}`;
    }
    updateSharePhotosVisibility();
  }

  function updateSharePhotosVisibility() {
    if (!sharePhotosBtn) return;
    const canShareFiles =
      typeof navigator.share === "function" &&
      typeof navigator.canShare === "function" &&
      attachedFiles.length > 0 &&
      navigator.canShare({ files: attachedFiles.map((f) => f.file) });
    sharePhotosBtn.hidden = !canShareFiles;
  }

  if (fileInput) {
    fileInput.addEventListener("change", () => {
      const incoming = Array.from(fileInput.files || []).filter((f) =>
        f.type.startsWith("image/")
      );
      if (incoming.length === 0) return;
      const room = MAX_FILES - attachedFiles.length;
      if (room <= 0) {
        showToast(`Можно прикрепить не более ${MAX_FILES} фото`);
        fileInput.value = "";
        return;
      }
      const accepted = incoming.slice(0, room);
      accepted.forEach((file) => {
        attachedFiles.push({ file, url: URL.createObjectURL(file) });
      });
      if (incoming.length > room) {
        showToast(`Добавлено ${accepted.length} фото (максимум ${MAX_FILES})`);
      }
      fileInput.value = "";
      renderThumbs();
      renderPreview();
    });
  }

  if (sharePhotosBtn) {
    sharePhotosBtn.addEventListener("click", async () => {
      const files = attachedFiles.map((x) => x.file);
      try {
        await navigator.share({
          title: "KOREALINE | Подбор автомобиля",
          text: buildMessage(),
          files
        });
      } catch (err) {
        if (err && err.name !== "AbortError") {
          showToast("Не удалось открыть системное меню отправки");
        }
      }
    });
  }

  // ---------- Action Buttons: WA / TG / Copy ----------
  const waBtn = document.getElementById("send-wa-btn");
  const tgBtn = document.getElementById("send-tg-btn");
  const copyBtn = document.getElementById("copy-request-btn");

  if (waBtn) {
    waBtn.addEventListener("click", () => {
      const msg = buildMessage();
      const copyPromise = copyText(msg);
      const url = `https://wa.me/${PHONE_WA}?text=${encodeURIComponent(msg)}`;
      window.open(url, "_blank", "noopener,noreferrer");
      copyPromise.then((ok) => {
        showToast(ok ? "Анкета скопирована и открыта в WhatsApp" : "Открыт WhatsApp — проверьте текст анкеты");
      });
    });
  }

  if (tgBtn) {
    tgBtn.addEventListener("click", () => {
      const msg = buildMessage();
      const copyPromise = copyText(msg);
      const url = `https://t.me/${PHONE_TG}?text=${encodeURIComponent(msg)}`;
      window.open(url, "_blank", "noopener,noreferrer");
      copyPromise.then((ok) => {
        showToast(
          ok
            ? "Анкета скопирована — если текст не подставился в Telegram, просто вставьте и отправьте"
            : "Открыт Telegram — если текст не подставился, нажмите «Скопировать анкету»",
          4600
        );
      });
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const ok = await copyText(buildMessage());
      showToast(ok ? "Анкета скопирована в буфер обмена" : "Не удалось скопировать текст");
    });
  }

  // ---------- FAQ Accordion ----------
  document.querySelectorAll(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      if (!item) return;
      const open = item.classList.contains("is-open");
      item.classList.toggle("is-open", !open);
      btn.setAttribute("aria-expanded", String(!open));
    });
  });

  // ---------- Share Site ----------
  const shareSiteBtn = document.getElementById("share-site-btn");
  if (shareSiteBtn) {
    shareSiteBtn.addEventListener("click", async () => {
      const url = window.location.href;
      const shareData = {
        title: "KOREALINE — Автомобили из Южной Кореи",
        text: "Подбор, проверка и доставка автомобилей из Южной Кореи под ключ в Россию.",
        url
      };
      if (typeof navigator.share === "function") {
        try {
          await navigator.share(shareData);
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }
      const ok = await copyText(url);
      showToast(ok ? "Ссылка на сайт скопирована" : "Скопируйте ссылку из адресной строки");
    });
  }

  // ---------- Policy Modal ----------
  const policyModal = document.getElementById("policy-modal");
  const openPolicyBtn = document.getElementById("open-policy-btn");
  const closePolicyBtn = document.getElementById("close-policy-btn");

  function setModalOpen(open) {
    if (!policyModal) return;
    policyModal.classList.toggle("is-open", open);
    policyModal.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (openPolicyBtn) openPolicyBtn.addEventListener("click", () => setModalOpen(true));
  if (closePolicyBtn) closePolicyBtn.addEventListener("click", () => setModalOpen(false));
  if (policyModal) {
    policyModal.addEventListener("click", (e) => {
      if (e.target === policyModal) setModalOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && policyModal.classList.contains("is-open")) {
        setModalOpen(false);
      }
    });
  }

  // Init form draft + preview
  loadDraft();
  updateChipHighlights();
  renderThumbs();
  renderPreview();
})();
