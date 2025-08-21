import { Animated, Easing } from 'react-native';

class AnimationManager {
  constructor() {
    this.animations = new Map();
  }

  // Token movement animation
  animateTokenMove(animatedValue, fromPosition, toPosition, duration = 800) {
    return new Promise((resolve) => {
      const animation = Animated.timing(animatedValue, {
        toValue: 1,
        duration,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        useNativeDriver: true,
      });

      animation.start(() => {
        // Reset the animated value
        animatedValue.setValue(0);
        resolve();
      });
    });
  }

  // Dice roll animation
  animateDiceRoll(animatedValue, duration = 1000) {
    return new Promise((resolve) => {
      const animation = Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: duration * 0.8,
          easing: Easing.bezier(0.68, -0.55, 0.265, 1.55),
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: duration * 0.2,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]);

      animation.start(() => {
        resolve();
      });
    });
  }

  // Token selection pulse animation
  animateTokenSelection(animatedValue) {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1.2,
          duration: 600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();
    return animation;
  }

  // Stop token selection animation
  stopTokenSelection(animatedValue, animation) {
    if (animation) {
      animation.stop();
    }
    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }

  // Board entrance animation
  animateBoardEntrance(animatedValue, delay = 0) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const animation = Animated.timing(animatedValue, {
          toValue: 1,
          duration: 800,
          easing: Easing.out(Easing.back(1.2)),
          useNativeDriver: true,
        });

        animation.start(() => {
          resolve();
        });
      }, delay);
    });
  }

  // Modal fade in/out animations
  animateModalIn(animatedValue) {
    return Animated.timing(animatedValue, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
  }

  animateModalOut(animatedValue) {
    return Animated.timing(animatedValue, {
      toValue: 0,
      duration: 250,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    });
  }

  // Button press animation
  animateButtonPress(animatedValue) {
    return Animated.sequence([
      Animated.timing(animatedValue, {
        toValue: 0.95,
        duration: 100,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 100,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]);
  }

  // Winner celebration animation
  animateWinnerCelebration(animatedValue) {
    const celebration = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1.1,
          duration: 400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0.9,
          duration: 400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
      { iterations: 3 }
    );

    celebration.start();
    return celebration;
  }

  // Shake animation for invalid moves
  animateShake(animatedValue) {
    return Animated.sequence([
      Animated.timing(animatedValue, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: -10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: 0,
        duration: 50,
        useNativeDriver: true,
      }),
    ]);
  }

  // Stagger animation for multiple elements
  staggerAnimation(animatedValues, delay = 100) {
    const animations = animatedValues.map((value, index) => {
      return Animated.timing(value, {
        toValue: 1,
        duration: 500,
        delay: index * delay,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      });
    });

    return Animated.parallel(animations);
  }

  // Cleanup method
  cleanup() {
    this.animations.clear();
  }
}

export default new AnimationManager();
