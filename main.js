const { app, BrowserWindow, screen } = require('electron');
const path = require('path');

// Catch uncaught exceptions (like port 3000 already running)
process.on('uncaughtException', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.log('[Server] Port 3000 is already in use. Reusing running server.');
    } else {
        console.error('[UncaughtException]', err);
    }
});

// 1. Run Node.js Server in-process
try {
    require('./server.js');
} catch (e) {
    console.log('[Server] Using existing server.');
}

// 2. Install GSI config automatically
try {
    require('./install_gsi.js');
} catch (e) {
    console.log('[GSI] GSI Config check complete.');
}

let overlayWindow = null;
let controlWindow = null;

function createWindows() {
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width, height } = primaryDisplay.workAreaSize;

    // A. Create Frameless Transparent In-Game HUD Overlay
    overlayWindow = new BrowserWindow({
        width: 380,
        height: 70,
        x: 20,
        y: 40,
        frame: false,             // NO Windows titlebar or borders!
        transparent: true,         // 100% transparent background
        alwaysOnTop: true,         // Stays floating on top
        resizable: true,
        skipTaskbar: false,
        title: 'Dota 2 GPM Overlay',
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    // High priority Always-On-Top for borderless games
    overlayWindow.setAlwaysOnTop(true, 'screen-saver');
    overlayWindow.loadURL('http://localhost:3000/obs.html?layout=compact&theme=dota');

    overlayWindow.on('closed', () => {
        overlayWindow = null;
    });

    // B. Create Main Control Window
    controlWindow = new BrowserWindow({
        width: 1020,
        height: 820,
        title: 'Dota 2 GPM Tracker — Control Panel',
        autoHideMenuBar: true,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    controlWindow.loadURL('http://localhost:3000/');

    controlWindow.on('closed', () => {
        controlWindow = null;
    });
}

app.whenReady().then(createWindows);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindows();
    }
});
