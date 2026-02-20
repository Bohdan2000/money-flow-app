import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { AccentOrange } from '@/constants/theme';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <ThemedView style={[styles.container, { paddingTop: Math.max(insets.top, 24) }]}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <MaterialIcons name="person" size={48} color={AccentOrange} />
        </View>
        <ThemedText type="title" style={styles.name}>
          {user?.name || 'Profile'}
        </ThemedText>
        {user?.email ? (
          <ThemedText style={styles.email}>{user.email}</ThemedText>
        ) : null}
      </View>

      <View style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Account
        </ThemedText>
        <View style={styles.card}>
          <View style={styles.row}>
            <ThemedText style={styles.label}>Name</ThemedText>
            <ThemedText type="defaultSemiBold" style={styles.value}>
              {user?.name || '—'}
            </ThemedText>
          </View>
          <View style={[styles.row, styles.rowBorder]}>
            <ThemedText style={styles.label}>Email</ThemedText>
            <ThemedText type="defaultSemiBold" style={styles.value} numberOfLines={1}>
              {user?.email || '—'}
            </ThemedText>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          title="Log out"
          variant="secondary"
          onPress={handleLogout}
          style={styles.logoutBtn}
        />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(232, 93, 46, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  name: {
    marginBottom: 4,
  },
  email: {
    fontSize: 15,
    opacity: 0.85,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 12,
    fontSize: 18,
  },
  card: {
    backgroundColor: 'rgba(0,0,0,0.04)',
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  rowBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.08)',
  },
  label: {
    fontSize: 15,
    opacity: 0.8,
  },
  value: {
    fontSize: 15,
    flex: 1,
    textAlign: 'right',
    marginLeft: 12,
  },
  footer: {
    marginTop: 'auto',
    paddingBottom: 32,
  },
  logoutBtn: {
    borderColor: AccentOrange,
  },
});
