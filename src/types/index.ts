export type VoiceState = "idle" | "listening" | "speaking" | "processing";

export type CaseDifficulty = "beginner" | "intermediate" | "advanced";
export type CaseType =
  | "profitability"
  | "market-entry"
  | "m&a"
  | "pricing"
  | "growth"
  | "operations";
export type Company =
  | "McKinsey"
  | "BCG"
  | "Bain"
  | "Deloitte"
  | "L.E.K."
  | "Dalberg"
  | "Oliver Wyman"
  | "Kearney";

export interface Case {
  id: string;
  title: string;
  company: Company;
  type: CaseType;
  difficulty: CaseDifficulty;
  industry: string;
  estimatedMinutes: number;
  description: string;
  exhibitCount: number;
  attempts: number;
  lastAttemptDate?: string;
  aiInstructions?: string;
}

export type SessionStatus = "active" | "synthesizing" | "completed";

export interface Session {
  id: string;
  caseId: string;
  userId: string;
  status: SessionStatus;
  startedAt: string;
  completedAt?: string;
  durationSeconds: number;
  transcript: TranscriptEntry[];
}

export interface TranscriptEntry {
  id: string;
  role: "interviewer" | "candidate";
  content: string;
  timestamp: number;
  annotation?: {
    type: "insight" | "correction" | "strength";
    text: string;
  };
}

export interface Feedback {
  id: string;
  sessionId: string;
  caseId: string;
  attemptNumber: number;
  attemptDate: string;
  overallScore: number;
  dimensions: FeedbackDimension[];
  executiveSummary: string;
  strengths: string[];
  improvements: string[];
  nextSteps: string[];
}

export interface FeedbackDimension {
  name: string;
  score: number;
  comment: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  plan: "free" | "pro";
  sessionsCompleted: number;
}
