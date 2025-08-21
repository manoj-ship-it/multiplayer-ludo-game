/**
 * Core Ludo game logic and rules implementation
 */

export class LudoGameLogic {
  constructor() {
    this.BOARD_SIZE = 52;
    this.START_POSITIONS = {
      red: 1,
      green: 14,
      blue: 27,
      yellow: 40
    };
    this.SAFE_ZONES = [1, 9, 14, 22, 27, 35, 40, 48];
  }

  /**
   * Initialize a new game board
   */
  initializeBoard(players) {
    const board = {
      tokens: {},
      safeZones: this.SAFE_ZONES,
      startPositions: this.START_POSITIONS
    };

    // Initialize tokens for each player
    players.forEach(player => {
      board.tokens[player.color] = [
        { id: 0, position: -1, isInHome: false, isInBase: true },
        { id: 1, position: -1, isInHome: false, isInBase: true },
        { id: 2, position: -1, isInHome: false, isInBase: true },
        { id: 3, position: -1, isInHome: false, isInBase: true }
      ];
    });

    return board;
  }

  /**
   * Check if a token can move out of base
   */
  canMoveFromBase(diceValue) {
    return diceValue === 6;
  }

  /**
   * Get possible moves for a player's tokens
   */
  getPossibleMoves(board, playerColor, diceValue) {
    const tokens = board.tokens[playerColor];
    const possibleMoves = [];

    tokens.forEach(token => {
      if (token.isInBase && this.canMoveFromBase(diceValue)) {
        // Token can move out of base
        possibleMoves.push({
          tokenId: token.id,
          from: -1,
          to: this.START_POSITIONS[playerColor],
          type: 'start'
        });
      } else if (!token.isInBase && !token.isInHome) {
        // Token is on the board
        const newPosition = this.calculateNewPosition(token.position, diceValue);
        if (newPosition !== null) {
          possibleMoves.push({
            tokenId: token.id,
            from: token.position,
            to: newPosition,
            type: 'normal'
          });
        }
      }
    });

    return possibleMoves;
  }

  /**
   * Calculate new position after dice roll
   */
  calculateNewPosition(currentPosition, diceValue) {
    // Simple circular movement around the board
    let newPosition = currentPosition + diceValue;
    if (newPosition > this.BOARD_SIZE) {
      newPosition = newPosition - this.BOARD_SIZE;
    }
    return newPosition;
  }

  /**
   * Execute a move and return updated board state
   */
  executeMove(board, playerColor, tokenId, moveData) {
    const newBoard = JSON.parse(JSON.stringify(board)); // Deep clone
    const token = newBoard.tokens[playerColor].find(t => t.id === tokenId);
    
    if (!token) return { board: newBoard, captures: [] };

    const captures = [];

    // Handle different move types
    if (moveData.type === 'start') {
      token.position = moveData.to;
      token.isInBase = false;
      token.isInHome = false;
    } else {
      // Check for captures before moving
      const capturedTokens = this.checkForCaptures(newBoard, moveData.to, playerColor);
      captures.push(...capturedTokens);

      // Execute captures
      capturedTokens.forEach(capture => {
        const capturedToken = newBoard.tokens[capture.color].find(t => t.id === capture.tokenId);
        if (capturedToken) {
          capturedToken.position = -1;
          capturedToken.isInBase = true;
          capturedToken.isInHome = false;
        }
      });

      // Move the token
      token.position = moveData.to;
    }

    return { board: newBoard, captures };
  }

  /**
   * Check for token captures at a position
   */
  checkForCaptures(board, position, movingPlayerColor) {
    const captures = [];
    
    // Safe zones cannot have captures
    if (this.SAFE_ZONES.includes(position)) {
      return captures;
    }

    // Check all other players' tokens at this position
    Object.keys(board.tokens).forEach(color => {
      if (color !== movingPlayerColor) {
        board.tokens[color].forEach(token => {
          if (token.position === position && !token.isInBase && !token.isInHome) {
            captures.push({
              color,
              tokenId: token.id,
              position
            });
          }
        });
      }
    });

    return captures;
  }

  /**
   * Check if a player has won the game
   */
  checkWinCondition(board, playerColor) {
    const tokens = board.tokens[playerColor];
    // Simple win condition: all tokens reached position 52
    return tokens.every(token => token.position === 52);
  }

  /**
   * Check if player gets another turn (rolled a 6 or captured a token)
   */
  getAnotherTurn(diceValue, captures) {
    return diceValue === 6 || captures.length > 0;
  }

  /**
   * Enhanced AI move generation with multiple difficulty levels
   */
  generateAIMove(board, playerColor, diceValue, difficulty = 'medium') {
    const possibleMoves = this.getPossibleMoves(board, playerColor, diceValue);
    
    if (possibleMoves.length === 0) {
      return null;
    }

    switch (difficulty) {
      case 'easy':
        return this.generateEasyAIMove(possibleMoves);
      case 'medium':
        return this.generateMediumAIMove(board, playerColor, possibleMoves, diceValue);
      case 'hard':
        return this.generateHardAIMove(board, playerColor, possibleMoves, diceValue);
      default:
        return this.generateMediumAIMove(board, playerColor, possibleMoves, diceValue);
    }
  }

  // Easy AI - mostly random with slight preference for moving out of base
  generateEasyAIMove(possibleMoves) {
    const baseExitMoves = possibleMoves.filter(move => move.from === -1);
    
    // 30% chance to prioritize base exit moves
    if (baseExitMoves.length > 0 && Math.random() < 0.3) {
      return baseExitMoves[Math.floor(Math.random() * baseExitMoves.length)];
    }
    
    // Otherwise random move
    return possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
  }

  // Medium AI - balanced strategy
  generateMediumAIMove(board, playerColor, possibleMoves, diceValue) {
    // Priority 1: Capture opponent tokens (70% chance)
    const captureMoves = possibleMoves.filter(move => {
      const targetPosition = move.to;
      return Object.keys(board.tokens).some(color => {
        if (color === playerColor) return false;
        return board.tokens[color].some(token => 
          token.position === targetPosition && !this.isSafePosition(targetPosition)
        );
      });
    });

    if (captureMoves.length > 0 && Math.random() < 0.7) {
      return captureMoves[Math.floor(Math.random() * captureMoves.length)];
    }

    // Priority 2: Move tokens out of base on rolling 6
    if (diceValue === 6) {
      const baseExitMoves = possibleMoves.filter(move => move.from === -1);
      if (baseExitMoves.length > 0) {
        return baseExitMoves[0];
      }
    }

    // Priority 3: Move tokens to home area
    const homeMoves = possibleMoves.filter(move => move.type === 'home');
    if (homeMoves.length > 0 && Math.random() < 0.6) {
      return homeMoves[0];
    }

    // Priority 4: Move to safe positions
    const safeMoves = possibleMoves.filter(move => this.isSafePosition(move.to));
    if (safeMoves.length > 0 && Math.random() < 0.4) {
      return safeMoves[Math.floor(Math.random() * safeMoves.length)];
    }

    // Fallback: random move
    return possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
  }

  // Hard AI - strategic with lookahead
  generateHardAIMove(board, playerColor, possibleMoves, diceValue) {
    // Score each move based on multiple factors
    const scoredMoves = possibleMoves.map(move => ({
      move,
      score: this.scoreAIMove(board, playerColor, move, diceValue)
    }));

    // Sort by score (highest first)
    scoredMoves.sort((a, b) => b.score - a.score);

    // Add some randomness to avoid being too predictable
    const topMoves = scoredMoves.slice(0, Math.min(3, scoredMoves.length));
    const weights = [0.6, 0.3, 0.1];
    
    const randomValue = Math.random();
    let cumulativeWeight = 0;
    
    for (let i = 0; i < topMoves.length; i++) {
      cumulativeWeight += weights[i] || 0.1;
      if (randomValue <= cumulativeWeight) {
        return topMoves[i].move;
      }
    }

    return topMoves[0].move;
  }

  // Score an AI move based on strategic value
  scoreAIMove(board, playerColor, move, diceValue) {
    let score = 0;

    // Capture bonus
    const targetPosition = move.to;
    const capturesOpponent = Object.keys(board.tokens).some(color => {
      if (color === playerColor) return false;
      return board.tokens[color].some(token => 
        token.position === targetPosition && !this.isSafePosition(targetPosition)
      );
    });
    
    if (capturesOpponent) {
      score += 100; // High priority for captures
    }

    // Base exit bonus (especially on rolling 6)
    if (move.from === -1) {
      score += diceValue === 6 ? 80 : 40;
    }

    // Home area bonus
    if (move.type === 'home') {
      score += 60;
    }

    // Safe position bonus
    if (this.isSafePosition(move.to)) {
      score += 30;
    }

    // Progress bonus (moving forward)
    if (move.from !== -1 && move.to > move.from) {
      score += Math.min(move.to - move.from, 20);
    }

    // Avoid danger zones (positions where opponent can capture)
    const isInDanger = this.isPositionInDanger(board, playerColor, move.to);
    if (isInDanger) {
      score -= 40;
    }

    // Formation bonus (keeping tokens together)
    const nearbyTokens = this.countNearbyTokens(board, playerColor, move.to);
    score += nearbyTokens * 5;

    return score;
  }

  // Check if a position is in danger of being captured
  isPositionInDanger(board, playerColor, position) {
    if (this.isSafePosition(position)) return false;

    return Object.keys(board.tokens).some(color => {
      if (color === playerColor) return false;
      return board.tokens[color].some(token => {
        if (token.position === -1) return false;
        const distance = Math.abs(token.position - position);
        return distance >= 1 && distance <= 6; // Can be reached with dice roll
      });
    });
  }

  // Count nearby friendly tokens
  countNearbyTokens(board, playerColor, position) {
    let count = 0;
    const playerTokens = board.tokens[playerColor] || [];
    
    playerTokens.forEach(token => {
      if (token.position !== -1) {
        const distance = Math.abs(token.position - position);
        if (distance <= 3 && distance > 0) {
          count++;
        }
      }
    });

    return count;
  }

  // Check if a position is safe (not in danger of being captured)
  isSafePosition(position) {
    return this.SAFE_ZONES.includes(position);
  }
}

export default new LudoGameLogic();
