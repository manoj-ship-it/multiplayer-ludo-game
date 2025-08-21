import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Room state
  roomId: null,
  roomCode: null,
  isHost: false,
  players: [],
  
  // Game state
  gameState: 'waiting', // 'waiting', 'playing', 'finished'
  gameMode: 'online', // 'online', 'local', 'ai'
  board: null,
  currentPlayerIndex: 0,
  diceValue: 0,
  gamePhase: 'roll', // 'roll', 'move'
  selectedToken: null,
  possibleMoves: [],
  winner: null,
  
  // UI state
  isDiceRolling: false,
  isMovingToken: false,
  
  // Loading and error states
  loading: false,
  error: null,
};

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    // Room actions
    setRoomId: (state, action) => {
      state.roomId = action.payload;
    },
    setRoomCode: (state, action) => {
      state.roomCode = action.payload;
    },
    setIsHost: (state, action) => {
      state.isHost = action.payload;
    },
    setPlayers: (state, action) => {
      state.players = action.payload;
    },
    
    // Game state actions
    setGameState: (state, action) => {
      state.gameState = action.payload;
    },
    setGameMode: (state, action) => {
      state.gameMode = action.payload;
    },
    setBoard: (state, action) => {
      state.board = action.payload;
    },
    setCurrentPlayerIndex: (state, action) => {
      state.currentPlayerIndex = action.payload;
    },
    setDiceValue: (state, action) => {
      state.diceValue = action.payload;
    },
    setGamePhase: (state, action) => {
      state.gamePhase = action.payload;
    },
    setSelectedToken: (state, action) => {
      state.selectedToken = action.payload;
    },
    setPossibleMoves: (state, action) => {
      state.possibleMoves = action.payload;
    },
    setWinner: (state, action) => {
      state.winner = action.payload;
    },
    
    // Token movement
    moveToken: (state, action) => {
      const { color, tokenId, newPosition, isInHome, isInBase } = action.payload;
      if (state.board && state.board.tokens[color]) {
        const token = state.board.tokens[color].find(t => t.id === tokenId);
        if (token) {
          token.position = newPosition;
          token.isInHome = isInHome || false;
          token.isInBase = isInBase || false;
        }
      }
    },
    
    // UI actions
    setIsDiceRolling: (state, action) => {
      state.isDiceRolling = action.payload;
    },
    setIsMovingToken: (state, action) => {
      state.isMovingToken = action.payload;
    },
    
    // Loading and error
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    
    // Reset game
    resetGame: (state) => {
      return initialState;
    },
    
    // Next turn
    nextTurn: (state) => {
      state.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
      state.gamePhase = 'roll';
      state.selectedToken = null;
      state.possibleMoves = [];
      state.diceValue = 0;
    },
  },
});

export const {
  setRoomId,
  setRoomCode,
  setIsHost,
  setPlayers,
  setGameState,
  setGameMode,
  setBoard,
  setCurrentPlayerIndex,
  setDiceValue,
  setGamePhase,
  setSelectedToken,
  setPossibleMoves,
  setWinner,
  moveToken,
  setIsDiceRolling,
  setIsMovingToken,
  setLoading,
  setError,
  clearError,
  resetGame,
  nextTurn,
} = gameSlice.actions;

export default gameSlice.reducer;
