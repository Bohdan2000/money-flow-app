import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  View,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/auth-context';
import {
  deleteCategory,
  deleteMoneyFlow,
  getCategories,
  getMoneyFlows,
  type Category,
  type MoneyFlow,
} from '@/lib/api';
import { AccentOrange } from '@/constants/theme';

const TYPE_LABELS: Record<string, string> = {
  income: 'Income',
  expense: 'Expense',
  investment: 'Investment',
};

/** Show category icon (emoji or first letter of icon name) */
function CategoryIcon({ icon }: { icon?: string }) {
  if (!icon || !icon.trim()) {
    return <View style={styles.categoryIconPlaceholder} />;
  }
  const s = icon.trim();
  const display = s.length <= 4 ? s : s.slice(0, 1).toUpperCase();
  return (
    <View style={styles.categoryIconWrap}>
      <ThemedText style={styles.categoryIconText} numberOfLines={1}>
        {display}
      </ThemedText>
    </View>
  );
}

export default function MoneyFlowDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [flow, setFlow] = useState<MoneyFlow | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    if (!isAuthenticated || !id) return;
    try {
      const [flowList, catList] = await Promise.all([
        getMoneyFlows(),
        getCategories(id),
      ]);
      const found = flowList.find((f) => f._id === id) ?? null;
      setFlow(found);
      setCategories(catList);
    } catch {
      setFlow(null);
      setCategories([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAuthenticated, id]);

  // Reload when screen gains focus (e.g. after add or edit category)
  useFocusEffect(
    useCallback(() => {
      if (id && isAuthenticated) {
        setLoading(true);
        fetchData();
      }
    }, [id, isAuthenticated, fetchData])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, [fetchData]);

  const handleDeleteCategory = useCallback((category: Category) => {
    Alert.alert(
      'Delete category',
      `Remove "${category.name}"? Transactions in this category will keep their data but the category will be deleted.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCategory(category._id);
              setCategories((prev) => prev.filter((c) => c._id !== category._id));
            } catch {
              Alert.alert('Error', 'Could not delete category.');
            }
          },
        },
      ]
    );
  }, []);

  const handleFlowActions = useCallback(() => {
    Alert.alert(flow?.name ?? 'Money flow', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Edit',
        onPress: () => router.push(`/money-flow/${id}/edit`),
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          Alert.alert(
            'Delete money flow',
            `Delete "${flow?.name}"? All categories and transactions in this flow will be removed.`,
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                  if (!id) return;
                  try {
                    await deleteMoneyFlow(id);
                    router.replace('/(tabs)/flows');
                  } catch {
                    Alert.alert('Error', 'Could not delete money flow.');
                  }
                },
              },
            ]
          );
        },
      },
    ]);
  }, [flow?.name, id, router]);

  if (!id) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>Invalid flow</ThemedText>
        <TouchableOpacity onPress={() => router.back()}>
          <ThemedText type="link">Go back</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  if (loading && !flow) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  if (!flow) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>Money flow not found</ThemedText>
        <TouchableOpacity onPress={() => router.back()}>
          <ThemedText type="link">Go back</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header: back | title | spacer (like "Edit Budget") */}
      <View style={[styles.headerRow, { paddingTop: Math.max(insets.top, 16) }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
          <MaterialIcons name="close" size={24} color="#666" />
        </TouchableOpacity>
        <ThemedText type="subtitle" style={styles.headerTitle} numberOfLines={1}>
          {flow.name}
        </ThemedText>
        <TouchableOpacity onPress={handleFlowActions} style={styles.headerBtn}>
          <MaterialIcons name="more-vert" size={24} color="#666" />
        </TouchableOpacity>
      </View>
      {flow.description ? (
        <ThemedText style={styles.subtitle} numberOfLines={1}>
          {flow.description}
        </ThemedText>
      ) : null}

      {categories.length === 0 ? (
        <View style={styles.empty}>
          <ThemedText style={styles.emptyText}>No categories yet</ThemedText>
          <ThemedText style={styles.emptySubtext}>
            Add categories (e.g. Food, Salary) to start logging transactions.
          </ThemedText>
        </View>
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(item) => item._id}
          contentContainerStyle={[styles.list, { paddingBottom: 100 + insets.bottom }]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          renderItem={({ item }) => (
            <View style={styles.row}>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => handleDeleteCategory(item)}
              >
                <MaterialIcons name="remove" size={20} color="#fff" />
              </TouchableOpacity>
              <View style={styles.card}>
                <CategoryIcon icon={item.icon} />
                <ThemedText type="defaultSemiBold" style={styles.cardTitle} numberOfLines={1}>
                  {item.name}
                </ThemedText>
                <ThemedText style={styles.cardValue}>0₴</ThemedText>
              </View>
              <View style={styles.dragHandle}>
                {[1, 2, 3].map((i) => (
                  <View key={i} style={styles.dragLine} />
                ))}
              </View>
            </View>
          )}
        />
      )}

      {/* Bottom bar: Categories <> | + */}
      <View
        style={[
          styles.bottomBar,
          {
            paddingBottom: 12 + insets.bottom,
            paddingTop: 12,
          },
        ]}
      >
        <View style={styles.bottomBarLeft}>
          <MaterialIcons name="chevron-left" size={20} color="#666" />
          <ThemedText style={styles.bottomBarLabel}>Categories</ThemedText>
          <MaterialIcons name="chevron-right" size={20} color="#666" />
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push(`/money-flow/${id}/add-category`)}
          activeOpacity={0.9}
        >
          <MaterialIcons name="add" size={28} color="#111" />
        </TouchableOpacity>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  headerBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', marginHorizontal: 8 },
  subtitle: { fontSize: 14, opacity: 0.8, paddingHorizontal: 20, marginBottom: 16 },
  list: { paddingHorizontal: 16, paddingTop: 8 },
  empty: { flex: 1, padding: 20, justifyContent: 'center' },
  emptyText: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  emptySubtext: { opacity: 0.8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 0,
  },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(220, 53, 69, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8E8E8',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    minHeight: 48,
  },
  categoryIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  categoryIconPlaceholder: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.8)',
    marginRight: 12,
  },
  categoryIconText: { fontSize: 16 },
  cardTitle: { flex: 1, fontSize: 16 },
  cardValue: { fontSize: 15, fontWeight: '600', opacity: 0.9 },
  dragHandle: {
    width: 24,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
    gap: 3,
  },
  dragLine: {
    width: 14,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#999',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 8,
  },
  bottomBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bottomBarLabel: { fontSize: 16, fontWeight: '500' },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.12)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
});
