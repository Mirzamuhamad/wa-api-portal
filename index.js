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

// --- ENDPOINT UNTUK BROWSER (GET) ---
// Bisa kirim teks saja: ?phone=xxx&msg=halo
// Bisa kirim media: ?phone=xxx&url=http://...&msg=caption
app.get('/api/send-wa', async (req, res) => {
    const { phone, msg, url } = req.query;

    if (!phone || (!msg && !url)) {
        return res.send("Format salah! Butuh phone dan (msg atau url).");
    }

    try {
        const chatId = formatPhone(phone);
        
        if (url) {
            // Jika ada URL, kirim media
            const media = await MessageMedia.fromUrl(url);
            await client.sendMessage(chatId, media, { caption: msg || "" });
            res.send(`✅ Media terkirim ke ${phone}`);
        } else {
            // Jika tidak ada URL, kirim teks biasa
            await client.sendMessage(chatId, msg);
            res.send(`✅ Pesan teks terkirim ke ${phone}`);
        }
    } catch (err) {
        res.status(500).send("❌ Gagal: " + err.message);
    }
});

// --- ENDPOINT UNTUK ASP.NET / POSTMAN (POST) ---
app.post('/api/send-wa', async (req, res) => {
    const { phone, message, url } = req.body;

    if (!phone || (!message && !url)) {
        return res.status(400).json({ success: false, message: 'Data tidak lengkap' });
    }

    try {
        const chatId = formatPhone(phone);

        if (url) {
            const media = await MessageMedia.fromUrl(url);
            await client.sendMessage(chatId, media, { caption: message || "" });
        } else {
            await client.sendMessage(chatId, message);
        }

        res.json({ success: true, message: 'Berhasil terkirim' });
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
// http://localhost:3000/api/send-wa?phone=6281213607209&url=https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf&caption=IniGambarTest