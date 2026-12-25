// Mode terang dan gelap. Dimuat di <head> supaya warna sudah benar sebelum halaman tampil.
// Kunjungan pertama mengikuti setelan perangkat; setelah tombol dipakai, pilihan diingat.
(function () {
  "use strict";
  var root = document.documentElement;
  var system = window.matchMedia("(prefers-color-scheme:dark)");
  var btn;

  // localStorage bisa diblokir, misalnya di jendela privat.
  function read() { try { return localStorage.getItem("theme"); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem("theme", v); } catch (e) {} }

  function apply(theme) {
    root.dataset.theme = theme;
    if (!btn) return;
    var dark = theme === "dark", en = root.lang === "en";
    var label = dark ? (en ? "Light mode" : "Mode terang") : (en ? "Dark mode" : "Mode gelap");
    btn.setAttribute("aria-label", label);
    btn.title = label + " (T)";
    btn.innerHTML = '<svg class="ic" viewBox="0 0 64 64" aria-hidden="true">' + (dark
      ? '<circle cx="32" cy="32" r="12"/><path d="M32 5v7M32 52v7M5 32h7M52 32h7M13 13l5 5M46 46l5 5M51 13l-5 5M18 46l-5 5"/>'
      : '<path d="M54 38A24 24 0 1 1 26 10a19 19 0 0 0 28 28z"/>') + "</svg>";
  }
  function toggle() {
    var theme = root.dataset.theme === "dark" ? "light" : "dark";
    save(theme);
    apply(theme);
  }

  var saved = read();
  apply(saved === "dark" || saved === "light" ? saved : system.matches ? "dark" : "light");
  system.addEventListener("change", function () { if (!read()) apply(system.matches ? "dark" : "light"); });

  document.addEventListener("DOMContentLoaded", function () {
    btn = document.createElement("button");
    btn.id = "theme";
    btn.type = "button";
    // Setelah klik mouse fokus dilepas, supaya tombol spasi tetap memindahkan slide.
    btn.addEventListener("click", function (e) { toggle(); if (e.detail) btn.blur(); });
    document.querySelector(".nav").prepend(btn);
    apply(root.dataset.theme);
  });
  document.addEventListener("keydown", function (e) {
    if ((e.key === "t" || e.key === "T") && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) toggle();
  });
})();
