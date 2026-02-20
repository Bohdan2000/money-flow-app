import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/auth-context';
import { getMoneyFlows, type MoneyFlow } from '@/lib/api';
import { AccentOrange } from '@/constants/theme';

export default function FlowsScreen() {
  const insets = useSafeAreaInsets();
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [flows, setFlows] = useState<MoneyFlow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFlows = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const list = await getMoneyFlows();
      setFlows(list);
    } catch {
      setFlows([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchFlows();
  }, [fetchFlows]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchFlows();
  }, [fetchFlows]);

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
        <ThemedText type="title" style={styles.title}>
          Money Flow
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          Create a flow (e.g. budget, investments) then add categories and transactions.
        </ThemedText>
      </View>

      {loading ? (
        <ThemedText style={styles.placeholder}>Loading…</ThemedText>
      ) : flows.length === 0 ? (
        <View style={styles.empty}>
          <ThemedText style={styles.emptyText}>No money flows yet</ThemedText>
          <ThemedText style={styles.emptySubtext}>
            Create one to start tracking income and expenses.
          </ThemedText>
        </View>
      ) : (
        <FlatList
          data={flows}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push(`/money-flow/${item._id}`)}
              activeOpacity={0.8}
            >
              <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
                {item.name}
              </ThemedText>
              {item.description ? (
                <ThemedText style={styles.cardDesc} numberOfLines={2}>
                  {item.description}
                </ThemedText>
              ) : null}
            </TouchableOpacity>
          )}
        />
      )}

      <TouchableOpacity
        style={[styles.fab, { bottom: 24 + insets.bottom }]}
        onPress={() => router.push('/create-money-flow')}
        activeOpacity={0.9}
      >
        <ThemedText style={styles.fabText}>+</ThemedText>
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12 },
  title: { marginBottom: 4 },
  subtitle: { opacity: 0.8, fontSize: 14, marginBottom: 8 },
  list: { paddingHorizontal: 20, paddingBottom: 120 },
  placeholder: { padding: 20 },
  empty: { flex: 1, padding: 20, justifyContent: 'center' },
  emptyText: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  emptySubtext: { opacity: 0.8 },
  card: {
    backgroundColor: 'rgba(232, 93, 46, 0.12)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: AccentOrange,
  },
  cardTitle: { fontSize: 17, marginBottom: 4 },
  cardDesc: { fontSize: 14, opacity: 0.85 },
  fab: {
    position: 'absolute',
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: AccentOrange,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  fabText: { color: '#fff', fontSize: 28, fontWeight: '300', lineHeight: 32 },
});
