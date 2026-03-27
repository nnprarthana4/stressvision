// Emotion + Stress configuration constants

export const EMOTIONS = {
  happy: {
    label: 'Happy',
    emoji: '😊',
    color: '#ffe259',
    stress: 'Low Stress',
    stressVal: 15,
    gravity: 0.0005,
    msg: 'You seem calm 😊 Keep smiling!',
    msgLevel: 'low',
    bodyClass: 'emotion-happy',
  },
  neutral: {
    label: 'Neutral',
    emoji: '😐',
    color: '#4f8ef7',
    stress: 'Medium Stress',
    stressVal: 45,
    gravity: 0.001,
    msg: 'Neutral vibes detected 😐 Stay focused.',
    msgLevel: 'medium',
    bodyClass: 'emotion-neutral',
  },
  sad: {
    label: 'Sad',
    emoji: '😢',
    color: '#5577ff',
    stress: 'High Stress',
    stressVal: 70,
    gravity: 0.0018,
    msg: 'Stress level increasing 😰 Take a deep breath.',
    msgLevel: 'high',
    bodyClass: 'emotion-sad',
  },
  anxious: {
    label: 'Anxious',
    emoji: '😰',
    color: '#9b59f5',
    stress: 'High Stress',
    stressVal: 75,
    gravity: 0.002,
    msg: 'High stress detected 😣 Try to relax.',
    msgLevel: 'high',
    bodyClass: 'emotion-anxious',
  },
  angry: {
    label: 'Angry',
    emoji: '😠',
    color: '#ff4757',
    stress: 'Very High Stress',
    stressVal: 95,
    gravity: 0.004,
    msg: '⚠️ Very high stress! Please take a break.',
    msgLevel: 'high',
    bodyClass: 'emotion-angry',
  },
};

export const STRESS_COLORS = {
  'Low Stress':       '#39ff7e',
  'Medium Stress':    '#ffe259',
  'High Stress':      '#ff9f43',
  'Very High Stress': '#ff4757',
};

export const EMOTION_KEYS = Object.keys(EMOTIONS);
