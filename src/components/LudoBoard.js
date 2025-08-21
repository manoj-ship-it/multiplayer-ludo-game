import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import TokenComponent from './TokenComponent';

const { width } = Dimensions.get('window');
const BOARD_SIZE = Math.min(width - 40, 400);
const CELL_SIZE = BOARD_SIZE / 15;

const LudoBoard = ({
  board,
  players,
  selectedToken,
  possibleMoves,
  onTokenPress,
  onMoveToken,
}) => {
  const getTokenPosition = (position, color) => {
    if (position === -1) {
      // Token in base
      return getBasePosition(color);
    } else if (position >= 52) {
      // Token in home area
      return getHomePosition(position, color);
    } else {
      // Token on main track
      return getTrackPosition(position);
    }
  };

  const getBasePosition = (color) => {
    const basePositions = {
      red: { x: 1.5 * CELL_SIZE, y: 1.5 * CELL_SIZE },
      green: { x: 12.5 * CELL_SIZE, y: 1.5 * CELL_SIZE },
      blue: { x: 12.5 * CELL_SIZE, y: 12.5 * CELL_SIZE },
      yellow: { x: 1.5 * CELL_SIZE, y: 12.5 * CELL_SIZE },
    };
    return basePositions[color];
  };

  const getHomePosition = (position, color) => {
    const homeAreas = {
      red: { startX: 7 * CELL_SIZE, startY: 1 * CELL_SIZE, direction: 'down' },
      green: { startX: 13 * CELL_SIZE, startY: 7 * CELL_SIZE, direction: 'left' },
      blue: { startX: 7 * CELL_SIZE, startY: 13 * CELL_SIZE, direction: 'up' },
      yellow: { startX: 1 * CELL_SIZE, startY: 7 * CELL_SIZE, direction: 'right' },
    };

    const homeArea = homeAreas[color];
    const homeIndex = position - (color === 'red' ? 52 : color === 'green' ? 56 : color === 'blue' ? 60 : 64);

    switch (homeArea.direction) {
      case 'down':
        return { x: homeArea.startX, y: homeArea.startY + homeIndex * CELL_SIZE };
      case 'left':
        return { x: homeArea.startX - homeIndex * CELL_SIZE, y: homeArea.startY };
      case 'up':
        return { x: homeArea.startX, y: homeArea.startY - homeIndex * CELL_SIZE };
      case 'right':
        return { x: homeArea.startX + homeIndex * CELL_SIZE, y: homeArea.startY };
      default:
        return { x: 0, y: 0 };
    }
  };

  const getTrackPosition = (position) => {
    // Define the track positions around the board
    const trackPositions = [
      // Bottom row (positions 1-6)
      { x: 6 * CELL_SIZE, y: 14 * CELL_SIZE }, // 1
      { x: 7 * CELL_SIZE, y: 14 * CELL_SIZE }, // 2
      { x: 8 * CELL_SIZE, y: 14 * CELL_SIZE }, // 3
      { x: 9 * CELL_SIZE, y: 14 * CELL_SIZE }, // 4
      { x: 10 * CELL_SIZE, y: 14 * CELL_SIZE }, // 5
      { x: 11 * CELL_SIZE, y: 14 * CELL_SIZE }, // 6
      // Right column (positions 7-12)
      { x: 12 * CELL_SIZE, y: 13 * CELL_SIZE }, // 7
      { x: 12 * CELL_SIZE, y: 12 * CELL_SIZE }, // 8
      { x: 12 * CELL_SIZE, y: 11 * CELL_SIZE }, // 9
      { x: 12 * CELL_SIZE, y: 10 * CELL_SIZE }, // 10
      { x: 12 * CELL_SIZE, y: 9 * CELL_SIZE }, // 11
      { x: 12 * CELL_SIZE, y: 8 * CELL_SIZE }, // 12
      // Top-right corner (position 13)
      { x: 13 * CELL_SIZE, y: 8 * CELL_SIZE }, // 13
      // Top row (positions 14-19)
      { x: 14 * CELL_SIZE, y: 7 * CELL_SIZE }, // 14
      { x: 14 * CELL_SIZE, y: 6 * CELL_SIZE }, // 15
      { x: 13 * CELL_SIZE, y: 6 * CELL_SIZE }, // 16
      { x: 12 * CELL_SIZE, y: 6 * CELL_SIZE }, // 17
      { x: 11 * CELL_SIZE, y: 6 * CELL_SIZE }, // 18
      { x: 10 * CELL_SIZE, y: 6 * CELL_SIZE }, // 19
      // Continue around the board...
      // This is a simplified version - you'd need all 52 positions
    ];

    // For now, return a calculated position based on the track
    const angle = ((position - 1) / 52) * 2 * Math.PI;
    const radius = 5 * CELL_SIZE;
    const centerX = 7.5 * CELL_SIZE;
    const centerY = 7.5 * CELL_SIZE;

    return {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
    };
  };

  const renderBoard = () => (
    <View style={styles.board}>
      {/* Board background */}
      <View style={styles.boardBackground} />

      {/* Player bases */}
      <View style={[styles.playerBase, styles.redBase]} />
      <View style={[styles.playerBase, styles.greenBase]} />
      <View style={[styles.playerBase, styles.blueBase]} />
      <View style={[styles.playerBase, styles.yellowBase]} />

      {/* Center area */}
      <View style={styles.centerArea} />

      {/* Home paths */}
      <View style={[styles.homePath, styles.redHomePath]} />
      <View style={[styles.homePath, styles.greenHomePath]} />
      <View style={[styles.homePath, styles.blueHomePath]} />
      <View style={[styles.homePath, styles.yellowHomePath]} />

      {/* Safe zones */}
      <View style={[styles.safeZone, { left: 6 * CELL_SIZE, top: 2 * CELL_SIZE }]} />
      <View style={[styles.safeZone, { left: 12 * CELL_SIZE, top: 6 * CELL_SIZE }]} />
      <View style={[styles.safeZone, { left: 8 * CELL_SIZE, top: 12 * CELL_SIZE }]} />
      <View style={[styles.safeZone, { left: 2 * CELL_SIZE, top: 8 * CELL_SIZE }]} />
    </View>
  );

  const renderTokens = () => {
    if (!board || !board.tokens) return null;

    const tokens = [];
    
    Object.keys(board.tokens).forEach((color) => {
      board.tokens[color].forEach((token, index) => {
        const position = getTokenPosition(token.position, color);
        const isSelected = selectedToken === token.id;
        const canMove = possibleMoves.some(move => move.tokenId === token.id);

        tokens.push(
          <TokenComponent
            key={`${color}-${token.id}`}
            color={color}
            position={position}
            isSelected={isSelected}
            canMove={canMove}
            onPress={() => onTokenPress(token.id)}
          />
        );
      });
    });

    return tokens;
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onMoveToken} activeOpacity={1}>
        {renderBoard()}
        {renderTokens()}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  board: {
    width: BOARD_SIZE,
    height: BOARD_SIZE,
    backgroundColor: '#FFF',
    borderRadius: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    position: 'relative',
  },
  boardBackground: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: '#8BC34A',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  playerBase: {
    position: 'absolute',
    width: 6 * CELL_SIZE,
    height: 6 * CELL_SIZE,
    borderWidth: 2,
  },
  redBase: {
    left: 0,
    top: 0,
    backgroundColor: '#FFCDD2',
    borderColor: '#F44336',
  },
  greenBase: {
    left: 9 * CELL_SIZE,
    top: 0,
    backgroundColor: '#C8E6C9',
    borderColor: '#4CAF50',
  },
  blueBase: {
    left: 9 * CELL_SIZE,
    top: 9 * CELL_SIZE,
    backgroundColor: '#BBDEFB',
    borderColor: '#2196F3',
  },
  yellowBase: {
    left: 0,
    top: 9 * CELL_SIZE,
    backgroundColor: '#FFF9C4',
    borderColor: '#FFEB3B',
  },
  centerArea: {
    position: 'absolute',
    left: 6 * CELL_SIZE,
    top: 6 * CELL_SIZE,
    width: 3 * CELL_SIZE,
    height: 3 * CELL_SIZE,
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: '#333',
  },
  homePath: {
    position: 'absolute',
    opacity: 0.3,
  },
  redHomePath: {
    left: 6 * CELL_SIZE,
    top: 1 * CELL_SIZE,
    width: CELL_SIZE,
    height: 5 * CELL_SIZE,
    backgroundColor: '#F44336',
  },
  greenHomePath: {
    left: 8 * CELL_SIZE,
    top: 6 * CELL_SIZE,
    width: 5 * CELL_SIZE,
    height: CELL_SIZE,
    backgroundColor: '#4CAF50',
  },
  blueHomePath: {
    left: 8 * CELL_SIZE,
    top: 8 * CELL_SIZE,
    width: CELL_SIZE,
    height: 5 * CELL_SIZE,
    backgroundColor: '#2196F3',
  },
  yellowHomePath: {
    left: 1 * CELL_SIZE,
    top: 8 * CELL_SIZE,
    width: 5 * CELL_SIZE,
    height: CELL_SIZE,
    backgroundColor: '#FFEB3B',
  },
  safeZone: {
    position: 'absolute',
    width: CELL_SIZE / 2,
    height: CELL_SIZE / 2,
    borderRadius: CELL_SIZE / 4,
    backgroundColor: '#FFD700',
    borderWidth: 1,
    borderColor: '#FFA000',
  },
});

export default LudoBoard;
