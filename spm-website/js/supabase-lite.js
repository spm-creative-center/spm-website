/* =====================================================================
   SPM CREATIVE CENTER — supabase-lite.js
   Klien ringan untuk Supabase (REST). Tanpa library tambahan.
   Fungsi: login admin, baca/tulis tabel, unggah gambar ke Storage.
   Bila SPM_SUPABASE kosong, SPMDB.ready = false dan tidak ada permintaan jaringan.
   ===================================================================== */
window.SPMDB = (function () {
  "use strict";
  var c = window.SPM_SUPABASE || {};
  var url = String(c.url || "").replace(/\/+$/, "");
  var key = String(c.anonKey || "");
  var ready = /^https:\/\/[^\s]+$/.test(url) && key.length > 20;
  var KUNCI = "spm_admin_session";
  var BUCKET = "media";

  function sesi() { try { return JSON.parse(localStorage.getItem(KUNCI) || "null"); } catch (e) { return null; } }
  function simpanSesi(s) { try { if (s) localStorage.setItem(KUNCI, JSON.stringify(s)); else localStorage.removeItem(KUNCI); } catch (e) {} }

  function ke(s) { // simpan sesi dari respons auth
    var x = { access_token: s.access_token, refresh_token: s.refresh_token, email: (s.user && s.user.email) || "", expires_at: Math.floor(Date.now() / 1000) + (s.expires_in || 3600) };
    simpanSesi(x); return x;
  }
  function galat(res, teks) {
    var e = new Error(teks || ("Permintaan gagal (" + res.status + ")")); e.status = res.status; return e;
  }
  async function bacaGalat(res) {
    var t = ""; try { var j = await res.json(); t = j.msg || j.message || j.error_description || j.error || ""; } catch (e) {}
    return galat(res, t || ("Permintaan gagal (" + res.status + ")"));
  }

  async function token() {
    var s = sesi(); if (!s) return null;
    if (s.expires_at - 60 < Date.now() / 1000) {
      try {
        var r = await fetch(url + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: s.refresh_token }) });
        if (!r.ok) { simpanSesi(null); return null; }
        s = ke(await r.json());
      } catch (e) { return s.access_token; }
    }
    return s.access_token;
  }

  async function minta(path, opt) {
    opt = opt || {};
    var h = { apikey: key };
    var t = opt.auth ? await token() : null;
    if (opt.auth && !t) {
    var e = new Error("Sesi berakhir. Silakan masuk kembali.");
    e.status = 401;
    throw e;
}

if (t) {
  h.Authorization = "Bearer " + t;
}
    if (opt.json !== undefined) h["Content-Type"] = "application/json";
    if (opt.prefer) h.Prefer = opt.prefer;
    if (opt.headers) for (var k in opt.headers) h[k] = opt.headers[k];
    var res = await fetch(url + path, { method: opt.method || "GET", headers: h, body: opt.json !== undefined ? JSON.stringify(opt.json) : opt.body });
    if (!res.ok) throw await bacaGalat(res);
    if (res.status === 204) return null;
    var tipe = res.headers.get("content-type") || "";
    return tipe.indexOf("json") > -1 ? res.json() : res.text();
  }

  return {
    ready: ready,
    publicUrl: function (path) { return url + "/storage/v1/object/public/" + BUCKET + "/" + path; },
    // ---- auth
    login: async function (email, sandi) {
      var r = await fetch(url + "/auth/v1/token?grant_type=password", { method: "POST", headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify({ email: email, password: sandi }) });
      if (!r.ok) { var e = await bacaGalat(r); if (r.status === 400) e.message = "Email atau kata sandi salah."; throw e; }
      return ke(await r.json());
    },
    logout: async function () {
      var s = sesi(); simpanSesi(null);
      if (s) { try { await fetch(url + "/auth/v1/logout", { method: "POST", headers: { apikey: key, Authorization: "Bearer " + s.access_token } }); } catch (e) {} }
    },
    sesi: sesi,
    adalahAdmin: async function () { try { return (await minta("/rest/v1/rpc/is_admin", { method: "POST", json: {}, auth: true })) === true; } catch (e) { return false; } },
    // ---- data (publik = tanpa login; auth:true = admin)
    pilih: function (tabel, query, auth) { return minta("/rest/v1/" + tabel + (query ? "?" + query : ""), { auth: !!auth }); },
tambah: function (tabel, baris, auth) {
  var prefer = (!auth && tabel === "pesan")
    ? "return=minimal"
    : "return=representation";

  return minta("/rest/v1/" + tabel, {
    method: "POST",
    json: baris,
    prefer: prefer,
    auth: !!auth
  });
},    ubah: function (tabel, id, nilai) { return minta("/rest/v1/" + tabel + "?id=eq." + encodeURIComponent(id), { method: "PATCH", json: nilai, prefer: "return=representation", auth: true }); },
    hapus: function (tabel, id) { return minta("/rest/v1/" + tabel + "?id=eq." + encodeURIComponent(id), { method: "DELETE", auth: true }); },
    simpanPengaturan: function (kunci, nilai) { return minta("/rest/v1/pengaturan?on_conflict=kunci", { method: "POST", json: { kunci: kunci, nilai: nilai }, prefer: "resolution=merge-duplicates,return=minimal", auth: true }); },
    // ---- gambar
    unggah: async function (path, blob, tipeBerkas) {
      await minta("/storage/v1/object/" + BUCKET + "/" + path, { method: "POST", body: blob, headers: { "Content-Type": tipeBerkas || "image/jpeg", "x-upsert": "false" }, auth: true });
      return this.publicUrl(path);
    },
    hapusGambar: function (path) { return minta("/storage/v1/object/" + BUCKET, { method: "DELETE", json: { prefixes: [path] }, auth: true }); }
  };
})();
