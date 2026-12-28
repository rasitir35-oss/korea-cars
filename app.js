/* KOREALINE — Compact Interactive Client */
(() => {
  "use strict";

  const PHONE_WA = "79640128722";
  const PHONE_TG = "+79640128722";
  const STORAGE_KEY = "korealine_request_draft_v1";
  const MAX_FILES = 5;

  const CAR_MODELS = [
    { name: "BMW X5", tag: "Кроссовер · Германия", src: "./assets/car_bmw_x5.webp" },
    { name: "Mercedes-Benz E-Class", tag: "Седан · Германия", src: "./assets/car_mercedes_e_class.webp" },
    { name: "Audi Q7", tag: "Кроссовер · Германия", src: "./assets/car_audi_q7.webp" },
    { name: "Porsche Cayenne", tag: "Кроссовер · Германия", src: "./assets/car_porsche_cayenne.webp" },
    { name: "Kia Carnival", tag: "Минивэн · Корея", src: "./assets/car_kia_carnival.webp" },
    { name: "Hyundai Palisade", tag: "Кроссовер · Корея", src: "./assets/car_hyundai_palisade.webp" },
    { name: "Genesis GV80", tag: "Кроссовер · Корея", src: "./assets/car_genesis_gv80.webp" },
    { name: "Kia Sorento", tag: "Кроссовер · Корея", src: "./assets/car_kia_sorento.webp" }
  ];

  const LIGHTBOX_ITEMS = [
    ...CAR_MODELS.map((c) => ({ src: c.src, title: `${c.name} — ${c.tag}` })),
    { src: "./assets/process_inspection.webp", title: "Осмотр кузова, ЛКП и видеоотчёт" },
    { src: "./assets/gallery_interior_luxury.webp", title: "Подберём любую комплектацию и салон" },
    { src: "./assets/process_logistics_port.webp", title: "Отправка паромом и таможня РФ" },
    { src: "./assets/detail_bmw_x5_rear.webp", title: "BMW X5 — вид сзади (кузов и оптика)" },
    { src: "./assets/detail_genesis_gv80_side.webp", title: "Genesis GV80 — боковой профиль и зазоры" },
    { src: "./assets/detail_alloy_wheel_brake.webp", title: "Диск, резина и тормозной механизм" },
    { src: "./assets/detail_mercedes_e_rear.webp", title: "Mercedes-Benz E-Class — вид сзади и ЛКП" }
  ];

  // ---------- Toast ----------
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg, duration = 3000) {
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
  let scrollRafId = null;

  function updateScrollUI() {
    scrollRafId = null;
    const y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (progressBar) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, y / max));
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (scrollTopBtn) scrollTopBtn.classList.toggle("is-visible", y > 420);
  }

  function onScroll() {
    if (scrollRafId !== null) return;
    scrollRafId = window.requestAnimationFrame(updateScrollUI);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  updateScrollUI();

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
      setDrawerOpen(burgerBtn.getAttribute("aria-expanded") !== "true");
    });
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });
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
        card.classList.toggle("is-hidden", filter !== "all" && !cats.includes(filter));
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
  let lbLastFocus = null;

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
      img.decoding = "async";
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
      lbThumbs.querySelectorAll(".lb-thumb").forEach((b, i) => {
        const active = i === lbIndex;
        b.classList.toggle("is-active", active);
        if (active) b.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      });
    }
  }

  function openLightbox(idx) {
    if (!lightbox) return;
    lbLastFocus = document.activeElement;
    showLightboxSlide(idx);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    syncBodyScrollLock();
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    syncBodyScrollLock();
    if (lbLastFocus && typeof lbLastFocus.focus === "function") lbLastFocus.focus();
  }

  let isScrollLocked = false;
  function syncBodyScrollLock() {
    const anyOpen =
      (lightbox && lightbox.classList.contains("is-open")) ||
      (carModal && carModal.classList.contains("is-open")) ||
      (policyModal && policyModal.classList.contains("is-open"));
    if (anyOpen && !isScrollLocked) {
      const sbw = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
      document.body.style.overflow = "hidden";
      if (sbw > 0) {
        document.body.style.paddingRight = `${sbw}px`;
        if (header) header.style.paddingRight = `${sbw}px`;
      }
      isScrollLocked = true;
    } else if (!anyOpen && isScrollLocked) {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      if (header) header.style.paddingRight = "";
      isScrollLocked = false;
    }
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

  // Lightbox swipe
  let touchStartX = 0;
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
        const delta = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(delta) > 45) showLightboxSlide(delta > 0 ? lbIndex - 1 : lbIndex + 1);
      },
      { passive: true }
    );
  }

  // ---------- Car Detail Modal ----------
  const carModal = document.getElementById("car-modal");
  const carModalImg = document.getElementById("car-modal-img");
  const carModalTag = document.getElementById("car-modal-tag");
  const carModalTitle = document.getElementById("car-modal-title");
  const carModalThumbs = document.getElementById("car-modal-thumbs");
  const carModalCloseBtn = document.getElementById("close-car-modal-btn");
  const carModalZoomBtn = document.getElementById("car-modal-zoom-btn");
  const carModalRequestBtn = document.getElementById("car-modal-request-btn");
  let activeCarIdx = 0;

  function renderCarModalThumbs(carIdx) {
    if (!carModalThumbs) return;
    let order = [11, 12, 13, 14, 8, 9];
    if (carIdx === 1) order = [14, 13, 11, 12, 8, 9];
    else if (carIdx === 6) order = [12, 13, 11, 14, 8, 9];
    carModalThumbs.innerHTML = "";
    order.forEach((lbIdx) => {
      const item = LIGHTBOX_ITEMS[lbIdx];
      if (!item) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "car-modal-thumb";
      btn.setAttribute("aria-label", item.title);
      btn.title = item.title;
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.title;
      img.loading = "lazy";
      img.decoding = "async";
      btn.appendChild(img);
      btn.addEventListener("click", () => openLightbox(lbIdx));
      carModalThumbs.appendChild(btn);
    });
  }

  function openCarModal(idx) {
    const car = CAR_MODELS[idx];
    if (!car || !carModal) return;
    activeCarIdx = idx;
    if (carModalImg) {
      carModalImg.src = car.src;
      carModalImg.alt = `${car.name} из Южной Кореи`;
    }
    if (carModalTag) carModalTag.textContent = car.tag;
    if (carModalTitle) carModalTitle.textContent = car.name;
    renderCarModalThumbs(idx);
    carModal.classList.add("is-open");
    carModal.setAttribute("aria-hidden", "false");
    syncBodyScrollLock();
    if (carModalCloseBtn) carModalCloseBtn.focus();
  }

  function closeCarModal() {
    if (!carModal) return;
    carModal.classList.remove("is-open");
    carModal.setAttribute("aria-hidden", "true");
    syncBodyScrollLock();
  }

  carCards.forEach((card) => {
    const idx = parseInt(card.dataset.carId, 10);
    card.addEventListener("click", (e) => {
      e.preventDefault();
      if (!Number.isNaN(idx)) openCarModal(idx);
    });
    card.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && e.target === card) {
        e.preventDefault();
        if (!Number.isNaN(idx)) openCarModal(idx);
      }
    });
  });

  if (carModalCloseBtn) carModalCloseBtn.addEventListener("click", closeCarModal);
  if (carModal) {
    carModal.addEventListener("click", (e) => {
      if (e.target === carModal) closeCarModal();
    });
  }
  if (carModalZoomBtn) {
    carModalZoomBtn.addEventListener("click", () => {
      openLightbox(activeCarIdx);
    });
  }
  if (carModalRequestBtn) {
    carModalRequestBtn.addEventListener("click", () => {
      const car = CAR_MODELS[activeCarIdx];
      closeCarModal();
      if (car) selectModelAndScroll(car.name);
    });
  }

  // ---------- 2-Step Form ----------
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

  let chipValues = { engineType: "", gearbox: "" };
  let activeStep = 1;

  const tab1 = document.getElementById("tab-step-1");
  const tab2 = document.getElementById("tab-step-2");
  const panel1 = document.getElementById("form-step-1");
  const panel2 = document.getElementById("form-step-2");
  const stepFill = document.getElementById("form-progress-fill");
  const nextStepBtn = document.getElementById("next-step-btn");
  const prevStepBtn = document.getElementById("prev-step-btn");
  const previewEl = document.getElementById("request-preview");
  const draftBadge = document.getElementById("draft-indicator");
  const formSection = document.getElementById("request-form");

  function setStep(step, scrollToForm = false) {
    activeStep = step === 2 ? 2 : 1;
    const isOne = activeStep === 1;
    if (tab1) {
      tab1.classList.toggle("is-active", isOne);
      tab1.setAttribute("aria-selected", String(isOne));
    }
    if (tab2) {
      tab2.classList.toggle("is-active", !isOne);
      tab2.setAttribute("aria-selected", String(!isOne));
    }
    if (panel1) {
      panel1.hidden = !isOne;
      panel1.classList.remove("is-entering");
      if (isOne) {
        void panel1.offsetWidth;
        panel1.classList.add("is-entering");
      }
    }
    if (panel2) {
      panel2.hidden = isOne;
      panel2.classList.remove("is-entering");
      if (!isOne) {
        void panel2.offsetWidth;
        panel2.classList.add("is-entering");
      }
    }
    if (stepFill) stepFill.style.width = isOne ? "50%" : "100%";
    if (scrollToForm && formSection) {
      formSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  if (tab1) tab1.addEventListener("click", () => setStep(1));
  if (tab2) tab2.addEventListener("click", () => setStep(2));
  if (nextStepBtn) nextStepBtn.addEventListener("click", () => setStep(2, true));
  if (prevStepBtn) prevStepBtn.addEventListener("click", () => setStep(1, true));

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
      const data = { fields: {}, chipValues: { ...chipValues } };
      Object.keys(fields).forEach((k) => {
        data.fields[k] = fields[k] ? fields[k].value : "";
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      if (draftBadge) draftBadge.textContent = "Черновик сохранён";
    } catch (_) {}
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
    if (previewEl) previewEl.textContent = buildMessage();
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
    } catch (_) {}
  }

  function selectModelAndScroll(modelName) {
    if (!fields.model || !modelName) return;
    setStep(1);
    fields.model.value = modelName;
    renderPreview();
    saveDraft();
    if (formSection) formSection.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => {
      fields.model.classList.add("is-highlighted");
      fields.model.focus({ preventScroll: true });
      setTimeout(() => fields.model.classList.remove("is-highlighted"), 1500);
    }, 360);
    showToast(`Выбрана модель: ${modelName}`);
  }

  Object.values(fields).forEach((el) => {
    if (!el) return;
    el.addEventListener("input", () => {
      updateChipHighlights();
      renderPreview();
      saveDraft();
    });
  });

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

  document.querySelectorAll("[data-select-model]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectModelAndScroll(btn.dataset.selectModel);
    });
  });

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
      setStep(1);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (_) {}
      if (draftBadge) draftBadge.textContent = "Форма очищена";
      showToast("Анкета очищена");
    });
  }

  // ---------- Photo Uploads (up to 5) ----------
  const fileInput = document.getElementById("f-photos");
  const thumbsGrid = document.getElementById("photo-thumbs");
  const photoCountEl = document.getElementById("photo-count");
  const sharePhotosBtn = document.getElementById("share-photos-btn");
  let attachedFiles = [];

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
    if (photoCountEl) photoCountEl.textContent = `${attachedFiles.length} / ${MAX_FILES}`;
    if (sharePhotosBtn) {
      const ok =
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        attachedFiles.length > 0 &&
        navigator.canShare({ files: attachedFiles.map((f) => f.file) });
      sharePhotosBtn.hidden = !ok;
    }
  }

  if (fileInput) {
    fileInput.addEventListener("change", () => {
      const incoming = Array.from(fileInput.files || []).filter((f) => f.type.startsWith("image/"));
      if (!incoming.length) return;
      const room = MAX_FILES - attachedFiles.length;
      if (room <= 0) {
        showToast(`Максимум ${MAX_FILES} фото`);
        fileInput.value = "";
        return;
      }
      const accepted = incoming.slice(0, room);
      accepted.forEach((file) => attachedFiles.push({ file, url: URL.createObjectURL(file) }));
      if (incoming.length > room) showToast(`Добавлено ${accepted.length} фото (максимум ${MAX_FILES})`);
      fileInput.value = "";
      renderThumbs();
      renderPreview();
    });
  }

  if (sharePhotosBtn) {
    sharePhotosBtn.addEventListener("click", async () => {
      try {
        await navigator.share({
          title: "KOREALINE | Подбор автомобиля",
          text: buildMessage(),
          files: attachedFiles.map((x) => x.file)
        });
      } catch (err) {
        if (err && err.name !== "AbortError") showToast("Не удалось открыть меню отправки");
      }
    });
  }

  // ---------- Send Buttons ----------
  const waBtn = document.getElementById("send-wa-btn");
  const tgBtn = document.getElementById("send-tg-btn");
  const copyBtn = document.getElementById("copy-request-btn");

  if (waBtn) {
    waBtn.addEventListener("click", () => {
      const msg = buildMessage();
      const copyPromise = copyText(msg);
      window.open(`https://wa.me/${PHONE_WA}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
      copyPromise.then((ok) => {
        showToast(ok ? "Анкета скопирована и открыта в WhatsApp" : "Открыт WhatsApp — проверьте текст анкеты");
      });
    });
  }

  if (tgBtn) {
    tgBtn.addEventListener("click", () => {
      const msg = buildMessage();
      const copyPromise = copyText(msg);
      window.open(`https://t.me/${PHONE_TG}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
      copyPromise.then((ok) => {
        showToast(
          ok
            ? "Анкета скопирована — если текст не подставился в Telegram, просто вставьте и отправьте"
            : "Открыт Telegram — если текст не подставился, нажмите «Скопировать»",
          4400
        );
      });
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const ok = await copyText(buildMessage());
      showToast(ok ? "Анкета скопирована" : "Не удалось скопировать");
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
      if (typeof navigator.share === "function") {
        try {
          await navigator.share({
            title: "KOREALINE — Авто из Южной Кореи",
            text: "Подбор, проверка и доставка авто из Южной Кореи под ключ в РФ.",
            url
          });
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }
      const ok = await copyText(url);
      showToast(ok ? "Ссылка скопирована" : "Скопируйте ссылку из адресной строки");
    });
  }

  // ---------- Policy Modal ----------
  const policyModal = document.getElementById("policy-modal");
  const openPolicyBtn = document.getElementById("open-policy-btn");
  const closePolicyBtn = document.getElementById("close-policy-btn");

  function setPolicyOpen(open) {
    if (!policyModal) return;
    policyModal.classList.toggle("is-open", open);
    policyModal.setAttribute("aria-hidden", String(!open));
    syncBodyScrollLock();
  }

  if (openPolicyBtn) openPolicyBtn.addEventListener("click", () => setPolicyOpen(true));
  if (closePolicyBtn) closePolicyBtn.addEventListener("click", () => setPolicyOpen(false));
  if (policyModal) {
    policyModal.addEventListener("click", (e) => {
      if (e.target === policyModal) setPolicyOpen(false);
    });
  }

  // Global Escape handler (closes topmost layer first)
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (lightbox && lightbox.classList.contains("is-open")) closeLightbox();
      else if (carModal && carModal.classList.contains("is-open")) closeCarModal();
      else if (policyModal && policyModal.classList.contains("is-open")) setPolicyOpen(false);
      else if (mobileDrawer && mobileDrawer.classList.contains("is-open")) setDrawerOpen(false);
      return;
    }
    if (lightbox && lightbox.classList.contains("is-open")) {
      if (e.key === "ArrowLeft") showLightboxSlide(lbIndex - 1);
      if (e.key === "ArrowRight") showLightboxSlide(lbIndex + 1);
    }
  });

  // Init
  loadDraft();
  updateChipHighlights();
  renderThumbs();
  renderPreview();
  setStep(1);
})();
