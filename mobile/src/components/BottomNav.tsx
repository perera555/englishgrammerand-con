import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { Tab } from '../types';
import { colors } from '../theme';

const TABS: { name: Tab; icon: string }[] = [
  { name: 'Home', icon: '🏠' },
  { name: 'Lessons', icon: '📚' },
  { name: 'Practice', icon: '🎯' },
  { name: 'Profile', icon: '👤' },
];

export default function BottomNav({ active, onChange }: { active: Tab; onChange: (tab: Tab) => void }) {
  return (
    <View style={styles.bottomNavigation}>
      {TABS.map((tab) => (
        <TouchableOpacity
          key={tab.name}
          style={styles.navItem}
          onPress={() => onChange(tab.name)}
          accessibilityRole="tab"
          accessibilityState={{ selected: active === tab.name }}
        >
          <Text style={styles.navIcon}>{tab.icon}</Text>
          <Text style={[styles.navText, active === tab.name && styles.activeNavText]}>{tab.name}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNavigation: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    paddingVertical: 12,
    paddingBottom: 20,
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#EEF0F5',
  },
  navItem: {
    alignItems: 'center',
    minWidth: 65,
  },
  navIcon: {
    fontSize: 21,
  },
  navText: {
    fontSize: 10,
    color: '#929BAD',
    marginTop: 5,
  },
  activeNavText: {
    color: colors.blue,
    fontWeight: 'bold',
  },
});
