import { Audio } from 'expo-av';

class SoundManager {
  constructor() {
    this.sounds = {};
    this.isInitialized = false;
    this.soundEnabled = true;
    this.musicEnabled = true;
    this.vibrationEnabled = true;
  }

  async initialize() {
    try {
      // Set audio mode for the app
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: false,
        interruptionModeIOS: Audio.INTERRUPTION_MODE_IOS_DO_NOT_MIX,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        interruptionModeAndroid: Audio.INTERRUPTION_MODE_ANDROID_DO_NOT_MIX,
        playThroughEarpieceAndroid: false,
      });

      // Load sound files
      await this.loadSounds();
      this.isInitialized = true;
    } catch (error) {
      console.error('Error initializing sound manager:', error);
    }
  }

  async loadSounds() {
    const soundFiles = {
      diceRoll: require('../../assets/sounds/dice-roll.mp3'),
      tokenMove: require('../../assets/sounds/token-move.mp3'),
      tokenCapture: require('../../assets/sounds/token-capture.mp3'),
      gameWin: require('../../assets/sounds/game-win.mp3'),
      buttonClick: require('../../assets/sounds/button-click.mp3'),
      gameStart: require('../../assets/sounds/game-start.mp3'),
      turnChange: require('../../assets/sounds/turn-change.mp3'),
      backgroundMusic: require('../../assets/sounds/background-music.mp3'),
    };

    for (const [key, source] of Object.entries(soundFiles)) {
      try {
        const { sound } = await Audio.Sound.createAsync(source, {
          shouldPlay: false,
          isLooping: key === 'backgroundMusic',
          volume: key === 'backgroundMusic' ? 0.3 : 0.7,
        });
        this.sounds[key] = sound;
      } catch (error) {
        console.warn(`Failed to load sound ${key}:`, error);
      }
    }
  }

  async playSound(soundName, options = {}) {
    if (!this.isInitialized || !this.soundEnabled) return;

    try {
      const sound = this.sounds[soundName];
      if (sound) {
        // Stop the sound if it's already playing
        await sound.stopAsync();
        await sound.setPositionAsync(0);
        
        // Set volume if specified
        if (options.volume !== undefined) {
          await sound.setVolumeAsync(options.volume);
        }
        
        await sound.playAsync();
      }
    } catch (error) {
      console.warn(`Error playing sound ${soundName}:`, error);
    }
  }

  async playMusic() {
    if (!this.isInitialized || !this.musicEnabled) return;

    try {
      const music = this.sounds.backgroundMusic;
      if (music) {
        await music.setIsLoopingAsync(true);
        await music.setVolumeAsync(0.3);
        await music.playAsync();
      }
    } catch (error) {
      console.warn('Error playing background music:', error);
    }
  }

  async stopMusic() {
    try {
      const music = this.sounds.backgroundMusic;
      if (music) {
        await music.stopAsync();
      }
    } catch (error) {
      console.warn('Error stopping background music:', error);
    }
  }

  async pauseMusic() {
    try {
      const music = this.sounds.backgroundMusic;
      if (music) {
        await music.pauseAsync();
      }
    } catch (error) {
      console.warn('Error pausing background music:', error);
    }
  }

  async resumeMusic() {
    if (!this.musicEnabled) return;
    
    try {
      const music = this.sounds.backgroundMusic;
      if (music) {
        await music.playAsync();
      }
    } catch (error) {
      console.warn('Error resuming background music:', error);
    }
  }

  // Haptic feedback methods (simplified without Expo Haptics)
  async playHaptic(type = 'light') {
    if (!this.vibrationEnabled) return;
    // Haptic feedback would be implemented here with Expo Haptics
    // For now, this is a placeholder
  }

  // Settings methods
  setSoundEnabled(enabled) {
    this.soundEnabled = enabled;
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    } else {
      this.playMusic();
    }
  }

  setVibrationEnabled(enabled) {
    this.vibrationEnabled = enabled;
  }

  // Game-specific sound methods
  async playDiceRoll() {
    await this.playSound('diceRoll');
    await this.playHaptic('medium');
  }

  async playTokenMove() {
    await this.playSound('tokenMove');
    await this.playHaptic('light');
  }

  async playTokenCapture() {
    await this.playSound('tokenCapture');
    await this.playHaptic('heavy');
  }

  async playGameWin() {
    await this.playSound('gameWin');
    await this.playHaptic('success');
  }

  async playButtonClick() {
    await this.playSound('buttonClick');
    await this.playHaptic('light');
  }

  async playGameStart() {
    await this.playSound('gameStart');
    await this.playHaptic('medium');
  }

  async playTurnChange() {
    await this.playSound('turnChange');
    await this.playHaptic('light');
  }

  // Convenience methods for background music
  async playBackgroundMusic() {
    await this.playMusic();
  }

  async stopBackgroundMusic() {
    await this.stopMusic();
  }

  // Cleanup
  async cleanup() {
    try {
      for (const sound of Object.values(this.sounds)) {
        if (sound) {
          await sound.unloadAsync();
        }
      }
      this.sounds = {};
      this.isInitialized = false;
    } catch (error) {
      console.warn('Error during sound cleanup:', error);
    }
  }
}

export default new SoundManager();
