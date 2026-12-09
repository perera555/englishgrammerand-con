import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../theme';

export default function Header({ onProfile }: { onProfile: () => void }) {
  return (
    <View style={styles.header}>
      <View>
        <Text style={styles.greeting}>WELCOME BACK 👋</Text>
        <Text style={styles.username}>Let's learn English!</Text>
      </View>

      <TouchableOpacity style={styles.profile} onPress={onProfile} accessibilityLabel="Open profile">
        <Text style={styles.profileText}>👤</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 55,
    paddingBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 11,
    fontWeight: 'bold',
    color: colors.muted,
    letterSpacing: 1.5,
  },
  username: {
    fontSize: 23,
    fontWeight: 'bold',
    color: colors.navy,
    marginTop: 5,
  },
  profile: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: '#E5ECFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    fontSize: 23,
  },
});
