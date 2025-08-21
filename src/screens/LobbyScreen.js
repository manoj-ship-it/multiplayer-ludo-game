import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  TextInput,
  FlatList,
  Modal,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { LinearGradient } from 'expo-linear-gradient';
import {
  setCurrentRoom,
  setRoomCode,
  setPlayers,
  setIsHost,
  setGameState,
} from '../store/slices/gameSlice';

const LobbyScreen = ({ navigation, route }) => {
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [roomListener, setRoomListener] = useState(null);

  const dispatch = useDispatch();
  const { currentRoom, roomCode, players, isHost } = useSelector(state => state.game);
  const { user } = useSelector(state => state.auth);
  const [showJoinRoomModal, setShowJoinRoomModal] = useState(false);
  const [isCreatingRoom, setIsCreatingRoom] = useState(false);
  const [isJoiningRoom, setIsJoiningRoom] = useState(false);

  const { isHost: routeIsHost, roomCode: routeRoomCode } = route.params || {};

  useEffect(() => {
    if (routeIsHost) {
      createRoom();
    } else if (routeRoomCode) {
      joinRoom(routeRoomCode);
    }

    return () => {
      // Cleanup logic would go here
    };
  }, []);

  const createRoom = async () => {
    setIsCreatingRoom(true);
    
    try {
      // Generate a random room code
      const generatedRoomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      const roomId = `room_${Date.now()}`;
      
      dispatch(setCurrentRoom(roomId));
      dispatch(setRoomCode(generatedRoomCode));
      dispatch(setIsHost(true));
      
      // Add current user as host
      const hostPlayer = {
        id: user?.uid || 'host',
        name: user?.displayName || user?.email || 'Host',
        color: 'red',
        isHost: true,
        isReady: true
      };
      
      dispatch(setPlayers([hostPlayer]));
      
      Alert.alert('Room Created', `Room code: ${generatedRoomCode}`);
    } catch (error) {
      Alert.alert('Error', 'Failed to create room');
      navigation.goBack();
    } finally {
      setIsCreatingRoom(false);
    }
  };

  const joinRoom = async (code) => {
    if (!code) {
      Alert.alert('Error', 'Please enter a room code');
      return;
    }

    setIsJoiningRoom(true);
    
    try {
      // For demo purposes, simulate joining a room
      const roomId = `room_${code}`;
      
      dispatch(setCurrentRoom(roomId));
      dispatch(setRoomCode(code.toUpperCase()));
      dispatch(setIsHost(false));
      setShowJoinRoomModal(false);
      
      // Add current user as player
      const currentPlayer = {
        id: user?.uid || 'player',
        name: user?.displayName || user?.email || 'Player',
        color: 'blue',
        isHost: false,
        isReady: false
      };
      
      // Simulate existing players
      const existingPlayers = [
        {
          id: 'host',
          name: 'Room Host',
          color: 'red',
          isHost: true,
          isReady: true
        }
      ];
      
      dispatch(setPlayers([...existingPlayers, currentPlayer]));
      
      Alert.alert('Success', 'Joined room successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to join room');
    } finally {
      setIsJoiningRoom(false);
    }
  };

  const handleRoomUpdate = (roomData) => {
    // This would handle real-time room updates in a full implementation
    if (!roomData) return;

    dispatch(setPlayers(roomData.players));
    dispatch(setGameState(roomData.gameState));

    if (roomData.gameState === 'playing') {
      navigation.replace('Game', { roomId: currentRoom, gameData: roomData.gameData });
    }
  };

  const startGame = async () => {
    if (!isHost) return;
    
    if (players.length < 2) {
      Alert.alert('Error', 'Need at least 2 players to start the game');
      return;
    }

    try {
      dispatch(setGameState('playing'));
      navigation.replace('Game', { 
        roomId: currentRoom, 
        players: players,
        gameMode: 'online'
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to start game');
    }
  };

  const leaveRoom = async () => {
    Alert.alert(
      'Leave Room',
      'Are you sure you want to leave the room?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: async () => {
            // Reset game state
            dispatch(setCurrentRoom(null));
            dispatch(setRoomCode(''));
            dispatch(setPlayers([]));
            dispatch(setIsHost(false));
            navigation.goBack();
          },
        },
      ]
    );
  };

  const copyRoomCode = () => {
    // In a real app, you'd use Clipboard API
    Alert.alert('Copied', 'Room code copied to clipboard!');
  };

  const renderPlayer = ({ item, index }) => (
    <View style={[styles.playerCard, { borderLeftColor: getPlayerColor(item.color) }]}>
      <View style={styles.playerInfo}>
        <Text style={styles.playerName}>{item.name}</Text>
        <Text style={styles.playerStatus}>
          {item.isHost ? '👑 Host' : item.isReady ? '✅ Ready' : '⏳ Waiting'}
        </Text>
      </View>
      <View style={[styles.colorIndicator, { backgroundColor: getPlayerColor(item.color) }]} />
    </View>
  );

  const getPlayerColor = (color) => {
    const colors = {
      red: '#FF4444',
      green: '#44FF44',
      blue: '#4444FF',
      yellow: '#FFFF44',
    };
    return colors[color] || '#999';
  };

  return (
    <LinearGradient colors={['#4c669f', '#3b5998', '#192f6a']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={leaveRoom}>
            <Text style={styles.backButtonText}>← Leave</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Game Lobby</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.content}>
          {/* Room Info */}
          <View style={styles.roomInfoContainer}>
            <Text style={styles.roomCodeLabel}>Room Code</Text>
            <TouchableOpacity style={styles.roomCodeContainer} onPress={copyRoomCode}>
              <Text style={styles.roomCodeText}>{roomCode}</Text>
              <Text style={styles.copyText}>Tap to copy</Text>
            </TouchableOpacity>
          </View>

          {/* Players List */}
          <View style={styles.playersContainer}>
            <Text style={styles.playersTitle}>
              Players ({players.length}/4)
            </Text>
            <FlatList
              data={players}
              renderItem={renderPlayer}
              keyExtractor={(item) => item.id}
              style={styles.playersList}
              showsVerticalScrollIndicator={false}
            />
          </View>

          {/* Game Controls */}
          <View style={styles.controlsContainer}>
            {isHost ? (
              <TouchableOpacity
                style={[
                  styles.startButton,
                  players.length < 2 && styles.disabledButton,
                ]}
                onPress={startGame}
                disabled={players.length < 2}
              >
                <Text style={styles.startButtonText}>
                  {players.length < 2 ? 'Need 2+ Players' : 'Start Game'}
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.waitingContainer}>
                <Text style={styles.waitingText}>Waiting for host to start the game...</Text>
              </View>
            )}
          </View>
        </View>

        {/* Join Room Modal */}
        <Modal
          visible={showJoinRoomModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowJoinRoomModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Join Room</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter room code"
                value={roomCodeInput}
                onChangeText={setRoomCodeInput}
                autoCapitalize="characters"
                maxLength={6}
              />
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.modalCancelButton}
                  onPress={() => {
                    setShowJoinRoomModal(false);
                    navigation.goBack();
                  }}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalJoinButton, isJoiningRoom && styles.disabledButton]}
                  onPress={() => joinRoom(roomCodeInput)}
                  disabled={isJoiningRoom}
                >
                  <Text style={styles.modalJoinText}>
                    {isJoiningRoom ? 'Joining...' : 'Join'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
  roomInfoContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  roomCodeLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
  },
  roomCodeContainer: {
    alignItems: 'center',
  },
  roomCodeText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    letterSpacing: 4,
  },
  copyText: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
  },
  playersContainer: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
  },
  playersTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  playersList: {
    flex: 1,
  },
  playerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    borderLeftWidth: 4,
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  playerStatus: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  colorIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  controlsContainer: {
    paddingBottom: 20,
  },
  startButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  startButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  waitingContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
  },
  waitingText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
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
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  modalInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 15,
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
    letterSpacing: 2,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalCancelButton: {
    backgroundColor: '#ccc',
    borderRadius: 10,
    padding: 15,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  modalCancelText: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalJoinButton: {
    backgroundColor: '#4c669f',
    borderRadius: 10,
    padding: 15,
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
  },
  modalJoinText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default LobbyScreen;
