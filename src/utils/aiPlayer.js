import gameLogic from './gameLogic';

class AIPlayer {
  constructor(difficulty = 'medium') {
    this.difficulty = difficulty; // 'easy', 'medium', 'hard'
    this.strategies = {
      easy: this.easyStrategy.bind(this),
      medium: this.mediumStrategy.bind(this),
      hard: this.hardStrategy.bind(this),
    };
  }

  // Main AI move generation
  generateMove(board, playerColor, diceValue) {
    const possibleMoves = gameLogic.getPossibleMoves(board, playerColor, diceValue);
    
    if (possibleMoves.length === 0) return null;
    if (possibleMoves.length === 1) return possibleMoves[0];

    return this.strategies[this.difficulty](board, playerColor, diceValue, possibleMoves);
  }

  // Easy AI - mostly random with basic preferences
  easyStrategy(board, playerColor, diceValue, possibleMoves) {
    // 30% chance to make optimal move, 70% random
    if (Math.random() < 0.3) {
      return this.mediumStrategy(board, playerColor, diceValue, possibleMoves);
    }

    // Prefer moving tokens out of base
    const startMoves = possibleMoves.filter(move => move.type === 'start');
    if (startMoves.length > 0 && Math.random() < 0.7) {
      return startMoves[Math.floor(Math.random() * startMoves.length)];
    }

    // Otherwise random move
    return possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
  }

  // Medium AI - balanced strategy
  mediumStrategy(board, playerColor, diceValue, possibleMoves) {
    // 1. Check for captures (high priority)
    const captureMoves = this.findCaptureMoves(board, playerColor, possibleMoves);
    if (captureMoves.length > 0) {
      return this.selectBestCapture(captureMoves);
    }

    // 2. Check for home moves (medium-high priority)
    const homeMoves = possibleMoves.filter(move => move.type === 'home');
    if (homeMoves.length > 0) {
      return this.selectBestHomeMove(board, playerColor, homeMoves);
    }

    // 3. Move tokens out of base (medium priority)
    const startMoves = possibleMoves.filter(move => move.type === 'start');
    if (startMoves.length > 0 && this.shouldMoveFromBase(board, playerColor)) {
      return startMoves[0];
    }

    // 4. Advance tokens safely
    return this.selectSafestMove(board, playerColor, possibleMoves);
  }

  // Hard AI - advanced strategy
  hardStrategy(board, playerColor, diceValue, possibleMoves) {
    // 1. Analyze game state
    const gameState = this.analyzeGameState(board, playerColor);
    
    // 2. Strategic captures (very high priority)
    const strategicCaptures = this.findStrategicCaptures(board, playerColor, possibleMoves);
    if (strategicCaptures.length > 0) {
      return strategicCaptures[0];
    }

    // 3. Defensive moves (high priority if under threat)
    if (gameState.underThreat) {
      const defensiveMoves = this.findDefensiveMoves(board, playerColor, possibleMoves);
      if (defensiveMoves.length > 0) {
        return defensiveMoves[0];
      }
    }

    // 4. Winning moves (very high priority)
    const winningMoves = this.findWinningMoves(board, playerColor, possibleMoves);
    if (winningMoves.length > 0) {
      return winningMoves[0];
    }

    // 5. Optimal progression
    return this.selectOptimalMove(board, playerColor, possibleMoves, gameState);
  }

  // Find moves that capture opponent tokens
  findCaptureMoves(board, playerColor, possibleMoves) {
    return possibleMoves.filter(move => {
      const captures = gameLogic.checkForCaptures(board, move.to, playerColor);
      return captures.length > 0;
    });
  }

  // Select best capture based on strategic value
  selectBestCapture(captureMoves) {
    // Prefer capturing tokens that are closer to home
    return captureMoves.reduce((best, move) => {
      // Simple heuristic: higher position values are closer to home
      return move.to > best.to ? move : best;
    });
  }

  // Select best home move
  selectBestHomeMove(board, playerColor, homeMoves) {
    // Prefer moves that get tokens closer to winning
    return homeMoves.reduce((best, move) => {
      return move.to > best.to ? move : best;
    });
  }

  // Check if should move token from base
  shouldMoveFromBase(board, playerColor) {
    const tokens = board.tokens[playerColor];
    const tokensInBase = tokens.filter(token => token.isInBase).length;
    const tokensOnBoard = tokens.filter(token => !token.isInBase && !token.isInHome).length;
    
    // Move from base if less than 2 tokens on board
    return tokensOnBoard < 2;
  }

  // Select safest move to avoid captures
  selectSafestMove(board, playerColor, possibleMoves) {
    const safeMoves = possibleMoves.filter(move => {
      return this.isSafePosition(board, move.to, playerColor);
    });

    if (safeMoves.length > 0) {
      // Among safe moves, prefer advancing further
      return safeMoves.reduce((best, move) => {
        return move.to > best.to ? move : best;
      });
    }

    // If no safe moves, pick the one that advances most
    return possibleMoves.reduce((best, move) => {
      return move.to > best.to ? move : best;
    });
  }

  // Check if position is safe from captures
  isSafePosition(board, position, playerColor) {
    // Safe zones are always safe
    if (board.safeZones.includes(position)) {
      return true;
    }

    // Check if any opponent can capture at this position
    const opponents = Object.keys(board.tokens).filter(color => color !== playerColor);
    
    for (const opponentColor of opponents) {
      const opponentTokens = board.tokens[opponentColor];
      for (const token of opponentTokens) {
        if (!token.isInBase && !token.isInHome) {
          // Check if opponent can reach this position with any dice roll
          for (let dice = 1; dice <= 6; dice++) {
            const moves = gameLogic.getPossibleMoves(board, opponentColor, dice);
            if (moves.some(move => move.to === position)) {
              return false;
            }
          }
        }
      }
    }

    return true;
  }

  // Analyze current game state
  analyzeGameState(board, playerColor) {
    const tokens = board.tokens[playerColor];
    const opponents = Object.keys(board.tokens).filter(color => color !== playerColor);
    
    return {
      tokensInBase: tokens.filter(t => t.isInBase).length,
      tokensInHome: tokens.filter(t => t.isInHome).length,
      tokensOnBoard: tokens.filter(t => !t.isInBase && !t.isInHome).length,
      underThreat: this.isUnderThreat(board, playerColor),
      canWin: this.canWinSoon(board, playerColor),
      opponentProgress: this.getOpponentProgress(board, opponents),
    };
  }

  // Check if player is under threat
  isUnderThreat(board, playerColor) {
    const tokens = board.tokens[playerColor];
    const opponents = Object.keys(board.tokens).filter(color => color !== playerColor);
    
    for (const token of tokens) {
      if (!token.isInBase && !token.isInHome && !board.safeZones.includes(token.position)) {
        for (const opponentColor of opponents) {
          for (let dice = 1; dice <= 6; dice++) {
            const moves = gameLogic.getPossibleMoves(board, opponentColor, dice);
            if (moves.some(move => move.to === token.position)) {
              return true;
            }
          }
        }
      }
    }
    
    return false;
  }

  // Check if can win soon
  canWinSoon(board, playerColor) {
    const tokens = board.tokens[playerColor];
    const tokensInHome = tokens.filter(t => t.isInHome).length;
    return tokensInHome >= 3; // Can win if 3+ tokens in home
  }

  // Get opponent progress
  getOpponentProgress(board, opponents) {
    return opponents.map(color => {
      const tokens = board.tokens[color];
      return {
        color,
        tokensInHome: tokens.filter(t => t.isInHome).length,
        progress: this.calculateProgress(tokens),
      };
    });
  }

  // Calculate overall progress for a player
  calculateProgress(tokens) {
    let totalProgress = 0;
    tokens.forEach(token => {
      if (token.isInHome) {
        totalProgress += 60; // High value for tokens in home
      } else if (!token.isInBase) {
        totalProgress += token.position; // Position value
      }
    });
    return totalProgress;
  }

  // Find strategic captures
  findStrategicCaptures(board, playerColor, possibleMoves) {
    const captureMoves = this.findCaptureMoves(board, playerColor, possibleMoves);
    
    // Prioritize capturing tokens that are close to home
    return captureMoves.sort((a, b) => {
      const capturesA = gameLogic.checkForCaptures(board, a.to, playerColor);
      const capturesB = gameLogic.checkForCaptures(board, b.to, playerColor);
      
      // Simple heuristic: prefer capturing tokens with higher positions
      const valueA = capturesA.reduce((sum, cap) => sum + cap.position, 0);
      const valueB = capturesB.reduce((sum, cap) => sum + cap.position, 0);
      
      return valueB - valueA;
    });
  }

  // Find defensive moves
  findDefensiveMoves(board, playerColor, possibleMoves) {
    return possibleMoves.filter(move => {
      return this.isSafePosition(board, move.to, playerColor);
    }).sort((a, b) => b.to - a.to); // Prefer advancing while staying safe
  }

  // Find winning moves
  findWinningMoves(board, playerColor, possibleMoves) {
    return possibleMoves.filter(move => {
      const testBoard = JSON.parse(JSON.stringify(board));
      const result = gameLogic.executeMove(testBoard, playerColor, move.tokenId, move);
      return gameLogic.checkWinCondition(result.board, playerColor);
    });
  }

  // Select optimal move based on game state
  selectOptimalMove(board, playerColor, possibleMoves, gameState) {
    // If can win soon, prioritize home moves
    if (gameState.canWin) {
      const homeMoves = possibleMoves.filter(move => move.type === 'home');
      if (homeMoves.length > 0) {
        return this.selectBestHomeMove(board, playerColor, homeMoves);
      }
    }

    // If behind, be more aggressive
    const isLeading = this.isLeading(board, playerColor);
    if (!isLeading) {
      const aggressiveMoves = this.findAggressiveMoves(board, playerColor, possibleMoves);
      if (aggressiveMoves.length > 0) {
        return aggressiveMoves[0];
      }
    }

    // Default to safest advancement
    return this.selectSafestMove(board, playerColor, possibleMoves);
  }

  // Check if player is leading
  isLeading(board, playerColor) {
    const myProgress = this.calculateProgress(board.tokens[playerColor]);
    const opponents = Object.keys(board.tokens).filter(color => color !== playerColor);
    
    return opponents.every(color => {
      const opponentProgress = this.calculateProgress(board.tokens[color]);
      return myProgress >= opponentProgress;
    });
  }

  // Find aggressive moves
  findAggressiveMoves(board, playerColor, possibleMoves) {
    // Moves that advance tokens significantly or set up captures
    return possibleMoves.filter(move => {
      // Prefer moves that advance tokens by larger amounts
      return move.to - move.from > 3;
    }).sort((a, b) => (b.to - b.from) - (a.to - a.from));
  }

  // Set AI difficulty
  setDifficulty(difficulty) {
    if (['easy', 'medium', 'hard'].includes(difficulty)) {
      this.difficulty = difficulty;
    }
  }
}

export default AIPlayer;
