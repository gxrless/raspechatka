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