export type Tab = 'Home' | 'Lessons' | 'Practice' | 'Profile';

export type Lesson = {
  id: number;
  icon: string;
  title: string;
  description: string;
  color: string;
  count: string;
};

export type QuizQuestion = {
  question: string;
  answers: string[];
  correct: number;
  explanation: string;
};
