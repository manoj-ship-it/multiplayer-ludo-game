import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { LinearGradient } from 'expo-linear-gradient';
import {
  setBoard,
  setCurrentPlayerIndex,
  setDiceValue,
  setGamePhase,
  setSelectedToken,
  setPossibleMoves,
  moveToken,
  nextTurn,
  setWinner,
  setIsDiceRolling,
  setIsMovingToken,
} from '../store/slices/gameSlice';
import gameLogic from '../utils/gameLogic';

const { width, height } = Dimensions.get('window');

const GameScreen = ({ navigation, route }) => {
  const [showGameMenu, setShowGameMenu] = useState(false);
  const [showWinnerModal, setShowWinnerModal] = useState(false);
  const animatedValue = useRef(new Animated.Value(0)).current;

  const dispatch = useDispatch();
  const {
    board,
    players,
    currentPlayerIndex,
    currentPlayer,
    diceValue,
    gamePhase,
    selectedToken,
    possibleMoves,
    winner,
    isDiceRolling,
    isMovingToken,
    gameMode,
    currentRoom,
  } = useSelector(state => state.game);
  const { user } = useSelector(state => state.auth);

  const { roomId, gameData, gameMode: routeGameMode, players: routePlayers } = route.params || {};

  useEffect(() => {
    initializeGame();
  }, []);

  const initializeGame = () => {
    const gamePlayers = routePlayers || [
      { id: '1', name: 'Player 1', color: 'red', isAI: false },
      { id: '2', name: routeGameMode === 'ai' ? 'AI Player' : 'Player 2', color: 'green', isAI: routeGameMode === 'ai' },
    ];
    
    const initialBoard = gameLogic.initializeBoard(gamePlayers);
    dispatch(setBoard(initialBoard));
    dispatch(setCurrentPlayerIndex(0));
    dispatch(setGamePhase('roll'));
  };

  const handleGameUpdate = (roomData) => {
    // This would handle real-time game updates in a full implementation
    if (!roomData || !roomData.gameData) return;

    const { gameData } = roomData;
    dispatch(setBoard(gameData.board));
    dispatch(setCurrentPlayerIndex(gameData.currentPlayerIndex));
    dispatch(setDiceValue(gameData.diceValue));
    dispatch(setGamePhase(gameData.gamePhase));

    if (gameData.winner) {
      dispatch(setWinner(gameData.winner));
      setShowWinnerModal(true);
    }
  };

  const rollDice = async () => {
    if (gamePhase !== 'roll' || isDiceRolling) return;

    // Check if it's the current player's turn (for online games)
    if (routeGameMode === 'online' && currentPlayer?.id !== user?.uid) return;

    dispatch(setIsDiceRolling(true));

    // Animate dice roll
    Animated.sequence([
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Generate random dice value
    const newDiceValue = Math.floor(Math.random() * 6) + 1;
    
    setTimeout(() => {
      dispatch(setDiceValue(newDiceValue));
      dispatch(setIsDiceRolling(false));
      
      // Calculate possible moves
      const moves = gameLogic.getPossibleMoves(board, currentPlayer.color, newDiceValue);
      dispatch(setPossibleMoves(moves));

      if (moves.length === 0) {
        // No possible moves, end turn
        setTimeout(() => {
          endTurn(newDiceValue, []);
        }, 1000);
      } else {
        dispatch(setGamePhase('move'));
      }

      // Update online game state would go here in full implementation
    }, 600);
  };

  const selectToken = (tokenId) => {
    if (gamePhase !== 'move' || isMovingToken) return;

    const move = possibleMoves.find(m => m.tokenId === tokenId);
    if (!move) return;

    dispatch(setSelectedToken(tokenId));
  };

  const moveSelectedToken = async () => {
    if (!selectedToken || gamePhase !== 'move' || isMovingToken) return;

    const move = possibleMoves.find(m => m.tokenId === selectedToken);
    if (!move) return;

    dispatch(setIsMovingToken(true));

    // Execute the move
    const result = gameLogic.executeMove(board, currentPlayer.color, selectedToken, move);
    
    // Update board state
    dispatch(moveToken({
      color: currentPlayer.color,
      tokenId: selectedToken,
      newPosition: move.to,
      isInHome: move.type === 'home',
      isInBase: false,
    }));

    // Sound effects would play here

    // Handle captures
    result.captures.forEach(capture => {
      dispatch(moveToken({
        color: capture.color,
        tokenId: capture.tokenId,
        newPosition: -1,
        isInHome: false,
        isInBase: true,
      }));
    });

    // Check for win condition
    const hasWon = gameLogic.checkWinCondition(result.board, currentPlayer.color);
    if (hasWon) {
      dispatch(setWinner(currentPlayer));
      setShowWinnerModal(true);
      return;
    }

    setTimeout(() => {
      dispatch(setIsMovingToken(false));
      dispatch(setSelectedToken(null));
      dispatch(setPossibleMoves([]));
      
      endTurn(diceValue, result.captures);
    }, 500);

    // Update online game state would go here
  };

  const endTurn = (diceVal, captures) => {
    const getAnotherTurn = gameLogic.getAnotherTurn(diceVal, captures);
    
    if (!getAnotherTurn) {
      // Handle AI turn for AI mode
      if (routeGameMode === 'ai' && players[1]?.isAI) {
        setTimeout(() => {
          handleAITurn();
        }, 1000);
      } else {
        dispatch(nextTurn());
      }
    }
    
    dispatch(setGamePhase('roll'));
    dispatch(setDiceValue(0));

    // Update online game state would go here
  };

  const handleAITurn = async () => {
    if (currentPlayerIndex !== 1 || !players[1]?.isAI) return;

    // AI rolls dice
    await new Promise(resolve => setTimeout(resolve, 1000));
    const aiDiceValue = Math.floor(Math.random() * 6) + 1;
    dispatch(setDiceValue(aiDiceValue));

    // AI calculates move
    await new Promise(resolve => setTimeout(resolve, 1500));
    const aiMove = gameLogic.generateAIMove(board, players[1].color, aiDiceValue);
    
    if (aiMove) {
      // Execute AI move
      const result = gameLogic.executeMove(board, players[1].color, aiMove.tokenId, aiMove);
      
      dispatch(moveToken({
        color: players[1].color,
        tokenId: aiMove.tokenId,
        newPosition: aiMove.to,
        isInHome: aiMove.type === 'home',
        isInBase: false,
      }));

      if (result.captures.length > 0) {
        result.captures.forEach(capture => {
          dispatch(moveToken({
            color: capture.color,
            tokenId: capture.tokenId,
            newPosition: -1,
            isInHome: false,
            isInBase: true,
          }));
        });
      }

      // Check AI win
      const aiWon = gameLogic.checkWinCondition(result.board, players[1].color);
      if (aiWon) {
        dispatch(setWinner(players[1]));
        setShowWinnerModal(true);
        return;
      }

      const getAnotherTurn = gameLogic.getAnotherTurn(aiDiceValue, result.captures);
      if (getAnotherTurn) {
        setTimeout(() => handleAITurn(), 1000);
      } else {
        dispatch(nextTurn());
      }
    } else {
      // No moves available, end AI turn
      dispatch(nextTurn());
    }
    
    dispatch(setGamePhase('roll'));
    dispatch(setDiceValue(0));
  };

  const toggleGameMenu = () => {
    setShowGameMenu(!showGameMenu);
  };

  const exitGame = () => {
    Alert.alert(
      'Exit Game',
      'Are you sure you want to exit the game?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Exit',
          style: 'destructive',
          onPress: () => {
            navigation.navigate('Home');
          },
        },
      ]
    );
  };

  if (!board || !players || players.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading game...</Text>
      </View>
    );
  }

  return (
    <LinearGradient colors={['#2E7D32', '#388E3C', '#4CAF50']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.menuButton} onPress={toggleGameMenu}>
            <Text style={styles.menuButtonText}>☰</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Ludo Game</Text>
          <TouchableOpacity style={styles.exitButton} onPress={exitGame}>
            <Text style={styles.exitButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.gameContainer}>
          {/* Player Info */}
          <View style={styles.playerInfoContainer}>
            <Text style={styles.currentPlayerText}>
              Current Player: {currentPlayer?.name || 'Unknown'} ({currentPlayer?.color})
            </Text>
            <Text style={styles.gamePhaseText}>
              Phase: {gamePhase === 'roll' ? 'Roll Dice' : 'Move Token'}
            </Text>
          </View>

          {/* Game Board Placeholder */}
          <View style={styles.boardContainer}>
            <View style={styles.boardPlaceholder}>
              <Text style={styles.boardPlaceholderText}>🎲 Ludo Board</Text>
              <Text style={styles.boardSubtext}>Board component will be implemented next</Text>
            </View>
          </View>

          {/* Dice and Controls */}
          <View style={styles.controlsContainer}>
            <TouchableOpacity
              style={[styles.diceButton, isDiceRolling && styles.disabledButton]}
              onPress={rollDice}
              disabled={gamePhase !== 'roll' || isDiceRolling}
            >
              <Text style={styles.diceButtonText}>
                {isDiceRolling ? '🎲 Rolling...' : `🎲 ${diceValue || 'Roll'}`}
              </Text>
            </TouchableOpacity>
            
            {gamePhase === 'move' && selectedToken !== null && (
              <TouchableOpacity
                style={styles.moveButton}
                onPress={moveSelectedToken}
                disabled={isMovingToken}
              >
                <Text style={styles.moveButtonText}>
                  {isMovingToken ? 'Moving...' : 'Move Token'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Game Menu Modal */}
        {showGameMenu && (
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Game Menu</Text>
              <TouchableOpacity style={styles.modalButton} onPress={() => setShowGameMenu(false)}>
                <Text style={styles.modalButtonText}>Resume Game</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalButton} onPress={exitGame}>
                <Text style={styles.modalButtonText}>Exit Game</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Winner Modal */}
        {showWinnerModal && winner && (
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>🎉 Game Over!</Text>
              <Text style={styles.winnerText}>{winner.name} Wins!</Text>
              <TouchableOpacity style={styles.modalButton} onPress={() => navigation.navigate('Home')}>
                <Text style={styles.modalButtonText}>Back to Home</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
  },
  loadingText: {
    fontSize: 18,
    color: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  menuButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  exitButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  exitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  gameContainer: {
    flex: 1,
    paddingHorizontal: 10,
  },
  boardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
  },
  playerInfoContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: 15,
    marginHorizontal: 10,
    marginVertical: 10,
  },
  currentPlayerText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  gamePhaseText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 5,
  },
  boardPlaceholder: {
    width: 300,
    height: 300,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ddd',
  },
  boardPlaceholderText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  boardSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  controlsContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  diceButton: {
    backgroundColor: '#2196F3',
    borderRadius: 25,
    paddingHorizontal: 30,
    paddingVertical: 15,
    marginBottom: 15,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  diceButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  moveButton: {
    backgroundColor: '#FF9800',
    borderRadius: 25,
    paddingHorizontal: 30,
    paddingVertical: 15,
    marginTop: 15,
  },
  moveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    width: '80%',
    maxWidth: 300,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  modalButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginVertical: 5,
    width: '100%',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  winnerText: {
    fontSize: 18,
    color: '#4CAF50',
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
});

export default GameScreen;
