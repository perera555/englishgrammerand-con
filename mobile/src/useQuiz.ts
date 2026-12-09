import { useState } from 'react';
import { quizQuestions } from './data/quiz';

/** Quiz state, kept in App so it survives switching tabs. */
export function useQuiz() {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const answer = (index: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(index);
    if (index === quizQuestions[questionIndex].correct) setScore((s) => s + 1);
  };

  const next = () => {
    if (questionIndex < quizQuestions.length - 1) {
      setQuestionIndex((i) => i + 1);
      setSelectedAnswer(null);
    } else {
      setFinished(true);
    }
  };

  const restart = () => {
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setFinished(false);
  };

  return { questionIndex, selectedAnswer, score, finished, answer, next, restart };
}

export type QuizState = ReturnType<typeof useQuiz>;
