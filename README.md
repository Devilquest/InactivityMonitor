<div align="center">

# Inactivity Monitor

**A cyberpunk-styled local dashboard to track funding account inactivity and prevent expiration.**

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20Site-10b981.svg)](https://devilquest.github.io/InactivityMonitor/)
[![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b.svg)](LICENSE)

🌐 **[Try it live → devilquest.github.io/InactivityMonitor](https://devilquest.github.io/InactivityMonitor/)**

</div>

---

## 📑 Table of Contents
- [About the Project](#about-the-project)
- [Key Features](#key-features)
- [How it Works](#how-it-works)
- [Getting Started](#getting-started)
- [Architecture & Technologies](#architecture-and-technologies)
- [Usage & Examples](#usage-and-examples)
- [Credits & Contact](#credits-and-contact)
- [Changelog](#changelog)
- [License](#license)
- [Donations](#donations)

---

## 👋 About the Project <a id="about-the-project"></a>

Inactivity Monitor is a specialized, zero-server web application designed to help traders keep track of their funding accounts. Funding companies often impose strict inactivity limits (e.g., 30 days without a trade leading to account termination). This dashboard provides a visual, immersive, and reliable way to log your latest operations across multiple accounts, ensuring you always know exactly how many days are left before an account expires. 

Built entirely with Vanilla web technologies, it features a retro neon aesthetic and relies entirely on local storage for maximum privacy and speed.

---

## ✨ Key Features <a id="key-features"></a>
- 🔒 **Privacy First (Zero-Server)**: Everything runs locally in your browser. All settings and accounts are saved in `localStorage`. There are no external databases, trackers, or analytics.
- 📊 **Live Dashboard**: Per-account countdown timers and progress bars update every second, backed by a header stats bar summarizing total balance and Safe/Warning/Critical counts.
- ⚡ **Configurable Thresholds**: Define your own inactivity limit and Warning/Critical breakpoints from the Settings panel, with built-in validation to keep them logically consistent.
- 🕹️ **Flexible Operation Logging**: Log an operation instantly, or backdate it to a specific date and time for accounts you're already tracking elsewhere.
- 🔃 **Smart Sorting**: Order accounts by expiration, ID, or balance, in ascending or descending order.
- 🛡️ **Data Validation**: Strict input sanitization and schema enforcement for imported data, ensuring corrupted or malformed JSON files cannot break the application.
- 💾 **Data Portability**: Export your entire state (accounts, settings, and theme) to a JSON file for backups, and import it later or on another device.
- 🎨 **Cyberpunk Aesthetics**: Highly immersive UI with neon glow effects and seamless Dark/Light mode transitions using the View Transition API.

---

## ⚙️ How it Works <a id="how-it-works"></a>

### Account Management
1. **Register an Account**: Enter an Account ID, Platform, and Balance (quick presets available for common amounts), optionally backdating the last operation date.
2. **Log Operations**: Click "OPERATE" to log a transaction right now, or use the dropdown to set a specific past date and time instead.
3. **Monitor Status**: Each account shows a live countdown, progress bar, and status light (Safe, Warning, Critical) based on your configured thresholds, while the header stats bar tracks totals across all accounts.
4. **Configure Thresholds**: Adjust the inactivity limit and Warning/Critical breakpoints from the System Settings panel; changes apply immediately.
5. **Persistent State**: All changes are instantly saved to your browser's `localStorage`.

---

# 💻 Technical Deep Dive <a id="technical-deep-dive"></a>

---

## 🚀 Getting Started <a id="getting-started"></a>

Because this project is built entirely with Vanilla HTML, CSS, and JavaScript without relying on ES Modules that trigger CORS policies, it works straight out of the box without requiring a build step or a server.

### 📋 Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge).

### 🛠️ Installation
1. **Clone the repository**:
   ```bash
   git clone https://github.com/Devilquest/InactivityMonitor.git
   ```
2. **Navigate to the directory**:
   ```bash
   cd InactivityMonitor
   ```
3. **Run the Application**:
   - **Option A (Simplest)**: Just double-click the `index.html` file to open it in your browser.
   - **Option B (Local Server)**: If you prefer a local server environment, you can run:
     ```bash
     python -m http.server 8080
     # or using Node.js
     npx serve .
     ```

---

## 🏗️ Architecture & Technologies <a id="architecture-and-technologies"></a>
This project strictly avoids heavy frameworks to maintain extreme speed, simplicity, and ease of deployment to static hosts like GitHub Pages.

### Tech Stack

| Technology | Role |
| :--- | :--- |
| **HTML5** | Semantic structure and layout |
| **CSS3** | Styling, CSS Variables, Flexbox, Grid, and Animations |
| **Vanilla JavaScript** | DOM manipulation, data validation, and logic |

### Project Structure

```text
.
├── css/
│   └── style.css       # Core styling and theme variables
├── js/
│   ├── app.js          # Main application logic and DOM events
│   ├── config.js       # Default constants and configuration
│   ├── settings.js     # Modal management, import/export, and theming
│   └── validation.js   # Sanitization for local/imported data
├── img/                # Favicon and header icon
└── index.html          # Main entry point
```

---

## 📖 Usage & Examples <a id="usage-and-examples"></a>

### Backing Up Your Data
1. Open the **System Settings** (gear icon in the bottom right).
2. In the **DATA MANAGEMENT** section, click **EXPORT DATA**.
3. A `inactivity_monitor_backup_[DATE].json` file containing your accounts, thresholds, and theme is downloaded.

### Restoring a Backup
1. Open the **System Settings** and go to **DATA MANAGEMENT**.
2. Click **IMPORT DATA** and select a previously exported backup file.
3. The system validates the file structure and instantly re-renders the interface.

---

## 🎖️ Credits & Contact <a id="credits-and-contact"></a>
### Authors
- **Devilquest** - *Lead Developer* - [@devilquest](https://github.com/devilquest)

---

## 📋 Changelog <a id="changelog"></a>
### [1.0.0]
Initial release.

- 🛠️ **Account Tracking**: Full CRUD operations (create, edit, delete) with automatic sorting by inactivity status
- ⚡ **Dynamic Thresholds**: Configurable Safe / Warning / Critical status indicators based on days since last operation
- 💾 **Data Portability**: JSON export/import for full state backups, with schema validation and sanitization on import
- 🎨 **Cyberpunk Aesthetics**: Neon glow effects and Dark/Light mode transitions via the View Transition API
- 🔒 **Privacy-first architecture** with local persistence for accounts, settings, and theme via `localStorage`

---

## ⚖️ License <a id="license"></a>

Copyright (c) 2026 Devilquest — [MIT License](LICENSE)

---

## ❤️ Donations <a id="donations"></a>
**Donations are always greatly appreciated. Thank you for your support!**

<div align="center">
<a href="https://www.buymeacoffee.com/devilquest" target="_blank"><img src="https://i.imgur.com/RHHFQWs.png" alt="Buy Me A Dinosaur"></a>
</div>
