import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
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
        className="flex-1 bg-inkPrimary/40 justify-end px-4"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View
          className="bg-white rounded-[18px] border border-canvasBorder p-4"
          style={{ marginBottom: Math.max(16, insets.bottom + 8) }}
        >
          <View className="flex-row items-center justify-between mb-3">
            <Pressable onPress={onCancel} hitSlop={8}>
              <Text className="text-sm font-medium text-inkSecondary">Cancel</Text>
            </Pressable>
            <Text className="text-[15px] font-bold text-inkPrimary">Edit Text</Text>
            <Pressable
              onPress={handleConfirm}
              className="bg-inkPrimary px-3.5 py-1.5 rounded-full"
              hitSlop={8}
            >
              <Text className="text-[13px] font-semibold text-white">Done</Text>
            </Pressable>
          </View>

          <TextInput
            value={draft}
            onChangeText={setDraft}
            multiline
            autoFocus
            placeholder="Type your text..."
            placeholderTextColor={THEME.textMuted}
            className="min-h-[110px] max-h-[200px] rounded-xl border border-canvasBorder bg-canvasSubtle p-3 text-base text-inkPrimary"
            textAlignVertical="top"
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
