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

  // Лендинг: подсветка пункта меню по текущей секции при прокрутке
  const landingSections = ["services", "prices", "contacts"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  if (landingSections.length) {
    const navLinks = [...document.querySelectorAll(".main-nav a")];
    const setActiveByScroll = () => {
      const y = window.scrollY + 150;
      let currentId = landingSections[0].id;
      landingSections.forEach((section) => {
        if (section.offsetTop <= y) currentId = section.id;
      });
      navLinks.forEach((a) =>
        a.classList.toggle("active", a.getAttribute("href") === "#" + currentId)
      );
    };
    setActiveByScroll();
    window.addEventListener("scroll", setActiveByScroll, { passive: true });
  }

  // Логотип в лендинге: плавный переход к началу страницы вместо перезагрузки
  document.querySelectorAll('a[href="#top"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      history.replaceState(null, "", "#top");
    });
  });

  // Плавная смена слова в заголовке на главной:
  // фотографии → документов → визиток → футболок → кружек → и по кругу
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