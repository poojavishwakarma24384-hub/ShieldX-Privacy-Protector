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

Current Version: 4.0.2

👨‍💻 Developer

Created as a learning project focused on browser privacy and extension development.

📜 License

MIT License


## 🚀 Installation 2

### 1. Clone the Repository

```bash
git clone https://github.com/poojavishwakarma24384-hub/ShieldX-Privacy-Protector.git
cd ShieldX-Privacy-Protector
```

### 2. Run the Installer

**Linux / macOS**
```bash
chmod +x install.sh
./install.sh
```

**Windows PowerShell**
```powershell
.\install.ps1
```

### 3. Enable ShieldX in Chrome

1. Open `chrome://extensions`
2. Enable Developer mode.
3. Click Load unpacked.
4. Select the ShieldX project folder.

**Note:** The installer checks the required project files and prepares the extension. It does not automatically install or enable the extension in Chrome.


## 🛠️ Installer Support

ShieldX includes setup validation scripts for:

- Linux / macOS — `install.sh`
- Windows PowerShell — `install.ps1`

The scripts verify required project files and validate the extension manifest.

**Note:** Browser loading is still a manual step through Chrome's Extensions page.
