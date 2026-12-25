// Bahasa: Indonesia di HTML, Inggris di data-en. Tombol L atau tautan di navigasi menggantinya.
(function () {
  "use strict";
  var en = new URLSearchParams(location.search).get("lang") === "en";
  var link = document.getElementById("lang");

  if (en) {
    document.documentElement.lang = "en";
    document.querySelectorAll("[data-en]").forEach(function (el) { el.textContent = el.dataset.en; });
    document.querySelectorAll("[data-en-alt]").forEach(function (el) { el.alt = el.dataset.enAlt; });
    // Angka rupiah memakai koma dalam bahasa Inggris.
    var walk = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT), t;
    while ((t = walk.nextNode())) t.data = t.data.replace(/Rp[\d.]+\d/g, function (m) { return m.replace(/\./g, ","); });
    document.title = document.querySelector("h1").textContent;
    document.getElementById("prev").setAttribute("aria-label", "Previous slide");
    document.getElementById("next").setAttribute("aria-label", "Next slide");
    var film = document.getElementById("film");
    film.src = "video/alur.en.mp4";
    film.poster = document.querySelector(".filmprint").src = "video/poster.en.jpg";
    film.setAttribute("aria-label", "Silent 2-minute video: a buyer checks out in Shopify, a row appears in monday.com, the team adds supplier, QC and shipping details, and those details return to the Shopify order");
    link.textContent = "Indonesia";
  }

  function swap(e) {
    e.preventDefault();
    e.stopPropagation();
    location.href = location.pathname + (en ? "" : "?lang=en") + location.hash;
  }
  link.addEventListener("click", swap);
  document.addEventListener("keydown", function (e) {
    if ((e.key === "l" || e.key === "L") && !e.metaKey && !e.ctrlKey && !e.altKey) swap(e);
  });
})();
