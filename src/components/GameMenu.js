import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { setShowGameMenuModal } from '../store/slices/uiSlice';
import { resetGame } from '../store/slices/gameSlice';
import gameService from '../services/gameService';
import soundManager from '../utils/soundManager';

const GameMenu = ({ navigation }) => {
  const dispatch = useDispatch();
  const { showGameMenuModal } = useSelector(state => state.ui);
  const { currentRoom, gameMode } = useSelector(state => state.game);

  const closeMenu = () => {
    dispatch(setShowGameMenuModal(false));
    soundManager.playButtonClick();
  };

  const handleRestart = () => {
    Alert.alert(
      'Restart Game',
      'Are you sure you want to restart the game?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restart',
          style: 'destructive',
          onPress: () => {
            dispatch(resetGame());
            closeMenu();
            soundManager.playGameStart();
          },
        },
      ]
    );
  };

  const handleSettings = () => {
    closeMenu();
    navigation.navigate('Settings');
  };

  const handleExitGame = () => {
    Alert.alert(
      'Exit Game',
      'Are you sure you want to exit the game?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Exit',
          style: 'destructive',
          onPress: async () => {
            if (currentRoom) {
              await gameService.leaveRoom(currentRoom);
            }
            dispatch(resetGame());
            navigation.navigate('Home');
          },
        },
      ]
    );
  };

  return (
    <Modal
      visible={showGameMenuModal}
      transparent
      animationType="fade"
      onRequestClose={closeMenu}
    >
      <View style={styles.overlay}>
        <View style={styles.menuContainer}>
          <Text style={styles.menuTitle}>Game Menu</Text>
          
          <TouchableOpacity style={styles.menuItem} onPress={handleSettings}>
            <Text style={styles.menuItemIcon}>⚙️</Text>
            <Text style={styles.menuItemText}>Settings</Text>
          </TouchableOpacity>

          {gameMode !== 'online' && (
            <TouchableOpacity style={styles.menuItem} onPress={handleRestart}>
              <Text style={styles.menuItemIcon}>🔄</Text>
              <Text style={styles.menuItemText}>Restart Game</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.menuItem} onPress={handleExitGame}>
            <Text style={styles.menuItemIcon}>🚪</Text>
            <Text style={styles.menuItemText}>Exit Game</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={closeMenu}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    width: '80%',
    maxWidth: 300,
  },
  menuTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
  },
  menuItemIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  menuItemText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  cancelButton: {
    backgroundColor: '#ccc',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    marginTop: 10,
  },
  cancelButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
  },
});

export default GameMenu;
