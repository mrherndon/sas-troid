# SAS-TROID 🦎

A web-based Metroidvania-style game featuring a salamander protagonist! Inspired by the classic NES Metroid, this game is built with vanilla HTML, CSS, and JavaScript and can be played directly in your browser.

![Title Screen](https://github.com/user-attachments/assets/2108d729-5f0a-47fa-bbea-5b4eb4d4f11b)

## 🎮 Play Now

Play the game here: [https://mrherndon.github.io/sas-troid/](https://mrherndon.github.io/sas-troid/)

Or run it locally by opening `index.html` in a web browser!

## ✨ Features

- **Retro Metroid-style gameplay** with side-scrolling platforming
- **Salamander protagonist** with custom pixel art styling
- **Purple, maroon, and yellow color scheme** for a unique aesthetic
- **Enemy AI** - Face off against crawling and flying enemies
- **Shooting mechanics** - Defend yourself with energy projectiles
- **Collectible items** - Health pickups, power-ups, and more
- **Save/Load system** - Your progress is saved locally in your browser
- **Pause menu** - Press ESC to pause and save your game
- **Minimap** - Track your position and nearby enemies
- **HUD** - Monitor your health and energy in real-time
- **Scrolling camera** - Explore a larger world with smooth camera tracking
- **Particle effects** - Visual feedback for hits and item collection

## 🕹️ Controls

| Key | Action |
|-----|--------|
| **Arrow Keys** | Move left/right |
| **Space** | Jump |
| **Z** | Shoot energy projectiles |
| **ESC** | Pause/Resume game |

## 🎨 Game Elements

### Player Character
The salamander hero features a purple/maroon body with yellow spots, animated walking, and the ability to shoot energy projectiles.

### Enemies
- **Crawlers** - Ground-based enemies that patrol platforms
- **Flyers** - Aerial enemies that chase the player

### Items
- 💚 **Health Pickups** - Restore 30 health
- ⭐ **Power-ups** - Increase maximum health by 20
- 💎 **Energy** - Future ammo expansion

### World
- Platform-based level design
- Tile-based collision system
- Purple and maroon aesthetic with yellow accents

## 🎯 Gameplay

Navigate through the platforming world as a salamander, defeating enemies and collecting power-ups. The game features:
- Health system (100 HP starting)
- Enemy combat with knockback
- Item collection
- Score tracking
- Save/load functionality

![Gameplay](https://github.com/user-attachments/assets/4e32aabf-ce56-4f80-9f20-f480499dd6fb)

## 💾 Save System

Your game progress is automatically saved to browser localStorage when you:
1. Press ESC to open the pause menu
2. Click "Save Game"
3. Resume playing or quit to menu

The game saves:
- Player position
- Health and score
- Collected items
- Enemy states
- Item availability

## 🛠️ Technical Details

Built with pure web technologies:
- **HTML5** - Game structure and canvas element
- **CSS3** - Styling and animations
- **JavaScript** - Game logic, physics, and rendering
- **Canvas API** - 2D rendering
- **localStorage** - Save game persistence

No frameworks or libraries required! The game runs entirely in the browser.

## 📦 File Structure

```
sas-troid/
├── index.html    # Main HTML structure
├── style.css     # Game styling and UI
├── game.js       # Game engine and logic
└── README.md     # This file
```

## 🌟 Game Architecture

The game is organized into several classes:
- **Game** - Main game loop and state management
- **Player** - Salamander character with movement and combat
- **Enemy** - AI-controlled opponents (crawlers and flyers)
- **Projectile** - Player's energy bullets
- **Item** - Collectible power-ups and health
- **Particle** - Visual effects system
- **World** - Level generation and collision detection

## 🚀 Running Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/mrherndon/sas-troid.git
   ```

2. Open `index.html` in a modern web browser (Chrome, Firefox, Edge, Safari)

Or use a local server:
```bash
# Python 3
python -m http.server 8080

# Python 2
python -m SimpleHTTPServer 8080

# Node.js (with http-server)
npx http-server
```

Then navigate to `http://localhost:8080`

## 🎮 GitHub Pages Deployment

This game is configured to run on GitHub Pages. Simply enable GitHub Pages in your repository settings and point it to the main branch root directory.

## 🤝 Contributing

Feel free to fork this project and add your own features! Some ideas:
- Additional enemy types
- More power-ups and abilities
- Larger world with multiple areas
- Boss battles
- Sound effects and music
- Improved graphics and animations

## 📝 License

This project is open source and available under the MIT License.

## 🎨 Credits

Created as a web-based homage to the classic NES Metroid game, featuring an original salamander character design with a purple, maroon, and yellow color palette.