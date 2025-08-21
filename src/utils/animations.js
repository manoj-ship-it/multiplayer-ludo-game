import { Animated, Easing } from 'react-native';

class AnimationManager {
  constructor() {
    this.animationsEnabled = true;
  }

  setAnimationsEnabled(enabled) {
    this.animationsEnabled = enabled;
  }

  // Token movement animation
  animateTokenMove(animatedValue, fromPosition, toPosition, duration = 800) {
    if (!this.animationsEnabled) {
      animatedValue.setValue(1);
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      animatedValue.setValue(0);
      Animated.timing(animatedValue, {
        toValue: 1,
        duration,
        easing: Easing.bezier(0.25, 0.46, 0.45, 0.94),
        useNativeDriver: false,
      }).start(resolve);
    });
  }

  // Dice roll animation
  animateDiceRoll(animatedValue, duration = 600) {
    if (!this.animationsEnabled) {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: duration * 0.8,
          easing: Easing.bezier(0.68, -0.55, 0.265, 1.55),
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: duration * 0.2,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
      ]).start(resolve);
    });
  }

  // Token selection animation
  animateTokenSelection(animatedValue) {
    if (!this.animationsEnabled) {
      return;
    }

    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }

  // Token capture animation
  animateTokenCapture(animatedValue, duration = 400) {
    if (!this.animationsEnabled) {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1.5,
          duration: duration * 0.3,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: duration * 0.7,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start(resolve);
    });
  }

  // Win celebration animation
  animateWinCelebration(animatedValue, duration = 2000) {
    if (!this.animationsEnabled) {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(animatedValue, {
            toValue: 1,
            duration: duration * 0.25,
            easing: Easing.out(Easing.bounce),
            useNativeDriver: true,
          }),
          Animated.timing(animatedValue, {
            toValue: 0.8,
            duration: duration * 0.25,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(animatedValue, {
            toValue: 1.2,
            duration: duration * 0.25,
            easing: Easing.out(Easing.bounce),
            useNativeDriver: true,
          }),
          Animated.timing(animatedValue, {
            toValue: 1,
            duration: duration * 0.25,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        { iterations: 3 }
      ).start(resolve);
    });
  }

  // Fade in animation
  animateFadeIn(animatedValue, duration = 300) {
    if (!this.animationsEnabled) {
      animatedValue.setValue(1);
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      animatedValue.setValue(0);
      Animated.timing(animatedValue, {
        toValue: 1,
        duration,
        easing: Easing.ease,
        useNativeDriver: true,
      }).start(resolve);
    });
  }

  // Fade out animation
  animateFadeOut(animatedValue, duration = 300) {
    if (!this.animationsEnabled) {
      animatedValue.setValue(0);
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      Animated.timing(animatedValue, {
        toValue: 0,
        duration,
        easing: Easing.ease,
        useNativeDriver: true,
      }).start(resolve);
    });
  }

  // Scale animation
  animateScale(animatedValue, toValue = 1.1, duration = 200) {
    if (!this.animationsEnabled) {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue,
          duration,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 1,
          duration,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start(resolve);
    });
  }

  // Shake animation
  animateShake(animatedValue, duration = 500) {
    if (!this.animationsEnabled) {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 10,
          duration: duration * 0.1,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: -10,
          duration: duration * 0.1,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 10,
          duration: duration * 0.1,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: -10,
          duration: duration * 0.1,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: duration * 0.6,
          easing: Easing.elastic(1),
          useNativeDriver: true,
        }),
      ]).start(resolve);
    });
  }

  // Pulse animation
  animatePulse(animatedValue) {
    if (!this.animationsEnabled) {
      return;
    }

    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1.1,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }

  // Stop all animations
  stopAnimation(animatedValue) {
    animatedValue.stopAnimation();
  }

  // Reset animation value
  resetAnimation(animatedValue, value = 0) {
    animatedValue.setValue(value);
  }

  // Create interpolated style for token movement
  createTokenMoveStyle(animatedValue, fromPosition, toPosition) {
    return {
      left: animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [fromPosition.x, toPosition.x],
      }),
      top: animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [fromPosition.y, toPosition.y],
      }),
    };
  }

  // Create interpolated style for rotation
  createRotationStyle(animatedValue, rotations = 1) {
    return {
      transform: [
        {
          rotate: animatedValue.interpolate({
            inputRange: [0, 1],
            outputRange: ['0deg', `${360 * rotations}deg`],
          }),
        },
      ],
    };
  }

  // Create interpolated style for scale
  createScaleStyle(animatedValue, minScale = 1, maxScale = 1.2) {
    return {
      transform: [
        {
          scale: animatedValue.interpolate({
            inputRange: [0, 1],
            outputRange: [minScale, maxScale],
          }),
        },
      ],
    };
  }

  // Create interpolated style for opacity
  createOpacityStyle(animatedValue) {
    return {
      opacity: animatedValue,
    };
  }
}

export default new AnimationManager();
