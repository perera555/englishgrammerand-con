import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { lessons } from '../data/lessons';
import { colors, shared } from '../theme';

type Props = {
  completedLessons: number[];
  completedTopics: string[];
  onHome: () => void;
};

export default function ProfileScreen({ completedLessons, completedTopics, onHome }: Props) {
  const stats = [
    { value: completedLessons.length, label: 'Completed Categories' },
    { value: completedTopics.length, label: 'Completed Topics' },
    { value: lessons.length, label: 'Available Learning Categories' },
  ];

  return (
    <View style={shared.page}>
      <Text style={shared.pageTitle}>Student Profile 👤</Text>

      <View style={styles.profileCard}>
        <View style={styles.largeProfile}>
          <Text style={styles.largeProfileIcon}>👤</Text>
        </View>
        <Text style={styles.profileName}>English Learner</Text>
        <Text style={styles.profileDescription}>Your English learning journey starts here.</Text>
      </View>

      <Text style={shared.sectionTitle}>Learning Statistics</Text>

      {stats.map((s) => (
        <View key={s.label} style={styles.statCard}>
          <Text style={styles.statNumber}>{s.value}</Text>
          <Text style={styles.statLabel}>{s.label}</Text>
        </View>
      ))}

      <TouchableOpacity style={shared.primaryButton} onPress={onHome}>
        <Text style={shared.primaryButtonText}>Back to Home</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    backgroundColor: colors.card,
    padding: 25,
    borderRadius: 18,
    alignItems: 'center',
    marginTop: 25,
  },
  largeProfile: {
    width: 95,
    height: 95,
    borderRadius: 50,
    backgroundColor: colors.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  largeProfileIcon: {
    fontSize: 45,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.navy,
    marginTop: 15,
  },
  profileDescription: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 8,
    textAlign: 'center',
  },
  statCard: {
    backgroundColor: colors.card,
    padding: 22,
    borderRadius: 15,
    marginBottom: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.blue,
  },
  statLabel: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 5,
  },
});
