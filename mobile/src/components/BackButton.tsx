import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colors } from '../theme';

export default function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.backButton} onPress={onPress} accessibilityRole="button">
      <Text style={styles.backText}>← Back</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: colors.blueSoft,
    borderRadius: 10,
    marginBottom: 25,
  },
  backText: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: 14,
  },
});
