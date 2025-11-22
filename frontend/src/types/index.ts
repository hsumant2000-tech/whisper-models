export interface Question {
  id: string;
  text: string;
  timeLimit: number;
  author: string;
}

export interface InterviewConfig {
  id: string;
  questions: Question[];
  createdAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
}

export interface InterviewSession {
  configId: string;
  profile: UserProfile;
  currentQuestionIndex: number;
  answers: Record<string, string>;
}
