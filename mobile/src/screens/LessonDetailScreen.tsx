import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import BackButton from '../components/BackButton';
import { topics } from '../data/lessons';
import { colors, shared } from '../theme';
import type { Lesson } from '../types';

type Props = {
  lesson: Lesson;
  selectedTopic: string | null;
  completedTopics: string[];
  categoryCompleted: boolean;
  onBack: () => void;
  onSelectTopic: (topic: string) => void;
  onCompleteTopic: () => void;
  onCompleteCategory: () => void;
};

export default function LessonDetailScreen({
  lesson,
  selectedTopic,
  completedTopics,
  categoryCompleted,
  onBack,
  onSelectTopic,
  onCompleteTopic,
  onCompleteCategory,
}: Props) {
  if (selectedTopic) {
    const done = completedTopics.includes(selectedTopic);
    return (
      <View style={shared.page}>
        <BackButton onPress={onBack} />
        <Text style={styles.detailTitle}>{selectedTopic}</Text>

        <View style={styles.contentCard}>
          <Text style={styles.topicHeading}>Lesson Introduction</Text>
          <Text style={styles.topicDescription}>
            Welcome to this English lesson.{'\n\n'}Learn the topic carefully, read the examples and practise creating your
            own sentences.
          </Text>

          <Text style={styles.topicHeading}>Examples</Text>
          <Text style={styles.exampleText}>I learn English every day.</Text>
          <Text style={styles.exampleText}>She speaks English confidently.</Text>
          <Text style={styles.exampleText}>We practise English together.</Text>

          <TouchableOpacity style={shared.primaryButton} onPress={onCompleteTopic}>
            <Text style={shared.primaryButtonText}>{done ? '✓ Topic Completed' : 'Mark Topic Completed ✓'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const list = topics[lesson.id] ?? [];

  return (
    <View style={shared.page}>
      <BackButton onPress={onBack} />

      <View style={[styles.detailIcon, { backgroundColor: lesson.color }]}>
        <Text style={styles.detailEmoji}>{lesson.icon}</Text>
      </View>
      <Text style={styles.detailTitle}>{lesson.title}</Text>
      <Text style={styles.detailDescription}>{lesson.description}</Text>

      <Text style={shared.sectionTitle}>Available Topics</Text>

      {list.map((topic, index) => {
        const done = completedTopics.includes(topic);
        return (
          <TouchableOpacity key={topic} style={styles.topicCard} onPress={() => onSelectTopic(topic)}>
            <View style={[styles.topicNumber, done && styles.topicNumberDone]}>
              <Text style={[styles.topicNumberText, done && styles.topicNumberTextDone]}>{done ? '✓' : index + 1}</Text>
            </View>
            <Text style={styles.topicText}>{topic}</Text>
            <Text style={shared.arrow}>›</Text>
          </TouchableOpacity>
        );
      })}

      <TouchableOpacity style={shared.primaryButton} onPress={onCompleteCategory}>
        <Text style={shared.primaryButtonText}>
          {categoryCompleted ? '✓ Category Completed' : 'Mark Category Completed'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  detailIcon: {
    width: 95,
    height: 95,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  detailEmoji: {
    fontSize: 48,
  },
  detailTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: colors.navy,
    textAlign: 'center',
    marginTop: 20,
  },
  detailDescription: {
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 10,
  },
  topicCard: {
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 13,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  topicNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topicNumberDone: {
    backgroundColor: colors.successSoft,
  },
  topicNumberText: {
    color: colors.blue,
    fontWeight: 'bold',
  },
  topicNumberTextDone: {
    color: colors.success,
  },
  topicText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    fontWeight: '600',
    color: colors.navyText,
  },
  contentCard: {
    backgroundColor: colors.card,
    padding: 20,
    borderRadius: 16,
    marginTop: 25,
  },
  topicHeading: {
    fontSize: 17,
    fontWeight: 'bold',
    color: colors.navy,
    marginTop: 15,
    marginBottom: 10,
  },
  topicDescription: {
    color: colors.body,
    fontSize: 14,
    lineHeight: 23,
  },
  exampleText: {
    backgroundColor: '#F0F5FF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    color: colors.navyText,
    fontSize: 14,
  },
});
