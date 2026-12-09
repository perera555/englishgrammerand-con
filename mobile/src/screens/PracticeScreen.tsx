import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { quizQuestions } from '../data/quiz';
import { colors, shared } from '../theme';
import type { QuizState } from '../useQuiz';

export default function PracticeScreen({ quiz }: { quiz: QuizState }) {
  const { questionIndex, selectedAnswer, score, finished, answer, next, restart } = quiz;
  const question = quizQuestions[questionIndex];
  const isLast = questionIndex === quizQuestions.length - 1;

  return (
    <View style={shared.page}>
      <Text style={shared.pageTitle}>English Practice 🎯</Text>
      <Text style={shared.pageSubtitle}>Test your English grammar knowledge.</Text>

      {finished ? (
        <View style={styles.quizCard}>
          <Text style={styles.resultEmoji}>🏆</Text>
          <Text style={styles.resultTitle}>Quiz Completed!</Text>
          <Text style={styles.resultScore}>
            Your Score: {score}/{quizQuestions.length}
          </Text>
          <TouchableOpacity style={shared.primaryButton} onPress={restart}>
            <Text style={shared.primaryButtonText}>Restart Quiz</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.quizCard}>
          <Text style={styles.quizLabel}>
            QUESTION {questionIndex + 1} OF {quizQuestions.length}
          </Text>
          <Text style={styles.question}>{question.question}</Text>

          {question.answers.map((text, index) => {
            const isCorrect = index === question.correct;
            const isSelected = index === selectedAnswer;
            const answered = selectedAnswer !== null;
            return (
              <TouchableOpacity
                key={text}
                disabled={answered}
                style={[
                  styles.answerButton,
                  answered && isCorrect ? styles.correctAnswer : isSelected ? styles.wrongAnswer : null,
                ]}
                onPress={() => answer(index)}
              >
                <Text style={styles.answerText}>
                  {String.fromCharCode(65 + index)}. {text}
                </Text>
              </TouchableOpacity>
            );
          })}

          {selectedAnswer !== null && (
            <>
              <Text
                style={[
                  styles.feedback,
                  { color: selectedAnswer === question.correct ? colors.success : colors.danger },
                ]}
              >
                {selectedAnswer === question.correct
                  ? 'Correct! Excellent work! 🎉'
                  : 'Incorrect. See the correct answer above.'}
              </Text>
              <Text style={styles.explanation}>{question.explanation}</Text>
              <TouchableOpacity style={shared.primaryButton} onPress={next}>
                <Text style={shared.primaryButtonText}>{isLast ? 'See Results' : 'Next Question →'}</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  quizCard: {
    backgroundColor: colors.card,
    padding: 20,
    borderRadius: 18,
  },
  quizLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: colors.blue,
    letterSpacing: 1,
  },
  question: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.navy,
    marginTop: 20,
    marginBottom: 20,
  },
  answerButton: {
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    marginBottom: 12,
  },
  correctAnswer: {
    borderColor: colors.success,
    backgroundColor: colors.successSoft,
  },
  wrongAnswer: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
  },
  answerText: {
    fontSize: 14,
    color: colors.navyText,
  },
  feedback: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 12,
  },
  explanation: {
    fontSize: 13,
    color: colors.body,
    marginTop: 10,
    lineHeight: 21,
  },
  resultEmoji: {
    fontSize: 55,
    textAlign: 'center',
  },
  resultTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    textAlign: 'center',
    color: colors.navy,
    marginTop: 15,
  },
  resultScore: {
    fontSize: 19,
    fontWeight: 'bold',
    color: colors.blue,
    textAlign: 'center',
    marginTop: 15,
  },
});
