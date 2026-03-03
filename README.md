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

// dengan masing2 caption
// http://localhost:3000/api/send-wa?phone=6281xxxxxxx&urls=https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf,https://picsum.photos/400/300&captions=Ini_PDF,Ini_Gambar&msg=Halo_Admin_Ini_Banyak_File


// tanpa caption
// http://localhost:3000/api/send-wa?phone=6281xxxxxxx&urls=https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf,https://picsum.photos/400/300&msg=Halo_Admin_Ini_Banyak_File


// hanya 1 file
// http://localhost:3000/api/send-wa?phone=6281xxxxxxx&urls=https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf&msg=Halo_Admin_Ini_Banyak_File




2. Kirim Media
Endpoint: POST /api/send-wa
Body (JSON):

JSON
{
    "phone": "6281213607209",
    "message": "Halo, berikut adalah dokumen Anda",
    "files": [
        {
            "url": "https://pemerintah.com/berkas.pdf",
            "caption": "Dokumen PDF"
        },
        {
            "url": "https://picsum.photos/400/300",
            "caption": "Foto Pendukung"
        }
    ]
}
Menjalankan di Background (Produksi)
Gunakan PM2 agar API tetap berjalan meskipun terminal ditutup:

1. Instalasi PM2Instal PM2 secara global di komputer atau server Anda menggunakan npm:Bashnpm install pm2 -g
2. Menjalankan Aplikasi dengan PM2Masuk ke folder project Anda, lalu jalankan perintah ini:Bashpm2 start index.js --name "wa-api-portal"
index.js: Nama file utama Anda.--name "wa-api-portal": Memberikan nama pada proses agar mudah dikelola.

3. Perintah Utama PM2 yang Sering Digunakan Perintah Fungsi

=> pm2 list
Melihat daftar aplikasi yang sedang berjalan dan statusnya.

=> pm2 logs wa-api-portal
Melihat log (termasuk untuk scan QR Code jika perlu).

=> pm2 restart wa-api-portal
Memuat ulang aplikasi (lakukan ini jika Anda edit kode).

=> pm2 stop wa-api-portal
Memberhentikan aplikasi sementara.

=> pm2 delete wa-api-portal
Menghapus aplikasi dari daftar PM2.

=> pm2 monit 
Monitoring dashboard (RAM, CPU, dan Log secara real-time).

4. Cara Scan QR di PM2Karena PM2 berjalan di latar belakang (background), QR Code tidak akan langsung muncul. Anda harus memunculkannya melalui log:Jalankan aplikasi: 

=> pm2 start index.js --name "wa-api-portal"

Buka log: 
=> pm2 logs wa-api-portal
Scan QR yang muncul di terminal tersebut.

5. Membuat Auto-Start Saat Windows/Server RestartAgar saat server mati listrik atau restart, API WA Anda otomatis menyala sendiri tanpa perlu diketik manual:Untuk Windows:Gunakan library pm2-windows-startup: 
=> install pm2-windows-startup -g
=> pm2-startup install
=> pm2 save

Untuk Linux (Ubuntu/CentOS):Bashpm2 startup
# Ikuti instruksi perintah yang muncul di layar, lalu:
pm2 save

6. Tips ProduksiJika Anda melihat RAM aplikasi terus membengkak (karena Puppeteer/Chrome), Anda bisa mengatur agar PM2 restart otomatis jika RAM melebihi batas tertentu:
=> pm2 start index.js --name "wa-api-portal" --max-memory-restart 500M
