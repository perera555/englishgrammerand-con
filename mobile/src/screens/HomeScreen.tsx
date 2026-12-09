import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Header from '../components/Header';
import LessonCard from '../components/LessonCard';
import ProgressBar from '../components/ProgressBar';
import { lessons } from '../data/lessons';
import { colors, shared } from '../theme';
import type { Lesson, Tab } from '../types';

type Props = {
  completedLessons: number[];
  onNavigate: (tab: Tab) => void;
  onOpenLesson: (lesson: Lesson) => void;
};

export default function HomeScreen({ completedLessons, onNavigate, onOpenLesson }: Props) {
  const progress = (completedLessons.length / lessons.length) * 100;

  return (
    <View style={styles.page}>
      <Header onProfile={() => onNavigate('Profile')} />

      <View style={styles.banner}>
        <Text style={styles.bannerSmall}>YOUR ENGLISH JOURNEY</Text>
        <Text style={styles.bannerTitle}>Speak English{'\n'}with Confidence!</Text>
        <Text style={styles.bannerDescription}>Learn, practise and improve your English every day.</Text>
        <TouchableOpacity style={styles.startButton} onPress={() => onNavigate('Lessons')}>
          <Text style={styles.startButtonText}>Start Learning →</Text>
        </TouchableOpacity>
        <Text style={styles.bannerIcon}>🌍</Text>
      </View>

      <Text style={shared.sectionTitle}>Your Learning Progress</Text>

      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Completed Categories</Text>
          <Text style={styles.progressPercent}>{Math.round(progress)}%</Text>
        </View>
        <ProgressBar value={progress} />
        <Text style={styles.progressDescription}>
          {completedLessons.length} of {lessons.length} categories completed.
        </Text>
      </View>

      <Text style={shared.sectionTitle}>Explore Learning</Text>

      {lessons.map((item) => (
        <LessonCard key={item.id} item={item} completed={completedLessons.includes(item.id)} onPress={onOpenLesson} />
      ))}

      <View style={styles.quoteCard}>
        <Text style={styles.quoteIcon}>💡</Text>
        <Text style={styles.quoteTitle}>Daily Motivation</Text>
        <Text style={styles.quoteText}>The more you practise, the more confident you become.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 20,
  },
  banner: {
    padding: 24,
    borderRadius: 22,
    backgroundColor: colors.primary,
    overflow: 'hidden',
  },
  bannerSmall: {
    color: '#BFD0FF',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: 'bold',
    marginTop: 15,
    lineHeight: 37,
  },
  bannerDescription: {
    color: '#D7E1FF',
    fontSize: 13,
    marginTop: 10,
    lineHeight: 20,
    width: '85%',
  },
  startButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginTop: 20,
  },
  startButtonText: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: 13,
  },
  bannerIcon: {
    position: 'absolute',
    right: 12,
    top: 65,
    fontSize: 65,
    opacity: 0.3,
  },
  progressCard: {
    backgroundColor: colors.card,
    padding: 20,
    borderRadius: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.navyText,
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.blue,
  },
  progressDescription: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 12,
  },
  quoteCard: {
    marginTop: 15,
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#FFF3DC',
  },
  quoteIcon: {
    fontSize: 24,
  },
  quoteTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#7B5216',
    marginTop: 8,
  },
  quoteText: {
    fontSize: 13,
    color: '#886B3C',
    marginTop: 8,
    lineHeight: 21,
  },
});
