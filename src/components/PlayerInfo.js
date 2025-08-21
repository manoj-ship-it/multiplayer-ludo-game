import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

const PlayerInfo = ({ players, currentPlayerIndex, gameMode }) => {
  const getPlayerColor = (color) => {
    const colors = {
      red: '#F44336',
      green: '#4CAF50',
      blue: '#2196F3',
      yellow: '#FFEB3B',
    };
    return colors[color] || '#999';
  };

  const renderPlayer = (player, index) => {
    const isCurrentPlayer = index === currentPlayerIndex;
    
    return (
      <View
        key={player.id}
        style={[
          styles.playerCard,
          isCurrentPlayer && styles.currentPlayerCard,
          { borderLeftColor: getPlayerColor(player.color) }
        ]}
      >
        <View style={styles.playerHeader}>
          <View style={[styles.colorIndicator, { backgroundColor: getPlayerColor(player.color) }]} />
          <Text style={[styles.playerName, isCurrentPlayer && styles.currentPlayerName]}>
            {player.name}
          </Text>
          {isCurrentPlayer && <Text style={styles.turnIndicator}>🎯</Text>}
        </View>
        {gameMode === 'online' && (
          <Text style={styles.playerStatus}>
            {player.isOnline ? '🟢 Online' : '🔴 Offline'}
          </Text>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Players</Text>
      <View style={styles.playersContainer}>
        {players.map((player, index) => renderPlayer(player, index))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 15,
    padding: 15,
    marginBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  playersContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
  },
  playerCard: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 10,
    marginBottom: 5,
    borderLeftWidth: 4,
    minWidth: 80,
    alignItems: 'center',
  },
  currentPlayerCard: {
    backgroundColor: '#E8F5E8',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  playerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  colorIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 5,
  },
  playerName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  currentPlayerName: {
    color: '#2E7D32',
    fontWeight: 'bold',
  },
  turnIndicator: {
    fontSize: 12,
    marginLeft: 5,
  },
  playerStatus: {
    fontSize: 10,
    color: '#666',
  },
});

export default PlayerInfo;
