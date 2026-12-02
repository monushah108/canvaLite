import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { THEME } from '@/constants/theme';

interface TextEditModalProps {
  visible: boolean;
  initialText: string;
  onCancel: () => void;
  onSave: (nextText: string) => void;
}

export const TextEditModal: React.FC<TextEditModalProps> = ({
  visible,
  initialText,
  onCancel,
  onSave,
}) => {
  const [draft, setDraft] = useState(initialText);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (visible) {
      setDraft(initialText);
    }
  }, [visible, initialText]);

  const handleConfirm = () => {
    const cleaned = draft.trim().length > 0 ? draft : 'Text';
    onSave(cleaned);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View
          style={[
            styles.card,
            { marginBottom: Math.max(16, insets.bottom + 8) },
          ]}
        >
          <View style={styles.header}>
            <Pressable onPress={onCancel} hitSlop={8}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Text style={styles.title}>Edit Text</Text>
            <Pressable onPress={handleConfirm} style={styles.donePill} hitSlop={8}>
              <Text style={styles.doneText}>Done</Text>
            </Pressable>
          </View>

          <TextInput
            value={draft}
            onChangeText={setDraft}
            multiline
            autoFocus
            placeholder="Type your text..."
            placeholderTextColor={THEME.textMuted}
            style={styles.input}
            textAlignVertical="top"
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.42)',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: THEME.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '500',
    color: THEME.textSecondary,
  },
  donePill: {
    backgroundColor: THEME.accent,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  doneText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.accentText,
  },
  input: {
    minHeight: 110,
    maxHeight: 200,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surfaceSubtle,
    padding: 12,
    fontSize: 16,
    color: THEME.textPrimary,
  },
});
