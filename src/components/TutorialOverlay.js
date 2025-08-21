import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Dimensions,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import {
  setShowTutorial,
  nextTutorialStep,
  previousTutorialStep,
  resetTutorial,
} from '../store/slices/uiSlice';
import soundManager from '../utils/soundManager';

const { width, height } = Dimensions.get('window');

const TutorialOverlay = () => {
  const dispatch = useDispatch();
  const { showTutorial, tutorialStep } = useSelector(state => state.ui);

  const tutorialSteps = [
    {
      title: 'Welcome to Ludo!',
      description: 'Learn how to play this classic board game with friends online or offline.',
      highlight: null,
    },
    {
      title: 'Game Board',
      description: 'This is the Ludo board. Each player has 4 tokens that start in their colored base.',
      highlight: { x: 50, y: 150, width: width - 100, height: 300 },
    },
    {
      title: 'Rolling the Dice',
      description: 'Tap the dice to roll. You need a 6 to move a token out of your base.',
      highlight: { x: width/2 - 60, y: height - 200, width: 120, height: 120 },
    },
    {
      title: 'Moving Tokens',
      description: 'Tap a token to select it, then tap again to move it the number shown on the dice.',
      highlight: { x: 0, y: 0, width: 60, height: 60 },
    },
    {
      title: 'Safe Zones',
      description: 'Tokens on starred positions are safe from being captured by opponents.',
      highlight: null,
    },
    {
      title: 'Capturing',
      description: 'Land on an opponent\'s token to send it back to their base (except in safe zones).',
      highlight: null,
    },
    {
      title: 'Home Column',
      description: 'Move your tokens into the colored column to reach home. You need exact rolls to enter.',
      highlight: null,
    },
    {
      title: 'Winning',
      description: 'First player to get all 4 tokens home wins! Good luck and have fun!',
      highlight: null,
    },
  ];

  const currentStep = tutorialSteps[tutorialStep] || tutorialSteps[0];

  const handleNext = () => {
    soundManager.playButtonClick();
    if (tutorialStep < tutorialSteps.length - 1) {
      dispatch(nextTutorialStep());
    } else {
      dispatch(resetTutorial());
    }
  };

  const handlePrevious = () => {
    soundManager.playButtonClick();
    if (tutorialStep > 0) {
      dispatch(previousTutorialStep());
    }
  };

  const handleSkip = () => {
    soundManager.playButtonClick();
    dispatch(resetTutorial());
  };

  const renderHighlight = () => {
    if (!currentStep.highlight) return null;

    const { x, y, width: highlightWidth, height: highlightHeight } = currentStep.highlight;

    return (
      <View
        style={[
          styles.highlight,
          {
            left: x,
            top: y,
            width: highlightWidth,
            height: highlightHeight,
          },
        ]}
      />
    );
  };

  return (
    <Modal
      visible={showTutorial}
      transparent
      animationType="fade"
      onRequestClose={handleSkip}
    >
      <View style={styles.overlay}>
        {renderHighlight()}
        
        <View style={styles.tutorialCard}>
          <View style={styles.header}>
            <Text style={styles.stepIndicator}>
              {tutorialStep + 1} of {tutorialSteps.length}
            </Text>
            <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>{currentStep.title}</Text>
          <Text style={styles.description}>{currentStep.description}</Text>

          <View style={styles.navigation}>
            <TouchableOpacity
              style={[styles.navButton, tutorialStep === 0 && styles.navButtonDisabled]}
              onPress={handlePrevious}
              disabled={tutorialStep === 0}
            >
              <Text style={[styles.navButtonText, tutorialStep === 0 && styles.navButtonTextDisabled]}>
                Previous
              </Text>
            </TouchableOpacity>

            <View style={styles.dots}>
              {tutorialSteps.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    index === tutorialStep && styles.activeDot,
                  ]}
                />
              ))}
            </View>

            <TouchableOpacity style={styles.navButton} onPress={handleNext}>
              <Text style={styles.navButtonText}>
                {tutorialStep === tutorialSteps.length - 1 ? 'Finish' : 'Next'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  highlight: {
    position: 'absolute',
    borderWidth: 3,
    borderColor: '#FFD700',
    borderRadius: 10,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
  },
  tutorialCard: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 25,
    minHeight: 200,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  stepIndicator: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  skipButton: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
  },
  skipText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 30,
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navButton: {
    backgroundColor: '#4c669f',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    minWidth: 80,
    alignItems: 'center',
  },
  navButtonDisabled: {
    backgroundColor: '#ccc',
  },
  navButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  navButtonTextDisabled: {
    color: '#999',
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ddd',
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#4c669f',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});

export default TutorialOverlay;
