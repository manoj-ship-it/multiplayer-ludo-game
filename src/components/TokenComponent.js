import React, { useRef, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import soundManager from '../utils/soundManager';
import animationManager from '../utils/animationManager';
import { Svg, Circle, G } from 'react-native-svg';

const TokenComponent = ({
  color,
  position,
  isSelected,
  canMove,
  onPress,
  animatedValue,
}) => {
  const getTokenColor = (color) => {
    const colors = {
      red: '#F44336',
      green: '#4CAF50',
      blue: '#2196F3',
      yellow: '#FFEB3B',
    };
    return colors[color] || '#999';
  };

  const getTokenBorderColor = (color) => {
    const colors = {
      red: '#D32F2F',
      green: '#388E3C',
      blue: '#1976D2',
      yellow: '#FBC02D',
    };
    return colors[color] || '#666';
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          left: position.x - 15,
          top: position.y - 15,
          transform: animatedValue ? [{ scale: animatedValue }] : [],
        },
      ]}
    >
      <TouchableOpacity
        onPress={handlePress}
        style={[
          styles.token,
          {
            backgroundColor: getTokenColor(color),
            borderColor: getTokenBorderColor(color),
          },
          isSelected && styles.selected,
          canMove && styles.canMove,
        ]}
        activeOpacity={0.7}
      />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: 30,
    height: 30,
  },
  token: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  selected: {
    borderWidth: 3,
    borderColor: '#FFF',
    elevation: 5,
  },
  canMove: {
    borderColor: '#FFD700',
    borderWidth: 3,
  },
});

export default TokenComponent;
