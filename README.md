<p align="center">
  <img src="logo.png" width="180">
</p>
🛡️ ShieldX – Privacy Protector

A lightweight privacy-focused Chrome extension designed to block known advertising and tracking domains.

✨ Features

- 🛡️ Ad domain blocking
- 🔒 Tracker domain blocking
- ➕ Custom domain blocklist
- ➖ Add and remove custom domains
- 📊 Protection dashboard
- 📥 Import settings from JSON
- 📤 Export settings to JSON
- 📝 Configuration activity log
- 💾 Settings persistence

🧰 Built With

- HTML
- CSS
- JavaScript
- Chrome Extension Manifest V3
- Declarative Net Request API
- Chrome Storage API

📁 Project Structure

ShieldX-Privacy-Protector/
├── manifest.json
├── popup.html
├── popup.js
└── style.css

🚀 Installation

1. Download or clone this repository.
2. Open Chrome on a compatible desktop computer.
3. Visit "chrome://extensions".
4. Enable Developer mode.
5. Select Load unpacked.
6. Choose the project folder.

⚠️ Important Notes

- ShieldX blocks only domains included in its configured lists.
- Blocking functionality requires a compatible Chrome extension environment.
- The interface has been tested in a mobile preview environment; actual browser-level blocking still requires testing.

📌 Version

Current Version: 4.0.1

👨‍💻 Developer

Created as a learning project focused on browser privacy and extension development.

📜 License

MIT License

📥 Installation Guide

Follow these steps to install ShieldX on a compatible desktop Chromium-based browser.

Step 1: Download

- Visit the "ShieldX Releases" (../../releases) page.
- Download the latest "ShieldX-4.0.1.zip" file.

Step 2: Extract

- Extract the downloaded ZIP file.
- Make sure "manifest.json", "popup.html", "popup.js", and "style.css" are inside the extracted folder.

Step 3: Open Chrome Extensions

- Open Google Chrome on your desktop.
- Visit "chrome://extensions".
- Turn ON Developer mode.

Step 4: Install ShieldX

- Click Load unpacked.
- Select the extracted ShieldX folder containing "manifest.json".
- ShieldX should now appear in your extensions list.

⚠️ Important Notes

- Standard unpacked extension installation is not supported by Android Chrome.
- ShieldX requires a compatible Chromium-based desktop browser.
- Actual ad and tracker blocking should be tested in the target browser.
