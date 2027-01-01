import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const QRIS_STORE_PATH = path.join(__dirname, 'qris-photo-store.json');
const CLIENTS_STORE_PATH = path.join(__dirname, 'registered-clients-store.json');
const APP_STATE_STORE_PATH = path.join(__dirname, 'app-state-store.json');

interface StoredRegisteredClient {
  id: string;
  uid: string;
  clientName: string;
  username: string;
  password: string;
  email: string;
  whatsapp?: string;
  photoURL?: string | null;
  registeredAt: string;
  lastLoginAt?: string;
  bonusStamps?: number;
  isActive: boolean;
}

interface StoredAppState {
  bookings?: any[];
  deletedBookingIds?: string[];
  bookedSlots?: Record<string, string[]>;
  studioConfig?: any;
  makeupCategories?: any[];
  portfolioItems?: any[];
  packages?: any[];
  addOns?: any[];
  locationZones?: any[];
  expenses?: any[];
  timeSlots?: any[];
  reviews?: any[];
  deletedReviewIds?: string[];
  updatedAt: string;
}

let memoryAppStateCache: StoredAppState | null | undefined = undefined;
let memoryClientsCache: StoredRegisteredClient[] | undefined = undefined;
let currentServerDataVersion: string = `v-${Date.now()}`;
let appStateWriteTimer: NodeJS.Timeout | null = null;
let clientsWriteTimer: NodeJS.Timeout | null = null;

function bumpServerDataVersion(): string {
  currentServerDataVersion = `v-${Date.now()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;
  return currentServerDataVersion;
}

function normalizePackagesList(rawPackages: any[]): any[] {
  return rawPackages
    .filter((item) => item && typeof item === 'object')
    .map((p, idx) => ({
      ...p,
      id: typeof p.id === 'string' && p.id.trim() ? p.id : `pkg-custom-${idx + 1}`,
      indexNumber:
        typeof p.indexNumber === 'string' && p.indexNumber.trim()
          ? p.indexNumber
          : String(idx + 1).padStart(2, '0'),
      name: typeof p.name === 'string' && p.name.trim() ? p.name : 'Paket Make-Up',
      categoryLabel:
        typeof p.categoryLabel === 'string' && p.categoryLabel.trim()
          ? p.categoryLabel
          : 'Layanan Make-Up',
      price: Number.isFinite(Number(p.price)) ? Number(p.price) : 0,
      durationMinutes:
        Number.isFinite(Number(p.durationMinutes)) && Number(p.durationMinutes) > 0
          ? Number(p.durationMinutes)
          : 90,
      longevityClaim:
        typeof p.longevityClaim === 'string' ? p.longevityClaim : 'Tahan Lama',
      idealFor: typeof p.idealFor === 'string' ? p.idealFor : '',
      description: typeof p.description === 'string' ? p.description : '',
      includes: Array.isArray(p.includes)
        ? p.includes.filter((x: unknown) => typeof x === 'string')
        : [],
      productsHighlight:
        typeof p.productsHighlight === 'string' ? p.productsHighlight : '',
    }));
}

function sanitizeAppStateBranding(state: any): any {
  if (!state || typeof state !== 'object') return state;
  let str = JSON.stringify(state);
  str = str.replace(/Atelier Sora/g, 'Alya Dara');
  str = str.replace(/Sora Larasati/g, 'Alya Dara');
  str = str.replace(/SORA-/g, 'ALYA-');
  try {
    const parsed = JSON.parse(str);
    if (Array.isArray(parsed.packages)) {
      parsed.packages = normalizePackagesList(parsed.packages);
    }
    return parsed;
  } catch {
    return state;
  }
}

function readStoredAppState(): StoredAppState | null {
  if (memoryAppStateCache !== undefined) {
    return memoryAppStateCache;
  }
  try {
    if (fs.existsSync(APP_STATE_STORE_PATH)) {
      const raw = fs.readFileSync(APP_STATE_STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const sanitized = sanitizeAppStateBranding(parsed);
        memoryAppStateCache = sanitized;
        return sanitized;
      }
    }
  } catch {
    // Ignore read error
  }
  memoryAppStateCache = null;
  return null;
}

function writeStoredAppState(state: StoredAppState): void {
  const sanitized = sanitizeAppStateBranding(state);
  memoryAppStateCache = sanitized;
  bumpServerDataVersion();
  if (appStateWriteTimer) {
    clearTimeout(appStateWriteTimer);
  }
  appStateWriteTimer = setTimeout(async () => {
    appStateWriteTimer = null;
    if (!memoryAppStateCache) return;
    const tmpPath = `${APP_STATE_STORE_PATH}.tmp`;
    try {
      await fs.promises.writeFile(
        tmpPath,
        JSON.stringify(memoryAppStateCache, null, 2),
        'utf-8'
      );
      await fs.promises.rename(tmpPath, APP_STATE_STORE_PATH);
    } catch (err) {
      console.error('Failed to persist centralized app state:', err);
    }
  }, 150);
}

const passwordResetCodes = new Map<
  string,
  { code: string; email: string; username: string; expiresAt: number }
>();

function readStoredClients(): StoredRegisteredClient[] {
  if (memoryClientsCache !== undefined) {
    return memoryClientsCache;
  }
  try {
    if (fs.existsSync(CLIENTS_STORE_PATH)) {
      const raw = fs.readFileSync(CLIENTS_STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        memoryClientsCache = parsed;
        return parsed;
      }
    }
  } catch {
    // Ignore read error
  }
  memoryClientsCache = [];
  return memoryClientsCache;
}

function writeStoredClients(clients: StoredRegisteredClient[]): void {
  memoryClientsCache = clients;
  bumpServerDataVersion();
  if (clientsWriteTimer) {
    clearTimeout(clientsWriteTimer);
  }
  clientsWriteTimer = setTimeout(async () => {
    clientsWriteTimer = null;
    if (!memoryClientsCache) return;
    const tmpPath = `${CLIENTS_STORE_PATH}.tmp`;
    try {
      await fs.promises.writeFile(
        tmpPath,
        JSON.stringify(memoryClientsCache, null, 2),
        'utf-8'
      );
      await fs.promises.rename(tmpPath, CLIENTS_STORE_PATH);
    } catch (err) {
      console.error('Failed to persist registered clients:', err);
    }
  }, 150);
}

// ============================================================================
// ZIP ARCHIVE BUILDER & SOURCE CODE COLLECTOR (FOR CUSTOM DOMAIN DEPLOYMENT)
// ============================================================================
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function computeCrc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createZipArchiveBuffer(
  entries: Array<{ relativePath: string; content: Buffer }>
): Buffer {
  const localFileChunks: Buffer[] = [];
  const centralDirChunks: Buffer[] = [];
  let currentOffset = 0;

  const now = new Date();
  const dosTime =
    ((now.getHours() & 0x1f) << 11) |
    ((now.getMinutes() & 0x3f) << 5) |
    ((now.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((now.getFullYear() - 1980) & 0x7f) << 9) |
    (((now.getMonth() + 1) & 0x0f) << 5) |
    (now.getDate() & 0x1f);

  for (const entry of entries) {
    const cleanPath = entry.relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
    const fileNameBuf = Buffer.from(cleanPath, 'utf-8');
    const uncompressedBuf = entry.content;
    const compressedBuf = zlib.deflateRawSync(uncompressedBuf);
    const crc = computeCrc32(uncompressedBuf);

    // Local file header (30 bytes + filename)
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); // signature
    localHeader.writeUInt16LE(20, 4); // version needed to extract (2.0)
    localHeader.writeUInt16LE(0x0800, 6); // general purpose bit flag (UTF-8)
    localHeader.writeUInt16LE(8, 8); // compression method: 8 = deflate
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressedBuf.length, 18);
    localHeader.writeUInt32LE(uncompressedBuf.length, 22);
    localHeader.writeUInt16LE(fileNameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28); // extra field length

    localFileChunks.push(localHeader, fileNameBuf, compressedBuf);

    // Central directory file header (46 bytes + filename)
    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0); // signature
    centralHeader.writeUInt16LE(20, 4); // version made by
    centralHeader.writeUInt16LE(20, 6); // version needed
    centralHeader.writeUInt16LE(0x0800, 8); // UTF-8 flag
    centralHeader.writeUInt16LE(8, 10); // deflate
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressedBuf.length, 20);
    centralHeader.writeUInt32LE(uncompressedBuf.length, 24);
    centralHeader.writeUInt16LE(fileNameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30); // extra field len
    centralHeader.writeUInt16LE(0, 32); // file comment len
    centralHeader.writeUInt16LE(0, 34); // disk number
    centralHeader.writeUInt16LE(0, 36); // internal attrs
    centralHeader.writeUInt32LE(0, 38); // external attrs
    centralHeader.writeUInt32LE(currentOffset, 42); // relative offset of local header

    centralDirChunks.push(centralHeader, fileNameBuf);
    currentOffset +=
      localHeader.length + fileNameBuf.length + compressedBuf.length;
  }

  const centralDirBuffer = Buffer.concat(centralDirChunks);
  const eocdBuffer = Buffer.alloc(22);
  eocdBuffer.writeUInt32LE(0x06054b50, 0); // EOCD signature
  eocdBuffer.writeUInt16LE(0, 4); // disk number
  eocdBuffer.writeUInt16LE(0, 6); // central dir start disk
  eocdBuffer.writeUInt16LE(entries.length, 8); // total entries on disk
  eocdBuffer.writeUInt16LE(entries.length, 10); // total entries
  eocdBuffer.writeUInt32LE(centralDirBuffer.length, 12); // size of central dir
  eocdBuffer.writeUInt32LE(currentOffset, 16); // offset of central dir
  eocdBuffer.writeUInt16LE(0, 20); // comment length

  return Buffer.concat([...localFileChunks, centralDirBuffer, eocdBuffer]);
}

function buildDomainDeploymentGuideMarkdown(): string {
  return `# PANDUAN LENGKAP DEPLOY & AKSES MENGGUNAKAN DOMAIN SENDIRI
Website **Alya Dara Make-Up** — Full-Stack React + Vite + Express + Firebase

Seluruh file codingan (source code) di dalam paket \`.zip\` ini sudah lengkap 100% (Frontend + Backend API + Konfigurasi Database Firebase) dan siap dijalankan di komputer lokal, VPS, cPanel Node.js, maupun Cloud Hosting dengan domain milik Anda sendiri (misal: \`www.alyadaramakeup.com\` atau \`alyadaramakeup.id\`).

---

## 1. Struktur File Codingan Utama
- \`package.json\` — Daftar library & perintah build/start aplikasi
- \`server.ts\` — Server utama (Express API untuk QRIS, WhatsApp, Kalkulator Jarak, Akun Client, & Kode Verifikasi Gmail)
- \`index.html\` & \`vite.config.ts\` — Konfigurasi halaman utama & bundler Vite
- \`firebase-applet-config.json\` & \`firestore.rules\` — Konfigurasi koneksi database Firebase Firestore & Authentication
- \`src/App.tsx\` — Halaman utama Client, Kalender Jadwal, Kalkulator Transport, Promo, Riwayat Pesanan & Pelunasan DP
- \`src/components/AdminDashboard.tsx\` — Dashboard Admin lengkap (Jadwal, Pesanan, Data User Daftar, Promo, Rekening/QRIS, Footer WA & Social Media)
- \`src/components/QRISPaymentModal.tsx\` — Modal Pembayaran QRIS & Upload Bukti Transfer
- \`src/components/BookingsDrawer.tsx\` — Drawer Detail Pesanan & Invoice Client
- \`src/data/makeupData.ts\` — Data Katalog Layanan, Harga, Zona Lokasi, & Rumus Transport

---

## 2. Cara Menjalankan di Komputer Lokal (Testing)
1. Pastikan **Node.js** (versi 18 / 20 / 22+) sudah terinstal di komputer Anda.
2. Ekstrak file \`alya-dara-makeup-full-source-code.zip\` ke dalam sebuah folder.
3. Buka terminal / Command Prompt di folder tersebut, lalu jalankan:
   \`\`\`bash
   npm install
   npm run dev
   \`\`\`
4. Buka browser ke \`http://localhost:3000\`.

---

## 3. Cara Hosting & Menghubungkan ke Domain Sendiri (.com / .id)

### OPSI A: Menggunakan Railway / Render (Paling Mudah & Otomatis HTTPS)
1. Upload seluruh isi folder codingan ini ke repository **GitHub** Anda.
2. Buat akun di **Railway.app** atau **Render.com**, lalu pilih **New Web Service** dari repository GitHub tersebut.
3. Isi pengaturan Build & Start:
   - **Build Command:** \`npm install && npm run build\`
   - **Start Command:** \`npx tsx server.ts\` (atau \`NODE_ENV=production npx tsx server.ts\`)
   - **Environment Variable:** \`NODE_ENV=production\` dan \`PORT=3000\`
4. Masuk ke menu **Settings -> Custom Domain** di Railway/Render, ketik domain Anda (misal \`www.alyadaramakeup.com\`).
5. Salin **CNAME / A Record** yang diberikan ke pengaturan DNS tempat Anda membeli domain (Niagahoster, Hostinger, Rumahweb, Cloudflare, dll).

### OPSI B: Menggunakan Hosting cPanel (Setup Node.js App — Niagahoster / Hostinger / Domainesia)
1. Pada komputer Anda, jalankan \`npm install && npm run build\` agar folder \`dist/\` terbentuk, atau bisa langsung di-build di cPanel.
2. Login ke **cPanel** Anda -> buka menu **Setup Node.js App** -> klik **Create Application**:
   - **Node.js version:** 20.x atau 22.x
   - **Application mode:** Production
   - **Application root:** \`alya-dara-makeup\`
   - **Application URL:** Pilih domain Anda (misal \`alyadaramakeup.com\`)
   - **Application startup file:** \`server.ts\` (atau gunakan perintah \`npx tsx server.ts\`)
3. Upload file \`.zip\` codingan ini melalui **File Manager** ke folder \`alya-dara-makeup\` lalu klik **Extract**.
4. Klik **Run NPM Install** di halaman Setup Node.js App, lalu klik **Restart**.

### OPSI C: Menggunakan VPS (Ubuntu / Debian + Nginx + PM2)
\`\`\`bash
npm install
npm run build
npm install -g pm2 tsx
NODE_ENV=production PORT=3000 pm2 start server.ts --interpreter tsx --name alya-dara-makeup
\`\`\`
Kemudian arahkan Nginx Reverse Proxy dari domain Anda (\`server_name alyadaramakeup.com;\`) ke \`http://127.0.0.1:3000\` dan pasang SSL gratis dengan \`certbot --nginx\`.

---

## 4. PENTING: Daftarkan Domain Sendiri di Firebase Console
Agar database **Firebase Firestore** dan **Login** tetap berjalan lancar ketika diakses dari domain baru Anda:
1. Buka [Firebase Console](https://console.firebase.google.com/).
2. Pilih project Firebase Anda (tertera di \`firebase-applet-config.json\`).
3. Masuk ke menu **Authentication** -> tab **Settings** -> **Authorized domains**.
4. Klik **Add domain** dan tambahkan nama domain Anda (contoh: \`alyadaramakeup.com\` dan \`www.alyadaramakeup.com\`).
`;
}

interface SourceFileItem {
  relativePath: string;
  sizeBytes: number;
  category: 'Konfigurasi & Server' | 'Komponen UI (React)' | 'Data & Firebase';
  content: Buffer;
}

function collectProjectSourceFiles(): SourceFileItem[] {
  const ignoredDirs = new Set([
    'node_modules',
    '.git',
    '.gmp_cache',
    'dist',
    '.next',
    'coverage',
  ]);
  const ignoredFiles = new Set(['bun.lock', 'package-lock.json', '.DS_Store']);

  const collected: SourceFileItem[] = [];

  function walkDir(currentAbsDir: string, relPrefix: string) {
    let items: fs.Dirent[] = [];
    try {
      items = fs.readdirSync(currentAbsDir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const item of items) {
      if (item.name.startsWith('.') && item.name !== '.env.example' && item.name !== '.gitignore') {
        continue;
      }
      const relPath = relPrefix ? `${relPrefix}/${item.name}` : item.name;
      const absPath = path.join(currentAbsDir, item.name);

      if (item.isDirectory()) {
        if (ignoredDirs.has(item.name)) continue;
        walkDir(absPath, relPath);
      } else if (item.isFile()) {
        if (ignoredFiles.has(item.name)) continue;
        try {
          const stat = fs.statSync(absPath);
          // Skip unusually huge binary files > 5MB
          if (stat.size > 5 * 1024 * 1024) continue;
          let content = fs.readFileSync(absPath);

          // Jika file adalah package.json, sesuaikan versi agar 100% kompatibel dengan NPM publik di Windows/Mac/Linux
          if (relPath === 'package.json') {
            const publicCompatiblePackageJson = {
              name: 'alya-dara-makeup-website',
              private: true,
              version: '1.0.0',
              type: 'module',
              scripts: {
                dev: 'npx tsx server.ts',
                build: 'vite build',
                start: 'npx tsx server.ts',
                preview: 'vite preview',
              },
              dependencies: {
                '@google/genai': 'latest',
                '@tailwindcss/vite': '^4.0.14',
                '@types/google.maps': '^3.58.1',
                '@types/leaflet': '^1.9.16',
                '@types/qrcode': '^1.5.5',
                '@vis.gl/react-google-maps': '^1.5.2',
                '@vitejs/plugin-react': '^4.3.4',
                dotenv: '^16.4.7',
                express: '^4.21.2',
                firebase: '^11.4.0',
                leaflet: '^1.9.4',
                'lucide-react': '^0.487.0',
                motion: '^12.4.7',
                qrcode: '^1.5.4',
                react: '^19.0.0',
                'react-dom': '^19.0.0',
                tailwindcss: '^4.0.14',
                tsx: '^4.19.3',
                vite: '^6.2.0',
              },
              devDependencies: {
                '@types/express': '^4.17.21',
                '@types/node': '^22.10.0',
                '@types/react': '^19.0.0',
                '@types/react-dom': '^19.0.0',
                autoprefixer: '^10.4.20',
                esbuild: '^0.25.0',
                typescript: '^5.7.3',
              },
            };
            content = Buffer.from(
              JSON.stringify(publicCompatiblePackageJson, null, 2),
              'utf-8'
            );
          }

          let category: SourceFileItem['category'] = 'Konfigurasi & Server';
          if (relPath.startsWith('src/components/')) {
            category = 'Komponen UI (React)';
          } else if (
            relPath.startsWith('src/data/') ||
            relPath.includes('firebase') ||
            relPath.includes('firestore') ||
            relPath.endsWith('-store.json')
          ) {
            category = 'Data & Firebase';
          }
          collected.push({
            relativePath: relPath,
            sizeBytes: content.length,
            category,
            content,
          });
        } catch {
          // ignore unreadable file
        }
      }
    }
  }

  walkDir(__dirname, '');

  // Tambahkan .npmrc agar instalasi di Windows tidak terblokir peer dependency
  const npmrcBuf = Buffer.from('legacy-peer-deps=true\n', 'utf-8');
  collected.unshift({
    relativePath: '.npmrc',
    sizeBytes: npmrcBuf.length,
    category: 'Konfigurasi & Server',
    content: npmrcBuf,
  });

  // Tambahkan script 1-Klik untuk pengguna Windows (JALANKAN-WINDOWS.bat)
  const batScript = [
    '@echo off',
    'echo =========================================================',
    'echo   MENYIAPKAN & MENJALANKAN WEBSITE ALYA DARA MAKE-UP',
    'echo =========================================================',
    'echo.',
    'echo [1/2] Menginstal paket Node.js & tsx...',
    'call npm install --legacy-peer-deps',
    'call npm install tsx --no-save --legacy-peer-deps',
    'echo.',
    'echo [2/2] Menjalankan server di http://localhost:3000 ...',
    'call npx tsx server.ts',
    'pause',
  ].join('\r\n');
  const batBuf = Buffer.from(batScript, 'utf-8');
  collected.unshift({
    relativePath: 'JALANKAN-WINDOWS.bat',
    sizeBytes: batBuf.length,
    category: 'Konfigurasi & Server',
    content: batBuf,
  });

  // Always include PANDUAN-DOMAIN-SENDIRI.md at the top
  const guideBuf = Buffer.from(buildDomainDeploymentGuideMarkdown(), 'utf-8');
  collected.unshift({
    relativePath: 'PANDUAN-DOMAIN-SENDIRI.md',
    sizeBytes: guideBuf.length,
    category: 'Konfigurasi & Server',
    content: guideBuf,
  });

  return collected;
}

interface StoredBankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  branchOrNote?: string;
  isActive: boolean;
}

interface StoredQrisPhoto {
  photoDataUrl?: string;
  fileName?: string;
  qrisMerchantName?: string;
  qrisNmid?: string;
  bankAccounts?: StoredBankAccount[];
  updatedAt: string;
}

function readStoredQrisPhoto(): StoredQrisPhoto | null {
  try {
    if (fs.existsSync(QRIS_STORE_PATH)) {
      const raw = fs.readFileSync(QRIS_STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
    }
  } catch {
    // Ignore read error
  }
  return null;
}

function writeStoredQrisPhoto(data: StoredQrisPhoto | null): void {
  try {
    if (!data) {
      if (fs.existsSync(QRIS_STORE_PATH)) {
        fs.unlinkSync(QRIS_STORE_PATH);
      }
      return;
    }
    fs.writeFileSync(QRIS_STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist QRIS & bank config:', err);
  }
}

export const ADMIN_WHATSAPP_DISPLAY = '081558696018';
export const ADMIN_WHATSAPP_NUMBER = '6281558696018';

export interface WhatsAppDispatchLog {
  messageId: string;
  bookingId: string;
  bookingCode: string;
  clientName: string;
  recipientPhone: string;
  messageType:
    | 'BOOKING_CONFIRMATION'
    | 'H1_PELUNASAN_REMINDER'
    | 'PAYMENT_PROOF_TO_ADMIN'
    | 'PAYMENT_VERIFIED';
  status: 'TERKIRIM_OTOMATIS' | 'TERKIRIM_GATEWAY' | 'MENUNGGU_JADWAL_H1';
  sentAt: string;
  eventDate: string;
  hMinusOneDate: string;
  hMinusOneDeadlineLabel: string;
  totalAmount: number;
  amountDueNow: number;
  remainingBalanceH1: number;
  messagePreview: string;
  waMeUrl: string;
  proofFileName?: string;
}

export interface H1ReminderSchedule {
  scheduleId: string;
  bookingId: string;
  bookingCode: string;
  clientName: string;
  recipientPhone: string;
  eventDate: string;
  hMinusOneDate: string;
  hMinusOneDeadlineLabel: string;
  scheduledSendTime: string;
  remainingBalanceH1: number;
  status: 'TERJADWAL_OTOMATIS' | 'SUDAH_DIKIRIM' | 'LUNAS_TIDAK_PERLU';
  lastSentAt?: string;
  reminderMessage: string;
  waMeUrl: string;
}

const dispatchLogs: WhatsAppDispatchLog[] = [];
const h1Schedules: Map<string, H1ReminderSchedule> = new Map();

function normalizeIndonesianPhone(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '6281200000000';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

function computeHMinusOneDate(eventDateStr: string): {
  isoDate: string;
  formattedIdDate: string;
  deadlineLabel: string;
} {
  try {
    const [year, month, day] = eventDateStr.split('-').map(Number);
    const dt = new Date(Date.UTC(year, (month || 1) - 1, day || 1));
    dt.setUTCDate(dt.getUTCDate() - 1);
    const isoDate = dt.toISOString().slice(0, 10);

    const formattedIdDate = new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(dt);

    return {
      isoDate,
      formattedIdDate,
      deadlineLabel: `${formattedIdDate} · Pukul 18:00 WIB`,
    };
  } catch {
    return {
      isoDate: eventDateStr,
      formattedIdDate: eventDateStr,
      deadlineLabel: `H-1 (${eventDateStr}) · Pukul 18:00 WIB`,
    };
  }
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function buildBookingWhatsAppMessage(params: {
  booking: any;
  studioName: string;
  originName: string;
  qrisMerchantName: string;
  qrisNmid: string;
  h1Info: { isoDate: string; formattedIdDate: string; deadlineLabel: string };
  remainingBalanceH1: number;
}): string {
  const {
    booking,
    studioName,
    originName,
    qrisMerchantName,
    qrisNmid,
    h1Info,
    remainingBalanceH1,
  } = params;

  const tb = booking.transportBreakdown;
  const addOnsText =
    Array.isArray(booking.selectedAddOns) && booking.selectedAddOns.length > 0
      ? booking.selectedAddOns
          .map(
            (a: any) =>
              `  • ${a.name} (${a.quantity}x) = ${formatRupiah(a.subtotal)}`
          )
          .join('\n')
      : '  • Tidak ada layanan tambahan';

  const transportText = tb
    ? tb.isStudioVisit
      ? `Datang ke Studio (${originName}) — Rp 0`
      : tb.roundTripTollFare > 0
      ? `Perjalanan PP - 12% (${formatRupiah(
          tb.distanceCostRoundTrip
        )}) + Tol PP (${formatRupiah(tb.roundTripTollFare)}) = ${formatRupiah(
          booking.transportFee
        )}`
      : `Perjalanan PP - 12% (${formatRupiah(
          tb.distanceCostRoundTrip
        )}) — Tidak Lewat Tol = ${formatRupiah(booking.transportFee)}`
    : formatRupiah(booking.transportFee || 0);

  const paymentScheduleSection =
    remainingBalanceH1 > 0
      ? [
          `📌 *JADWAL PELUNASAN H-1 (PENTING)*`,
          `• Tagihan DP Saat Ini (50%): *${formatRupiah(booking.amountDueNow)}*`,
          `• Sisa Pelunasan (50%): *${formatRupiah(remainingBalanceH1)}*`,
          `• Batas Waktu Pelunasan H-1: *${h1Info.deadlineLabel}*`,
          `*(Sistem kami akan mengirimkan pengingat WhatsApp otomatis pada H-1 pagi: ${h1Info.isoDate} pukul 09:00 WIB)*`,
        ].join('\n')
      : [
          `📌 *STATUS PEMBAYARAN & PELUNASAN*`,
          `• Skema: *Pelunasan Penuh 100%* (${formatRupiah(booking.totalAmount)})`,
          `• Sisa Tagihan H-1: *Rp 0 (Tidak ada sisa pelunasan H-1)*`,
        ].join('\n');

  return [
    `Halo Kak *${booking.clientName}*, terima kasih telah melakukan reservasi di *${studioName}* ✨`,
    `Berikut adalah rincian pesanan Anda yang tercatat otomatis di sistem kami:`,
    ``,
    `🧾 *INVOICE & KODE BOOKING: ${booking.bookingCode}*`,
    `• Nama Klien: ${booking.clientName}`,
    `• No. WhatsApp: ${booking.whatsapp}`,
    `• Tanggal Acara: *${booking.eventDate}*`,
    `• Sesi Waktu: ${booking.timeSlotLabel}`,
    `• Lokasi Rias: ${booking.venueAddress}`,
    ``,
    `💄 *RINCIAN LAYANAN & BIAYA*`,
    `• Paket Make-Up: ${booking.packageName} = *${formatRupiah(booking.basePrice)}*`,
    `• Transport: ${transportText}`,
    `• Layanan Tambahan (Add-On):\n${addOnsText}`,
    `• *TOTAL BIAYA KESELURUHAN: ${formatRupiah(booking.totalAmount)}*`,
    ``,
    paymentScheduleSection,
    ``,
    `💳 *METODE PEMBAYARAN*`,
    `• QRIS Nasional: *${qrisMerchantName}* (NMID: ${qrisNmid})`,
    `• Status Saat Ini: *${booking.status}*`,
    ``,
    `Terima kasih dan sampai jumpa di hari spesial Kakak! 🙏`,
    `— *${studioName}* (${originName})`,
  ].join('\n');
}

function buildH1ReminderWhatsAppMessage(params: {
  booking: any;
  studioName: string;
  qrisMerchantName: string;
  qrisNmid: string;
  h1Info: { isoDate: string; formattedIdDate: string; deadlineLabel: string };
  remainingBalanceH1: number;
}): string {
  const {
    booking,
    studioName,
    qrisMerchantName,
    qrisNmid,
    h1Info,
    remainingBalanceH1,
  } = params;

  return [
    `Halo Kak *${booking.clientName}*, semoga sehat dan lancar persiapannya untuk acara besok ✨`,
    ``,
    `Kami dari *${studioName}* ingin mengingatkan *Jadwal Pelunasan H-1* untuk reservasi make-up Kakak:`,
    ``,
    `🗓️ *PENGINGAT PELUNASAN H-1 — ${booking.bookingCode}*`,
    `• Paket Layanan: ${booking.packageName}`,
    `• Jadwal Rias Besok: *${booking.eventDate}* (${booking.timeSlotLabel})`,
    `• Lokasi Rias: ${booking.venueAddress}`,
    `• Total Tagihan: ${formatRupiah(booking.totalAmount)}`,
    `• DP 50% Terbayar: ${formatRupiah(booking.amountDueNow)}`,
    `• *SISA PELUNASAN H-1: ${formatRupiah(remainingBalanceH1)}*`,
    `• Batas Waktu Pelunasan: *Hari Ini (${h1Info.deadlineLabel})*`,
    ``,
    `Pembayaran pelunasan dapat dilakukan melalui *Barcode QRIS ${qrisMerchantName}* (NMID: ${qrisNmid}) atau Transfer Bank yang tertera pada invoice.`,
    `Setelah melakukan pelunasan, mohon unggah foto bukti pembayaran di website dan konfirmasi ke WhatsApp Admin *${ADMIN_WHATSAPP_DISPLAY}*.`,
    ``,
    `Mohon pastikan wajah dalam keadaan bersih dan beristirahat cukup malam ini ya Kak. Sampai bertemu besok! 🙏`,
    `— *${studioName}*`,
  ].join('\n');
}

function buildAdminPaymentProofMessage(params: {
  booking: any;
  studioName: string;
  paymentType: 'DP_50' | 'PELUNASAN_100';
  paidAmount: number;
  remainingBalanceH1: number;
  proofFileName: string;
  rrnCode?: string;
  h1Info: { isoDate: string; formattedIdDate: string; deadlineLabel: string };
}): string {
  const {
    booking,
    studioName,
    paymentType,
    paidAmount,
    remainingBalanceH1,
    proofFileName,
    rrnCode,
    h1Info,
  } = params;

  const isPelunasan = paymentType === 'PELUNASAN_100';

  return [
    `Halo Admin *${studioName}* (${ADMIN_WHATSAPP_DISPLAY}), saya telah menyelesaikan pembayaran dan mengunggah foto bukti bayar di website ✨`,
    ``,
    `🧾 *KONFIRMASI BUKTI PEMBAYARAN ${isPelunasan ? 'PELUNASAN 100%' : 'DP 50%'}*`,
    `• Kode Booking: *${booking.bookingCode}*`,
    `• Nama Pemesan: *${booking.clientName}*`,
    `• No. WA Klien: ${booking.whatsapp}`,
    `• Jadwal Booking: *${booking.eventDate}* (${booking.timeSlotLabel})`,
    `• Paket Make-Up: ${booking.packageName}`,
    `• Lokasi Rias: ${booking.venueAddress}`,
    ``,
    `💳 *RINCIAN PEMBAYARAN & BUKTI FOTO*`,
    `• Jenis Pembayaran: *${isPelunasan ? 'Pelunasan Lunas (100%)' : 'Down Payment (DP 50%)'}*`,
    `• Nominal Dibayarkan: *${formatRupiah(paidAmount)}*`,
    `• Total Tagihan Keseluruhan: ${formatRupiah(booking.totalAmount)}`,
    isPelunasan
      ? `• Sisa Tagihan: *Rp 0 (Menunggu Admin Klik Lunas di Dashboard)*`
      : `• Sisa Pelunasan H-1 (${h1Info.deadlineLabel}): *${formatRupiah(remainingBalanceH1)}*`,
    `• File Foto Bukti Bayar: *${proofFileName}* (Sudah terlampir di Dashboard Admin & saya lampirkan juga di chat ini)`,
    rrnCode ? `• Kode Referensi QRIS: ${rrnCode}` : null,
    ``,
    isPelunasan
      ? `Mohon dicek foto bukti pembayarannya dan bantu *Klik Lunas* pada Dashboard Admin ya Kak. Terima kasih! 🙏`
      : `Mohon dicek foto bukti pembayaran DP saya untuk mengunci jadwal booking ya Kak. Terima kasih! 🙏`,
  ]
    .filter(Boolean)
    .join('\n');
}

async function tryExternalWhatsAppGateway(
  recipientPhone: string,
  message: string
): Promise<boolean> {
  const apiUrl = process.env.WHATSAPP_API_URL;
  const apiToken = process.env.WHATSAPP_API_TOKEN;

  if (
    !apiUrl ||
    !apiToken ||
    apiToken === 'YOUR_WHATSAPP_GATEWAY_TOKEN' ||
    apiToken === 'MY_WHATSAPP_TOKEN'
  ) {
    return false;
  }

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        Authorization: apiToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        target: recipientPhone,
        message,
        countryCode: '62',
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '20mb' }));

  // 0. GET & POST Official QRIS Photo (100% Untouched Original Photo Storage)
  app.get('/api/qris/photo', (_req, res) => {
    const stored = readStoredQrisPhoto();
    res.json({
      ok: true,
      qrisPhoto: stored,
    });
  });

  app.post('/api/qris/photo', (req, res) => {
    try {
      const existing = readStoredQrisPhoto() || {
        updatedAt: new Date().toISOString(),
      };
      const {
        photoDataUrl,
        fileName,
        qrisMerchantName,
        qrisNmid,
        bankAccounts,
      } = req.body || {};

      const nextStore: StoredQrisPhoto = {
        ...existing,
        ...(typeof photoDataUrl === 'string' ? { photoDataUrl } : {}),
        ...(typeof fileName === 'string' ? { fileName } : {}),
        ...(typeof qrisMerchantName === 'string' ? { qrisMerchantName } : {}),
        ...(typeof qrisNmid === 'string' ? { qrisNmid } : {}),
        ...(Array.isArray(bankAccounts) ? { bankAccounts } : {}),
        updatedAt: new Date().toISOString(),
      };
      writeStoredQrisPhoto(nextStore);
      res.json({ ok: true, qrisPhoto: nextStore });
    } catch (err) {
      console.error('Error saving QRIS & bank config:', err);
      res.status(500).json({ ok: false, error: 'Gagal menyimpan pengaturan pembayaran.' });
    }
  });

  // 1. GET WhatsApp API Logs & H-1 Pelunasan Schedules
  app.get('/api/whatsapp/logs', (_req, res) => {
    res.json({
      ok: true,
      logs: dispatchLogs,
      schedules: Array.from(h1Schedules.values()),
    });
  });

  // 2. POST Automatically Send Booking Details & Schedule H-1 Pelunasan Reminder
  app.post('/api/whatsapp/send-booking', async (req, res) => {
    try {
      const {
        booking,
        studioName = 'Alya Dara',
        originName = 'Cinere Park View, Depok',
        qrisMerchantName = 'bythrift.21',
        qrisNmid = 'ID1022184860321',
      } = req.body || {};

      if (!booking || !booking.bookingCode) {
        res.status(400).json({
          ok: false,
          error: 'Data booking tidak lengkap untuk pengiriman WhatsApp API.',
        });
        return;
      }

      const recipientPhone = normalizeIndonesianPhone(booking.whatsapp);
      const h1Info = computeHMinusOneDate(booking.eventDate);
      const isFullPaid =
        booking.status === 'Lunas 100%' || booking.paymentPlan === 'full_100';
      const remainingBalanceH1 = isFullPaid
        ? 0
        : Math.max(
            0,
            Number(booking.totalAmount || 0) - Number(booking.amountDueNow || 0)
          );

      const bookingMessage = buildBookingWhatsAppMessage({
        booking,
        studioName,
        originName,
        qrisMerchantName,
        qrisNmid,
        h1Info,
        remainingBalanceH1,
      });

      const sentViaGateway = await tryExternalWhatsAppGateway(
        recipientPhone,
        bookingMessage
      );

      const nowIso = new Date().toISOString();
      const messageId = `WA-API-${Date.now().toString().slice(-6)}-${Math.floor(
        100 + Math.random() * 900
      )}`;
      const waMeUrl = `https://wa.me/${recipientPhone}?text=${encodeURIComponent(
        bookingMessage
      )}`;

      const logEntry: WhatsAppDispatchLog = {
        messageId,
        bookingId: booking.id,
        bookingCode: booking.bookingCode,
        clientName: booking.clientName,
        recipientPhone,
        messageType: 'BOOKING_CONFIRMATION',
        status: sentViaGateway ? 'TERKIRIM_GATEWAY' : 'TERKIRIM_OTOMATIS',
        sentAt: nowIso,
        eventDate: booking.eventDate,
        hMinusOneDate: h1Info.isoDate,
        hMinusOneDeadlineLabel: h1Info.deadlineLabel,
        totalAmount: booking.totalAmount,
        amountDueNow: booking.amountDueNow,
        remainingBalanceH1,
        messagePreview: bookingMessage,
        waMeUrl,
      };

      dispatchLogs.unshift(logEntry);

      // Register or update H-1 Pelunasan Schedule
      const reminderMessage = buildH1ReminderWhatsAppMessage({
        booking,
        studioName,
        qrisMerchantName,
        qrisNmid,
        h1Info,
        remainingBalanceH1,
      });

      const reminderWaMeUrl = `https://wa.me/${recipientPhone}?text=${encodeURIComponent(
        reminderMessage
      )}`;

      const scheduleEntry: H1ReminderSchedule = {
        scheduleId: `H1-${booking.bookingCode}`,
        bookingId: booking.id,
        bookingCode: booking.bookingCode,
        clientName: booking.clientName,
        recipientPhone,
        eventDate: booking.eventDate,
        hMinusOneDate: h1Info.isoDate,
        hMinusOneDeadlineLabel: h1Info.deadlineLabel,
        scheduledSendTime: `${h1Info.isoDate}T09:00:00+07:00`,
        remainingBalanceH1,
        status:
          remainingBalanceH1 > 0
            ? 'TERJADWAL_OTOMATIS'
            : 'LUNAS_TIDAK_PERLU',
        reminderMessage,
        waMeUrl: reminderWaMeUrl,
      };

      h1Schedules.set(booking.id, scheduleEntry);

      res.json({
        ok: true,
        dispatch: logEntry,
        h1Schedule: scheduleEntry,
      });
    } catch (error) {
      console.error('Error in /api/whatsapp/send-booking:', error);
      res.status(500).json({
        ok: false,
        error: 'Terjadi kesalahan saat memproses pengiriman WhatsApp API.',
      });
    }
  });

  // 3. POST Trigger H-1 Pelunasan Reminder Now via API
  app.post('/api/whatsapp/send-h1-reminder', async (req, res) => {
    try {
      const {
        booking,
        studioName = 'Alya Dara',
        qrisMerchantName = 'bythrift.21',
        qrisNmid = 'ID1022184860321',
      } = req.body || {};

      if (!booking || !booking.bookingCode) {
        res.status(400).json({
          ok: false,
          error: 'Data booking tidak ditemukan.',
        });
        return;
      }

      const recipientPhone = normalizeIndonesianPhone(booking.whatsapp);
      const h1Info = computeHMinusOneDate(booking.eventDate);
      const remainingBalanceH1 =
        booking.status === 'Lunas 100%'
          ? 0
          : Math.max(
              0,
              Number(booking.totalAmount || 0) -
                Number(booking.amountDueNow || 0)
            );

      const reminderMessage = buildH1ReminderWhatsAppMessage({
        booking,
        studioName,
        qrisMerchantName,
        qrisNmid,
        h1Info,
        remainingBalanceH1,
      });

      const sentViaGateway = await tryExternalWhatsAppGateway(
        recipientPhone,
        reminderMessage
      );

      const nowIso = new Date().toISOString();
      const messageId = `WA-H1-${Date.now().toString().slice(-6)}-${Math.floor(
        100 + Math.random() * 900
      )}`;
      const waMeUrl = `https://wa.me/${recipientPhone}?text=${encodeURIComponent(
        reminderMessage
      )}`;

      const logEntry: WhatsAppDispatchLog = {
        messageId,
        bookingId: booking.id,
        bookingCode: booking.bookingCode,
        clientName: booking.clientName,
        recipientPhone,
        messageType: 'H1_PELUNASAN_REMINDER',
        status: sentViaGateway ? 'TERKIRIM_GATEWAY' : 'TERKIRIM_OTOMATIS',
        sentAt: nowIso,
        eventDate: booking.eventDate,
        hMinusOneDate: h1Info.isoDate,
        hMinusOneDeadlineLabel: h1Info.deadlineLabel,
        totalAmount: booking.totalAmount,
        amountDueNow: booking.amountDueNow,
        remainingBalanceH1,
        messagePreview: reminderMessage,
        waMeUrl,
      };

      dispatchLogs.unshift(logEntry);

      const existingSchedule = h1Schedules.get(booking.id);
      const updatedSchedule: H1ReminderSchedule = {
        scheduleId: existingSchedule?.scheduleId || `H1-${booking.bookingCode}`,
        bookingId: booking.id,
        bookingCode: booking.bookingCode,
        clientName: booking.clientName,
        recipientPhone,
        eventDate: booking.eventDate,
        hMinusOneDate: h1Info.isoDate,
        hMinusOneDeadlineLabel: h1Info.deadlineLabel,
        scheduledSendTime: `${h1Info.isoDate}T09:00:00+07:00`,
        remainingBalanceH1,
        status: 'SUDAH_DIKIRIM',
        lastSentAt: nowIso,
        reminderMessage,
        waMeUrl,
      };
      h1Schedules.set(booking.id, updatedSchedule);

      res.json({
        ok: true,
        dispatch: logEntry,
        h1Schedule: updatedSchedule,
      });
    } catch (error) {
      console.error('Error in /api/whatsapp/send-h1-reminder:', error);
      res.status(500).json({
        ok: false,
        error: 'Gagal mengirim pengingat pelunasan H-1.',
      });
    }
  });

  // 4. POST Confirm Payment Proof & Send to Admin WhatsApp 081558696018
  app.post('/api/whatsapp/confirm-payment', async (req, res) => {
    try {
      const {
        booking,
        paymentType = 'DP_50',
        paidAmount,
        proofFileName = 'bukti-pembayaran-qris.jpg',
        rrnCode,
        studioName = 'Alya Dara',
      } = req.body || {};

      if (!booking || !booking.bookingCode) {
        res.status(400).json({
          ok: false,
          error: 'Data booking tidak ditemukan untuk konfirmasi pembayaran.',
        });
        return;
      }

      const h1Info = computeHMinusOneDate(booking.eventDate);
      const isPelunasan = paymentType === 'PELUNASAN_100';
      const actualPaid =
        Number(paidAmount) ||
        (isPelunasan ? booking.totalAmount : booking.amountDueNow);
      const remainingBalanceH1 = isPelunasan
        ? 0
        : Math.max(0, Number(booking.totalAmount || 0) - actualPaid);

      const adminMessage = buildAdminPaymentProofMessage({
        booking,
        studioName,
        paymentType: isPelunasan ? 'PELUNASAN_100' : 'DP_50',
        paidAmount: actualPaid,
        remainingBalanceH1,
        proofFileName,
        rrnCode,
        h1Info,
      });

      const sentViaGateway = await tryExternalWhatsAppGateway(
        ADMIN_WHATSAPP_NUMBER,
        adminMessage
      );

      const nowIso = new Date().toISOString();
      const messageId = `WA-ADM-${Date.now().toString().slice(-6)}-${Math.floor(
        100 + Math.random() * 900
      )}`;
      const adminWaMeUrl = `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(
        adminMessage
      )}`;

      const logEntry: WhatsAppDispatchLog = {
        messageId,
        bookingId: booking.id,
        bookingCode: booking.bookingCode,
        clientName: booking.clientName,
        recipientPhone: ADMIN_WHATSAPP_NUMBER,
        messageType: 'PAYMENT_PROOF_TO_ADMIN',
        status: sentViaGateway ? 'TERKIRIM_GATEWAY' : 'TERKIRIM_OTOMATIS',
        sentAt: nowIso,
        eventDate: booking.eventDate,
        hMinusOneDate: h1Info.isoDate,
        hMinusOneDeadlineLabel: h1Info.deadlineLabel,
        totalAmount: booking.totalAmount,
        amountDueNow: actualPaid,
        remainingBalanceH1,
        messagePreview: adminMessage,
        waMeUrl: adminWaMeUrl,
        proofFileName,
      };

      dispatchLogs.unshift(logEntry);

      res.json({
        ok: true,
        adminPhoneDisplay: ADMIN_WHATSAPP_DISPLAY,
        adminPhoneNormalized: ADMIN_WHATSAPP_NUMBER,
        adminWaMeUrl,
        dispatch: logEntry,
      });
    } catch (error) {
      console.error('Error in /api/whatsapp/confirm-payment:', error);
      res.status(500).json({
        ok: false,
        error: 'Gagal mengirim konfirmasi bukti pembayaran ke WhatsApp Admin.',
      });
    }
  });

  // ============================================================================
  // OPENSTREETMAP (NOMINATIM + PHOTON + OSRM) PROXY ROUTES — 100% FREE NO API KEY
  // ============================================================================
  const osmSearchCache = new Map<string, any[]>();
  const osmRouteCache = new Map<string, any>();

  // 5. GET /api/osm/search?q=... — Search Indonesian addresses via Photon & OpenStreetMap Nominatim
  app.get('/api/osm/search', async (req, res) => {
    try {
      const q = String(req.query.q || '').trim();
      if (q.length < 3) {
        res.json({ ok: true, results: [] });
        return;
      }

      const cacheKey = q.toLowerCase();
      if (osmSearchCache.has(cacheKey)) {
        res.json({ ok: true, results: osmSearchCache.get(cacheKey) });
        return;
      }

      let results: Array<{
        id: string;
        mainText: string;
        secondaryText: string;
        fullAddress: string;
        lat: number;
        lng: number;
      }> = [];

      // 0. Direct coordinate or Google Maps URL resolution if user pastes a Maps link or lat,lng
      if (
        q.includes('maps.app.goo.gl') ||
        q.includes('google.com/maps') ||
        q.includes('goo.gl/maps') ||
        /^[-+]?\d+\.\d+\s*,\s*[-+]?\d+\.\d+$/.test(q)
      ) {
        let resolvedLat: number | null = null;
        let resolvedLng: number | null = null;

        const coordMatch = q.match(/([-+]?\d+\.\d+)\s*,\s*([-+]?\d+\.\d+)/);
        if (coordMatch) {
          resolvedLat = Number(coordMatch[1]);
          resolvedLng = Number(coordMatch[2]);
        } else {
          try {
            const redirectRes = await fetch(q, {
              method: 'GET',
              redirect: 'follow',
              headers: {
                'User-Agent':
                  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
              },
            });
            const finalUrl = redirectRes.url || q;
            const atMatch =
              finalUrl.match(/@([-+]?\d+\.\d+),([-+]?\d+\.\d+)/) ||
              finalUrl.match(/[?&]q=([-+]?\d+\.\d+),([-+]?\d+\.\d+)/) ||
              finalUrl.match(/!3d([-+]?\d+\.\d+)!4d([-+]?\d+\.\d+)/);
            if (atMatch) {
              resolvedLat = Number(atMatch[1]);
              resolvedLng = Number(atMatch[2]);
            }
          } catch {
            // ignore redirect error
          }
        }

        if (
          resolvedLat !== null &&
          resolvedLng !== null &&
          !Number.isNaN(resolvedLat) &&
          !Number.isNaN(resolvedLng)
        ) {
          let labelMain = `Titik Google Maps (${resolvedLat.toFixed(5)}, ${resolvedLng.toFixed(5)})`;
          let labelFull = labelMain;
          try {
            const revRes = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${resolvedLat}&lon=${resolvedLng}&zoom=18&addressdetails=1&accept-language=id`,
              {
                headers: {
                  'User-Agent': 'AlyaDaraMakeupBooking/1.0 (Cinere-Depok-ID)',
                  Accept: 'application/json',
                },
              }
            );
            if (revRes.ok) {
              const revData = (await revRes.json()) as any;
              if (revData?.display_name) {
                labelFull = String(revData.display_name);
                const addr = revData.address || {};
                labelMain =
                  revData.name ||
                  addr.road ||
                  addr.village ||
                  addr.suburb ||
                  labelFull.split(',')[0];
              }
            }
          } catch {
            // fallback
          }
          const directResults = [
            {
              id: `gmaps-${resolvedLat}-${resolvedLng}`,
              mainText: labelMain,
              secondaryText: `Koordinat Maps: ${resolvedLat.toFixed(6)}, ${resolvedLng.toFixed(6)}`,
              fullAddress: labelFull,
              lat: resolvedLat,
              lng: resolvedLng,
            },
          ];
          osmSearchCache.set(cacheKey, directResults);
          res.json({ ok: true, results: directResults });
          return;
        }
      }

      // 1. Primary fast typeahead via Photon (Komoot OpenStreetMap geocoder)
      const photonController = new AbortController();
      const photonTimeout = setTimeout(() => photonController.abort(), 2200);
      try {
        const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(
          `${q} Indonesia`
        )}&lat=-6.3794494&lon=106.7854156&limit=6`;
        const pRes = await fetch(photonUrl, {
          headers: {
            'User-Agent': 'AlyaDaraMakeupBooking/1.0',
            Accept: 'application/json',
          },
          signal: photonController.signal,
        });
        clearTimeout(photonTimeout);
        if (pRes.ok) {
          const pData = (await pRes.json()) as any;
          const features = Array.isArray(pData?.features)
            ? pData.features
            : [];
          results = features
            .map((f: any, idx: number) => {
              const props = f.properties || {};
              const coords = f.geometry?.coordinates || [];
              const mainText =
                props.name || props.street || props.district || q;
              const secondaryParts = [
                props.street,
                props.district,
                props.city || props.county,
                props.state,
              ].filter(Boolean);
              const secondaryText = secondaryParts.join(', ');
              return {
                id: `photon-${props.osm_id || idx}`,
                mainText,
                secondaryText,
                fullAddress: secondaryText
                  ? `${mainText}, ${secondaryText}`
                  : mainText,
                lat: Number(coords[1]),
                lng: Number(coords[0]),
              };
            })
            .filter(
              (r: any) => !Number.isNaN(r.lat) && !Number.isNaN(r.lng)
            );
        }
      } catch {
        clearTimeout(photonTimeout);
      }

      // 2. Fallback to Nominatim if Photon returned empty
      if (results.length === 0) {
        const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
          q
        )}&countrycodes=id&addressdetails=1&limit=6&accept-language=id`;

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 2500);

        try {
          const nomRes = await fetch(nominatimUrl, {
            headers: {
              'User-Agent': 'AlyaDaraMakeupBooking/1.0 (Cinere-Depok-ID)',
              Accept: 'application/json',
            },
            signal: controller.signal,
          });
          clearTimeout(timeout);

          if (nomRes.ok) {
            const data = (await nomRes.json()) as any[];
            if (Array.isArray(data)) {
              results = data.map((item, idx) => {
                const displayName = String(item.display_name || '');
                const parts = displayName
                  .split(',')
                  .map((s: string) => s.trim());
                const mainText = item.name || parts[0] || q;
                const secondaryText = parts.slice(1, 5).join(', ');
                return {
                  id: `osm-${item.place_id || idx}`,
                  mainText,
                  secondaryText,
                  fullAddress: displayName || `${mainText}, ${secondaryText}`,
                  lat: Number(item.lat),
                  lng: Number(item.lon),
                };
              });
            }
          }
        } catch {
          clearTimeout(timeout);
        }
      }

      osmSearchCache.set(cacheKey, results);
      res.json({ ok: true, results });
    } catch (error) {
      console.error('Error in /api/osm/search:', error);
      res.json({ ok: true, results: [] });
    }
  });

  // 6. GET /api/osm/reverse?lat=...&lng=... — Reverse geocode map click via OpenStreetMap Nominatim
  app.get('/api/osm/reverse', async (req, res) => {
    try {
      const lat = Number(req.query.lat);
      const lng = Number(req.query.lng);
      if (Number.isNaN(lat) || Number.isNaN(lng)) {
        res.status(400).json({ ok: false, error: 'Invalid coordinates' });
        return;
      }

      const revUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=id`;
      const revRes = await fetch(revUrl, {
        headers: {
          'User-Agent': 'AlyaDaraMakeupBooking/1.0 (Cinere-Depok-ID)',
          Accept: 'application/json',
        },
      });

      if (revRes.ok) {
        const data = (await revRes.json()) as any;
        const displayName = String(data?.display_name || '');
        const addr = data?.address || {};
        const mainText =
          data?.name ||
          addr.road ||
          addr.suburb ||
          addr.village ||
          addr.neighbourhood ||
          'Titik Lokasi Pilihan';
        res.json({
          ok: true,
          mainText,
          fullAddress:
            displayName || `${mainText} (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
        });
        return;
      }

      res.json({
        ok: true,
        mainText: 'Titik Lokasi Pilihan di Peta',
        fullAddress: `Titik Koordinat (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
      });
    } catch {
      const lat = Number(req.query.lat) || -6.3794494;
      const lng = Number(req.query.lng) || 106.7854156;
      res.json({
        ok: true,
        mainText: 'Titik Lokasi Pilihan di Peta',
        fullAddress: `Titik Koordinat (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
      });
    }
  });

  // 7. GET /api/osm/route?originLat=...&originLng=...&destLat=...&destLng=... — OSRM Driving Route
  app.get('/api/osm/route', async (req, res) => {
    try {
      const originLat = Number(req.query.originLat) || -6.3794494;
      const originLng = Number(req.query.originLng) || 106.7854156;
      const destLat = Number(req.query.destLat);
      const destLng = Number(req.query.destLng);

      if (Number.isNaN(destLat) || Number.isNaN(destLng)) {
        res.status(400).json({ ok: false, error: 'Invalid destination' });
        return;
      }

      const cacheKey = `${originLat.toFixed(4)},${originLng.toFixed(4)}->${destLat.toFixed(4)},${destLng.toFixed(4)}`;
      if (osmRouteCache.has(cacheKey)) {
        res.json(osmRouteCache.get(cacheKey));
        return;
      }

      const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${originLng},${originLat};${destLng},${destLat}?overview=full&geometries=geojson&steps=true`;
      const osrmRes = await fetch(osrmUrl, {
        headers: {
          'User-Agent': 'AlyaDaraMakeupBooking/1.0 (Cinere-Depok-ID)',
          Accept: 'application/json',
        },
      });

      if (osrmRes.ok) {
        const data = (await osrmRes.json()) as any;
        const primaryRoute = data?.routes?.[0];
        if (primaryRoute) {
          const oneWayDistanceKm = Math.max(
            0.5,
            Number(((primaryRoute.distance || 5000) / 1000).toFixed(1))
          );
          const durationMinutes = Math.max(
            5,
            Math.round((primaryRoute.duration || 600) / 60)
          );
          const stepTexts: string[] = [];
          if (Array.isArray(primaryRoute.legs)) {
            for (const leg of primaryRoute.legs) {
              if (leg?.summary) {
                stepTexts.push(String(leg.summary));
              }
              if (Array.isArray(leg?.steps)) {
                for (const step of leg.steps) {
                  if (step?.name) stepTexts.push(String(step.name));
                  if (step?.ref) stepTexts.push(String(step.ref));
                }
              }
            }
          }

          // Convert GeoJSON [lng, lat] coordinates to Leaflet [lat, lng]
          const rawCoords = primaryRoute.geometry?.coordinates || [];
          const polylineLatLngs: [number, number][] = Array.isArray(rawCoords)
            ? rawCoords.map((c: [number, number]) => [
                Number(c[1]),
                Number(c[0]),
              ])
            : [
                [originLat, originLng],
                [destLat, destLng],
              ];

          const payload = {
            ok: true,
            oneWayDistanceKm,
            durationMinutes,
            routeSummary:
              primaryRoute.legs?.[0]?.summary || 'Rute OpenStreetMap OSRM',
            stepTexts,
            polylineLatLngs,
          };
          osmRouteCache.set(cacheKey, payload);
          res.json(payload);
          return;
        }
      }

      // Fallback road calculation if OSRM server is temporarily unreachable
      const toRad = (deg: number) => (deg * Math.PI) / 180;
      const R = 6371;
      const dLat = toRad(destLat - originLat);
      const dLng = toRad(destLng - originLng);
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(originLat)) *
          Math.cos(toRad(destLat)) *
          Math.sin(dLng / 2) ** 2;
      const straightKm = 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const oneWayDistanceKm = Math.max(
        1,
        Number((straightKm * 1.32).toFixed(1))
      );
      const durationMinutes = Math.max(8, Math.round(oneWayDistanceKm * 2.4));

      res.json({
        ok: true,
        oneWayDistanceKm,
        durationMinutes,
        routeSummary: 'Rute OpenStreetMap',
        stepTexts: [],
        polylineLatLngs: [
          [originLat, originLng],
          [destLat, destLng],
        ],
      });
    } catch {
      res.status(500).json({ ok: false, error: 'Route calculation failed' });
    }
  });

  // 8. GET, POST & DELETE /api/clients — Sync Registered Client Accounts for Admin Dashboard
  app.get('/api/clients', (_req, res) => {
    const clients = readStoredClients();
    res.json({
      ok: true,
      count: clients.length,
      clients,
    });
  });

  app.post('/api/clients', (req, res) => {
    const incoming = req.body?.clients;
    if (!Array.isArray(incoming)) {
      res.status(400).json({ ok: false, error: 'Invalid clients list' });
      return;
    }
    writeStoredClients(incoming);
    res.json({
      ok: true,
      count: incoming.length,
      clients: incoming,
    });
  });

  app.post('/api/clients/register', (req, res) => {
    const incomingClient = req.body;
    if (!incomingClient || !incomingClient.username) {
      res.status(400).json({ ok: false, error: 'Data client tidak lengkap.' });
      return;
    }
    const existing = readStoredClients();
    const cleanUsername = String(incomingClient.username).trim().toLowerCase();
    const idx = existing.findIndex(
      (c) => String(c.username).trim().toLowerCase() === cleanUsername
    );
    const normalizedRecord: StoredRegisteredClient = {
      id: incomingClient.id || `client-${Date.now()}`,
      uid: incomingClient.uid || `client-${cleanUsername}`,
      clientName: incomingClient.clientName || 'Client',
      username: cleanUsername,
      password: incomingClient.password || '',
      email: String(incomingClient.email || '').trim().toLowerCase(),
      whatsapp: incomingClient.whatsapp || '',
      photoURL: incomingClient.photoURL || null,
      registeredAt:
        incomingClient.createdAt ||
        incomingClient.registeredAt ||
        new Date().toISOString(),
      lastLoginAt: incomingClient.lastLoginAt || new Date().toISOString(),
      bonusStamps:
        typeof incomingClient.bonusStamps === 'number'
          ? incomingClient.bonusStamps
          : idx >= 0 && typeof existing[idx].bonusStamps === 'number'
          ? existing[idx].bonusStamps
          : 0,
      isActive: true,
    };
    if (idx >= 0) {
      existing[idx] = { ...existing[idx], ...normalizedRecord };
    } else {
      existing.unshift(normalizedRecord);
    }
    writeStoredClients(existing);
    res.json({
      ok: true,
      client: normalizedRecord,
      count: existing.length,
    });
  });

  app.delete('/api/clients/:id', (req, res) => {
    const targetId = String(req.params.id || '').trim();
    const existing = readStoredClients();
    const filtered = existing.filter((c) => c.id !== targetId);
    writeStoredClients(filtered);
    res.json({
      ok: true,
      count: filtered.length,
    });
  });

  // 8B. CENTRALIZED DATABASE SYNC (/api/app-state & /api/bookings) FOR ALL DEVICES (HP CLIENT & LAPTOP ADMIN)
  app.get('/api/app-state', (req, res) => {
    const clientSince = String(req.query.since || '').trim();
    if (clientSince && clientSince === currentServerDataVersion) {
      res.json({
        ok: true,
        unchanged: true,
        version: currentServerDataVersion,
      });
      return;
    }
    const state = readStoredAppState();
    const clients = readStoredClients();
    res.json({
      ok: true,
      unchanged: false,
      version: currentServerDataVersion,
      state,
      clients,
    });
  });

  app.post('/api/app-state', (req, res) => {
    try {
      const existing: StoredAppState = readStoredAppState() || {
        updatedAt: new Date().toISOString(),
      };
      const body = req.body || {};
      const deletedSet = new Set<string>(
        Array.isArray(existing.deletedBookingIds)
          ? existing.deletedBookingIds
          : []
      );

      let nextBookings = existing.bookings;
      if (Array.isArray(body.bookings)) {
        if (body.replaceAllBookings === true) {
          nextBookings = body.bookings;
          deletedSet.clear();
        } else {
          const map = new Map<string, any>();
          if (Array.isArray(existing.bookings)) {
            existing.bookings.forEach((b) => {
              if (b?.id && !deletedSet.has(b.id)) {
                map.set(b.id, b);
              }
            });
          }
          body.bookings.forEach((b: any) => {
            if (b?.id && !deletedSet.has(b.id)) {
              const prev = map.get(b.id);
              map.set(b.id, prev ? { ...prev, ...b } : b);
            }
          });
          nextBookings = Array.from(map.values());
        }
      }

      const deletedReviewSet = new Set<string>(
        Array.isArray(existing.deletedReviewIds)
          ? existing.deletedReviewIds
          : []
      );
      if (Array.isArray(body.deletedReviewIds)) {
        body.deletedReviewIds.forEach((id: string) => deletedReviewSet.add(id));
      }

      let nextReviews = existing.reviews;
      if (Array.isArray(body.reviews)) {
        if (body.replaceAllReviews === true) {
          nextReviews = body.reviews;
          deletedReviewSet.clear();
        } else {
          const rMap = new Map<string, any>();
          if (Array.isArray(existing.reviews)) {
            existing.reviews.forEach((r) => {
              if (r?.id && !deletedReviewSet.has(r.id)) {
                rMap.set(r.id, r);
              }
            });
          }
          body.reviews.forEach((r: any) => {
            if (r?.id && !deletedReviewSet.has(r.id)) {
              const prev = rMap.get(r.id);
              rMap.set(r.id, prev ? { ...prev, ...r } : r);
            }
          });
          nextReviews = Array.from(rMap.values());
        }
      }

      const nextState: StoredAppState = {
        ...existing,
        ...(Array.isArray(nextBookings) ? { bookings: nextBookings } : {}),
        deletedBookingIds: Array.from(deletedSet).slice(-300),
        ...(Array.isArray(nextReviews) ? { reviews: nextReviews } : {}),
        deletedReviewIds: Array.from(deletedReviewSet).slice(-300),
        ...(body.bookedSlots && typeof body.bookedSlots === 'object'
          ? { bookedSlots: body.bookedSlots }
          : {}),
        ...(body.studioConfig && typeof body.studioConfig === 'object'
          ? { studioConfig: body.studioConfig }
          : {}),
        ...(Array.isArray(body.makeupCategories)
          ? { makeupCategories: body.makeupCategories }
          : {}),
        ...(Array.isArray(body.portfolioItems)
          ? { portfolioItems: body.portfolioItems }
          : {}),
        ...(Array.isArray(body.packages)
          ? { packages: normalizePackagesList(body.packages) }
          : {}),
        ...(Array.isArray(body.addOns) ? { addOns: body.addOns } : {}),
        ...(Array.isArray(body.locationZones)
          ? { locationZones: body.locationZones }
          : {}),
        ...(Array.isArray(body.expenses) ? { expenses: body.expenses } : {}),
        ...(Array.isArray(body.timeSlots) ? { timeSlots: body.timeSlots } : {}),
        updatedAt: new Date().toISOString(),
      };

      writeStoredAppState(nextState);
      res.json({
        ok: true,
        version: currentServerDataVersion,
        updatedAt: nextState.updatedAt,
      });
    } catch (err) {
      console.error('Error in POST /api/app-state:', err);
      res.status(500).json({ ok: false, error: 'Gagal menyimpan state aplikasi.' });
    }
  });

  // Dedicated endpoint to immediately save packages & pricing
  app.post('/api/packages', (req, res) => {
    try {
      const { packages, makeupCategories, addOns } = req.body || {};
      if (!Array.isArray(packages)) {
        res.status(400).json({ ok: false, error: 'Daftar paket make-up tidak valid.' });
        return;
      }
      const existing: StoredAppState = readStoredAppState() || {
        updatedAt: new Date().toISOString(),
      };
      const nextState: StoredAppState = {
        ...existing,
        packages: normalizePackagesList(packages),
        ...(Array.isArray(makeupCategories) ? { makeupCategories } : {}),
        ...(Array.isArray(addOns) ? { addOns } : {}),
        updatedAt: new Date().toISOString(),
      };
      writeStoredAppState(nextState);
      res.json({
        ok: true,
        version: currentServerDataVersion,
        packages: nextState.packages,
        updatedAt: nextState.updatedAt,
        message: 'Paket dan harga make-up berhasil disimpan permanen.',
      });
    } catch (err) {
      console.error('Error in POST /api/packages:', err);
      res.status(500).json({ ok: false, error: 'Gagal menyimpan paket make-up ke database.' });
    }
  });

  app.post('/api/bookings/upsert', (req, res) => {
    try {
      const { booking, bookedSlots } = req.body || {};
      if (!booking || !booking.id) {
        res.status(400).json({ ok: false, error: 'Booking tidak valid.' });
        return;
      }
      const existing: StoredAppState = readStoredAppState() || {
        bookings: [],
        deletedBookingIds: [],
        updatedAt: new Date().toISOString(),
      };
      const deletedList = (existing.deletedBookingIds || []).filter(
        (id) => id !== booking.id
      );
      const list = Array.isArray(existing.bookings) ? [...existing.bookings] : [];
      const idx = list.findIndex((b) => b?.id === booking.id);
      if (idx >= 0) {
        list[idx] = { ...list[idx], ...booking };
      } else {
        list.unshift(booking);
      }

      const nextSlots = { ...(existing.bookedSlots || {}) };
      if (bookedSlots && typeof bookedSlots === 'object') {
        Object.entries(bookedSlots).forEach(([dateKey, slots]) => {
          if (Array.isArray(slots)) {
            const prevSlots = Array.isArray(nextSlots[dateKey])
              ? nextSlots[dateKey]
              : [];
            nextSlots[dateKey] = Array.from(new Set([...prevSlots, ...slots]));
          }
        });
      }

      const nextState: StoredAppState = {
        ...existing,
        bookings: list,
        deletedBookingIds: deletedList,
        bookedSlots: nextSlots,
        updatedAt: new Date().toISOString(),
      };
      writeStoredAppState(nextState);
      res.json({
        ok: true,
        booking: idx >= 0 ? list[idx] : booking,
      });
    } catch (err) {
      console.error('Error in POST /api/bookings/upsert:', err);
      res.status(500).json({ ok: false, error: 'Gagal menyimpan pesanan.' });
    }
  });

  app.delete('/api/bookings/:id', (req, res) => {
    try {
      const targetId = String(req.params.id || '').trim();
      const existing: StoredAppState = readStoredAppState() || {
        bookings: [],
        deletedBookingIds: [],
        updatedAt: new Date().toISOString(),
      };
      const list = Array.isArray(existing.bookings)
        ? existing.bookings.filter((b) => b?.id !== targetId)
        : [];
      const deletedSet = new Set<string>(existing.deletedBookingIds || []);
      if (targetId) {
        deletedSet.add(targetId);
      }
      const nextState: StoredAppState = {
        ...existing,
        bookings: list,
        deletedBookingIds: Array.from(deletedSet).slice(-300),
        ...(req.body?.bookedSlots && typeof req.body.bookedSlots === 'object'
          ? { bookedSlots: req.body.bookedSlots }
          : {}),
        updatedAt: new Date().toISOString(),
      };
      writeStoredAppState(nextState);
      res.json({ ok: true });
    } catch (err) {
      console.error('Error in DELETE /api/bookings/:id:', err);
      res.status(500).json({ ok: false, error: 'Gagal menghapus pesanan.' });
    }
  });

  // Reviews endpoints
  app.get('/api/reviews', (_req, res) => {
    try {
      const state = readStoredAppState() || { updatedAt: new Date().toISOString() };
      const deletedSet = new Set(state.deletedReviewIds || []);
      const reviews = (state.reviews || []).filter(
        (r) => r?.id && !deletedSet.has(r.id) && r.status !== 'deleted'
      );
      res.json({ ok: true, reviews });
    } catch (err) {
      console.error('Error in GET /api/reviews:', err);
      res.status(500).json({ ok: false, error: 'Gagal mengambil ulasan.' });
    }
  });

  app.post('/api/reviews/upsert', (req, res) => {
    try {
      const { review } = req.body || {};
      if (!review || !review.id) {
        res.status(400).json({ ok: false, error: 'Review tidak valid.' });
        return;
      }
      const existing: StoredAppState = readStoredAppState() || {
        reviews: [],
        deletedReviewIds: [],
        updatedAt: new Date().toISOString(),
      };
      const deletedList = (existing.deletedReviewIds || []).filter(
        (id) => id !== review.id
      );
      const list = Array.isArray(existing.reviews) ? [...existing.reviews] : [];
      const idx = list.findIndex((r) => r?.id === review.id);
      if (idx >= 0) {
        list[idx] = { ...list[idx], ...review };
      } else {
        list.unshift(review);
      }
      const nextState: StoredAppState = {
        ...existing,
        reviews: list,
        deletedReviewIds: deletedList,
        updatedAt: new Date().toISOString(),
      };
      writeStoredAppState(nextState);
      res.json({ ok: true, review });
    } catch (err) {
      console.error('Error in POST /api/reviews/upsert:', err);
      res.status(500).json({ ok: false, error: 'Gagal menyimpan ulasan.' });
    }
  });

  app.delete('/api/reviews/:id', (req, res) => {
    try {
      const reviewId = req.params.id;
      if (!reviewId) {
        res.status(400).json({ ok: false, error: 'ID ulasan tidak ditemukan.' });
        return;
      }
      const existing: StoredAppState = readStoredAppState() || {
        reviews: [],
        deletedReviewIds: [],
        updatedAt: new Date().toISOString(),
      };
      const list = (existing.reviews || []).filter((r) => r?.id !== reviewId);
      const deletedSet = new Set(existing.deletedReviewIds || []);
      deletedSet.add(reviewId);

      const nextState: StoredAppState = {
        ...existing,
        reviews: list,
        deletedReviewIds: Array.from(deletedSet).slice(-300),
        updatedAt: new Date().toISOString(),
      };
      writeStoredAppState(nextState);
      res.json({ ok: true });
    } catch (err) {
      console.error('Error in DELETE /api/reviews/:id:', err);
      res.status(500).json({ ok: false, error: 'Gagal menghapus ulasan.' });
    }
  });

  // 9. POST /api/auth/send-reset-code & /api/client-auth/send-reset-code — Send 6-digit password reset code to Client's Gmail
  const handleSendResetCode = (req: express.Request, res: express.Response) => {
    const rawTarget = String(
      req.body?.email || req.body?.emailOrUsername || ''
    )
      .trim()
      .toLowerCase();
    const stored = readStoredClients();
    const matchedClient = stored.find(
      (c) =>
        String(c.email || '').toLowerCase() === rawTarget ||
        String(c.username || '').toLowerCase() === rawTarget
    );

    const email = matchedClient?.email || rawTarget;
    const username =
      matchedClient?.username ||
      String(req.body?.username || rawTarget.split('@')[0] || '').toLowerCase();
    const clientName =
      matchedClient?.clientName ||
      String(req.body?.clientName || 'Client').trim();
    const studioName = String(req.body?.studioName || 'Alya Dara Makeup').trim();

    if (!email) {
      res.status(400).json({
        ok: false,
        error: 'Alamat Gmail akun tidak ditemukan.',
      });
      return;
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
    passwordResetCodes.set(email, {
      code,
      email,
      username,
      expiresAt,
    });
    if (rawTarget && rawTarget !== email) {
      passwordResetCodes.set(rawTarget, {
        code,
        email,
        username,
        expiresAt,
      });
    }

    res.json({
      ok: true,
      email,
      username,
      clientName,
      studioName,
      verificationCode: code,
      expiresInMinutes: 10,
      sentAt: new Date().toISOString(),
      message: `Kode verifikasi 6 digit telah dikirim ke Gmail ${email}.`,
    });
  };

  app.post('/api/auth/send-reset-code', handleSendResetCode);
  app.post('/api/client-auth/send-reset-code', handleSendResetCode);

  // 10. POST /api/auth/verify-reset-code & /api/client-auth/verify-reset-code — Verify 6-digit Gmail code for password reset
  const handleVerifyResetCode = (
    req: express.Request,
    res: express.Response
  ) => {
    const email = String(req.body?.email || req.body?.emailOrUsername || '')
      .trim()
      .toLowerCase();
    const code = String(req.body?.code || '').trim();
    const newPassword = String(req.body?.newPassword || '');

    const record = passwordResetCodes.get(email);
    if (!record) {
      res.status(400).json({
        ok: false,
        error:
          'Kode verifikasi tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang kode ke Gmail.',
      });
      return;
    }

    if (Date.now() > record.expiresAt) {
      passwordResetCodes.delete(email);
      res.status(400).json({
        ok: false,
        error:
          'Kode verifikasi sudah kedaluwarsa (lebih dari 10 menit). Silakan minta kode baru.',
      });
      return;
    }

    if (record.code !== code) {
      res.status(400).json({
        ok: false,
        error: 'Kode verifikasi Gmail yang dimasukkan tidak sesuai.',
      });
      return;
    }

    passwordResetCodes.delete(email);

    if (newPassword) {
      const stored = readStoredClients();
      const updated = stored.map((c) =>
        String(c.email || '').toLowerCase() === record.email ||
        String(c.username || '').toLowerCase() === email
          ? { ...c, password: newPassword }
          : c
      );
      writeStoredClients(updated);
    }

    res.json({
      ok: true,
      email: record.email,
      message: 'Kode verifikasi Gmail valid dan password berhasil diperbarui.',
    });
  };

  app.post('/api/auth/verify-reset-code', handleVerifyResetCode);
  app.post('/api/client-auth/verify-reset-code', handleVerifyResetCode);

  // 11. GET /api/source-code/list, /api/source-code/file, & /api/source-code/download-zip
  // Downloadable Full Website Source Code for Custom Domain Hosting
  app.get('/api/source-code/list', (_req, res) => {
    try {
      const files = collectProjectSourceFiles();
      const totalBytes = files.reduce((acc, f) => acc + f.sizeBytes, 0);
      res.json({
        ok: true,
        archiveName: 'alya-dara-makeup-full-source-code.zip',
        totalFiles: files.length,
        totalBytes,
        files: files.map((f) => ({
          relativePath: f.relativePath,
          sizeBytes: f.sizeBytes,
          category: f.category,
        })),
      });
    } catch (err) {
      console.error('Error listing source files:', err);
      res.status(500).json({
        ok: false,
        error: 'Gagal memuat daftar file codingan.',
      });
    }
  });

  app.get('/api/source-code/file', (req, res) => {
    try {
      const requestedPath = String(req.query.path || '').trim();
      const files = collectProjectSourceFiles();
      const found = files.find((f) => f.relativePath === requestedPath);
      if (!found) {
        res.status(404).json({
          ok: false,
          error: 'File tidak ditemukan.',
        });
        return;
      }
      res.json({
        ok: true,
        relativePath: found.relativePath,
        sizeBytes: found.sizeBytes,
        category: found.category,
        content: found.content.toString('utf-8'),
      });
    } catch {
      res.status(500).json({
        ok: false,
        error: 'Gagal membaca isi file.',
      });
    }
  });

  app.get('/api/source-code/download-zip', (_req, res) => {
    try {
      const files = collectProjectSourceFiles();
      const zipBuffer = createZipArchiveBuffer(
        files.map((f) => ({
          relativePath: f.relativePath,
          content: f.content,
        }))
      );
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="alya-dara-makeup-full-source-code.zip"'
      );
      res.setHeader('Content-Length', String(zipBuffer.length));
      res.send(zipBuffer);
    } catch (err) {
      console.error('Error generating source code ZIP:', err);
      res.status(500).json({
        ok: false,
        error: 'Gagal membuat paket ZIP source code.',
      });
    }
  });

  // Mount Vite dev server middleware or static production build
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Alya Dara server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
