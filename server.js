const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const RECORD_FILE = path.join(__dirname, 'record.json');

// State management
let gameState = {
    connected: false,
    lastUpdate: null,
    hero: 'npc_dota_hero_naga_siren',
    heroNameLocalized: 'Naga Siren',
    heroLevel: 1,
    clockTime: 0,
    matchMinutes: 0,
    gameRulesState: 'WAITING_FOR_DOTA',
    isPaused: false,
    
    // Gold tracking
    currentGold: 0,
    reliableGold: 0,
    unreliableGold: 0,
    netWorth: 0,
    
    // Gross Gold Gained (Total positive gold accumulated without subtracts)
    grossGold: 0,
    lastWealth: 0,
    
    // GPM Calculations
    gpmGross: 0,
    gpmNet: 0,
    gpmDotaEngine: 0,
    
    // Record comparison
    personalRecordGPM: 2413,
    recordDiff: 0,
    goldPerSecTarget: 40.2, // 2413 / 60 = 40.2 gold/sec
    goldPerSecCurrent: 0,
    
    // Stats & Checkpoints
    lastGoldsHistory: []
};

function loadRecord() {
    try {
        if (fs.existsSync(RECORD_FILE)) {
            const data = JSON.parse(fs.readFileSync(RECORD_FILE, 'utf8'));
            if (data.personalRecordGPM && typeof data.personalRecordGPM === 'number') {
                gameState.personalRecordGPM = data.personalRecordGPM;
                gameState.goldPerSecTarget = parseFloat((gameState.personalRecordGPM / 60).toFixed(1));
                console.log(`[Record] Загружен рекорд: ${gameState.personalRecordGPM} GPM`);
            }
        }
    } catch (err) {
        console.error('[Record] Ошибка чтения record.json:', err);
    }
}

function saveRecord(newRecord) {
    try {
        const num = parseInt(newRecord);
        if (num > 0) {
            gameState.personalRecordGPM = num;
            gameState.goldPerSecTarget = parseFloat((num / 60).toFixed(1));
            fs.writeFileSync(RECORD_FILE, JSON.stringify({ personalRecordGPM: num }, null, 2), 'utf8');
            console.log(`[Record] Сохранен новый рекорд: ${num} GPM в record.json`);
        }
    } catch (err) {
        console.error('[Record] Ошибка сохранения record.json:', err);
    }
}

loadRecord();

// SSE Connected Clients
const sseClients = new Set();

const HERO_NAMES = {
    'npc_dota_hero_naga_siren': 'Naga Siren',
    'npc_dota_hero_antimage': 'Anti-Mage',
    'npc_dota_hero_alchemist': 'Alchemist',
    'npc_dota_hero_terrorblade': 'Terrorblade',
    'npc_dota_hero_meepo': 'Meepo',
    'npc_dota_hero_phantom_lancer': 'Phantom Lancer',
    'npc_dota_hero_sven': 'Sven',
    'npc_dota_hero_shadow_fiend': 'Shadow Fiend',
    'npc_dota_hero_templar_assassin': 'Templar Assassin',
    'npc_dota_hero_medusa': 'Medusa',
    'npc_dota_hero_luna': 'Luna',
    'npc_dota_hero_morphling': 'Morphling',
    'npc_dota_hero_arc_warden': 'Arc Warden'
};

const DOTA_ITEM_PRICES = {
    'quelling_blade': 100, 'tango': 90, 'flask': 100, 'clarity': 50, 'faerie_fire': 65, 'branches': 50,
    'circlet': 155, 'slippers': 140, 'gauntlets': 140, 'mantle': 140, 'ring_of_protection': 175,
    'magic_stick': 200, 'magic_wand': 450, 'boots': 500, 'power_treads': 1400, 'phase_boots': 1500,
    'travel_boots': 2500, 'travel_boots_2': 4500, 'wraith_band': 505, 'null_talisman': 505, 'bracer': 505,
    'soul_ring': 855, 'orb_of_venom': 275, 'blight_stone': 300, 'wind_lace': 250, 'ring_of_health': 700,
    'void_stone': 700, 'cornucopia': 1200, 'vanguard': 1700, 'blade_mail': 2100, 'mask_of_madness': 1775,
    'lifesteal': 900, 'hand_of_midas': 2200, 'yasha': 2050, 'sange': 2050, 'kaya': 2050,
    'manta': 4550, 'style_of_manta': 4550, 'sange_and_yasha': 4100, 'kaya_and_sange': 4100, 'yasha_and_kaya': 4100,
    'diffusal_blade': 2500, 'disperser': 5700, 'radiance': 4700, 'bfury': 4100, 'octarine_core': 4600,
    'butterfly': 4975, 'heart': 5200, 'skadi': 5300, 'satanic': 5050, 'greater_crit': 5150,
    'lesser_crit': 1950, 'monkey_king_bar': 4900, 'rapier': 5600, 'nullifier': 4375, 'black_king_bar': 4050,
    'sphere': 4600, 'lotus_orb': 3850, 'bloodstone': 4400, 'ultimate_scepter': 4200, 'aghanims_shard': 1400,
    'refresher': 5000, 'sheepstick': 5550, 'shivas_guard': 4850, 'assault': 5250, 'pipe': 3375,
    'crimson_guard': 3600, 'heavens_halberd': 3550, 'dragon_lance': 1900, 'hurricane_pike': 4450,
    'blink': 2250, 'swift_blink': 6800, 'arcane_blink': 6800, 'overwhelming_blink': 6800,
    'shadow_blade': 3000, 'silver_edge': 5450, 'moon_shard': 4000, 'tpscroll': 100, 'gem': 900, 'dust': 80
};

function resetMatchState() {
    gameState.grossGold = 0;
    gameState.lastWealth = 0;
    gameState.gpmGross = 0;
    gameState.gpmNet = 0;
    gameState.lastGoldsHistory = [];
    console.log('[GSI] Матч/состояние сброшено.');
}

function processGSIPayload(data) {
    gameState.connected = true;
    gameState.lastUpdate = Date.now();

    // 1. Map & Time
    if (data.map) {
        const prevClock = gameState.clockTime;
        gameState.clockTime = data.map.clock_time || 0;
        gameState.gameRulesState = data.map.game_state || 'UNKNOWN';
        gameState.isPaused = data.map.paused || false;

        // Auto-reset when new game starts
        if (gameState.clockTime < 5 && prevClock > 60) {
            resetMatchState();
        }
        if (data.map.game_state === 'DOTA_GAMERULES_STATE_PRE_GAME' && prevClock < -10) {
            resetMatchState();
        }
    }

    // 2. Hero Info
    if (data.hero) {
        gameState.hero = data.hero.name || gameState.hero;
        gameState.heroLevel = data.hero.level || 1;
        gameState.heroNameLocalized = HERO_NAMES[gameState.hero] || gameState.hero.replace('npc_dota_hero_', '').replace('_', ' ').toUpperCase();
    }

    // 3. Player & Gold tracking
    if (data.player) {
        gameState.currentGold = data.player.gold || 0;
        gameState.reliableGold = data.player.gold_reliable || 0;
        gameState.unreliableGold = data.player.gold_unreliable || 0;
        gameState.gpmDotaEngine = data.player.gpm || 0;

        // Calculate True Net Worth (Gold + Items)
        let reportedNetWorth = data.player.net_worth || 0;
        let itemsValue = 0;

        if (data.items) {
            for (const key in data.items) {
                const itemObj = data.items[key];
                if (itemObj && itemObj.name && itemObj.name !== 'empty') {
                    const cleanName = itemObj.name.replace('item_', '');
                    itemsValue += (DOTA_ITEM_PRICES[cleanName] || DOTA_ITEM_PRICES[itemObj.name] || 0);
                }
            }
        }

        let computedNW = 0;
        if (reportedNetWorth > gameState.currentGold) {
            computedNW = reportedNetWorth;
        } else {
            computedNW = gameState.currentGold + itemsValue;
        }

        gameState.netWorth = Math.max(gameState.currentGold, computedNW);
        // If Dota 2 Engine provides official GPM, use it directly to guarantee 100% precision!
        if (gameState.gpmDotaEngine > 0 && gameState.clockTime > 0) {
            gameState.gpmGross = gameState.gpmDotaEngine;
            gameState.grossGold = Math.round(gameState.gpmDotaEngine * (gameState.clockTime / 60));
        } else {
            let currentWealth = gameState.netWorth;
            if (gameState.lastWealth === 0) {
                gameState.lastWealth = currentWealth;
                if (gameState.grossGold === 0) {
                    gameState.grossGold = currentWealth;
                }
            } else {
                const wealthDelta = currentWealth - gameState.lastWealth;
                // Filter out item price swap anomalies
                if (wealthDelta > 0 && wealthDelta < 15000) {
                    gameState.grossGold += wealthDelta;
                    gameState.lastGoldsHistory.push({ time: Date.now(), delta: wealthDelta });
                }
                gameState.lastWealth = currentWealth;
            }
        }
    }

    // Clean old history items older than 10 seconds
    const tenSecAgo = Date.now() - 10000;
    gameState.lastGoldsHistory = gameState.lastGoldsHistory.filter(h => h.time > tenSecAgo);
    const sumRecentGold = gameState.lastGoldsHistory.reduce((acc, h) => acc + h.delta, 0);
    gameState.goldPerSecCurrent = parseFloat((sumRecentGold / 10).toFixed(1));

    // 4. Calculate GPMs (Only calculate when clockTime > 0 to prevent division by zero/negative during pause/pre-game)
    if (gameState.isPaused) {
        gameState.goldPerSecCurrent = 0;
    }

    if (gameState.clockTime > 0) {
        const matchMinutes = gameState.clockTime / 60;
        gameState.matchMinutes = matchMinutes;
        const effectiveMinutes = Math.max(1.0, matchMinutes);
        if (!gameState.gpmDotaEngine) {
            gameState.gpmGross = Math.round(gameState.grossGold / effectiveMinutes);
        }
        gameState.gpmNet = Math.round(gameState.netWorth / effectiveMinutes);
    } else {
        gameState.matchMinutes = 0;
        gameState.gpmGross = 0;
        gameState.gpmNet = 0;
    }

    gameState.recordDiff = gameState.gpmGross - gameState.personalRecordGPM;

    broadcastState();
}

function broadcastState() {
    const payload = `data: ${JSON.stringify(gameState)}\n\n`;
    for (const client of sseClients) {
        client.write(payload);
    }
}

setInterval(() => {
    if (gameState.lastUpdate && (Date.now() - gameState.lastUpdate > 10000)) {
        if (gameState.connected) {
            gameState.connected = false;
            console.log('[GSI] Dota 2 не отправляет данные более 10 сек (офлайн/пауза).');
            broadcastState();
        }
    }
}, 3000);

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // Process GSI POST (allow /gsi, /, or any POST with json payload)
    if (req.method === 'POST' && (req.url === '/gsi' || req.url === '/' || req.url.startsWith('/gsi'))) {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const parsed = JSON.parse(body);
                if (parsed.provider || parsed.player || parsed.hero || parsed.map) {
                    console.log(`[GSI ПАКЕТ] Получены данные от Dota 2 (Время: ${parsed.map?.clock_time || 0}s, NetWorth: ${parsed.player?.net_worth || 0})`);
                    processGSIPayload(parsed);
                    res.writeHead(200, { 'Content-Type': 'text/plain' });
                    res.end('OK');
                    return;
                }
            } catch (err) {
                // Not GSI JSON, check if simulation endpoint
            }
        });
        return;
    }

    if (req.method === 'GET' && req.url === '/events') {
        res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive'
        });
        res.write(`data: ${JSON.stringify(gameState)}\n\n`);
        sseClients.add(res);

        req.on('close', () => {
            sseClients.delete(res);
        });
        return;
    }

    if (req.method === 'GET' && req.url === '/api/state') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(gameState));
        return;
    }

    if (req.method === 'POST' && req.url === '/api/set_record') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                if (data.record && parseInt(data.record) > 0) {
                    saveRecord(parseInt(data.record));
                    broadcastState();
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ status: 'ok', personalRecordGPM: gameState.personalRecordGPM }));
                } else {
                    res.writeHead(400);
                    res.end('Invalid record');
                }
            } catch (e) {
                res.writeHead(400);
                res.end('Bad JSON');
            }
        });
        return;
    }

    if (req.method === 'POST' && req.url === '/api/reset') {
        resetMatchState();
        broadcastState();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'reset_ok' }));
        return;
    }

    if (req.method === 'POST' && req.url === '/api/simulate') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                if (data.clockTime !== undefined) gameState.clockTime = data.clockTime;
                if (data.addGold !== undefined) {
                    gameState.grossGold += data.addGold;
                    gameState.netWorth += data.addGold;
                }
                if (data.recordTarget !== undefined) {
                    gameState.personalRecordGPM = data.recordTarget;
                    gameState.goldPerSecTarget = parseFloat((gameState.personalRecordGPM / 60).toFixed(1));
                }
                const matchMins = gameState.clockTime / 60;
                const effectiveMins = Math.max(1.0, matchMins);
                gameState.gpmGross = Math.round(gameState.grossGold / effectiveMins);
                gameState.gpmNet = Math.round(gameState.netWorth / effectiveMins);
                gameState.recordDiff = gameState.gpmGross - gameState.personalRecordGPM;
                gameState.connected = true;
                gameState.lastUpdate = Date.now();
                broadcastState();
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(gameState));
            } catch (err) {
                res.writeHead(400, { 'Content-Type': 'text/plain' });
                res.end('Error parsing request');
            }
        });
        return;
    }

    const urlPath = req.url.split('?')[0];
    let filePath = urlPath === '/' ? '/gpm_live.html' : urlPath;
    filePath = path.join(__dirname, filePath);

    const extname = String(path.extname(filePath)).toLowerCase();
    const mimeTypes = {
        '.html': 'text/html; charset=utf-8',
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpg',
        '.svg': 'image/svg+xml'
    };

    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end('<h1>404 Страница не найдена</h1>');
            } else {
                res.writeHead(500);
                res.end(`Ошибка сервера: ${err.code}`);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.log(`[Server] Порт ${PORT} уже занят (сервер уже запущен). Используется существующий сервер.`);
    } else {
        console.error('[Server] Ошибка сервера:', err);
    }
});

server.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 Dota 2 Real-Time Gross GPM Tracker Server Running`);
    console.log(`📍 Web App / OBS Overlay: http://localhost:${PORT}/`);
    console.log(`📍 Dota 2 GSI Endpoint:   http://127.0.0.1:${PORT}/gsi`);
    console.log(`====================================================`);
});
