import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';

type InputProps = TextInputProps & {
  label?: string;
  error?: string;
};

export function Input({ label, error, style, ...props }: InputProps) {
  const borderColor = useThemeColor({}, 'icon');
  const placeholderColor = useThemeColor({ light: '#9CA3AF', dark: '#6B7280' }, 'icon');
  const textColor = useThemeColor({}, 'text');

  return (
    <View style={styles.wrapper}>
      {label ? (
        <ThemedText style={styles.label}>{label}</ThemedText>
      ) : null}
      <TextInput
        style={[
          styles.input,
          { borderColor, color: textColor },
          error ? styles.inputError : undefined,
          style,
        ]}
        placeholderTextColor={placeholderColor}
        {...props}
      />
      {error ? (
        <ThemedText style={[styles.error, { color: '#DC2626' }]}>{error}</ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  inputError: { borderColor: '#DC2626' },
  error: { fontSize: 12, marginTop: 4 },
});
