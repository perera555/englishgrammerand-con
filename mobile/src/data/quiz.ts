import type { QuizQuestion } from '../types';

export const quizQuestions: QuizQuestion[] = [
  {
    question: 'Choose the correct sentence.',
    answers: ['He go to school.', 'He goes to school.', 'He going to school.', 'He gone to school.'],
    correct: 1,
    explanation: 'We use goes with he, she and it in the present simple tense.',
  },
  {
    question: 'Choose the correct article.',
    answers: ['I have a apple.', 'I have an apple.', 'I have the apple an.', 'I have apple a.'],
    correct: 1,
    explanation: 'We use an before a vowel sound.',
  },
  {
    question: 'What is the past tense of GO?',
    answers: ['Goed', 'Going', 'Went', 'Goes'],
    correct: 2,
    explanation: 'Went is the past tense of go.',
  },
];
