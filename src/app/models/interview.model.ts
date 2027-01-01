export const INTERVIEW_TOPICS = [
  'C# / .NET',
  'SOLID / DDD / TDD',
  'Architecture',
  'Azure / DevOps',
  'Messaging / Reactive',
  'SQL / EF Core'
] as const;

export type InterviewTopic = (typeof INTERVIEW_TOPICS)[number];
export type InterviewMode = 'complete' | 'deep-dive' | 'live-coding' | 'system-design' | 'tech-lead';
export type InterviewDifficulty = 'Intermédiaire' | 'Senior' | 'Expert';
export type InterviewQuestionMode = 'general' | 'live-coding' | 'system-design' | 'tech-lead';

export interface InterviewConfiguration {
  position: string;
  difficulty: InterviewDifficulty;
  durationMinutes: number;
  mode: InterviewMode;
  topics: InterviewTopic[];
  questionCount: number;
}

export interface InterviewQuestion {
  id: string;
  topic: InterviewTopic;
  technology: string;
  difficulty: InterviewDifficulty;
  mode: InterviewQuestionMode;
  question: string;
  context: string;
  expectedAnswer: string;
  keywords: string[];
  followUpQuestion: string;
}

export interface InterviewEvaluation {
  questionId: string;
  topic: InterviewTopic;
  question: string;
  answer: string;
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  expectedAnswer: string;
  followUpQuestion: string;
}

export interface ActiveInterview {
  configuration: InterviewConfiguration;
  questions: InterviewQuestion[];
  currentIndex: number;
  secondsRemaining: number;
  answers: InterviewEvaluation[];
  phase: 'question' | 'feedback';
  currentAnswer: string;
  startedAt: string;
}

export interface CompletedInterview {
  completedAt: string;
  position: string;
  mode: InterviewMode;
  topics: InterviewTopic[];
  questionCount: number;
  score: number;
  answers: InterviewEvaluation[];
}
