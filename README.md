# 🔱 Dota 2 Real-Time GPM Record Tracker

[![Node.js](https://img.shields.io/badge/Node.js-v24+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Dota 2 GSI](https://img.shields.io/badge/Dota%202-GSI%20Integration-red?style=for-the-badge&logo=steam&logoColor=white)](https://dota2.com)
[![OBS Studio](https://img.shields.io/badge/OBS%20Studio-Overlay%20Ready-purple?style=for-the-badge&logo=obsstudio&logoColor=white)](https://obsproject.com)
[![VAC Safe](https://img.shields.io/badge/VAC%20Safe-100%25-brightgreen?style=for-the-badge)](https://valvesoftware.com)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

Специализированная программа для отслеживания **GPM (Gold Per Minute)** в реальном времени во время игры в Dota 2. Создана для установки рекордов по фарму на **Naga Siren**, **Alchemist**, **Anti-Mage**, **Terrorblade** и других кэрри-героях.

---

### 💰 В чем отличие от стандартного игровой GPM?

В обычной Dota 2 игровой GPM уменьшается, если вы покупаете предметы, выкупы (buyback) или умираете. 

**Данный калькулятор считает истинный фарм:**
* 📈 **Учитывает всю заработанную голду**: фарм крипов на линии и в лесу, фарм иллюзиями, уничтожение башен, рошанов, вардов и продажу предметов.
* 🛡️ **Не сбрасывает счетчик при тратах**: покупки предметов, сгорающие расходники (варды, фласки, кларити), выкупы и потери золота при смертях **НЕ уменьшают** ваш показатель фарма.

---

## 🔥 Главные возможности

- ⚡ **Real-Time 60 FPS интерфейс**: моментальный учет каждого фармируемого крипа с миллисекундной задержкой.
- 📺 **OBS Studio Overlay Mode**: специальный прозрачный виджет (`http://localhost:3000/obs.html`) для вывод информации прямо на стрим или запись видео.
- 🪟 **Экранный оверлей поверх игры**: возможность вывода компактного плавающего виджета поверх окна Dota 2.
- 🎯 **Отслеживание личных рекордов**: динамическое сравнение текущего темпа с вашей целевой планкой GPM.
- 📊 **Чекпоинты фарма**: визуальный контроль выполнения графиков фарма на 10, 20, 30 и 40 минутах.
- ⚙️ **1-Click Авто-инсталлятор**: автоматическое обнаружение папки Dota 2 и настройка интеграции.
- 🛡️ **100% VAC Safe**: использует официальный API Valve Game State Integration без какого-либо вмешательства в память игры (`dota2.exe`).

---

## 🛠️ Быстрый запуск (Quick Start)

### 1️⃣ Запуск приложения:
Запустите файл 1-кликом:
```cmd
Запустить_Dota2_GPM_App.bat
```
*(Скрипт автоматически настроит интеграцию с Dota 2, запустит сервер и откроет интерфейс).*

### 2️⃣ Интеграция в OBS Studio:
1. В **OBS Studio** добавьте источник **Браузер (Browser Source)**.
2. Введите URL: `http://localhost:3000/obs.html`
3. Установите размер: **Ширина: 320**, **Высота: 180**.
4. Прозрачный виджет появится поверх геймплея Dota 2!

---

## 📁 Структура проекта

```text
├── server.js                        # Node.js сервер реального времени (GSI + SSE)
├── gpm_live.html                    # Главный веб-интерфейс калькулятора
├── obs.html                         # Прозрачный виджет для OBS Studio
├── main.js / launch_overlay_on_top.ps1 # Экранный оверлей поверх игры
├── install_gsi.js                   # Авто-инсталлятор интеграции с Dota 2
├── gamestate_integration_gpm.cfg    # Конфигурация связи Valve GSI
├── Запустить_Dota2_GPM_App.bat       # 1-Click батч-ярлык запуска
└── LICENSE                          # MIT License
```

---

## ⚖️ Безопасность (VAC Safety)

Данное приложение **НЕ является читом**:
1. Использует официально задокументированный механизм **Valve Game State Integration (GSI)**.
2. Игра сама передает JSON-данные по локальному HTTP адресу `127.0.0.1:3000`.
3. Нет считывания или записи оперативной памяти процесса `dota2.exe`.

---

## 📜 Лицензия
Этот проект распространяется под лицензией [MIT](LICENSE).
