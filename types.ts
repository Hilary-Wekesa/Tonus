export enum Emotion {
  Neutral = 'neutral',
  Anger = 'anger',
  Joy = 'joy',
  Sadness = 'sad',
  Fear = 'fear',
  Disgust = 'disgust',
  Embarrassment = 'embarrassment',
  Anxiety = 'anxiety',
  Ennui = 'ennui',
  Envy = 'envy',
  Sarcasm = 'sarcasm',
  Burnout = 'burnout',
}

export interface UserState {
  name: string;
  points: number;
  streak: number;
  level: number;
  plantStage: number; // 0-5
  unlockedEmotions: Emotion[];
}

export interface TranscriptSegment {
  text: string;
  emotion: Emotion;
  timestamp: number;
}

export interface WeeklyTask {
  id: string;
  text: string;
  completed: boolean;
  category: 'exercise' | 'mindfulness' | 'gratitude' | 'joy';
}

export interface HistoryPoint {
  day: string;
  score: number; // Mental wealth score
  primaryEmotion: Emotion;
}

export const EMOTION_COLORS: Record<Emotion, string> = {
  [Emotion.Neutral]: '#9ca3af', // Gray
  [Emotion.Anger]: '#ef4444',   // Red
  [Emotion.Joy]: '#eab308',     // Yellow
  [Emotion.Sadness]: '#3b82f6', // Blue
  [Emotion.Fear]: '#a855f7',    // Purple
  [Emotion.Disgust]: '#22c55e', // Green
  [Emotion.Embarrassment]: '#ec4899', // Pink
  [Emotion.Anxiety]: '#f97316', // Orange
  [Emotion.Ennui]: '#6366f1',   // Indigo
  [Emotion.Envy]: '#2dd4bf',    // Aquamarine
  [Emotion.Sarcasm]: '#78350f', // Brown
  [Emotion.Burnout]: '#c2410c', // Deep Orange/Fire
};

// For Type checking SpeechRecognition which isn't standard yet
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
    webkitAudioContext: any;
  }
}