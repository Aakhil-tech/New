/**
 * Signal Observation Utilities
 * 
 * IMPORTANT: This module observes attention-related response patterns.
 * It does NOT diagnose ADHD or any medical condition.
 * All outputs are labeled as "observation" not "diagnosis".
 */

export interface QuestionResponse {
  questionId: string;
  difficultyLevel: 'easy' | 'medium' | 'hard';
  responseTime: number; // milliseconds
  accuracy: boolean; // correct / incorrect
  numberOfChanges: number; // number of times answer was changed before final submission
  timestamp: Date;
}

export interface SessionSignals {
  anonymizedUserId: string;
  sessionId: string;
  responses: QuestionResponse[];
  averageResponseTime: number;
  responseTimeVariability: number; // standard deviation
  overallAccuracy: number;
  accuracyByDifficulty: {
    easy: number;
    medium: number;
    hard: number;
  };
  averageChangesPerQuestion: number;
}

export interface PatternObservation {
  patternType: 'fast_inaccurate' | 'high_variability' | 'accuracy_drop' | 'high_changes';
  description: string;
  severity: 'low' | 'medium' | 'high';
}

/**
 * Calculate session-level statistics from question responses
 */
export function calculateSessionSignals(
  anonymizedUserId: string,
  sessionId: string,
  responses: QuestionResponse[]
): SessionSignals {
  if (responses.length === 0) {
    throw new Error('Cannot calculate signals from empty responses');
  }

  // Calculate average response time
  const avgResponseTime = responses.reduce((sum, r) => sum + r.responseTime, 0) / responses.length;

  // Calculate response time variability (standard deviation)
  const variance = responses.reduce((sum, r) => {
    const diff = r.responseTime - avgResponseTime;
    return sum + (diff * diff);
  }, 0) / responses.length;
  const responseTimeVariability = Math.sqrt(variance);

  // Calculate overall accuracy
  const correctCount = responses.filter(r => r.accuracy).length;
  const overallAccuracy = (correctCount / responses.length) * 100;

  // Calculate accuracy by difficulty level
  const accuracyByDifficulty = {
    easy: calculateAccuracyByDifficulty(responses, 'easy'),
    medium: calculateAccuracyByDifficulty(responses, 'medium'),
    hard: calculateAccuracyByDifficulty(responses, 'hard'),
  };

  // Calculate average number of changes per question
  const averageChangesPerQuestion = responses.reduce((sum, r) => sum + r.numberOfChanges, 0) / responses.length;

  return {
    anonymizedUserId,
    sessionId,
    responses,
    averageResponseTime: Math.round(avgResponseTime),
    responseTimeVariability: Math.round(responseTimeVariability),
    overallAccuracy: Math.round(overallAccuracy * 100) / 100,
    accuracyByDifficulty,
    averageChangesPerQuestion: Math.round(averageChangesPerQuestion * 100) / 100,
  };
}

/**
 * Calculate accuracy for a specific difficulty level
 */
function calculateAccuracyByDifficulty(
  responses: QuestionResponse[],
  difficulty: 'easy' | 'medium' | 'hard'
): number {
  const difficultyResponses = responses.filter(r => r.difficultyLevel === difficulty);
  if (difficultyResponses.length === 0) return 0;
  
  const correctCount = difficultyResponses.filter(r => r.accuracy).length;
  return Math.round((correctCount / difficultyResponses.length) * 100 * 100) / 100;
}

/**
 * Detect attention-related response patterns
 * 
 * IMPORTANT: These patterns are OBSERVATIONS, not diagnoses.
 * They indicate potential attention-related response characteristics.
 */
export function detectPatterns(signals: SessionSignals): PatternObservation[] {
  const patterns: PatternObservation[] = [];

  // Pattern 1: Very fast but inaccurate responses
  // Indicates possible impulsivity in responding
  const fastThreshold = signals.averageResponseTime < 2000; // Less than 2 seconds
  const lowAccuracyThreshold = signals.overallAccuracy < 60;
  if (fastThreshold && lowAccuracyThreshold) {
    patterns.push({
      patternType: 'fast_inaccurate',
      description: 'Attention-related response pattern observed: Fast response times with lower accuracy',
      severity: signals.overallAccuracy < 40 ? 'high' : signals.overallAccuracy < 50 ? 'medium' : 'low',
    });
  }

  // Pattern 2: High inconsistency in response timing
  // Indicates possible attention variability
  const variabilityThreshold = signals.responseTimeVariability > signals.averageResponseTime * 0.8;
  if (variabilityThreshold && signals.responses.length >= 5) {
    patterns.push({
      patternType: 'high_variability',
      description: 'Attention-related response pattern observed: High variability in response timing',
      severity: signals.responseTimeVariability > signals.averageResponseTime ? 'high' : 'medium',
    });
  }

  // Pattern 3: Accuracy collapsing on sustained tasks (harder questions)
  // Indicates possible attention fatigue
  const accuracyDrop = signals.accuracyByDifficulty.easy - signals.accuracyByDifficulty.hard;
  if (accuracyDrop > 30 && signals.responses.filter(r => r.difficultyLevel === 'hard').length >= 3) {
    patterns.push({
      patternType: 'accuracy_drop',
      description: 'Attention-related response pattern observed: Accuracy decreases significantly as difficulty increases',
      severity: accuracyDrop > 50 ? 'high' : accuracyDrop > 40 ? 'medium' : 'low',
    });
  }

  // Pattern 4: High number of changes before final answer
  // Indicates possible difficulty maintaining focus on decision
  if (signals.averageChangesPerQuestion > 2 && signals.responses.length >= 5) {
    patterns.push({
      patternType: 'high_changes',
      description: 'Attention-related response pattern observed: Frequent changes in answers before final submission',
      severity: signals.averageChangesPerQuestion > 3 ? 'high' : 'medium',
    });
  }

  return patterns;
}

/**
 * Generate a summary report of observed patterns
 * 
 * IMPORTANT: This is an observation report, not a diagnostic report.
 */
export function generateObservationReport(signals: SessionSignals, patterns: PatternObservation[]): string {
  const reportParts: string[] = [];

  reportParts.push('Session Response Pattern Summary');
  reportParts.push('='.repeat(50));
  reportParts.push(`Average Response Time: ${signals.averageResponseTime}ms`);
  reportParts.push(`Response Time Variability: ${signals.responseTimeVariability}ms`);
  reportParts.push(`Overall Accuracy: ${signals.overallAccuracy}%`);
  reportParts.push(`Accuracy by Difficulty: Easy ${signals.accuracyByDifficulty.easy}%, Medium ${signals.accuracyByDifficulty.medium}%, Hard ${signals.accuracyByDifficulty.hard}%`);
  reportParts.push(`Average Changes per Question: ${signals.averageChangesPerQuestion}`);

  if (patterns.length > 0) {
    reportParts.push('');
    reportParts.push('Observed Patterns:');
    patterns.forEach((pattern, index) => {
      reportParts.push(`${index + 1}. ${pattern.description} (${pattern.severity} severity)`);
    });
  } else {
    reportParts.push('');
    reportParts.push('No specific attention-related patterns observed in this session.');
  }

  reportParts.push('');
  reportParts.push('Note: These are behavioral observations, not medical diagnoses.');

  return reportParts.join('\n');
}