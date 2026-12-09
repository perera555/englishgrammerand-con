import { StyleSheet } from 'react-native';

/** Colours used across the app (unchanged from the original design). */
export const colors = {
  background: '#F7F8FC',
  card: '#FFFFFF',
  navy: '#172554',
  navyText: '#263452',
  heading: '#243250',
  primary: '#233E80',
  blue: '#4169D8',
  blueSoft: '#E8F0FF',
  muted: '#8993A4',
  body: '#596579',
  border: '#E4E8F0',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
};

/** Styles shared by several screens. */
export const shared = StyleSheet.create({
  page: {
    paddingTop: 55,
    paddingHorizontal: 20,
  },
  pageTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: colors.navy,
  },
  pageSubtitle: {
    fontSize: 14,
    color: colors.muted,
    marginTop: 10,
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: colors.navy,
    marginTop: 28,
    marginBottom: 15,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  arrow: {
    fontSize: 27,
    color: '#AAB3C4',
  },
});
