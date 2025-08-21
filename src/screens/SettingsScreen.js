import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Switch,
  ScrollView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { LinearGradient } from 'expo-linear-gradient';
import {
  setSoundEnabled,
  setMusicEnabled,
  setVibrationEnabled,
} from '../store/slices/gameSlice';
import { setTheme, setAnimationsEnabled } from '../store/slices/uiSlice';
import soundManager from '../utils/soundManager';

const SettingsScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { soundEnabled, musicEnabled, vibrationEnabled } = useSelector(state => state.game);
  const { theme, animationsEnabled } = useSelector(state => state.ui);

  const [localSoundEnabled, setLocalSoundEnabled] = useState(soundEnabled);
  const [localMusicEnabled, setLocalMusicEnabled] = useState(musicEnabled);
  const [localVibrationEnabled, setLocalVibrationEnabled] = useState(vibrationEnabled);
  const [localAnimationsEnabled, setLocalAnimationsEnabled] = useState(animationsEnabled);
  const [selectedTheme, setSelectedTheme] = useState(theme);

  useEffect(() => {
    // Update sound manager settings
    soundManager.setSoundEnabled(localSoundEnabled);
    soundManager.setMusicEnabled(localMusicEnabled);
    soundManager.setVibrationEnabled(localVibrationEnabled);
  }, [localSoundEnabled, localMusicEnabled, localVibrationEnabled]);

  const handleSoundToggle = (value) => {
    setLocalSoundEnabled(value);
    dispatch(setSoundEnabled(value));
    if (value) {
      soundManager.playButtonClick();
    }
  };

  const handleMusicToggle = (value) => {
    setLocalMusicEnabled(value);
    dispatch(setMusicEnabled(value));
    if (value) {
      soundManager.playButtonClick();
    }
  };

  const handleVibrationToggle = (value) => {
    setLocalVibrationEnabled(value);
    dispatch(setVibrationEnabled(value));
    if (value) {
      soundManager.playHaptic('light');
    }
  };

  const handleAnimationsToggle = (value) => {
    setLocalAnimationsEnabled(value);
    dispatch(setAnimationsEnabled(value));
    soundManager.playButtonClick();
  };

  const handleThemeChange = (newTheme) => {
    setSelectedTheme(newTheme);
    dispatch(setTheme(newTheme));
    soundManager.playButtonClick();
  };

  const goBack = () => {
    soundManager.playButtonClick();
    navigation.goBack();
  };

  const renderSettingItem = (title, description, value, onToggle, icon) => (
    <View style={styles.settingItem}>
      <View style={styles.settingContent}>
        <Text style={styles.settingIcon}>{icon}</Text>
        <View style={styles.settingText}>
          <Text style={styles.settingTitle}>{title}</Text>
          <Text style={styles.settingDescription}>{description}</Text>
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#ccc', true: '#4CAF50' }}
        thumbColor={value ? '#fff' : '#f4f3f4'}
      />
    </View>
  );

  const renderThemeOption = (themeName, themeLabel, colors) => (
    <TouchableOpacity
      key={themeName}
      style={[
        styles.themeOption,
        selectedTheme === themeName && styles.selectedTheme,
      ]}
      onPress={() => handleThemeChange(themeName)}
    >
      <LinearGradient colors={colors} style={styles.themePreview} />
      <Text style={styles.themeLabel}>{themeLabel}</Text>
      {selectedTheme === themeName && <Text style={styles.checkmark}>✓</Text>}
    </TouchableOpacity>
  );

  return (
    <LinearGradient
      colors={['#4c669f', '#3b5998', '#192f6a']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={goBack}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Audio Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Audio</Text>
            {renderSettingItem(
              'Sound Effects',
              'Play sound effects during gameplay',
              localSoundEnabled,
              handleSoundToggle,
              '🔊'
            )}
            {renderSettingItem(
              'Background Music',
              'Play background music',
              localMusicEnabled,
              handleMusicToggle,
              '🎵'
            )}
            {renderSettingItem(
              'Vibration',
              'Haptic feedback for actions',
              localVibrationEnabled,
              handleVibrationToggle,
              '📳'
            )}
          </View>

          {/* Visual Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Visual</Text>
            {renderSettingItem(
              'Animations',
              'Enable smooth animations',
              localAnimationsEnabled,
              handleAnimationsToggle,
              '✨'
            )}
          </View>

          {/* Theme Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Theme</Text>
            <View style={styles.themesContainer}>
              {renderThemeOption('classic', 'Classic', ['#4CAF50', '#8BC34A'])}
              {renderThemeOption('modern', 'Modern', ['#2196F3', '#03DAC6'])}
              {renderThemeOption('dark', 'Dark', ['#424242', '#616161'])}
            </View>
          </View>

          {/* Game Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <View style={styles.infoContainer}>
              <Text style={styles.appName}>Ludo Multiplayer</Text>
              <Text style={styles.version}>Version 1.0.0</Text>
              <Text style={styles.description}>
                Classic Ludo game with online multiplayer support. 
                Play with friends or challenge AI opponents.
              </Text>
            </View>
          </View>

          {/* Reset Settings */}
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.resetButton}
              onPress={() => {
                handleSoundToggle(true);
                handleMusicToggle(true);
                handleVibrationToggle(true);
                handleAnimationsToggle(true);
                handleThemeChange('classic');
              }}
            >
              <Text style={styles.resetButtonText}>Reset to Defaults</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  placeholder: {
    width: 80,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
  },
  themesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
  },
  themeOption: {
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
    minWidth: 80,
  },
  selectedTheme: {
    backgroundColor: '#E8F5E8',
  },
  themePreview: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginBottom: 8,
  },
  themeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  checkmark: {
    fontSize: 16,
    color: '#4CAF50',
    marginTop: 2,
  },
  infoContainer: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  appName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  version: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  resetButton: {
    backgroundColor: '#FF5722',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default SettingsScreen;
