import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Navigation
  currentScreen: 'Auth',
  
  // Modals and overlays
  showJoinRoomModal: false,
  showCreateRoomModal: false,
  showSettingsModal: false,
  showLeaderboardModal: false,
  showGameMenuModal: false,
  showWinnerModal: false,
  showExitConfirmModal: false,
  
  // Loading states
  isConnecting: false,
  isJoiningRoom: false,
  isCreatingRoom: false,
  
  // Toast messages
  toastMessage: null,
  toastType: 'info', // 'info', 'success', 'error', 'warning'
  
  // Theme
  theme: 'classic', // 'classic', 'modern', 'dark'
  
  // Animations
  animationsEnabled: true,
  
  // Tutorial
  showTutorial: false,
  tutorialStep: 0,
  
  // Chat (for multiplayer)
  showChat: false,
  chatMessages: [],
  unreadMessages: 0,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Navigation
    setCurrentScreen: (state, action) => {
      state.currentScreen = action.payload;
    },
    
    // Modals
    setShowJoinRoomModal: (state, action) => {
      state.showJoinRoomModal = action.payload;
    },
    setShowCreateRoomModal: (state, action) => {
      state.showCreateRoomModal = action.payload;
    },
    setShowSettingsModal: (state, action) => {
      state.showSettingsModal = action.payload;
    },
    setShowLeaderboardModal: (state, action) => {
      state.showLeaderboardModal = action.payload;
    },
    setShowGameMenuModal: (state, action) => {
      state.showGameMenuModal = action.payload;
    },
    setShowWinnerModal: (state, action) => {
      state.showWinnerModal = action.payload;
    },
    setShowExitConfirmModal: (state, action) => {
      state.showExitConfirmModal = action.payload;
    },
    
    // Close all modals
    closeAllModals: (state) => {
      state.showJoinRoomModal = false;
      state.showCreateRoomModal = false;
      state.showSettingsModal = false;
      state.showLeaderboardModal = false;
      state.showGameMenuModal = false;
      state.showWinnerModal = false;
      state.showExitConfirmModal = false;
    },
    
    // Loading states
    setIsConnecting: (state, action) => {
      state.isConnecting = action.payload;
    },
    setIsJoiningRoom: (state, action) => {
      state.isJoiningRoom = action.payload;
    },
    setIsCreatingRoom: (state, action) => {
      state.isCreatingRoom = action.payload;
    },
    
    // Toast messages
    showToast: (state, action) => {
      const { message, type = 'info' } = action.payload;
      state.toastMessage = message;
      state.toastType = type;
    },
    hideToast: (state) => {
      state.toastMessage = null;
    },
    
    // Theme
    setTheme: (state, action) => {
      state.theme = action.payload;
    },
    
    // Animations
    setAnimationsEnabled: (state, action) => {
      state.animationsEnabled = action.payload;
    },
    
    // Tutorial
    setShowTutorial: (state, action) => {
      state.showTutorial = action.payload;
    },
    setTutorialStep: (state, action) => {
      state.tutorialStep = action.payload;
    },
    nextTutorialStep: (state) => {
      state.tutorialStep += 1;
    },
    previousTutorialStep: (state) => {
      if (state.tutorialStep > 0) {
        state.tutorialStep -= 1;
      }
    },
    resetTutorial: (state) => {
      state.tutorialStep = 0;
      state.showTutorial = false;
    },
    
    // Chat
    setShowChat: (state, action) => {
      state.showChat = action.payload;
      if (action.payload) {
        state.unreadMessages = 0;
      }
    },
    addChatMessage: (state, action) => {
      state.chatMessages.push(action.payload);
      if (!state.showChat) {
        state.unreadMessages += 1;
      }
    },
    clearChatMessages: (state) => {
      state.chatMessages = [];
      state.unreadMessages = 0;
    },
    
    // Reset UI state
    resetUI: (state) => {
      return {
        ...initialState,
        theme: state.theme,
        animationsEnabled: state.animationsEnabled,
      };
    },
  },
});

export const {
  setCurrentScreen,
  setShowJoinRoomModal,
  setShowCreateRoomModal,
  setShowSettingsModal,
  setShowLeaderboardModal,
  setShowGameMenuModal,
  setShowWinnerModal,
  setShowExitConfirmModal,
  closeAllModals,
  setIsConnecting,
  setIsJoiningRoom,
  setIsCreatingRoom,
  showToast,
  hideToast,
  setTheme,
  setAnimationsEnabled,
  setShowTutorial,
  setTutorialStep,
  nextTutorialStep,
  previousTutorialStep,
  resetTutorial,
  setShowChat,
  addChatMessage,
  clearChatMessages,
  resetUI,
} = uiSlice.actions;

export default uiSlice.reducer;
