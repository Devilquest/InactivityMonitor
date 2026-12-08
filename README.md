> [!WARNING]
> **This project is deprecated and no longer maintained.**
> Development continues in its successor, **[CycleMonitor](https://github.com/Devilquest/CycleMonitor)** ([Live App](https://devilquest.github.io/CycleMonitor/)).
> Backup formats are not compatible between both tools. This site remains online so existing users can review their current entries and move them manually if needed.

<div align="center">

# Inactivity Monitor

**A cyberpunk-styled local dashboard to track funding account inactivity and prevent expiration.**

![Status](https://img.shields.io/badge/status-deprecated-f59e0b.svg)
[![Version](https://img.shields.io/badge/version-1.1.0-blue.svg)](#changelog)
[![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b.svg)](#license)
[![Successor: CycleMonitor](https://img.shields.io/badge/Successor-CycleMonitor-10b981.svg)](https://devilquest.github.io/CycleMonitor/)

[Switch to CycleMonitor → devilquest.github.io/CycleMonitor](https://devilquest.github.io/CycleMonitor/)

</div>

---

## Table of Contents

### General Information
- [About the Project](#about-the-project)
- [Key Features](#key-features)
- [How it Works](#how-it-works)

### Technical Deep Dive
- [Getting Started](#getting-started)
- [Architecture & Technologies](#architecture-and-technologies)
- [Usage & Examples](#usage-and-examples)
- [Credits & Contact](#credits-and-contact)
- [Changelog](#changelog)
- [License](#license)

---

## About the Project

Inactivity Monitor is a client-side web application designed to help traders monitor inactivity limits on funding accounts (e.g., 30-day inactivity rules). It tracks timestamps for individual accounts, displays real-time countdown timers alongside target expiration dates, and alerts users when accounts enter Warning or Critical thresholds.

The application runs in the browser using Vanilla Web technologies and relies on `localStorage` for data persistence.

---

## Key Features
- **Zero-Server Local Storage**: Operates locally in the browser. All account records and settings are stored in `localStorage` without external databases or tracking.
- **Real-Time Countdown & Expiration Date**: Displays live countdown timers alongside exact target expiration timestamps (`YYYY-MM-DD HH:mm`) updated per second.
- **Status Monitoring**: Per-account progress bars and indicator lights (Safe, Warning, Critical) based on user-defined inactivity thresholds.
- **Configurable Thresholds**: Custom inactivity limits and alert breakpoints configurable via the settings interface.
- **Flexible Transaction Logging**: Log manual operations at the current time or backdate operations to specific historical dates.
- **Sorting & Filtering**: Sort accounts by expiration date, account ID, or account balance in ascending or descending order.
- **Data Export & Import**: Backup and restore application state via JSON files with schema validation on import.
- **Dark/Light Mode**: Cyberpunk interface supporting theme toggling via the View Transition API.

---

## How it Works

### Account Management
1. **Register Account**: Enter an Account ID, select a trading platform, and set an initial balance. Optionally specify a past operation date.
2. **Log Operation**: Click **OPERATE** to reset the inactivity timer to the current time, or use the dropdown menu to log an operation at a custom date and time.
3. **Monitor Status**: View real-time remaining time and exact target expiration date for each active deck.
4. **Configure Settings**: Adjust the global inactivity limit (in days) and Warning/Critical thresholds through the settings modal.
5. **Data Persistence**: All updates are saved to `localStorage`.

---

## Technical Deep Dive

## Getting Started

### Prerequisites
- Any modern web browser supporting ES6 and standard HTML5/CSS3 APIs (Chrome, Firefox, Safari, Edge).

### Installation
1. **Clone the repository**:
   ```bash
   git clone https://github.com/Devilquest/InactivityMonitor.git
   ```
2. **Navigate to the directory**:
   ```bash
   cd InactivityMonitor
   ```
3. **Run the Application**:
   - **Option A (Direct File)**: Open `index.html` directly in a browser.
   - **Option B (Local Web Server)**:
     ```bash
     python -m http.server 8080
     # or using Node.js
     npx serve .
     ```

---

## Architecture & Technologies <a id="architecture-and-technologies"></a>

### Tech Stack

| Technology | Role |
| :--- | :--- |
| **HTML5** | Semantic structure and layout |
| **CSS3** | Vanilla CSS layout, custom properties, and animations |
| **JavaScript (ES6)** | DOM manipulation, state management, and validation |

### Project Structure

```text
.
├── css/
│   └── style.css       # Design tokens, layouts, and theme definitions
├── js/
│   ├── app.js          # Main application loop, state management, and DOM handling
│   ├── config.js       # Global configuration constants
│   ├── debug.js        # Debugging helpers
│   ├── settings.js     # Settings modal, theme switching, and import/export
│   └── validation.js   # Input sanitization and schema verification
├── img/                # Favicon and UI graphics
└── index.html          # Main HTML entry point
```

---

## Usage & Examples <a id="usage-and-examples"></a>

### Exporting Data
1. Open **System Settings** (gear icon in the bottom right).
2. Under **DATA MANAGEMENT**, click **EXPORT DATA**.
3. A JSON backup file (`inactivity_monitor_backup_[DATE].json`) is downloaded.

### Importing Data
1. Open **System Settings** and locate **DATA MANAGEMENT**.
2. Click **IMPORT DATA** and select a valid JSON backup file.
3. The application validates the data schema and refreshes the display.

---

## Credits & Contact <a id="credits-and-contact"></a>

### Authors
- **Devilquest** - *Lead Developer* - [@devilquest](https://github.com/Devilquest)

---

## Changelog

### [1.1.0]
- **Added**: Calendar expiration display.
  - **Target expiration display**: Exact calendar target expiration date and time (`YYYY-MM-DD HH:mm`) alongside the remaining days/hours countdown timer.

### [1.0.0]
- **Added**: Initial release.
  - **Account monitoring**: Per-account tracking with sorting by expiration, ID, or balance.
  - **Dynamic thresholds**: Configurable Safe, Warning, and Critical threshold alerts.
  - **Data portability**: Full state export and import via validated JSON files.
  - **Theme and interface**: Cyberpunk terminal interface with Dark/Light mode support.
  - **Local-only storage**: Browser `localStorage` persistence with no external backend.

---

## License
This project is licensed under the MIT License.

Copyright &copy; 2026 Devilquest.

---

## Donations
**Donations are always greatly appreciated. Thank you for your support!**

<div align="center">
<a href="https://www.buymeacoffee.com/devilquest" target="_blank"><img src="https://i.imgur.com/RHHFQWs.png" alt="Buy Me A Dinosaur"></a>
</div>
