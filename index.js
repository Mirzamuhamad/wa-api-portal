const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');

const app = express();
app.use(express.json());

// --- KONFIGURASI CLIENT ---
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        handleSIGINT: false,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

client.on('qr', (qr) => {
    console.log('SCAN QR CODE INI DENGAN WHATSAPP ADMIN:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('WhatsApp Admin siap menerima perintah!');
});

// --- FUNGSI PEMBANTU (Helper) ---
const formatPhone = (phone) => {
    let formatted = phone.replace(/\D/g, '');
    if (formatted.startsWith('0')) {
        formatted = '62' + formatted.substr(1);
    }
    return `${formatted}@c.us`;
};

// Fungsi delay untuk menghindari spam/banned
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// --- ENDPOINT UNTUK BROWSER (GET) ---
// Mendukung multi-url dengan koma: urls=http://A.pdf,http://B.jpg
app.get('/api/send-wa', async (req, res) => {
    const { phone, msg, urls, captions } = req.query;

    if (!phone || (!msg && !urls)) {
        return res.send("Format salah! Butuh nomor WA dan (pesan atau urls).");
    }

    try {
        const chatId = formatPhone(phone);
        let report = [];

        // 1. Kirim pesan teks utama jika ada
        if (msg) {
            await client.sendMessage(chatId, msg);
            report.push("Pesan teks terkirim");
            await delay(1000);
        }

        // 2. Logika Multi-File
        if (urls) {
            const urlList = urls.split(','); // Memecah string menjadi array
            const captionList = captions ? captions.split(',') : [];

            for (let i = 0; i < urlList.length; i++) {
                const currentUrl = urlList[i].trim();
                const currentCaption = captionList[i] ? captionList[i].trim() : "";

                try {
                    const currentUrl = urlList[i].trim();
                    const currentCaption = captionList[i] ? captionList[i].trim() : "";

                    // Tambahkan opsi { unsafeMime: true } di sini
                    const media = await MessageMedia.fromUrl(currentUrl, { unsafeMime: true });

                    await client.sendMessage(chatId, media, { caption: currentCaption });
                    report.push(`File ke-${i + 1} (${currentCaption}) Berhasil`);

                    await delay(2000);
                } catch (mediaError) {
                    report.push(`File ke-${i + 1} Gagal: ${mediaError.message}`);
                }
            }
        }

        res.send(`<h3>Laporan Pengiriman:</h3><ul>${report.map(item => `<li>${item}</li>`).join('')}</ul>`);
    } catch (err) {
        console.error(err);
        res.status(500).send("❌ Gagal total: " + err.message);
    }
});

// --- ENDPOINT UNTUK ASP.NET / POSTMAN (POST) ---
app.post('/api/send-wa', async (req, res) => {
    const { phone, message, url, files } = req.body;

    if (!phone || (!message && !url && !files)) {
        return res.status(400).json({ success: false, message: 'Data tidak lengkap' });
    }

    try {
        const chatId = formatPhone(phone);

        // 1. Kirim teks utama jika ada
        if (message) {
            await client.sendMessage(chatId, message);
            await delay(1000);
        }

        // 2. Kirim Single Media (jika ada parameter 'url')
        if (url) {
            // Kita tambahkan { unsafeMime: true } juga di sini agar aman
            const media = await MessageMedia.fromUrl(url, { unsafeMime: true });
            await client.sendMessage(chatId, media, { caption: req.body.caption || "" });
            await delay(1500);
        }

        // 3. Kirim Multi Files (Array JSON)
        if (files && Array.isArray(files)) {
            for (const file of files) {
                try {
                    // Gunakan { unsafeMime: true } untuk setiap file dalam array
                    const media = await MessageMedia.fromUrl(file.url, { unsafeMime: true });
                    await client.sendMessage(chatId, media, { caption: file.caption || "" });
                    
                    // Jeda agar tidak dianggap spam
                    await delay(2000);
                } catch (fileErr) {
                    console.error(`Gagal mengirim file: ${file.url}`, fileErr.message);
                    // Lanjut ke file berikutnya jika satu gagal
                }
            }
        }

        res.json({ success: true, message: 'Permintaan berhasil diproses' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

client.initialize();

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server API WA berjalan di http://localhost:${PORT}`);
});


// Penggunaan api WA
// http://localhost:3000/api/send-wa?phone=6281xxxxxxx&url=https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf&caption=IniGambarTest

// dengan masing2 caption
// http://localhost:3000/api/send-wa?phone=6281xxxxxxx&urls=https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf,https://picsum.photos/400/300&captions=Ini_PDF,Ini_Gambar&msg=Halo_Admin_Ini_Banyak_File


// tanpa caption
// http://localhost:3000/api/send-wa?phone=6281xxxxxxx&urls=https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf,https://picsum.photos/400/300&msg=Halo_Admin_Ini_Banyak_File


// hanya 1 file
// http://localhost:3000/api/send-wa?phone=6281xxxxxxx&urls=https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf&msg=Halo_Admin_Ini_Banyak_File



