export type AccessibilityMode = 'normal' | 'blind' | 'deaf';

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  accessibilityMode: AccessibilityMode;
  language: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionResponse {
  questionId: string;
  difficultyLevel: 'easy' | 'medium' | 'hard';
  responseTime: number; // milliseconds
  accuracy: boolean; // correct / incorrect
  numberOfChanges: number; // number of times answer was changed before final submission
  timestamp: string;
}

export interface SessionSignals {
  anonymizedUserId: string;
  sessionId: string;
  averageResponseTime: number;
  responseTimeVariability: number; // standard deviation
  overallAccuracy: number;
  accuracyByDifficulty: {
    easy: number;
    medium: number;
    hard: number;
  };
  averageChangesPerQuestion: number;
  patterns?: Array<{
    patternType: string;
    description: string;
    severity: 'low' | 'medium' | 'high';
  }>;
}

export interface SessionData {
  id: string;
  profileId: string;
  gameType: 'emotion' | 'sound' | 'direction';
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  timestamp: string;
  responseTime: number[];
  difficulty: string;
  createdAt: string;
  // Enhanced data logging fields
  questionResponses?: QuestionResponse[]; // Detailed per-question metrics
  signals?: SessionSignals; // Signal observation data
}

export interface GameSettings {
  id: string;
  profileId: string;
  nvldEnabled: boolean;
  apdEnabled: boolean;
  lpdEnabled: boolean;
  dailySessionLimit: number;
  sessionDuration: number;
  updatedAt: string;
}

export interface ParentAuth {
  profileId: string;
  pin: string; // In production, this should be hashed
  createdAt: string;
}
