/* Windows с нуля — лёгкий интерактив без зависимостей.
   Работает поверх статичной вёрстки: при отключённом JS контент и ссылки остаются доступны. */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Меню на мобильных: закрываем после перехода по ссылке ---------- */
  const navToggle = document.getElementById("nav-toggle");
  document.querySelectorAll(".nav a").forEach((link) => {
    link.addEventListener("click", () => {
      if (navToggle) navToggle.checked = false;
    });
  });

  /* ---------- Шапка: тень при прокрутке + плавающая кнопка Telegram ---------- */
  const header = document.querySelector(".site-header");
  const fab = document.getElementById("fab");
  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle("is-scrolled", y > 12);
    if (fab) fab.hidden = y < 520;
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Подсветка активного раздела в навигации ---------- */
  const navLinks = new Map();
  document.querySelectorAll(".nav a[href^='#']").forEach((link) => {
    if (link.classList.contains("btn")) return;
    const id = link.getAttribute("href").slice(1);
    if (id && document.getElementById(id)) navLinks.set(id, link);
  });

  if (navLinks.size && "IntersectionObserver" in window) {
    const visible = new Map();
    const setCurrent = (currentId) => {
      navLinks.forEach((link, id) => {
        if (id === currentId) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    };
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.set(entry.target.id, entry.intersectionRatio);
          else visible.delete(entry.target.id);
        });
        if (!visible.size) return;
        const best = [...visible.entries()].sort((a, b) => b[1] - a[1])[0][0];
        setCurrent(best);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.1, 0.5] }
    );
    navLinks.forEach((_, id) => spy.observe(document.getElementById(id)));
  }

  /* ---------- Плавное появление блоков при прокрутке ---------- */
  const revealEls = [...document.querySelectorAll("[data-reveal]")];
  if (revealEls.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      document.documentElement.classList.add("js-reveal");
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ---------- Чек-лист подготовки ---------- */
  const prepInputs = [...document.querySelectorAll("[data-prep]")];
  const prepStatus = document.getElementById("prep-status");
  const prepCount = document.getElementById("prep-count");
  const prepFill = document.getElementById("prep-bar-fill");
  const PREP_KEY = "winsnulya_prep_v1";
  const PREP_MESSAGES = {
    0: [
      "Отметьте то, что уже готово. Это займёт полминуты.",
      "Ничего страшного, если пока пусто — начните с того, что уже есть.",
    ],
    1: [
      "1 из 6 — начало положено. Остальное разберём по порядку.",
      "Уже один пункт готов. Спокойно двигайтесь дальше.",
    ],
    2: [
      "Готово 2 из 6. Темп спокойный, без спешки.",
      "Два пункта есть — половина подготовки уже за плечами.",
    ],
    3: [
      "Половина готова! Остальное спокойно разберём на консультации.",
      "3 из 6 — экватор. Дальше пойдёт легче.",
    ],
    4: [
      "Готово 4 из 6. Осталось совсем немного.",
      "Почти всё есть — уже можно присматривать удобное время для встречи.",
    ],
    5: [
      "Остался последний пункт — и можно записываться.",
      "5 из 6! Ещё чуть-чуть до полной готовности.",
    ],
    6: [
      "Всё готово! Можно записываться — напишите в Telegram.",
      "Отлично, все шесть пунктов закрыты. Осталось выбрать время.",
    ],
  };

  if (prepInputs.length) {
    let prepTick = 0;
    const updatePrep = (save = true) => {
      const total = prepInputs.length;
      const done = prepInputs.filter((input) => input.checked).length;

      prepInputs.forEach((input) => {
        const item = input.closest(".prep-item");
        if (item) item.classList.toggle("is-done", input.checked);
      });

      if (prepCount) prepCount.textContent = `${done} / ${total}`;
      if (prepFill) prepFill.style.width = `${total ? (done / total) * 100 : 0}%`;

      const variants = PREP_MESSAGES[done] || PREP_MESSAGES[0];
      const message = save ? variants[prepTick++ % variants.length] : variants[0];
      if (prepStatus) prepStatus.textContent = message;

      if (save) {
        try {
          const checked = prepInputs
            .map((input, index) => (input.checked ? index : -1))
            .filter((index) => index >= 0);
          localStorage.setItem(PREP_KEY, JSON.stringify(checked));
        } catch (_) {
          /* localStorage может быть недоступен — просто не сохраняем */
        }
      }
    };

    let saved = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(PREP_KEY) || "[]");
      if (Array.isArray(parsed)) saved = parsed;
    } catch (_) {
      saved = [];
    }

    prepInputs.forEach((input, index) => {
      input.checked = saved.includes(index);
      input.addEventListener("change", () => updatePrep(true));
    });

    updatePrep(false);
  }

  /* ---------- Конструктор сообщения для записи ---------- */
  const form = document.getElementById("booking-form");
  if (form) {
    const preview = document.getElementById("booking-preview");
    const send = document.getElementById("booking-send");
    const copyBtn = document.getElementById("booking-copy");
    const status = document.getElementById("booking-status");
    const device = document.getElementById("booking-device");
    const note = document.getElementById("booking-note");
    const BASE_LINK = "https://t.me/Metaamfik";
    let statusTimer = null;

    const getMessage = () => {
      const version = form.elements.winver ? form.elements.winver.value : "Windows 11";
      const format = form.elements.wformat ? form.elements.wformat.value : "онлайн";
      const lines = [
        "Здравствуйте! Хочу записаться на консультацию «Установка Windows с нуля».",
        `Версия: ${version}.`,
        `Формат: ${format}.`,
      ];
      const deviceValue = device ? device.value.trim() : "";
      if (deviceValue) lines.push(`Компьютер: ${deviceValue}.`);
      const noteValue = note ? note.value.trim() : "";
      if (noteValue) lines.push(`Удобное время / вопрос: ${noteValue}.`);
      return lines.join("\n");
    };

    const updateBooking = () => {
      const text = getMessage();
      if (preview) preview.textContent = text;
      if (send) send.href = `${BASE_LINK}?text=${encodeURIComponent(text)}`;
      if (status) status.textContent = "";
    };

    const copyText = async (text) => {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (_) {
        ok = false;
      }
      area.remove();
      return ok;
    };

    form.addEventListener("input", updateBooking);
    form.addEventListener("change", updateBooking);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      updateBooking();
      if (send) send.click();
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const text = getMessage();
        let ok = false;
        try {
          ok = await copyText(text);
        } catch (_) {
          ok = false;
        }
        if (status) {
          if (!ok && preview) {
            try {
              const range = document.createRange();
              range.selectNodeContents(preview);
              const selection = window.getSelection();
              selection.removeAllRanges();
              selection.addRange(range);
            } catch (_) {
              /* выделить не удалось — пользователь скопирует вручную */
            }
          }
          status.textContent = ok
            ? "Текст скопирован — вставьте его в чат Telegram."
            : "Не удалось скопировать автоматически — текст выделен, нажмите Ctrl+C.";
          window.clearTimeout(statusTimer);
          statusTimer = window.setTimeout(() => {
            if (status) status.textContent = "";
          }, 6000);
        }
      });
    }

    updateBooking();
  }
})();
