# 🎲 Multiplayer Ludo Game

A modern, cross-platform multiplayer Ludo game built with React Native and Firebase, featuring real-time gameplay, AI opponents, and beautiful animations.

## ✨ Features

### 🎮 Game Modes
- **Online Multiplayer**: Play with friends in real-time rooms
- **Local Multiplayer**: Pass-and-play on the same device
- **AI Practice**: Three difficulty levels (Easy, Medium, Hard)
- **Custom Rooms**: Create private rooms with room codes

### 🔥 Core Features
- **Real-time Synchronization**: Powered by Firebase Firestore
- **User Authentication**: Secure login with Firebase Auth
- **Smart AI System**: Strategic AI with multiple difficulty levels
- **Sound Effects**: Immersive audio feedback for all actions
- **Smooth Animations**: Fluid token movements and dice rolls
- **Leaderboard**: Track wins and statistics
- **Chat System**: In-game messaging during multiplayer matches

### 📱 Cross-Platform
- iOS and Android support
- Responsive design for different screen sizes
- Native performance with React Native
- **Sound management** with background music and SFX
- **Settings persistence** and customization options
- **Cross-platform compatibility** (iOS + Android)

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── LudoBoard.js    # Main game board component
│   ├── DiceComponent.js # Dice rolling interface
│   ├── TokenComponent.js # Individual game tokens
│   ├── PlayerInfo.js   # Player status display
│   ├── GameMenu.js     # In-game menu modal
│   └── WinnerModal.js  # Victory celebration screen
├── screens/            # Main application screens
│   ├── AuthScreen.js   # Login/signup interface
│   ├── HomeScreen.js   # Main menu and navigation
│   ├── LobbyScreen.js  # Multiplayer room management
│   ├── GameScreen.js   # Core gameplay interface
│   ├── SettingsScreen.js # App configuration
│   └── LeaderboardScreen.js # Player rankings
├── services/           # External service integrations
│   ├── firebase.js     # Firebase configuration
│   ├── authService.js  # Authentication management
│   └── gameService.js  # Multiplayer game logic
├── store/              # Redux state management
│   ├── store.js        # Main store configuration
│   └── slices/         # Feature-specific reducers
│       ├── authSlice.js
│       ├── gameSlice.js
│       └── uiSlice.js
└── utils/              # Helper functions and utilities
    ├── gameLogic.js    # Core Ludo game rules
    ├── soundManager.js # Audio and haptic feedback
    └── animations.js   # Animation utilities
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- React Native development environment
- Firebase project with Firestore enabled
- Android Studio / Xcode for device testing

### Installation

1. **Clone and install dependencies:**
```bash
cd ideatoapp
npm install
```

2. **Configure Firebase:**
   - Create a new Firebase project at https://console.firebase.google.com
   - Enable Authentication (Email/Password and Google Sign-In)
   - Enable Firestore Database
   - Download `google-services.json` (Android) and `GoogleService-Info.plist` (iOS)
   - Update Firebase config in `src/services/firebase.js`

3. **Update Firebase Configuration:**
```javascript
// src/services/firebase.js
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

4. **Run the application:**
```bash
# Start Metro bundler
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

## Game Rules

### Basic Ludo Rules
- Each player starts with 4 tokens in their home base
- Roll a 6 to move a token out of the base
- Move tokens clockwise around the board
- Exact roll required to enter the home column
- Landing on an opponent's token sends it back to base
- Safe zones protect tokens from capture
- First player to get all 4 tokens home wins

### Special Features
- **Automatic turn management** with visual indicators
- **Move validation** prevents illegal moves
- **Capture animations** with sound effects
- **Win detection** with celebration screen
- **Turn timeout** for online games (optional)

## Multiplayer Architecture

### Room System
- **Room Creation:** Host creates room with unique 6-character code
- **Room Joining:** Players join using room code
- **Player Management:** Automatic color assignment and host migration
- **Game State Sync:** Real-time updates via Firestore listeners

### Data Structure
```javascript
// Firestore Room Document
{
  roomCode: "ABC123",
  hostId: "user-id",
  players: [
    { id: "user-id", name: "Player 1", color: "red", isHost: true }
  ],
  gameState: "waiting", // waiting, playing, finished
  gameData: {
    board: { tokens: {...}, safeZones: [...] },
    currentPlayerIndex: 0,
    diceValue: 0,
    gamePhase: "roll", // roll, move, waiting
    moveHistory: [...]
  }
}
```

## Customization

### Adding New Themes
1. Update theme options in `src/screens/SettingsScreen.js`
2. Add color schemes to UI components
3. Update Redux theme state management

### Sound Integration
- Replace placeholder MP3 files in `assets/sounds/`
- Sounds are automatically loaded by `SoundManager`
- Supports background music, SFX, and haptic feedback

### AI Difficulty Levels
- Modify `generateAIMove()` in `src/utils/gameLogic.js`
- Implement different strategies (defensive, aggressive, balanced)
- Add difficulty selection in game setup

## Deployment

### Android
```bash
cd android
./gradlew assembleRelease
```

### iOS
```bash
cd ios
xcodebuild -workspace LudoMultiplayer.xcworkspace -scheme LudoMultiplayer archive
```

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/new-feature`)
3. Commit changes (`git commit -am 'Add new feature'`)
4. Push to branch (`git push origin feature/new-feature`)
5. Create Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues and feature requests, please create an issue in the repository or contact the development team.

---

**Built with ❤️ using React Native and Firebase**
