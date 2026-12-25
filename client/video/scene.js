// Semua tampilan dihitung dari satu angka: detik ke-t. Jadi hasil rekaman selalu sama.
// Tunggu font dulu, supaya posisi kursor tepat di tombolnya.
Promise.all(["400", "500", "600", "700"].map(function (w) { return document.fonts.load(w + " 20px Jost"); })).then(function () {
  "use strict";
  var q = new URLSearchParams(location.search), en = q.get("lang") === "en";
  var $ = function (id) { return document.getElementById(id); };
  var END = 122, jobs = [], xf = new Map();
  if (en) {
    document.documentElement.lang = "en";
    document.querySelectorAll("[data-en]").forEach(function (e) { e.textContent = e.dataset.en; });
  }

  function mix(t, a, b) { var p = Math.max(0, Math.min(1, (t - a) / (b - a))); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function val(t, k) {
    if (t <= k[0][0]) return k[0][1];
    for (var i = 1; i < k.length; i++) if (t < k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * mix(t, k[i - 1][0], k[i][0]);
    return k[k.length - 1][1];
  }
  function step(t, k) { var v = k[0][1]; k.forEach(function (x) { if (t >= x[0]) v = x[1]; }); return v; }
  function fade(id, k) { jobs.push(function (t) { var v = val(t, k), s = $(id).style; s.opacity = v; s.visibility = v ? "visible" : "hidden"; }); }
  function show(id, a, b, d) { d = d || .35; fade(id, [[a, 0], [a + d, 1], [b, 1], [b + d, 0]]); }
  function move(id, prop, k) {
    if (!xf.has(id)) xf.set(id, {});
    jobs.push(function (t) { xf.get(id)[prop] = val(t, k); });
  }
  function text(id, k) { jobs.push(function (t) { var v = step(t, k); if ($(id).textContent !== v) $(id).textContent = v; }); }
  function cls(id, name, k) { jobs.push(function (t) { $(id).classList.toggle(name, step(t, k)); }); }
  function type(id, a, b, s) {
    jobs.push(function (t) {
      var n = Math.round(s.length * Math.max(0, Math.min(1, (t - a) / (b - a))));
      $(id).textContent = s.slice(0, n);
      $(id).classList.toggle("typing", t >= a - .3 && t < b + .3);
      $(id).classList.toggle("edit", t >= a - .3 && t < b + .3);
    });
  }
  function status(id, k) { jobs.push(function (t) { var v = step(t, k); $(id).textContent = v[0]; $(id).style.background = v[1]; }); }

  // ---- layar mana yang tampil ----
  // Layar berikutnya menutup layar lama, jadi tidak ada kedipan putih.
  var plan = [["p1", 4], ["p2", 13], ["co", 18.5], ["ad", 28.5], ["f1", 34.5], ["mt", 41.5], ["mk", 55], ["mt", 65.5], ["ms", 73], ["f3", 87], ["ad", 94], ["mk", 104], ["ad", 109]];
  jobs.push(function (t) {
    var n = 0;
    plan.forEach(function (p, i) { if (t >= p[1]) n = i; });
    document.querySelectorAll(".scr").forEach(function (s) { s.style.visibility = "hidden"; s.style.opacity = 0; s.style.zIndex = 0; });
    if (n && t < plan[n][1] + .4) { var o = $(plan[n - 1][0]).style; o.visibility = "visible"; o.opacity = 1; o.zIndex = 1; }
    var c = $(plan[n][0]).style; c.visibility = "visible"; c.zIndex = 2;
    c.opacity = n ? mix(t, plan[n][1], plan[n][1] + .4) : 1;
  });

  // ---- pembuka ----
  fade("open", [[0, 1], [3.7, 1], [4.2, 0]]);
  jobs.push(function (t) { document.querySelector(".duo u i").style.transform = "scaleX(" + val(t, [[.8, 0], [2.4, 1]]) + ")"; });

  // ---- toko ----
  cls("nat", "on", [[0, true], [6.4, false], [8.2, true]]);
  cls("blk", "on", [[0, false], [6.4, true], [8.2, false]]);
  text("price", [[0, "Rp1.947.000"], [6.4, "Rp2.046.000"], [8.2, "Rp1.947.000"]]);
  text("q", [[0, "1"], [9.6, "2"], [10, "3"], [10.4, "4"]]);
  text("badge1", [[0, "0"], [11.8, "4"]]);
  text("badge2", [[0, "4"], [16.2, "5"]]);
  cls("cod", "on", [[0, false], [21.2, true]]);
  fade("thanks", [[24.6, 0], [25, 1]]);

  // ---- admin Shopify ----
  jobs.push(function (t) { document.querySelectorAll(".sku").forEach(function (s) { s.style.background = t > 31 && t < 34.9 ? "#ffc93c" : "transparent"; }); });
  ["v5", "v4", "v3", "v2", "v1"].forEach(function (id, i) { fade(id, [[95.6 + i * .7, 0], [96 + i * .7, 1]]); });
  fade("tg", [[100, 0], [100.4, 1]]);
  text("fulb", [[0, "Unfulfilled"], [111.4, "Fulfilled"]]); text("fulh", [[0, "Unfulfilled"], [111.4, "Fulfilled"]]);
  text("payb", [[0, "Payment pending"], [114, "Paid"]]); text("payh", [[0, "Payment pending"], [114, "Paid"]]);
  cls("fulb", "gr", [[0, false], [111.4, true]]); cls("payb", "gr", [[0, false], [114, true]]);
  fade("mf", [[111.3, 1], [111.6, 0]]); fade("cp", [[113.9, 1], [114.2, 0]]);

  // ---- Flow ----
  function lit(id, a) { cls(id, "on", [[0, false], [a, true]]); }
  function line(id, a, b) { jobs.push(function (t) { $(id).firstElementChild.style.transform = "scaleX(" + val(t, [[a, 0], [b, 1]]) + ")"; }); }
  lit("a1", 35.4); line("l1", 35.8, 36.6); lit("a2", 36.6); fade("tr", [[37.3, 0], [37.6, 1]]); line("l2", 38, 38.8); lit("a3", 38.8);
  jobs.push(function (t) { $("hand").style.transform = "rotate(" + 360 * val(t, [[87.6, 0], [89.6, 1]]) + "deg)"; });
  lit("b1", 89.4); line("m1", 89.7, 90.5); lit("b2", 90.5); line("m2", 91, 91.8); lit("b3", 91.8);

  // ---- monday ----
  var S = { buyer: ["Buyer", "#fdbc64"], qc: ["QC", "#34a0d2"], ship: ["Shipment", "#b98ae0"], none: ["", "#565973"], pass: ["Passed", "#33d391"] };
  fade("row", [[42.6, 0], [43.1, 1]]); move("row", "y", [[42.6, -26], [43.2, 0]]);
  status("s1", [[0, S.buyer], [60, S.qc]]);
  status("qcell", [[0, S.none], [70, S.pass]]);
  type("sup", 50, 52.4, "Jati Ombak Workshop");
  cls("pcs", "edit", [[0, false], [45, true], [48, false]]);
  show("qmenu", 68, 70, .2);
  status("s2", [[0, S.qc], [76, S.ship]]);
  show("smenu", 74.6, 76, .2);
  type("w1", 77.4, 78.9, "Contoh Forwarder"); type("w2", 79.5, 80.6, "DEMO1234567"); type("w3", 81.2, 82.3, "DEMO-BL-001");
  type("w4", 82.9, 83.7, "Jan 8, 2027"); type("w5", 84.3, 85.1, "Feb 14, 2027");
  var drag = [[57, 58, 0, 1], [59.4, 60.4, 1, 2], [61.8, 62.8, 2, 3], [105.6, 106.8, 4, 5]];
  var col = function (n) { return $("k" + n).getBoundingClientRect().left - $("k0").getBoundingClientRect().left; };
  move("kc", "x", [[57, 0], [58, col(1)], [59.4, col(1)], [60.4, col(2)], [61.8, col(2)], [62.8, col(3)], [90, col(3)], [90.1, col(4)], [105.6, col(4)], [106.8, col(5)]]);
  move("kc", "r", drag.reduce(function (k, d) { return k.concat([[d[0] - .2, 0], [d[0] + .1, 3], [d[1] - .1, 3], [d[1] + .1, 0]]); }, []));
  jobs.push(function (t) { $("kq").style.display = t > 90 ? "" : "none"; });

  // ---- kursor ----
  function mid(id, dx, dy) { var r = $(id).getBoundingClientRect(); return [r.left + r.width / 2 + (dx || 0), r.top + r.height / 2 + (dy || 0)]; }
  function kc(n) { return [mid("k" + n)[0] + 40, mid("k0")[1] - 40]; }
  var hops = [ // tiba pada detik ke-, posisi, klik?
    [4.6, [1500, 780]], [6.4, mid("blk"), 1], [8.2, mid("nat"), 1], [9.6, mid("plus"), 1], [10, mid("plus"), 1], [10.4, mid("plus"), 1], [11.8, mid("add1"), 1],
    [16.2, mid("add2"), 1], [21.2, mid("cod"), 1], [24.4, mid("place"), 1]];
  var hops2 = [[48.6, [1500, 780]], [49.7, mid("sup"), 1], [55.4, mid("sup")], [57, kc(0), 1], [58, kc(1)], [59.4, kc(1), 1], [60.4, kc(2)], [61.8, kc(2), 1], [62.8, kc(3)],
    [66.4, [1100, 700]], [68, mid("qcell"), 1], [70, mid("qpass"), 1], [73, mid("qpass")], [74.6, mid("s2"), 1], [76, mid("sship"), 1], [77.1, mid("w1"), 1], [79.2, mid("w2"), 1], [80.9, mid("w3"), 1], [82.6, mid("w4"), 1], [84, mid("w5"), 1]];
  var hops3 = [[104.4, [1500, 780]], [105.6, kc(4), 1], [106.8, kc(5)], [109.4, kc(5)], [111.4, mid("mf"), 1], [114, mid("cp"), 1]];
  var runs = [[hops, 4.4, 25], [hops2, 48.6, 86.2], [hops3, 104.4, 115.4]];
  jobs.push(function (t) {
    var c = $("cur"), g = $("ring"), run = runs.find(function (r) { return t >= r[1] && t < r[2]; });
    c.style.visibility = run ? "visible" : "hidden"; g.style.visibility = "hidden";
    if (!run) return;
    var h = run[0], i = 0;
    while (i < h.length - 1 && t >= h[i + 1][0]) i++;
    var a = h[i], b = h[i + 1] || a, go = Math.max(a[0], b[0] - 1), p = b === a ? 0 : mix(t, go, b[0]);
    // Saat kartu digeser, kursor bergerak sama persis dengan kartu.
    var x = a[1][0] + (b[1][0] - a[1][0]) * p, y = a[1][1] + (b[1][1] - a[1][1]) * p;
    c.style.transform = "translate(" + x + "px," + y + "px)";
    h.forEach(function (k) {
      if (k[2] && t >= k[0] && t < k[0] + .4) { var u = (t - k[0]) / .4; g.style.visibility = "visible"; g.style.opacity = 1 - u; g.style.transform = "translate(" + k[1][0] + "px," + k[1][1] + "px) scale(" + (.4 + u) + ")"; }
    });
  });

  // ---- tulisan ----
  var SH = ["Shopify", "#0b7a55"], FL = ["Shopify Flow", "#8a6200"], MO = ["monday.com", "#6241cf"];
  var caps = [
    [0, SH, 1, "Buyer memilih kursi", "Pilihan berbeda, harga ikut berubah", "The buyer picks a chair", "A different option, a different price"],
    [13, SH, 1, "Lalu menambah satu meja", "Dua jenis barang dalam satu order", "Then adds a table", "Two products in one order"],
    [18.5, SH, 2, "Buyer checkout", "Di demo ini pembayarannya COD", "The buyer checks out", "This demo uses cash on delivery"],
    [28.5, SH, 2, "Order tercatat di Shopify", "Kode FUR- menandai barang mebel", "The order is saved in Shopify", "The FUR- code marks furniture"],
    [34.5, FL, 3, "Order dikirim otomatis", "Tidak ada yang mengetik ulang", "The order is sent automatically", "Nobody types it again"],
    [41.5, MO, 3, "Baris kerja muncul di papan tim", "4 kursi dan 1 meja, jadi 5 barang", "A work row appears on the team board", "4 chairs and 1 table make 5 pieces"],
    [48.5, MO, 4, "Admin mengisi nama supplier", "Nama ini tetap di monday.com", "The office enters the supplier", "The supplier name stays in monday.com"],
    [55, MO, 4, "Tim menggeser tahap pekerjaan", "Dari buyer, supplier, produksi, sampai QC", "The team moves the order along", "From buyer to supplier, production and QC"],
    [65.5, MO, 5, "Petugas QC memilih Passed", "Hanya orang yang berhak bisa mengubahnya", "The QC staff choose Passed", "Only the right people can change it"],
    [73, MO, 6, "Admin mengisi data kapal", "Cukup satu kali, di satu tempat", "The office enters the shipping details", "Once, in one place"],
    [87, FL, 7, "Papan dicek tiap 10 menit", "Waktu tunggu dipercepat di video ini", "The board is checked every 10 minutes", "The wait is shortened in this video"],
    [94, SH, 7, "Data kapal tampil di order Shopify", "Tag “QC passed” juga ikut masuk", "Shipping details show on the Shopify order", "The “QC passed” tag arrives too"],
    [104, MO, 8, "Barang berangkat", "Tahap terakhir: Shipped", "The goods leave", "The last stage: Shipped"],
    [109, SH, 8, "Admin menutup order", "Barang terkirim dan uang COD diterima", "The office closes the order", "Goods delivered and cash received"]
  ];
  jobs.push(function (t) {
    var c = caps[0]; caps.forEach(function (x) { if (t >= x[0]) c = x; });
    $("app").textContent = c[1][0]; $("app").style.background = c[1][1];
    $("no").textContent = c[2]; $("c1").textContent = c[en ? 5 : 3]; $("c2").textContent = c[en ? 6 : 4];
    var p = c[0] ? mix(t, c[0], c[0] + .4) : 1;
    $("cap").style.opacity = p;
    document.querySelector("#prog i").style.transform = "scaleX(" + t / END + ")";
  });
  fade("end", [[116, 0], [116.5, 1]]);

  if (en) { // titik ribuan menjadi koma
    var w = document.createTreeWalker($("win"), NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) n.data = n.data.replace(/Rp[\d.]+\d/g, function (m) { return m.replace(/\./g, ","); });
  }

  window.END = END;
  window.seek = function (t) {
    jobs.forEach(function (j) { j(t); });
    xf.forEach(function (v, id) { $(id).style.transform = "translate(" + (v.x || 0) + "px," + (v.y || 0) + "px) rotate(" + (v.r || 0) + "deg)"; });
    if (en) $("price").textContent = $("price").textContent.replace(/\./g, ",");
  };
  if (q.has("t")) return window.seek(parseFloat(q.get("t")));
  window.seek(0);
  if (q.has("render")) return;
  var s = performance.now();
  (function loop(now) { window.seek(Math.max(0, now - s) / 1000 % END); requestAnimationFrame(loop); })(s);
});
