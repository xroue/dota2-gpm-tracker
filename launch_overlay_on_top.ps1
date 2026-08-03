# PowerShell Script: Launch Borderless Floating In-Game HUD Overlay Always-On-Top over Dota 2

Param(
    [string]$Theme = "dota",
    [string]$Layout = "compact",
    [int]$Width = 380,
    [int]$Height = 65,
    [int]$PosX = 15,
    [int]$PosY = 45
)

$url = "http://localhost:3000/obs.html?theme=$Theme&layout=$Layout"

# 1. Launch Edge or Chrome in standalone App Mode
$edgePath = "msedge.exe"
$chromePath = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"

if (Test-Path $chromePath) {
    Start-Process $chromePath "-app=$url --window-size=$Width,$Height"
} else {
    Start-Process $edgePath "-app=$url --window-size=$Width,$Height"
}

Start-Sleep -Seconds 1.5

# 2. Strip Window Title Bar & Borders + Set Always-On-Top via Win32 API
$code = @"
using System;
using System.Runtime.InteropServices;

public class Win32Overlay {
    [DllImport("user32.dll")]
    public static extern int GetWindowLong(IntPtr hWnd, int nIndex);

    [DllImport("user32.dll")]
    public static extern int SetWindowLong(IntPtr hWnd, int nIndex, int dwNewLong);

    [DllImport("user32.dll")]
    public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);

    public const int GWL_STYLE = -16;
    public const int WS_CAPTION = 0x00C00000;
    public const int WS_THICKFRAME = 0x00040000;
    public const int WS_MINIMIZEBOX = 0x00020000;
    public const int WS_MAXIMIZEBOX = 0x00010000;
    public const int WS_SYSMENU = 0x00080000;

    public static readonly IntPtr HWND_TOPMOST = new IntPtr(-1);
    public const uint SWP_NOSIZE = 0x0001;
    public const uint SWP_NOMOVE = 0x0200;
    public const uint SWP_FRAMECHANGED = 0x0020;
    public const uint SWP_SHOWWINDOW = 0x0040;

    public static void MakeBorderlessAndTopmost(IntPtr hWnd, int x, int y, int width, int height) {
        if (hWnd == IntPtr.Zero) return;

        // Strip Titlebar & Window Frame
        int style = GetWindowLong(hWnd, GWL_STYLE);
        style &= ~WS_CAPTION;
        style &= ~WS_THICKFRAME;
        style &= ~WS_MINIMIZEBOX;
        style &= ~WS_MAXIMIZEBOX;
        style &= ~WS_SYSMENU;
        SetWindowLong(hWnd, GWL_STYLE, style);

        // Apply Frame Change & Set TopMost
        SetWindowPos(hWnd, HWND_TOPMOST, x, y, width, height, SWP_FRAMECHANGED | SWP_SHOWWINDOW);
    }
}
"@

Add-Type -TypeDefinition $code -ErrorAction SilentlyContinue

$procs = Get-Process | Where-Object { $_.MainWindowTitle -like "*Dota 2 GPM Tracker*" -or $_.MainWindowTitle -like "*OBS Overlay*" }
foreach ($p in $procs) {
    [Win32Overlay]::MakeBorderlessAndTopmost($p.MainWindowHandle, $PosX, $PosY, $Width, $Height)
}

Write-Host "✅ Бесшовный экранный виджет без рамок запущен в углу экрана!" -ForegroundColor Green
