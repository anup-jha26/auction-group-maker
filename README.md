# 🔨 Student Auction Arena

A live, interactive classroom draft and group-bidding web application built with **React** and **Vite**. Designed with a dark neon game-show aesthetic, real-time budget tracking, slot-machine student draws, synthesized sound effects, and confetti celebrations—fully installable as a **Progressive Web App (PWA)**.

---

## ✨ Features

- **Flexible Auction Setup**
  - Configure any budget per group and choose your currency/unit (`Pts`, `₹`, `$`, `🪙`, or custom).
  - Support for **unlimited groups** and **unlimited team members** with auto-generated team colors.
  - Enter student names line-by-line or comma-separated (with a 1-click **Load Sample Students** option).
  - Customize team names and assign **Group Captains (1st Buyers)** manually or randomly.
- **Live Auction Arena**
  - **Slot-Machine Draw Animation:** Randomly picks the next student from the remaining pool with decelerating roulette visuals and tick audio.
  - **Quick-Bid Controls:** Fast `+10`, `+50`, `+100`, `+250` increment buttons with live budget validation so teams never overspend.
  - **Celebration Engine:** Dramatic **SOLD!** gavel stamp overlay, HTML5 Canvas confetti burst, and Web Audio API fanfare (zero external audio files required).
  - **Auctioneer Tools:** Pass/Unsold queue with 1-click **Re-Auction Unsold**, **Undo Last** action, and a mute/unmute toggle.
  - **Live Team Dashboard:** Real-time remaining purse bars and rosters for every team.
- **Final Summary & Export**
  - Highlights the **Star Pick** (highest bid), **Total Purse Spent**, and **Biggest Spender**.
  - 1-click **Copy Team List** to share final rosters instantly.
- **Modern UI & PWA Support**
  - Floating, fixed glassmorphic header and footer.
  - Installable on Android, iOS, and Desktop with offline support via `vite-plugin-pwa`.

---

## 🛠️ Tech Stack

- **Frontend:** React, JavaScript (ES6+), HTML5, CSS3
- **Build Tool:** Vite
- **Audio & Effects:** Web Audio API & HTML5 Canvas
- **PWA:** `vite-plugin-pwa`
- **Deployment:** Netlify

---

## 📁 Project Structure

```text
auction-group-maker/
├── public/
│   ├── pwa-192x192.png
│   └── pwa-512x512.png
├── src/
│   ├── components/
│   │   ├── SetupPhase.jsx
│   │   ├── AuctionArena.jsx
│   │   └── SummaryPhase.jsx
│   ├── styles/
│   │   └── main.css
│   ├── utils/
│   │   ├── soundEffects.js
│   │   └── confetti.js
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/anup-jha26/auction-group-maker.git
cd auction-group-maker
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start the development server
```bash
npm run dev
```

### 4. Build for production
```bash
npm run build
```

---

## 📱 Installing as an App (PWA)

Once deployed on HTTPS (e.g., Netlify), you can install **Student Auction Arena** directly on your device:

- **Desktop (Chrome / Edge):** Click the **Install** icon on the right side of the address bar.
- **Android (Chrome):** Tap the **⋮ menu** → **Install app** / **Add to Home screen**.
- **iOS (Safari):** Tap the **Share** icon → **Add to Home Screen**.

---

## 🌐 Deployment (Netlify)

1. Push this repository to GitHub.
2. Import the repository in [Netlify](https://app.netlify.com/).
3. Use the following build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Click **Deploy site**.

---

## 👨‍💻 Author

**Developed by Anup Kumar Jha**  
GitHub: [@anup-jha26](https://github.com/anup-jha26)