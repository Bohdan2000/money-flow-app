import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { createCategory, type CategoryType } from '@/lib/api';
import { AccentOrange } from '@/constants/theme';

const TYPES: { value: CategoryType; label: string }[] = [
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expense' },
  { value: 'investment', label: 'Investment' },
];

export default function AddCategoryScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [name, setName] = useState('');
  const [type, setType] = useState<CategoryType>('expense');
  const [icon, setIcon] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a category name');
      return;
    }
    if (!id) {
      setError('Missing flow');
      return;
    }
    setLoading(true);
    try {
      await createCategory({
        moneyFlowId: id,
        name: trimmed,
        type,
        icon: icon.trim() || undefined,
      });
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create category');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 8) }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ThemedText type="link">Cancel</ThemedText>
        </TouchableOpacity>
        <ThemedText type="subtitle">Add category</ThemedText>
        <View style={styles.backBtn} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboard}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Input
            label="Name"
            placeholder="e.g. Food, Salary, Rent"
            value={name}
            onChangeText={setName}
          />

          <ThemedText style={styles.typeLabel}>Type</ThemedText>
          <View style={styles.typeRow}>
            {TYPES.map((t) => (
              <TouchableOpacity
                key={t.value}
                style={[
                  styles.typeChip,
                  type === t.value && styles.typeChipActive,
                ]}
                onPress={() => setType(t.value)}
              >
                <ThemedText
                  style={[
                    styles.typeChipText,
                    type === t.value && styles.typeChipTextActive,
                  ]}
                >
                  {t.label}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>

          <Input
            label="Icon (optional)"
            placeholder="e.g. utensils, wallet"
            value={icon}
            onChangeText={setIcon}
          />

          {error ? (
            <ThemedText style={styles.errorText}>{error}</ThemedText>
          ) : null}

          <Button
            title="Create category"
            onPress={handleSubmit}
            loading={loading}
            style={styles.button}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  backBtn: { minWidth: 70 },
  keyboard: { flex: 1 },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  typeLabel: { fontSize: 14, fontWeight: '600', marginBottom: 10 },
  typeRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  typeChip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.2)',
  },
  typeChipActive: {
    borderColor: AccentOrange,
    backgroundColor: 'rgba(232, 93, 46, 0.12)',
  },
  typeChipText: { fontSize: 14 },
  typeChipTextActive: { color: AccentOrange, fontWeight: '600' },
  button: { marginTop: 16 },
  errorText: { color: '#DC2626', marginBottom: 12, fontSize: 14 },
});
