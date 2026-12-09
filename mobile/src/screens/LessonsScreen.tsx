import { Text, View } from 'react-native';
import LessonCard from '../components/LessonCard';
import { lessons } from '../data/lessons';
import { shared } from '../theme';
import type { Lesson } from '../types';

type Props = {
  completedLessons: number[];
  onOpenLesson: (lesson: Lesson) => void;
};

export default function LessonsScreen({ completedLessons, onOpenLesson }: Props) {
  return (
    <View style={shared.page}>
      <Text style={shared.pageTitle}>Learning Centre 📚</Text>
      <Text style={shared.pageSubtitle}>Select a subject to start learning.</Text>

      {lessons.map((item) => (
        <LessonCard key={item.id} item={item} completed={completedLessons.includes(item.id)} onPress={onOpenLesson} />
      ))}
    </View>
  );
}
