/* =====================================================================
   SPM CREATIVE CENTER — teks.js
   Teks berformat sederhana untuk deskripsi (dipakai Admin dan halaman publik).
   Tersimpan di database sebagai teks biasa dengan tiga penanda ringan:
     ## Subjudul        **tebal**        - butir daftar
   Pengunjung TIDAK melihat penanda itu: ditampilkan sebagai subjudul,
   huruf tebal, dan daftar poin. Semua dibuat lewat DOM (bukan innerHTML
   dari teks pengguna), sehingga tag HTML yang diketik tampil sebagai teks.
   ===================================================================== */
(function () {
  "use strict";

  function el(tag, cls, teks) { var e = document.createElement(tag); if (cls) e.className = cls; if (teks != null) e.textContent = teks; return e; }

  // **tebal** -> <strong>
  function inline(induk, s) {
    var re = /\*\*([^*]+?)\*\*/g, akhir = 0, m;
    while ((m = re.exec(s))) {
      if (m.index > akhir) induk.appendChild(document.createTextNode(s.slice(akhir, m.index)));
      induk.appendChild(el("strong", "", m[1]));
      akhir = m.index + m[0].length;
    }
    if (akhir < s.length) induk.appendChild(document.createTextNode(s.slice(akhir)));
  }

  function render(teks) {
    var frag = document.createDocumentFragment();
    var baris = String(teks == null ? "" : teks).replace(/\r\n?/g, "\n").split("\n");
    var para = null, daftar = null;
    function tutup() { para = null; daftar = null; }
    baris.forEach(function (b) {
      var t = b.trim(), m;
      if (!t) { tutup(); return; }
      if ((m = t.match(/^#{1,6}\s+(.+)$/))) { tutup(); var h = el("h4", "teks-kaya__sub"); inline(h, m[1]); frag.appendChild(h); return; }
      if ((m = t.match(/^[-*•]\s+(.+)$/))) {
        para = null;
        if (!daftar) { daftar = el("ul", "teks-kaya__daftar"); frag.appendChild(daftar); }
        var li = el("li"); inline(li, m[1]); daftar.appendChild(li); return;
      }
      daftar = null;
      if (!para) { para = el("p"); frag.appendChild(para); } else para.appendChild(document.createElement("br"));
      inline(para, t);
    });
    return frag;
  }

  // Versi polos (tanpa penanda) untuk ringkasan pada kartu
  function polos(teks) {
    return String(teks || "").replace(/\r\n?/g, "\n").split("\n").map(function (b) {
      return b.trim().replace(/^#{1,6}\s+/, "").replace(/^[-*•]\s+/, "").replace(/\*\*([^*]+?)\*\*/g, "$1");
    }).filter(Boolean).join(" ");
  }

  // Isi editor (contenteditable) -> teks tersimpan
  function dariEditor(akar) {
    var keluar = [];
    function teksInline(n) {
      var s = "";
      n.childNodes.forEach(function (c) {
        if (c.nodeType === 3) s += c.nodeValue;
        else if (c.nodeType === 1) {
          var tg = c.tagName;
          if (tg === "BR") s += "\n";
          else if (tg === "STRONG" || tg === "B" || /bold|[6-9]00/.test(c.style && c.style.fontWeight || "")) { var d = teksInline(c).replace(/\*\*/g, ""); s += d.trim() ? "**" + d.trim() + "**" : d; }
          else s += teksInline(c);
        }
      });
      return s;
    }
    function bersih(s) { return s.replace(/ /g, " ").replace(/[ \t]+/g, " ").trim(); }
    function blok(n) {
      if (n.nodeType === 3) { var t = bersih(n.nodeValue); if (t) keluar.push(t); return; }
      if (n.nodeType !== 1) return;
      var tg = n.tagName;
      if (/^H[1-6]$/.test(tg)) { var h = bersih(teksInline(n).replace(/\*\*/g, "")); if (h) keluar.push("## " + h); }
      else if (tg === "UL" || tg === "OL") {
        var li = [];
        n.childNodes.forEach(function (c) { if (c.tagName === "LI") { var x = bersih(teksInline(c).replace(/\n+/g, " ")); if (x) li.push("- " + x); } });
        if (li.length) keluar.push(li.join("\n"));
      } else if (tg === "P" || tg === "DIV" || tg === "SECTION") {
        if (n.querySelector("h1,h2,h3,h4,h5,h6,ul,ol,p,div")) n.childNodes.forEach(blok);
        else { var p = teksInline(n).split("\n").map(bersih).filter(Boolean).join("\n"); if (p) keluar.push(p); }
      } else { var t2 = bersih(teksInline(n)); if (t2) keluar.push(t2); }
    }
    var BLOK = /^(H[1-6]|UL|OL|P|DIV|SECTION)$/, lepas = null;
    function sisa() { if (lepas) { blok(lepas); lepas = null; } }
    akar.childNodes.forEach(function (n) {
      if (n.nodeType === 1 && BLOK.test(n.tagName)) { sisa(); blok(n); }
      else { if (!lepas) lepas = document.createElement("div"); lepas.appendChild(n.cloneNode(true)); }
    });
    sisa();
    return keluar.join("\n\n");
  }

  window.SPMTeks = { render: render, polos: polos, dariEditor: dariEditor };
})();
