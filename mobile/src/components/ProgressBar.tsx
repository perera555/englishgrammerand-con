import { StyleSheet, View } from 'react-native';
import { colors } from '../theme';

/** Horizontal progress bar; `value` is 0–100. */
export default function ProgressBar({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <View style={styles.background} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: pct }}>
      <View style={[styles.fill, { width: `${pct}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    height: 9,
    backgroundColor: '#E9EDFA',
    borderRadius: 10,
    marginTop: 15,
    overflow: 'hidden',
  },
  fill: {
    height: 9,
    backgroundColor: colors.blue,
    borderRadius: 10,
  },
});
