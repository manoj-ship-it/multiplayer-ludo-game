import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { LinearGradient } from 'expo-linear-gradient';
import { setShowWinnerModal } from '../store/slices/uiSlice';
import { resetGame } from '../store/slices/gameSlice';
import gameService from '../services/gameService';
import soundManager from '../utils/soundManager';

const WinnerModal = ({ winner, navigation }) => {
  const dispatch = useDispatch();
  const { showWinnerModal } = useSelector(state => state.ui);
  const { currentRoom, gameMode } = useSelector(state => state.game);

  const closeModal = () => {
    dispatch(setShowWinnerModal(false));
  };

  const handlePlayAgain = () => {
    if (gameMode === 'online') {
      // For online games, go back to lobby
      closeModal();
      navigation.navigate('Lobby', { mode: 'create' });
    } else {
      // For local/AI games, restart
      dispatch(resetGame());
      closeModal();
      soundManager.playGameStart();
    }
  };

  const handleGoHome = async () => {
    if (currentRoom) {
      await gameService.leaveRoom(currentRoom);
    }
    dispatch(resetGame());
    closeModal();
    navigation.navigate('Home');
  };

  const getWinnerColor = () => {
    const colors = {
      red: '#F44336',
      green: '#4CAF50',
      blue: '#2196F3',
      yellow: '#FFEB3B',
    };
    return colors[winner?.color] || '#4CAF50';
  };

  if (!winner) return null;

  return (
    <Modal
      visible={showWinnerModal}
      transparent
      animationType="fade"
      onRequestClose={closeModal}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <LinearGradient
            colors={['#FFD700', '#FFA000', '#FF8F00']}
            style={styles.gradient}
          >
            <Text style={styles.congratsText}>🎉</Text>
            <Text style={styles.winnerTitle}>Winner!</Text>
            <View style={styles.winnerInfo}>
              <View style={[styles.colorIndicator, { backgroundColor: getWinnerColor() }]} />
              <Text style={styles.winnerName}>{winner.name}</Text>
            </View>
            <Text style={styles.celebrationText}>Congratulations! 🏆</Text>

            <View style={styles.buttonsContainer}>
              <TouchableOpacity style={styles.playAgainButton} onPress={handlePlayAgain}>
                <Text style={styles.playAgainText}>
                  {gameMode === 'online' ? 'New Game' : 'Play Again'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.homeButton} onPress={handleGoHome}>
                <Text style={styles.homeButtonText}>Go Home</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    maxWidth: 350,
    borderRadius: 25,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.34,
    shadowRadius: 6.27,
  },
  gradient: {
    padding: 40,
    alignItems: 'center',
  },
  congratsText: {
    fontSize: 60,
    marginBottom: 20,
  },
  winnerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  winnerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    padding: 15,
    marginBottom: 20,
  },
  colorIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 10,
  },
  winnerName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  celebrationText: {
    fontSize: 18,
    color: '#FFF',
    marginBottom: 30,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  buttonsContainer: {
    width: '100%',
  },
  playAgainButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 15,
    padding: 18,
    alignItems: 'center',
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  playAgainText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  homeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 15,
    padding: 18,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  homeButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default WinnerModal;
