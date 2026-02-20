import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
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
import { getMoneyFlows, updateMoneyFlow, type MoneyFlow } from '@/lib/api';

export default function EditMoneyFlowScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [flow, setFlow] = useState<MoneyFlow | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingFlow, setLoadingFlow] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!id) return;
      try {
        const list = await getMoneyFlows();
        const found = list.find((f) => f._id === id) ?? null;
        if (!cancelled && found) {
          setFlow(found);
          setName(found.name);
          setDescription(found.description ?? '');
        }
      } finally {
        if (!cancelled) setLoadingFlow(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleSubmit = async () => {
    setError('');
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Enter a name');
      return;
    }
    if (!id) return;
    setLoading(true);
    try {
      await updateMoneyFlow(id, {
        name: trimmedName,
        description: description.trim() || undefined,
      });
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update');
    } finally {
      setLoading(false);
    }
  };

  if (loadingFlow) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>Loading…</ThemedText>
      </ThemedView>
    );
  }

  if (!id || !flow) {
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
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 8) }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
          <ThemedText type="link">Cancel</ThemedText>
        </TouchableOpacity>
        <ThemedText type="subtitle" style={styles.headerTitle}>
          Edit money flow
        </ThemedText>
        <View style={styles.headerBtn} />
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
            placeholder="e.g. Monthly budget"
            value={name}
            onChangeText={setName}
          />
          <Input
            label="Description (optional)"
            placeholder="e.g. Track monthly spending"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />
          {error ? (
            <ThemedText style={styles.errorText}>{error}</ThemedText>
          ) : null}
          <Button
            title="Save"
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
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  headerBtn: { minWidth: 70 },
  headerTitle: { flex: 1, textAlign: 'center' },
  keyboard: { flex: 1 },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  button: { marginTop: 16 },
  errorText: { color: '#DC2626', marginBottom: 12, fontSize: 14 },
});
