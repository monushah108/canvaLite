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
import { useAppTheme } from '@/store/useThemeStore';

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
  const { colors } = useAppTheme();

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
        className="flex-1 bg-black/55 justify-end px-4"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View
          className="bg-white dark:bg-[#141821] rounded-[18px] border border-canvasBorder dark:border-[#272E3F] p-4"
          style={{ marginBottom: Math.max(16, insets.bottom + 8) }}
        >
          <View className="flex-row items-center justify-between mb-3">
            <Pressable onPress={onCancel} hitSlop={8}>
              <Text className="text-sm font-nunito-medium text-inkSecondary dark:text-slate-300">
                Cancel
              </Text>
            </Pressable>
            <Text className="text-[15px] font-nunito-bold text-inkPrimary dark:text-slate-100">
              Edit Text
            </Text>
            <Pressable
              onPress={handleConfirm}
              className="bg-inkPrimary dark:bg-slate-100 px-3.5 py-1.5 rounded-full"
              hitSlop={8}
            >
              <Text className="text-[13px] font-nunito-semibold text-white dark:text-slate-900">
                Done
              </Text>
            </Pressable>
          </View>

          <TextInput
            value={draft}
            onChangeText={setDraft}
            multiline
            autoFocus
            placeholder="Type your text..."
            placeholderTextColor={colors.textMuted}
            className="min-h-[110px] max-h-[200px] rounded-xl border border-canvasBorder dark:border-[#272E3F] bg-canvasSubtle dark:bg-[#1C2230] p-3 font-nunito text-base text-inkPrimary dark:text-slate-100"
            textAlignVertical="top"
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
