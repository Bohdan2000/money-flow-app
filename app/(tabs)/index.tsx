import { useRouter } from 'expo-router';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/contexts/auth-context';
import { AccentOrange, Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const { user } = useAuth();
  const router = useRouter();
  const iconColor = Colors[colorScheme ?? 'light'].text;

  return (
    <ThemedView style={[styles.container, { paddingTop: Math.max(insets.top, 24) }]}>
      <View style={styles.headerRow}>
        <View style={styles.headerSpacer} />
        <TouchableOpacity
          style={styles.profileIconBtn}
          onPress={() => router.push('/(tabs)/profile')}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <IconSymbol name="person.fill" size={26} color={iconColor} />
        </TouchableOpacity>
      </View>
      <View style={styles.card}>
        <ThemedText style={styles.cardTitle}>Money Flow</ThemedText>
        <ThemedText style={styles.cardSubtitle}>
          {user?.name ? `Hello, ${user.name}` : user?.email ?? 'Welcome'}
        </ThemedText>
        <ThemedText style={styles.cardHint}>
          Use the Flows tab to create a budget or investment flow, then add categories and transactions.
        </ThemedText>
      </View>
      <TouchableOpacity
        style={styles.cta}
        onPress={() => router.push('/(tabs)/flows')}
      >
        <ThemedText style={styles.ctaText}>Go to Money flows</ThemedText>
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerSpacer: { flex: 1 },
  profileIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
  card: {
    backgroundColor: AccentOrange,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  cardSubtitle: {
    color: 'rgba(255,255,255,0.95)',
    fontSize: 16,
    marginBottom: 12,
  },
  cardHint: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    lineHeight: 20,
  },
  cta: {
    backgroundColor: 'rgba(232, 93, 46, 0.15)',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: AccentOrange,
  },
  ctaText: {
    color: AccentOrange,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
