const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log("=== Dota 2 GSI Auto-Installer for Gross GPM Tracker ===");

const CFG_FILENAME = "gamestate_integration_gpm.cfg";
const SOURCE_CFG = path.join(__dirname, CFG_FILENAME);

if (!fs.existsSync(SOURCE_CFG)) {
    console.error(`[ОШИБКА] Файл конфигурации не найден: ${SOURCE_CFG}`);
    process.exit(1);
}

// Possible Steam/Dota 2 paths on Windows
const possibleDotaPaths = [
    "C:\\Program Files (x86)\\Steam\\steamapps\\common\\dota 2 beta",
    "C:\\Program Files\\Steam\\steamapps\\common\\dota 2 beta",
    "C:\\Steam\\steamapps\\common\\dota 2 beta",
    "C:\\SteamLibrary\\steamapps\\common\\dota 2 beta",
    "D:\\SteamLibrary\\steamapps\\common\\dota 2 beta",
    "D:\\Steam\\steamapps\\common\\dota 2 beta",
    "E:\\SteamLibrary\\steamapps\\common\\dota 2 beta",
    "E:\\Steam\\steamapps\\common\\dota 2 beta",
    "F:\\SteamLibrary\\steamapps\\common\\dota 2 beta",
    "F:\\Steam\\steamapps\\common\\dota 2 beta"
];

// Try reading Steam path from Windows Registry
try {
    const regOutput = execSync('reg query "HKCU\\Software\\Valve\\Steam" /v "SteamPath"', { encoding: 'utf-8' });
    const match = regOutput.match(/SteamPath\s+REG_SZ\s+(.+)/);
    if (match && match[1]) {
        const steamPath = match[1].trim().replace(/\//g, '\\');
        const regDotaPath = path.join(steamPath, "steamapps", "common", "dota 2 beta");
        if (!possibleDotaPaths.includes(regDotaPath)) {
            possibleDotaPaths.unshift(regDotaPath);
        }
        
        const libraryVdf = path.join(steamPath, "steamapps", "libraryfolders.vdf");
        if (fs.existsSync(libraryVdf)) {
            const vdfContent = fs.readFileSync(libraryVdf, 'utf-8');
            const pathMatches = vdfContent.matchAll(/"path"\s+"([^"]+)"/g);
            for (const m of pathMatches) {
                const libPath = m[1].replace(/\\\\/g, '\\');
                const libDota = path.join(libPath, "steamapps", "common", "dota 2 beta");
                if (!possibleDotaPaths.includes(libDota)) {
                    possibleDotaPaths.unshift(libDota);
                }
            }
        }
    }
} catch (e) {
    // Registry query optional
}

let installedCount = 0;

for (const dotaPath of possibleDotaPaths) {
    if (fs.existsSync(dotaPath)) {
        const gsiDir = path.join(dotaPath, "game", "dota", "cfg", "gamestate_integration");
        try {
            if (!fs.existsSync(gsiDir)) {
                fs.mkdirSync(gsiDir, { recursive: true });
            }
            const targetFile = path.join(gsiDir, CFG_FILENAME);
            fs.copyFileSync(SOURCE_CFG, targetFile);
            console.log(`[УСПЕХ] Конфигурация GSI установлена в:\n  -> ${targetFile}`);
            installedCount++;
        } catch (err) {
            console.error(`[ОШИБКА] Не удалось скопировать в ${gsiDir}:`, err.message);
        }
    }
}

if (installedCount === 0) {
    console.log("\n[ВНИМАНИЕ] Автоматически папка Dota 2 не найдена.");
    console.log("Вы можете вручную скопировать файл:");
    console.log(`  ${SOURCE_CFG}`);
    console.log("в вашу папку Dota 2:");
    console.log("  .../dota 2 beta/game/dota/cfg/gamestate_integration/\n");
} else {
    console.log(`\nУстановка завершена! Конфигурация успешно добавлена (${installedCount} директорий).`);
}
