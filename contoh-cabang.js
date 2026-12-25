/* Contoh tampilan cabang dengan data pura-pura. Tidak tersambung ke server, tidak ada data yang tersimpan. */
(function () {
  "use strict";
  var HARI = (function () { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); })();
  var MITRA = [
    { row: 1, nama: "Pa Ace (Racikan)", mitra: 8000 }, { row: 2, nama: "Bu Yati (Risol)", mitra: 8000 },
    { row: 3, nama: "Pa Rizal (Gepuk, Salad)", mitra: 9000, cabang: 8000 }, { row: 4, nama: "Teh Rina (Dimsum)", mitra: 9000 },
    { row: 5, nama: "Bu Imas (Kue basah)", mitra: 8000 }, { row: 6, nama: "Kang Dedi (Cireng)", mitra: 8000 }];
  var DB = { cabang: [{ id: 1, nama: "Ibu Neneng", penjaga: "Ibu Neneng", wa: "", alamat: "", catatan: "", aktif: true, pin: true }],
    hari: { status: "buka", telat: false, uang: null, kresek: 0, baris: [
      { gid: 1, bawa: 10, sisa: 2, basi: 0 }, { gid: 2, bawa: 8, sisa: null, basi: 0 }, { gid: 3, bawa: 6, sisa: 1, basi: 1 }, { gid: 4, bawa: 5, sisa: null, basi: 0 }] } };
  function m(g) { return MITRA.filter(function (x) { return x.row === g; })[0]; }
  function hrg(g) { var x = m(g), mi = x.cabang != null ? x.cabang : x.mitra; return { jual: 10000, mitra: mi, bayar: Math.max(9000, Math.min(10000, mi + 500)) }; }
  function data(lengkap) {
    var H = DB.hari, T = { bawa: 0, basi: 0, laku: 0, belum: 0, setor: 0, jual: 0, mitra: 0 };
    var baris = H.baris.filter(function (r) { return r.bawa > 0; }).map(function (r) {
      var p = hrg(r.gid), laku = H.telat ? r.bawa - r.basi : r.sisa == null ? null : r.bawa - r.sisa - r.basi;
      T.bawa += r.bawa; T.basi += r.basi; if (r.sisa == null) T.belum++;
      if (laku != null) { T.laku += laku; T.setor += laku * p.bayar; T.jual += laku * p.jual; T.mitra += laku * p.mitra; }
      return { gid: r.gid, nama: m(r.gid).nama, bawa: r.bawa, sisa: r.sisa, basi: r.basi, laku: laku, jual: p.jual, bayar: p.bayar, mitra: lengkap ? p.mitra : undefined };
    });
    // contoh: hari ini Minggu, kresek minggu ini terkumpul dan dipotong Jumat
    T.kresek = 0; T.harus = T.setor; if (!lengkap) delete T.mitra;
    var kr = { perPcs: 85, pcs: 0, rp: 0, jumat: "2026-12-18", mingguPcs: 24 + T.laku, mingguRp: 85 * (24 + T.laku) };
    return { id: 1, nama: "Ibu Neneng", penjaga: "Ibu Neneng", tanggal: HARI, status: H.status, telat: H.telat, uang: H.uang, kresek: H.kresek,
      diterimaOleh: H.oleh, diterimaJam: H.jam, baris: baris, total: T, kresekAuto: kr, pernah: [5, 6] };
  }
  function daftar(pusat) { return MITRA.map(function (x) { var q = hrg(x.row), n = x.nama.match(/^(.*) \((.*)\)$/);
    return { gid: x.row, nama: x.nama, orang: n[1], nomor: x.row + 10, produk: n[2].split(", "), jual: q.jual, bayar: q.bayar, setor: pusat ? x.mitra : undefined, mitra: pusat ? q.mitra : undefined, aman: q.mitra <= 8000, rutin: true }; }); }
  function cari(g) { return DB.hari.baris.filter(function (r) { return r.gid === g; })[0]; }
  var S = { sesi: null, data: { tanggal: HARI, hariIni: HARI, mitra: MITRA } };
  function owner() { return S.sesi.peran === "owner"; }
  function jawab(aksi, p) {
    var H = DB.hari, tutup = H.status === "diterima";
    if (/^cabang(Sisa|Bawa|Terima)$/.test(aksi) && tutup) return { ok: false, pesan: "Hari ini sudah diterima pusat, angka tidak bisa diubah lagi." };
    switch (aksi) {
      case "cabangSaya": return { ok: true, hari: data(false), daftar: daftar(false), riwayat: [{ tanggal: "2026-12-12", status: "diterima", uang: 214000, laku: 24, harus: 214000 }, { tanggal: "2026-12-11", status: "diterima", uang: 187000, laku: 21, harus: 189500 }] };
      case "cabang": return { ok: true, tanggal: HARI, cabang: DB.cabang.map(function (c) { return { id: c.id, nama: c.nama, aktif: c.aktif, status: H.status }; }), hari: data(owner()) };
      case "cabangSisa":
        if (p.kresek != null && p.gid == null) { H.kresek = p.kresek; return { ok: true, hari: data(owner()) }; }
        if ("bawa" in p) { var w = cari(p.gid); if (w) w.bawa = p.bawa; else H.baris.push({ gid: p.gid, bawa: p.bawa, sisa: null, basi: 0 }); return { ok: true, hari: data(false) }; }
        var r = cari(p.gid); if ("sisa" in p) r.sisa = p.sisa; if ("basi" in p) r.basi = p.basi || 0;
        if ((r.sisa || 0) + r.basi > r.bawa) { r.sisa = null; return { ok: false, pesan: "Sisa + basi lebih banyak dari yang dibawa (" + r.bawa + ")." }; }
        return { ok: true, hari: data(owner()) };
      case "cabangBawa":
        var b = cari(p.gid); if (b) b.bawa = p.bawa; else H.baris.push({ gid: p.gid, bawa: p.bawa, sisa: null, basi: 0 });
        return { ok: true, hari: data(owner()) };
      case "cabangTerima":
        if (!p.telat && data(true).total.belum) return { ok: false, pesan: "Masih ada sisa yang belum diisi. Isi dulu (0 kalau habis)." };
        H.status = "diterima"; H.telat = !!p.telat; H.uang = p.uang; H.oleh = S.sesi.nama; var d = new Date(); H.jam = ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
        return { ok: true, hari: data(owner()) };
      case "cabangBuka": H.status = "buka"; return { ok: true, hari: data(true) };
      case "cabangLaporan": return { ok: true, dari: HARI, sampai: HARI, pusat: { laku: 312, jual: 3120000, hak: 2620000 },
        cabang: [{ id: 1, nama: "Ibu Neneng", hari: 7, bawa: 196, laku: 168, basi: 3, jual: 1680000, harus: 1497000, uang: 1495000, selisih: -2000, kresek: 21000, mitra: 1372000, untung: 125000, belum: 0 }] };
      case "cabangAtur": return { ok: true, cabang: DB.cabang, hargaBayar: [[10000, 9000], [5000, 4500]],
        mitra: MITRA.map(function (x) { var q = hrg(x.row); return { gid: x.row, nama: x.nama, setor: x.mitra, jual: 10000, bayar: q.bayar, mitra: q.mitra, khusus: x.cabang != null }; }) };
      case "cabangKelola": return { ok: true, id: 1 };
    }
    return { ok: false, pesan: "Di contoh ini tombol itu tidak dipakai." };
  }
  function api(aksi, isi) {
    var res = jawab(aksi, JSON.parse(JSON.stringify(isi || {})));
    return new Promise(function (ok) { setTimeout(function () { ok(res); }, 150); });
  }
  var tt;
  function toast(t) { var e = document.getElementById("toast"); e.textContent = t; e.classList.add("show"); clearTimeout(tt); tt = setTimeout(function () { e.classList.remove("show"); }, 2200); }
  function esc(s) { var d = document.createElement("div"); d.textContent = s == null ? "" : String(s); return d.innerHTML; }
  function rp(n) { return (n < 0 ? "− " : "") + "Rp " + Math.abs(Math.round(n)).toLocaleString("id-ID"); }
  function sedangKetik() { var a = document.activeElement; return a && a.tagName === "INPUT" && a.type !== "checkbox"; }
  var tunda = false;
  function renderLatar() { if (sedangKetik()) { tunda = true; return; } render(); }
  document.addEventListener("focusout", function () { setTimeout(function () { if (tunda && !sedangKetik()) render(); }, 300); });
  var PERAN = [["cabang", "HP cabang", "Cabang Ibu Neneng"], ["petugas", "Petugas pusat", "Petugas"], ["owner", "Owner (kamu)", "Aa Jidun"]];
  function alat() { return { api: api, daftarCabang: function () { return daftar(true); }, titikCabang: function (s) { return '<span class="tc ' + s + '"></span>'; }, statusCabang: function (g) { return g.nomor == null ? "nomor" : g.aman ? "ok" : "nego"; }, esc: esc, rp: rp, toast: toast, render: render, renderLatar: renderLatar, sesiHabis: function () { return false; }, S: S, versi: "77 contoh",
    keluar: function () { toast("Di aplikasi asli, ini kembali ke layar PIN."); } }; }
  function render() {
    tunda = false;
    var a = document.getElementById("app"), p = S.sesi.peran;
    var h = '<div class="banner"><b>Contoh tampilan.</b> Datanya pura-pura dan tidak tersimpan. Pilih mau lihat dari HP siapa:</div><div class="who-k">' +
      PERAN.map(function (x) { return '<button type="button" data-peran="' + x[0] + '" class="' + (p === x[0] ? "on" : "") + '">' + x[1] + '</button>'; }).join("") + '</div>';
    if (p === "cabang") {
      a.innerHTML = h + '<p class="hint">Penjaga cabang buka link aplikasi yang sama, masuk pakai PIN cabang. Dia langsung dapat layar ini saja, tanpa menu pusat.</p><div id="isi"></div>';
      window.LapakCabang.saya(document.getElementById("isi"), alat());
    } else {
      a.innerHTML = h + '<p class="hint">' + (p === "owner" ? "Owner: menu Lainnya → Cabang. Ada Hari ini, Laporan, dan Atur cabang (PIN, harga)." : "Petugas pusat: menu Lainnya → Cabang. Cek isian cabang dan terima setoran jam 12.") + '</p><div id="isi" class="list"></div>';
      window.LapakCabang.pusat(document.getElementById("isi"), alat());
    }
    a.querySelectorAll("[data-peran]").forEach(function (b) {
      b.onclick = function () { var x = PERAN.filter(function (z) { return z[0] === b.getAttribute("data-peran"); })[0]; S.sesi = { peran: x[0], nama: x[2] }; window.LapakCabang.reset(); render(); window.scrollTo(0, 0); };
    });
  }
  S.sesi = { peran: "cabang", nama: "Cabang Ibu Neneng" };
  render();
})();
