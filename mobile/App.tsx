import { useEffect, useRef, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import BottomNav from './src/components/BottomNav';
import HomeScreen from './src/screens/HomeScreen';
import LessonsScreen from './src/screens/LessonsScreen';
import LessonDetailScreen from './src/screens/LessonDetailScreen';
import PracticeScreen from './src/screens/PracticeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { useQuiz } from './src/useQuiz';
import { colors } from './src/theme';
import type { Lesson, Tab } from './src/types';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('Home');
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);
  const [completedTopics, setCompletedTopics] = useState<string[]>([]);
  const quiz = useQuiz();
  const scrollRef = useRef<ScrollViewInstance>(null);

  // Start every new screen at the top
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [activeTab, selectedLesson, selectedTopic]);

  const navigate = (tab: Tab) => {
    setActiveTab(tab);
    setSelectedLesson(null);
    setSelectedTopic(null);
  };

  const openLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setSelectedTopic(null);
  };

  const goBack = () => {
    if (selectedTopic) setSelectedTopic(null);
    else setSelectedLesson(null);
  };

  // Android back button: go back inside the app instead of closing it
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (selectedLesson) {
        goBack();
        return true;
      }
      if (activeTab !== 'Home') {
        navigate('Home');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  });

  const completeCategory = () => {
    if (!selectedLesson) return;
    const id = selectedLesson.id;
    setCompletedLessons((old) => (old.includes(id) ? old : [...old, id]));
  };

  const completeTopic = () => {
    if (!selectedTopic) return;
    const topic = selectedTopic;
    setCompletedTopics((old) => (old.includes(topic) ? old : [...old, topic]));
    setSelectedTopic(null);
  };

  const renderScreen = () => {
    if (selectedLesson) {
      return (
        <LessonDetailScreen
          lesson={selectedLesson}
          selectedTopic={selectedTopic}
          completedTopics={completedTopics}
          categoryCompleted={completedLessons.includes(selectedLesson.id)}
          onBack={goBack}
          onSelectTopic={setSelectedTopic}
          onCompleteTopic={completeTopic}
          onCompleteCategory={completeCategory}
        />
      );
    }
    switch (activeTab) {
      case 'Home':
        return <HomeScreen completedLessons={completedLessons} onNavigate={navigate} onOpenLesson={openLesson} />;
      case 'Lessons':
        return <LessonsScreen completedLessons={completedLessons} onOpenLesson={openLesson} />;
      case 'Practice':
        return <PracticeScreen quiz={quiz} />;
      case 'Profile':
        return (
          <ProfileScreen
            completedLessons={completedLessons}
            completedTopics={completedTopics}
            onHome={() => navigate('Home')}
          />
        );
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {renderScreen()}
      </ScrollView>

      {!selectedLesson && <BottomNav active={activeTab} onChange={navigate} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },
});
