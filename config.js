// Server data: Supabase (project pusatjajananaajidun). Semua permintaan lewat satu pintu: fungsi api() di database.
// Kunci di bawah adalah kunci publik (publishable): aman ditaruh di aplikasi, karena tabel terkunci dan hanya api() yang bisa dipanggil.
// Server lama (Apps Script, untuk kembali kalau perlu):
// https://script.google.com/macros/s/AKfycbwBGb-2bQ49bkpJsfw6Fg86zynTLScMQVYHlRF14OXDwTFbeZtSW1JWHNtev81ESwQIsg/exec
window.API_URL = "https://ivxgxuvedobyrghzwwyl.supabase.co/rest/v1/rpc/api";
window.API_KEY = "sb_publishable_Zy5SU141FYPeXxHrWOqmgA_rtqfE10F";
// Kirim {aksi, token, ...} ke server; hasilnya Response biasa (pakai .json()) dengan bentuk balasan yang sama seperti Apps Script dulu.
window.kirimAPI = function (isi) {
  return fetch(window.API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "apikey": window.API_KEY },
    body: JSON.stringify({ p: isi })
  });
};
// Awalan data yang disimpan di HP. Versi uji pakai awalan sendiri supaya tidak bercampur dengan aplikasi lama
// (sesi, antrean yang belum terkirim, dll). Saat resmi pindah, ganti jadi "lapak." setelah antrean lama kosong.
window.SIMPAN_AWAL = "lapak.uji.";
