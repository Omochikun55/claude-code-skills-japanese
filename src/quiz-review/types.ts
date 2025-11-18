/**
 * Quiz Review Types
 * Type definitions for quiz quality review functionality
 */

export interface QuizQuestion {
  id: string | number;
  question: string;
  options: string[];
  correctAnswer: string | number;
  explanation: string;
  category?: string;
  difficulty?: string | number;
  tags?: string[];
}

export interface ReviewCriteria {
  explanationMinLength: number;
  explanationMaxLength: number;
  optionMaxLength: number;
  requireCategory: boolean;
  requireDifficulty: boolean;
  checkDuplicates: boolean;
  checkContentQuality: boolean;
}

export interface ReviewResult {
  questionId: string | number;
  score: number;
  passed: boolean;
  issues: ReviewIssue[];
  warnings: ReviewWarning[];
  statistics: QuestionStatistics;
}

export interface ReviewIssue {
  field: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  message: string;
  expectedValue?: any;
  actualValue?: any;
}

export interface ReviewWarning {
  field: string;
  message: string;
  suggestion?: string;
}

export interface QuestionStatistics {
  questionLength: number;
  explanationLength: number;
  optionLengths: number[];
  averageOptionLength: number;
  maxOptionLength: number;
  minOptionLength: number;
}

export interface BatchReviewResult {
  totalQuestions: number;
  passedQuestions: number;
  failedQuestions: number;
  averageScore: number;
  results: ReviewResult[];
  difficultyDistribution?: Record<string, number>;
  categoryDistribution?: Record<string, number>;
  summary: string;
}

export const DEFAULT_CRITERIA: ReviewCriteria = {
  explanationMinLength: 150,
  explanationMaxLength: 250,
  optionMaxLength: 30,
  requireCategory: true,
  requireDifficulty: true,
  checkDuplicates: true,
  checkContentQuality: true,
};
