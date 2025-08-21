import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import soundManager from '../utils/soundManager';
import animationManager from '../utils/animationManager';
import { LinearGradient } from 'expo-linear-gradient';

const DiceComponent = ({
  value,
  isRolling,
  onRoll,
  canRoll,
  animatedValue,
}) => {
  const handleRoll = async () => {
    if (canRoll && !isRolling && onRoll) {
      await soundManager.playDiceRoll();
      await animationManager.animateDiceRoll(animatedValue);
      onRoll();
    }
  };

  const getDiceText = () => {
    if (isRolling) return '?';
    if (value === 0) return '🎲';
    return value.toString();
  };

  const getDiceDots = (num) => {
    const dotPatterns = {
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8],
    };
    
    return dotPatterns[num] || [];
  };

  const renderDiceFace = () => {
    if (isRolling || value === 0) {
      return (
        <Text style={styles.diceEmoji}>{getDiceText()}</Text>
      );
    }

    const dots = getDiceDots(value);
    
    return (
      <View style={styles.diceFace}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((index) => (
          <View
            key={index}
            style={[
              styles.diceDot,
              dots.includes(index) ? styles.activeDot : styles.inactiveDot,
            ]}
          />
        ))}
      </View>
    );
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [
            {
              rotate: animatedValue ? animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: ['0deg', '360deg'],
              }) : '0deg',
            },
          ],
        },
      ]}
    >
      <TouchableOpacity
        onPress={handleRoll}
        disabled={!canRoll}
        style={[styles.diceButton, !canRoll && styles.disabledButton]}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={canRoll ? ['#FF6B6B', '#FF5252'] : ['#BDBDBD', '#9E9E9E']}
          style={styles.gradient}
        >
          {renderDiceFace()}
        </LinearGradient>
      </TouchableOpacity>
      
      <Text style={styles.rollText}>
        {isRolling ? 'Rolling...' : canRoll ? 'Tap to Roll' : 'Wait...'}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  diceButton: {
    width: 80,
    height: 80,
    borderRadius: 15,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  gradient: {
    width: '100%',
    height: '100%',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledButton: {
    elevation: 2,
  },
  diceEmoji: {
    fontSize: 32,
    textAlign: 'center',
  },
  diceFace: {
    width: 60,
    height: 60,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignContent: 'space-between',
    padding: 8,
  },
  diceDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    margin: 2,
  },
  activeDot: {
    backgroundColor: '#FFF',
  },
  inactiveDot: {
    backgroundColor: 'transparent',
  },
  rollText: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
  },
});

export default DiceComponent;
