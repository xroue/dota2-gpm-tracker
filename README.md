# 🔱 Dota 2 Real-Time Gross GPM Tracker (Naga Siren & Carry Edition)

[![Node.js](https://img.shields.io/badge/Node.js-v24+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Dota 2 GSI](https://img.shields.io/badge/Dota%202-GSI%20Integration-red?style=for-the-badge&logo=steam&logoColor=white)](https://dota2.com)
[![OBS Studio](https://img.shields.io/badge/OBS%20Studio-Overlay%20Ready-purple?style=for-the-badge&logo=obsstudio&logoColor=white)](https://obsproject.com)
[![VAC Safe](https://img.shields.io/badge/VAC%20Safe-100%25-brightgreen?style=for-the-badge)](https://valvesoftware.com)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

Специализированное приложение для подсчета **Валового GPM (Gross GPM)** в реальном времени во время игры в Dota 2. Создано для установки рекордов по фарму на **Naga Siren**, **Alchemist**, **Anti-Mage**, **Terrorblade** и других кэрри-героях.

---

## 💡 Что такое Валовой GPM (Gross GPM)?

В отличие от стандартного игрового GPM в Dota 2 (который падает при покупке предметов, расходников и выкупах, а также при смертях):

* 📈 **Считается ВСЯ прибавляемая голда**: фарм крипов (включая фарм иллюзиями), нейтралов, башен, рошанов, вардов, продажи шмоток.
* 🛡️ **ИГНОРИРУЮТСЯ все убавления**: покупки предметов, сгорающие расходники (варды, фласки, кларити, тп), выкупы (buybacks) и потери золота при смертях.
* 📐 **Формула**:
$$\text{Gross GPM} = \frac{\text{Накопленная Валовая Голда}}{\text{Минуты Матча}}$$

---

## 🔥 Главные фичи

- ⚡ **Real-Time 60 FPS интерфейс**: моментальный учет фармируемых крипов с миллисекундной задержкой.
- 📺 **OBS Studio Overlay Mode**: специальный прозрачный виджет (`http://localhost:3000/obs.html`) для стримов и записи видеорекордов.
- 🎯 **Отслеживание рекорда (2154+ GPM)**: динамическое сравнение текущего темпа с вашим личным рекордом.
- 📊 **Чекпоинты фарма на Naga Siren**: визуальный контроль выполнения планов на 10, 20, 30 и 40 минутах.
- ⚙️ **1-Click Auto Installer**: автоматическое обнаружение папки Dota 2 и прописка GSI конфигурации.
- 🛡️ **100% VAC Safe**: использует официальный API Valve Game State Integration без какого-либо вмешательства в память игры (`dota2.exe`).

---

## 🛠️ Быстрый запуск (Quick Start)

### 1️⃣ Запуск приложения:
Просто запустите файл 1-кликом:
```cmd
Запустить_GPM_Калькулятор.bat
```
*(Скрипт автоматически установит GSI-конфиг в Dota 2, запустит сервер на порту 3000 и откроет браузер).*

### 2️⃣ Интеграция в OBS Studio:
1. В **OBS Studio** добавьте источник **Браузер (Browser Source)**.
2. Введите URL: `http://localhost:3000/obs.html`
3. Установите размер: **Ширина: 320**, **Высота: 180**.
4. Прозрачный виджет появится поверх геймплея Dota 2!

---

## 📁 Структура проекта

```text
├── server.js                        # Node.js HTTP & SSE сервер реального времени
├── gpm_live.html                    # Главный веб-интерфейс калькулятора
├── obs.html                         # Компактный прозрачный виджет для OBS Studio
├── install_gsi.js                   # Авто-инсталлятор GSI конфигурации в папку Dota 2
├── gamestate_integration_gpm.cfg    # Конфиг связи Valve Game State Integration
├── Запустить_GPM_Калькулятор.bat     # 1-Click батч-ярлык запуска
└── LICENSE                          # MIT License
```

---

## ⚖️ Безопасность (VAC Safety)

Данное приложение **НЕ является читом**:
1. Оно использует официально задокументированный механизм **Valve Game State Integration (GSI)**.
2. Игра сама отправляет JSON-данные по локальному HTTP адресу `127.0.0.1:3000`.
3. Нет считывания/записи оперативной памяти процесса `dota2.exe`.

---

## 📜 Лицензия
Этот проект распространяется под лицензией [MIT](LICENSE).
