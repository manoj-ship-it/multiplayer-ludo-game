import { 
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  getDoc,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import gameLogic from '../utils/gameLogic';

class GameService {
  constructor() {
    this.roomsCollection = collection(db, 'rooms');
    this.gamesCollection = collection(db, 'games');
    this.leaderboardCollection = collection(db, 'leaderboard');
  }

  // Room Management
  async createRoom(gameMode = 'online', maxPlayers = 4) {
    try {
      const user = auth.currentUser;
      if (!user) {
        return { success: false, error: 'User not authenticated' };
      }

      const roomCode = this.generateRoomCode();
      const roomData = {
        code: roomCode,
        hostId: user.uid,
        gameMode,
        maxPlayers,
        players: [{
          id: user.uid,
          name: user.displayName || user.email,
          color: 'red',
          isHost: true,
          isReady: true,
          joinedAt: serverTimestamp(),
        }],
        gameState: 'waiting', // waiting, playing, finished
        gameData: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const docRef = await addDoc(this.roomsCollection, roomData);
      
      return {
        success: true,
        roomId: docRef.id,
        roomCode,
        roomData,
      };
    } catch (error) {
      console.error('Error creating room:', error);
      return { success: false, error: error.message };
    }
  }

  async joinRoom(roomCode) {
    try {
      const user = auth.currentUser;
      if (!user) {
        return { success: false, error: 'User not authenticated' };
      }

      // Find room by code
      const q = query(this.roomsCollection, where('code', '==', roomCode));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        return { success: false, error: 'Room not found' };
      }

      const roomDoc = querySnapshot.docs[0];
      const roomData = roomDoc.data();

      // Check if room is full
      if (roomData.players.length >= roomData.maxPlayers) {
        return { success: false, error: 'Room is full' };
      }

      // Check if user already in room
      const existingPlayer = roomData.players.find(p => p.id === user.uid);
      if (existingPlayer) {
        return { success: false, error: 'Already in this room' };
      }

      // Assign color to new player
      const usedColors = roomData.players.map(p => p.color);
      const availableColors = ['red', 'green', 'blue', 'yellow'].filter(c => !usedColors.includes(c));
      const playerColor = availableColors[0] || 'red';

      // Add player to room
      const newPlayer = {
        id: user.uid,
        name: user.displayName || user.email,
        color: playerColor,
        isHost: false,
        isReady: false,
        joinedAt: serverTimestamp(),
      };

      const updatedPlayers = [...roomData.players, newPlayer];

      await updateDoc(roomDoc.ref, {
        players: updatedPlayers,
        updatedAt: serverTimestamp(),
      });

      return {
        success: true,
        roomId: roomDoc.id,
        roomData: { ...roomData, players: updatedPlayers },
      };
    } catch (error) {
      console.error('Error joining room:', error);
      return { success: false, error: error.message };
    }
  }

  async leaveRoom(roomId) {
    try {
      const user = auth.currentUser;
      if (!user) return { success: false, error: 'User not authenticated' };

      const roomRef = doc(this.roomsCollection, roomId);
      const roomDoc = await getDoc(roomRef);

      if (!roomDoc.exists()) {
        return { success: false, error: 'Room not found' };
      }

      const roomData = roomDoc.data();
      const updatedPlayers = roomData.players.filter(p => p.id !== user.uid);

      if (updatedPlayers.length === 0) {
        // Delete room if no players left
        await deleteDoc(roomRef);
      } else {
        // If host left, assign new host
        if (roomData.hostId === user.uid && updatedPlayers.length > 0) {
          updatedPlayers[0].isHost = true;
          await updateDoc(roomRef, {
            hostId: updatedPlayers[0].id,
            players: updatedPlayers,
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(roomRef, {
            players: updatedPlayers,
            updatedAt: serverTimestamp(),
          });
        }
      }

      return { success: true };
    } catch (error) {
      console.error('Error leaving room:', error);
      return { success: false, error: error.message };
    }
  }

  listenToRoom(roomId, callback) {
    const roomRef = doc(this.roomsCollection, roomId);
    return onSnapshot(roomRef, (doc) => {
      if (doc.exists()) {
        callback({ id: doc.id, ...doc.data() });
      } else {
        callback(null);
      }
    });
  }

  // Game Management
  async startGame(roomId) {
    try {
      const user = auth.currentUser;
      if (!user) return { success: false, error: 'User not authenticated' };

      const roomRef = doc(this.roomsCollection, roomId);
      const roomDoc = await getDoc(roomRef);

      if (!roomDoc.exists()) {
        return { success: false, error: 'Room not found' };
      }

      const roomData = roomDoc.data();

      // Check if user is host
      if (roomData.hostId !== user.uid) {
        return { success: false, error: 'Only host can start the game' };
      }

      // Check minimum players
      if (roomData.players.length < 2) {
        return { success: false, error: 'Need at least 2 players to start' };
      }

      // Initialize game data
      const gameData = gameLogic.initializeBoard(roomData.players);

      // Update room with game data
      await updateDoc(roomRef, {
        gameState: 'playing',
        gameData: {
          board: gameData,
          currentPlayerIndex: 0,
          gamePhase: 'roll',
          diceValue: 0,
          selectedToken: null,
          possibleMoves: [],
          winner: null,
        },
        updatedAt: serverTimestamp(),
      });

      return { success: true };
    } catch (error) {
      console.error('Error starting game:', error);
      return { success: false, error: error.message };
    }
  }


  // Stop listening to room updates
  stopListeningToRoom(roomId) {
    if (this.roomListeners.has(roomId)) {
      this.roomListeners.get(roomId)();
      this.roomListeners.delete(roomId);
    }
  }

  // Make a move in the game
  async makeMove(roomId, moveData) {
    try {
      const roomRef = doc(db, 'rooms', roomId);
      
      // Add move to history and update game state
      const updateData = {
        [`gameData.moveHistory`]: arrayUnion({
          ...moveData,
          timestamp: serverTimestamp(),
          playerId: authService.getCurrentUser().uid
        })
      };

      // Update specific game state fields
      Object.keys(moveData).forEach(key => {
        if (key !== 'timestamp' && key !== 'playerId') {
          updateData[`gameData.${key}`] = moveData[key];
        }
      });

      await updateDoc(roomRef, updateData);
      return { success: true };
    } catch (error) {
      console.error('Error making move:', error);
      return { success: false, error: error.message };
    }
  }

  // Generate random room code
  generateRoomCode() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  // Clean up listeners
  cleanup() {
    this.roomListeners.forEach(unsubscribe => unsubscribe());
    this.roomListeners.clear();
    this.gameListeners.forEach(unsubscribe => unsubscribe());
    this.gameListeners.clear();
  }
}

export default new GameService();
