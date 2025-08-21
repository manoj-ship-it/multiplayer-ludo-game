import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSelector, useDispatch } from 'react-redux';
import { signOut } from '../store/slices/authSlice';
import soundManager from '../utils/soundManager';
import { auth } from '../services/firebase';
import { setUser } from '../store/slices/authSlice';

const HomeScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      dispatch(setUser(null));
    } catch (error) {
      Alert.alert('Error', 'Failed to sign out');
    }
  };

  useEffect(() => {
    // Initialize sound manager and start background music
    const initializeAudio = async () => {
      await soundManager.initialize();
      await soundManager.playBackgroundMusic();
    };
    initializeAudio();

    return () => {
      soundManager.cleanup();
    };
  }, []);

  const handleCreateRoom = async () => {
    await soundManager.playButtonClick();
    navigation.navigate('Lobby', { isHost: true });
  };

  const handleJoinRoom = async () => {
    await soundManager.playButtonClick();
    Alert.prompt(
      'Join Room',
      'Enter room code:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Join',
          onPress: (roomCode) => {
            if (roomCode && roomCode.trim()) {
              navigation.navigate('Lobby', { 
                isHost: false, 
                roomCode: roomCode.trim().toUpperCase() 
              });
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const handleLocalMultiplayer = () => {
    navigation.navigate('Game', { 
      gameMode: 'local',
      players: [
        { id: '1', name: 'Player 1', color: 'red' },
        { id: '2', name: 'Player 2', color: 'blue' },
        { id: '3', name: 'Player 3', color: 'green' },
        { id: '4', name: 'Player 4', color: 'yellow' },
      ]
    });
  };

  const handlePracticeWithAI = () => {
    navigation.navigate('Game', { 
      gameMode: 'ai',
      players: [
        { id: '1', name: user?.displayName || 'You', color: 'red', isHuman: true },
        { id: '2', name: 'AI Bot 1', color: 'blue', isAI: true },
        { id: '3', name: 'AI Bot 2', color: 'green', isAI: true },
        { id: '4', name: 'AI Bot 3', color: 'yellow', isAI: true },
      ]
    });
  };

  const handleSettings = () => {
    navigation.navigate('Settings');
  };

  const handleLeaderboard = () => {
    navigation.navigate('Leaderboard');
  };

  return (
    <LinearGradient
      colors={['#667eea', '#764ba2']}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.title}>🎲 Ludo Multiplayer</Text>
          <Text style={styles.welcomeText}>
            Welcome, {user?.displayName || user?.email || 'Player'}!
          </Text>
        </View>

        <View style={styles.menuContainer}>
          <TouchableOpacity
            style={[styles.menuButton, styles.primaryButton]}
            onPress={handleCreateRoom}
          >
            <Text style={styles.menuButtonText}>🌐 Create Online Room</Text>
            <Text style={styles.menuButtonSubtext}>Play with friends online</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuButton, styles.primaryButton]}
            onPress={handleJoinRoom}
          >
            <Text style={styles.menuButtonText}>🔗 Join Room</Text>
            <Text style={styles.menuButtonSubtext}>Enter room code</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuButton, styles.secondaryButton]}
            onPress={handleLocalMultiplayer}
          >
            <Text style={styles.menuButtonText}>👥 Local Multiplayer</Text>
            <Text style={styles.menuButtonSubtext}>Pass and play on one device</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuButton, styles.secondaryButton]}
            onPress={handlePracticeWithAI}
          >
            <Text style={styles.menuButtonText}>🤖 Practice with AI</Text>
            <Text style={styles.menuButtonSubtext}>Play against computer</Text>
          </TouchableOpacity>

          <View style={styles.bottomButtons}>
            <TouchableOpacity
              style={[styles.smallButton, styles.settingsButton]}
              onPress={handleSettings}
            >
              <Text style={styles.smallButtonText}>⚙️ Settings</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.smallButton, styles.leaderboardButton]}
              onPress={handleLeaderboard}
            >
              <Text style={styles.smallButtonText}>🏆 Leaderboard</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.signOutButton}
          onPress={handleSignOut}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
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
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  welcomeText: {
    fontSize: 18,
    color: '#e0e0e0',
  },
  menuContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 20,
  },
  menuButton: {
    borderRadius: 15,
    padding: 20,
    marginVertical: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  primaryButton: {
    backgroundColor: '#fff',
  },
  secondaryButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  menuButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  menuButtonSubtext: {
    fontSize: 14,
    color: '#666',
  },
  bottomButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 30,
  },
  smallButton: {
    flex: 1,
    borderRadius: 10,
    padding: 15,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  settingsButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  leaderboardButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  smallButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  signOutButton: {
    alignItems: 'center',
    paddingVertical: 15,
    marginBottom: 20,
  },
  signOutText: {
    fontSize: 16,
    color: '#fff',
    textDecorationLine: 'underline',
  },
});

export default HomeScreen;
