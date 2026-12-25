// Video: huruf P memutar atau menjeda, tombol bab melompat, pindah slide menjeda.
(function () {
  "use strict";
  var film = document.getElementById("film");
  var slide = film.closest(".slide");
  var chaps = Array.prototype.slice.call(document.querySelectorAll(".chap button"));
  function play() { var p = film.play(); if (p) p.catch(function () {}); }
  chaps.forEach(function (b) {
    b.addEventListener("click", function () { film.currentTime = parseFloat(b.dataset.t); play(); });
  });
  film.addEventListener("timeupdate", function () {
    var now = null;
    chaps.forEach(function (b) { if (film.currentTime >= parseFloat(b.dataset.t)) now = b; });
    chaps.forEach(function (b) { b.classList.toggle("now", b === now); });
  });
  document.addEventListener("keydown", function (e) {
    if ((e.key !== "p" && e.key !== "P") || e.metaKey || e.ctrlKey || e.altKey || !slide.classList.contains("on")) return;
    if (film.paused) play(); else film.pause();
  });
  new MutationObserver(function () { if (!slide.classList.contains("on")) film.pause(); })
    .observe(slide, { attributes: true, attributeFilter: ["class"] });
})();
