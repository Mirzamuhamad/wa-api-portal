# WhatsApp API Gateway (Node.js)

API Gateway sederhana menggunakan `whatsapp-web.js` untuk mengirim pesan teks dan media melalui HTTP Request.

## Fitur
- Kirim pesan teks (GET/POST)
- Kirim media via URL (Gambar, PDF, Video)
- Auto-format nomor telepon ke standar internasional (62)
- Session management (tidak perlu scan QR setiap restart)

## Prasyarat
- Node.js versi 18.x atau lebih baru
- WhatsApp di Smartphone untuk proses pairing

## Instalasi

1. Clone repository ini:
   ```bash
   git clone [https://github.com/username/repository-anda.git](https://github.com/username/repository-anda.git)
   cd repository-anda
Instal dependencies:

Bash
- npm install
Jalankan aplikasi:

Bash
- node index.js
Scan QR Code yang muncul di terminal menggunakan WhatsApp Anda.

Penggunaan API
1. Kirim Teks
Endpoint: GET /api/send-wa?phone=628xxx&msg=Halo

// Penggunaan api WA Text saja
http://localhost:3000/api/send-wa?phone=62812xxxxxx&msg=Test API WA sendiri

// Penggunaan api WA dengan Media
http://localhost:3000/api/send-wa?phone=62812xxxxxx&url=https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf&caption=IniGambarTest

2. Kirim Media
Endpoint: POST /api/send-wa
Body (JSON):

JSON
{
    "phone": "628xxx",
    "message": "Caption pesan",
    "url": "[https://link-file.com/dokumen.pdf](https://link-file.com/dokumen.pdf)"
}
Menjalankan di Background (Produksi)
Gunakan PM2 agar API tetap berjalan meskipun terminal ditutup:

Bash
npm install pm2 -g
pm2 start index.js --name "wa-api"

