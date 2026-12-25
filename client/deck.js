(function () {
  "use strict";
  var root = document.documentElement;
  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  var stacked = window.matchMedia("(max-width:820px),(max-height:480px)");
  var prev = document.getElementById("prev");
  var next = document.getElementById("next");
  var count = document.getElementById("count");
  var detail = document.getElementById("detail");
  var panel = document.getElementById("panel");
  var list = document.getElementById("list");
  var toc = document.getElementById("toc");
  var cur = 0;

  root.classList.add("js");

  function titleOf(slide) { return slide.querySelector("h1,h2").textContent.trim(); }

  function paint() {
    slides.forEach(function (s, i) { s.classList.toggle("on", i === cur); });
    count.textContent = cur + 1 + " / " + slides.length;
    count.setAttribute("aria-label", root.lang === "en" ? "Slide " + (cur + 1) + " of " + slides.length + ". Open the slide list" : "Slide " + (cur + 1) + " dari " + slides.length + ". Buka daftar slide");
    prev.disabled = cur === 0;
    next.disabled = cur === slides.length - 1;
    toc.querySelectorAll("a").forEach(function (a, i) {
      if (i === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }

  function go(i) {
    cur = Math.max(0, Math.min(slides.length - 1, i));
    paint();
    history.replaceState(null, "", "#" + (cur + 1));
    if (stacked.matches) slides[cur].scrollIntoView();
  }

  function fromHash() {
    var n = parseInt(location.hash.slice(1), 10);
    return n >= 1 && n <= slides.length ? n - 1 : 0;
  }

  function openDetail(slide) {
    var src = slide.querySelector(".detail");
    if (!src) return;
    document.getElementById("dtitle").textContent = titleOf(slide);
    panel.innerHTML = src.innerHTML;
    detail.showModal();
    detail.scrollTop = 0;
  }

  slides.forEach(function (s, i) {
    s.id = "s" + (i + 1);
    var a = document.createElement("a");
    a.href = "#" + (i + 1);
    a.innerHTML = "<span>" + (i + 1) + "</span>";
    a.appendChild(document.createTextNode(titleOf(s)));
    toc.appendChild(a);
    var b = s.querySelector(".more");
    if (b) b.addEventListener("click", function () { openDetail(s); });
  });

  // Tautan "#4" memindahkan slide, bukan menggulung halaman.
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    if (list.open) list.close();
    go(parseInt(a.getAttribute("href").slice(1), 10) - 1);
  });

  prev.addEventListener("click", function () { go(cur - 1); });
  next.addEventListener("click", function () { go(cur + 1); });
  count.addEventListener("click", function () { list.showModal(); });
  [detail, list].forEach(function (d) {
    d.querySelector(".x").addEventListener("click", function () { d.close(); });
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
  });

  document.addEventListener("keydown", function (e) {
    if (detail.open || list.open || e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    if (k === " " && e.target.closest("button,a,video")) return;
    var vertical = !stacked.matches;
    if (k === "ArrowRight" || (vertical && (k === "ArrowDown" || k === "PageDown" || k === " "))) { e.preventDefault(); go(cur + 1); }
    else if (k === "ArrowLeft" || (vertical && (k === "ArrowUp" || k === "PageUp"))) { e.preventDefault(); go(cur - 1); }
    else if (k === "Home") { e.preventDefault(); go(0); }
    else if (k === "End") { e.preventDefault(); go(slides.length - 1); }
    else if (k === "d" || k === "D") openDetail(slides[cur]);
  });

  var x0 = null, y0 = 0;
  document.addEventListener("touchstart", function (e) {
    x0 = e.touches.length === 1 && !detail.open && !list.open ? e.touches[0].clientX : null;
    y0 = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.6 * Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1));
  }, { passive: true });

  // Di HP nomor slide mengikuti posisi gulir.
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!stacked.matches || ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var line = window.innerHeight * 0.4, at = 0;
      slides.forEach(function (s, i) { if (s.getBoundingClientRect().top <= line) at = i; });
      if (at !== cur) { cur = at; paint(); history.replaceState(null, "", "#" + (cur + 1)); }
    });
  }, { passive: true });

  stacked.addEventListener("change", function () { go(cur); });
  window.addEventListener("hashchange", function () { go(fromHash()); });
  go(fromHash());
})();
