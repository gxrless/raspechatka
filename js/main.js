// «Враспечатке» — меню и поиск по прайсу

document.addEventListener("DOMContentLoaded", () => {
  // Бургер-меню (мобильные)
  const burger = document.querySelector(".burger");
  const nav = document.querySelector(".main-nav");
  if (burger && nav) {
    burger.addEventListener("click", () => {
      burger.classList.toggle("open");
      nav.classList.toggle("open");
    });
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        burger.classList.remove("open");
        nav.classList.remove("open");
      })
    );
  }

  // Подсветка активного пункта меню
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".main-nav a").forEach((a) => {
    if (a.getAttribute("href") === page) a.classList.add("active");
  });

  // Плавная смена слова в заголовке на главной:
  // фотографий → документов → визиток → футболок → кружек → и по кругу
  const rotating = document.querySelector(".rotating-word");
  if (rotating && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const items = [...rotating.querySelectorAll(".rotating-word-item")];
    if (items.length > 1) {
      // Сначала старое слово полностью исчезает, и только потом появляется новое —
      // так слова не накладываются друг на друга.
      const OUT_MS = 400;
      let current = Math.max(0, items.findIndex((el) => el.classList.contains("is-active")));
      let swapping = false;
      setInterval(() => {
        if (swapping) return;
        swapping = true;
        const prev = items[current];
        prev.classList.remove("is-active");
        prev.setAttribute("aria-hidden", "true");
        setTimeout(() => {
          current = (current + 1) % items.length;
          const next = items[current];
          next.removeAttribute("aria-hidden");
          next.classList.add("is-active");
          swapping = false;
        }, OUT_MS);
      }, 2800);
    }
  }

  // Карта с двумя точками: на широких экранах показываем крупнее,
  // на узких — мельче, чтобы обе метки помещались в кадр
  const mapFrame = document.querySelector(".map-widget");
  if (mapFrame) {
    const { ll, pt } = mapFrame.dataset;
    let mapZoom = 12;
    const setMapZoom = () => {
      const z = window.innerWidth >= 720 ? 13 : 12;
      if (z === mapZoom) return;
      mapZoom = z;
      mapFrame.src =
        "https://yandex.ru/map-widget/v1/?ll=" +
        encodeURIComponent(ll) +
        "&z=" + z +
        "&pt=" + encodeURIComponent(pt);
    };
    setMapZoom();
    window.addEventListener("resize", setMapZoom);
  }

  // Кнопка почты на странице контактов:
  // mailto открывает любой настроенный почтовый клиент (Яндекс, Mail.ru, Outlook и др.),
  // а если клиент не настроен — через 1,2 с показываем выбор веб-почты
  const mailLink = document.querySelector(".mail-link");
  const mailOptions = document.querySelector(".mail-options");
  if (mailLink && mailOptions) {
    let mailTimer;
    const showOptions = () => {
      mailOptions.hidden = false;
      mailLink.setAttribute("aria-expanded", "true");
    };
    const hideOptions = () => {
      mailOptions.hidden = true;
      mailLink.setAttribute("aria-expanded", "false");
    };

    mailLink.addEventListener("click", (event) => {
      event.preventDefault();
      // Пробуем родной вызов почтовой программы: сработает у любого провайдера
      window.location.href = mailLink.getAttribute("href");
      // Если вкладка не потеряла фокус, значит клиент не открылся — предлагаем веб-почту
      clearTimeout(mailTimer);
      mailTimer = setTimeout(() => {
        if (document.hasFocus() && mailOptions.hidden) {
          showOptions();
          // Если меню не помещается снизу — раскрываем его вверх над кнопкой
          const rect = mailOptions.getBoundingClientRect();
          if (rect.bottom > window.innerHeight - 8) {
            mailOptions.style.top = "auto";
            mailOptions.style.bottom = "calc(100% + 8px)";
          } else {
            mailOptions.style.top = "";
            mailOptions.style.bottom = "";
          }
        }
      }, 1200);
    });

    // Повторный клик по кнопке закрывает/открывает меню, не дёргая mailto
    mailLink.addEventListener("click", (event) => {
      if (!mailOptions.hidden) {
        event.preventDefault();
        hideOptions();
      }
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest(".mail-wrap")) hideOptions();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") hideOptions();
    });

    const copyBtn = mailOptions.querySelector(".mail-copy");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(mailLink.dataset.email);
          copyBtn.textContent = "Адрес скопирован";
          setTimeout(() => { copyBtn.textContent = "Скопировать адрес"; }, 2000);
        } catch {
          // Запасной способ для http/безопасных контекстов, где clipboard API недоступен
          const field = document.createElement("textarea");
          field.value = mailLink.dataset.email;
          field.style.position = "fixed";
          field.style.opacity = "0";
          document.body.appendChild(field);
          field.select();
          const ok = document.execCommand("copy");
          field.remove();
          copyBtn.textContent = ok ? "Адрес скопирован" : mailLink.dataset.email;
          setTimeout(() => { copyBtn.textContent = "Скопировать адрес"; }, 2000);
        }
      });
    }
  }

  // Поиск по прайсу (страница «Цены»)
  const search = document.querySelector(".price-search");
  if (search) {
    const blocks = document.querySelectorAll(".price-block");
    const noResults = document.querySelector(".no-results");
    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase();
      let visibleTotal = 0;
      blocks.forEach((block) => {
        let visibleRows = 0;
        block.querySelectorAll(".price-table tr").forEach((tr) => {
          const match = tr.textContent.toLowerCase().includes(q);
          tr.style.display = match ? "" : "none";
          if (match) visibleRows++;
        });
        block.style.display = visibleRows ? "" : "none";
        visibleTotal += visibleRows;
      });
      if (noResults) noResults.style.display = visibleTotal ? "none" : "block";
    });
  }
});