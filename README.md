# WhatsApp AI Voice Note Broadcaster

Automation tool untuk mengirim Voice Note (VN) WhatsApp secara otomatis menggunakan AI dan Text-to-Speech (TTS) natural.

Project ini menggabungkan:
- **Groq AI** (`meta-llama/llama-4-scout-17b-16e-instruct`) untuk generate teks jawaban cerdas/gaul.
- **Edge-TTS** (Microsoft Edge TTS) untuk generate suara Bahasa Indonesia yang natural (`id-ID-GadisNeural`).
- **Puppeteer** untuk otomatisasi WhatsApp Web.
- **FFmpeg** untuk konversi audio ke format OGG (format native VN WhatsApp).

## Fitur
- **AI Response**: Otomatis bikin teks jawaban pakai Llama 4.
- **Natural Voice**: Suara TTS jernih, seperti manusia (bukan robot kaku).
- **Dual Mode**:
  1. **Single Mode**: Kirim ke satu kontak/nomor manual.
  2. **Broadcast Mode**: Kirim ke banyak nomor sekaligus (list hardcoded).
- **Direct Link**: Otomatis deteksi nomor HP dan bypass search bar WA (lebih cepat).

## Prasyarat
1.  **Node.js** (v18+)
2.  **Python** (v3.10+) -> Pastikan command `python` bisa jalan di terminal.
3.  **Google Chrome** (Optional, script akan coba pakai Chrome yang terinstall atau download Chromium sendiri).

## Instalasi

1.  **Clone/Download** repo ini.
2.  **Install Dependencies Node.js**:
    ```bash
    npm install
    ```
3.  **Install Dependencies Python** (untuk TTS):
    ```bash
    pip install edge-tts
    ```
4.  **Setup Environment Variable**:
    - Buat file `.env` (bisa copy dari `.env_example` kalau ada, atau buat baru).
    - Isi API Key Groq Anda:
    ```env
    GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxx
    # CHROME_PATH=C:\Program Files\Google\Chrome\Application\chrome.exe (Opsional jika puppeteer error)
    ```

## Cara Pakai

1.  **Jalankan Script**:
    ```bash
    node main.js
    ```

2.  **Pilih Mode**:
    - Ketik `1` untuk **Single Mode**:
        - Masukkan Prompt AI (misal: "Ajak nongkrong").
        - Masukkan Nama Kontak atau Nomor HP (misal: "Arya" atau "62812345678").
    - Ketik `2` untuk **Broadcast Mode**:
        - Edit dulu list nomor di file `main.js` bagian `BROADCAST_LIST`.
        - Masukkan Prompt AI.
        - Script akan mengirim VN ke semua nomor di list satu per satu.

## Pengaturan Broadcast List
Buka file `main.js`, edit bagian paling atas:

```javascript
const BROADCAST_LIST = [
    "6281234567890", // Pake format internasional tanpa +
    "6289876543210",
    "Ucup Surucup"   // Bisa juga pake namma kontak yang sudah disave
]
```

## Troubleshooting
- **Error Python/Edge-TTS**: Pastikan `python` dan `pip` sudah masuk ke PATH environment variable Windows. Cek dengan `python --version`.
- **Puppeteer Error**: Kalau browser ga mau jalan, coba set `CHROME_PATH` di `.env` ke lokasi exe Chrome Anda.
- **WhatsApp Web Stuck**: Script kadang butuh waktu buat load chat. Kalau stuck di "Waiting for chat...", coba refresh atau login ulang scan QR.

## Credits
- [Edge-TTS](https://github.com/rany2/edge-tts)
- [Puppeteer](https://pptr.dev/)
- [Groq Cloud](https://console.groq.com/)
