import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { Lesson } from '../types';
import { colors, shared } from '../theme';

type Props = {
  item: Lesson;
  completed?: boolean;
  onPress: (lesson: Lesson) => void;
};

export default function LessonCard({ item, completed, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.lessonCard} activeOpacity={0.7} onPress={() => onPress(item)}>
      <View style={[styles.lessonIcon, { backgroundColor: item.color }]}>
        <Text style={styles.lessonEmoji}>{item.icon}</Text>
      </View>

      <View style={styles.lessonContent}>
        <Text style={styles.lessonTitle}>{item.title}</Text>
        <Text style={styles.lessonDescription}>{item.description}</Text>
        <Text style={styles.lessonCount}>
          {item.count}
          {completed ? '  ·  ✓ Completed' : ''}
        </Text>
      </View>

      <Text style={shared.arrow}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  lessonCard: {
    backgroundColor: colors.card,
    marginBottom: 12,
    padding: 15,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  lessonIcon: {
    width: 53,
    height: 53,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonEmoji: {
    fontSize: 25,
  },
  lessonContent: {
    flex: 1,
    marginLeft: 14,
  },
  lessonTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.heading,
  },
  lessonDescription: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 5,
  },
  lessonCount: {
    color: colors.blue,
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 7,
  },
});
