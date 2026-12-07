import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/store/useThemeStore';
import type { ImageLayer } from '@/types/canvas';
import {
  editAiImage,
  generateAiImage,
  getGeminiApiKey,
  inferSmartLookFromPrompt,
  saveGeminiApiKey,
  SMART_LOOK_PRESETS,
  type AiAspectOption,
  type AiGeneratedResult,
  type AiStylePreset,
  type SmartLookPreset,
} from '@/utils/aiImageApi';

export type AiModalTab = 'generate' | 'edit';

interface AiImageModalProps {
  visible: boolean;
  initialTab?: AiModalTab;
  targetImageLayer: ImageLayer | null;
  onClose: () => void;
  onPickPhotoForEdit: () => void;
  onAddGeneratedLayer: (result: AiGeneratedResult, name?: string) => void;
  onSetGeneratedAsBackground: (uri: string) => void;
  onReplaceTargetLayer: (layerId: string, result: AiGeneratedResult) => void;
  onApplySmartLook: (layerId: string, preset: SmartLookPreset) => void;
}

const STYLE_OPTIONS: { id: AiStylePreset; label: string }[] = [
  { id: 'none', label: 'Auto' },
  { id: 'photo', label: 'Photo' },
  { id: '3d', label: '3D Render' },
  { id: 'illustration', label: 'Art' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'neon', label: 'Neon' },
];

const ASPECT_OPTIONS: { id: AiAspectOption; label: string }[] = [
  { id: '1:1', label: '1:1 Square' },
  { id: '4:5', label: '4:5 Portrait' },
  { id: '16:9', label: '16:9 Wide' },
];

const GENERATE_IDEAS = [
  'Minimalist pastel ceramic vase in warm sunlight',
  '3D iridescent glass shapes on dark studio background',
  'Soft dreamlike mountain sunset illustration',
  'Clean marble tabletop product backdrop with soft shadows',
];

const EDIT_IDEAS = [
  'Change background to a bright minimal studio',
  'Add warm golden hour sunlight glow',
  'Transform into a painterly watercolor artwork',
  'Give it dramatic cyberpunk neon lighting',
];

export const AiImageModal: React.FC<AiImageModalProps> = ({
  visible,
  initialTab = 'generate',
  targetImageLayer,
  onClose,
  onPickPhotoForEdit,
  onAddGeneratedLayer,
  onSetGeneratedAsBackground,
  onReplaceTargetLayer,
  onApplySmartLook,
}) => {
  const insets = useSafeAreaInsets();
  const { isDark, colors } = useAppTheme();

  const [activeTab, setActiveTab] = useState<AiModalTab>(initialTab);
  const [geminiKey, setGeminiKey] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [showKeyEditor, setShowKeyEditor] = useState(false);

  const [genPrompt, setGenPrompt] = useState('');
  const [stylePreset, setStylePreset] = useState<AiStylePreset>('photo');
  const [aspect, setAspect] = useState<AiAspectOption>('1:1');

  const [editPrompt, setEditPrompt] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [genResult, setGenResult] = useState<AiGeneratedResult | null>(null);
  const [editResult, setEditResult] = useState<AiGeneratedResult | null>(null);

  useEffect(() => {
    let active = true;
    void getGeminiApiKey().then((saved) => {
      if (active) {
        setGeminiKey(saved);
        setKeyInput(saved);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleModalShow = async () => {
    const saved = await getGeminiApiKey();
    setGeminiKey(saved);
    setKeyInput(saved);
    setActiveTab(initialTab);
    setErrorMsg(null);
    setStatusMsg(null);
  };

  const handleSaveKey = async () => {
    await saveGeminiApiKey(keyInput);
    const updated = await getGeminiApiKey();
    setGeminiKey(updated);
    setShowKeyEditor(false);
    setErrorMsg(null);
    setStatusMsg(updated ? 'Gemini API key saved.' : 'Gemini API key cleared.');
  };

  const handleGenerate = async () => {
    if (isLoading) return;
    setIsLoading(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const result = await generateAiImage({
        prompt: genPrompt,
        style: stylePreset,
        aspect,
      });
      setGenResult(result);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to generate AI image.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleAiEdit = async () => {
    if (isLoading) return;
    if (!targetImageLayer) {
      setErrorMsg('Select or import a photo on your canvas first.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const result = await editAiImage({
        sourceUri: targetImageLayer.uri,
        instruction: editPrompt,
        fallbackWidth: targetImageLayer.naturalWidth,
        fallbackHeight: targetImageLayer.naturalHeight,
      });
      setEditResult(result);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to run AI image edit.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyPromptSmartTone = () => {
    if (!targetImageLayer) return;
    const preset = inferSmartLookFromPrompt(editPrompt);
    onApplySmartLook(targetImageLayer.id, preset);
    setStatusMsg(`Applied "${preset.label}" smart tone to your photo.`);
    setErrorMsg(null);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onShow={() => void handleModalShow()}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        className="flex-1 bg-black/55 justify-end"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable className="flex-1" onPress={onClose} />
        <View
          className="bg-white dark:bg-[#141821] rounded-t-[24px] border-t border-canvasBorder dark:border-[#272E3F] h-[84%] pt-2.5"
          style={{ paddingBottom: Math.max(18, insets.bottom + 8) }}
        >
          <View className="w-9 h-1 rounded-full bg-canvasBorderStrong dark:bg-[#364056] self-center mb-3" />

          {/* Header */}
          <View className="flex-row items-center justify-between px-4 pb-3 border-b border-canvasBorder dark:border-[#272E3F]">
            <View className="flex-row items-center gap-2">
              <View className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/20 items-center justify-center">
                <Ionicons
                  name="sparkles"
                  size={17}
                  color={isDark ? '#818CF8' : '#4F46E5'}
                />
              </View>
              <View>
                <Text className="text-[15px] font-nunito-extrabold text-inkPrimary dark:text-slate-100">
                  AI Image Studio
                </Text>
                <Text className="text-[11px] font-nunito text-inkMuted dark:text-slate-400">
                  {geminiKey ? 'Gemini AI connected' : 'Free mode · Add Gemini key for AI edits'}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-2">
              <Pressable
                onPress={() => setShowKeyEditor((prev) => !prev)}
                className={`w-8 h-8 rounded-full border items-center justify-center ${
                  geminiKey
                    ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                    : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                }`}
                hitSlop={8}
                accessibilityLabel="Configure Gemini API key"
              >
                <Feather
                  name="key"
                  size={14}
                  color={geminiKey ? colors.accentText : colors.textSecondary}
                />
              </Pressable>
              <Pressable
                onPress={onClose}
                className="w-8 h-8 rounded-full bg-canvasSubtle dark:bg-[#1C2230] items-center justify-center"
                hitSlop={8}
              >
                <Feather name="x" size={18} color={colors.textPrimary} />
              </Pressable>
            </View>
          </View>

          {/* Segmented Mode Switch */}
          <View className="flex-row gap-2 px-4 pt-3">
            <Pressable
              onPress={() => {
                setActiveTab('generate');
                setErrorMsg(null);
              }}
              className={`flex-1 py-2 rounded-xl border flex-row items-center justify-center gap-1.5 ${
                activeTab === 'generate'
                  ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                  : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
              }`}
            >
              <Ionicons
                name="sparkles-outline"
                size={15}
                color={
                  activeTab === 'generate' ? colors.accentText : colors.textPrimary
                }
              />
              <Text
                className={`text-[13px] font-nunito-bold ${
                  activeTab === 'generate'
                    ? 'text-white dark:text-slate-900'
                    : 'text-inkPrimary dark:text-slate-100'
                }`}
              >
                Generate Image
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setActiveTab('edit');
                setErrorMsg(null);
              }}
              className={`flex-1 py-2 rounded-xl border flex-row items-center justify-center gap-1.5 ${
                activeTab === 'edit'
                  ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                  : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
              }`}
            >
              <Feather
                name="sliders"
                size={14}
                color={
                  activeTab === 'edit' ? colors.accentText : colors.textPrimary
                }
              />
              <Text
                className={`text-[13px] font-nunito-bold ${
                  activeTab === 'edit'
                    ? 'text-white dark:text-slate-900'
                    : 'text-inkPrimary dark:text-slate-100'
                }`}
              >
                AI Edit Photo
              </Text>
            </Pressable>
          </View>

          <ScrollView
            className="flex-1"
            contentContainerClassName="px-4 pt-3 pb-6 gap-3.5"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Optional Gemini API Key Drawer */}
            {showKeyEditor ? (
              <View className="p-3.5 rounded-2xl bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F]">
                <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                  Google Gemini API Key (Optional)
                </Text>
                <Text className="text-[11px] font-nunito text-inkMuted dark:text-slate-400 mt-1 leading-4">
                  Text-to-image works free out of the box. Add a Gemini key from Google AI
                  Studio to unlock prompt-based pixel-level AI photo editing and Gemini image
                  generation.
                </Text>
                <TextInput
                  value={keyInput}
                  onChangeText={setKeyInput}
                  placeholder="Paste AIza... Gemini API key"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  className="h-10 rounded-xl border border-canvasBorderStrong dark:border-[#364056] bg-white dark:bg-[#141821] px-3 font-nunito text-xs text-inkPrimary dark:text-slate-100 mt-2.5"
                />
                <View className="flex-row justify-end gap-2 mt-2.5">
                  <Pressable
                    onPress={() => setShowKeyEditor(false)}
                    className="px-3 py-1.5 rounded-lg"
                  >
                    <Text className="text-xs font-nunito-semibold text-inkSecondary dark:text-slate-300">
                      Cancel
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => void handleSaveKey()}
                    className="px-3.5 py-1.5 rounded-lg bg-inkPrimary dark:bg-slate-100"
                  >
                    <Text className="text-xs font-nunito-bold text-white dark:text-slate-900">
                      Save Key
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : null}

            {/* Feedback banners */}
            {errorMsg ? (
              <View className="flex-row items-start gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60">
                <Feather name="alert-circle" size={16} color={colors.danger} />
                <Text className="flex-1 text-xs font-nunito-semibold text-red-700 dark:text-red-300 leading-4">
                  {errorMsg}
                </Text>
              </View>
            ) : null}

            {statusMsg ? (
              <View className="flex-row items-center gap-2 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60">
                <Feather
                  name="check-circle"
                  size={15}
                  color={isDark ? '#34D399' : '#059669'}
                />
                <Text className="flex-1 text-xs font-nunito-semibold text-emerald-700 dark:text-emerald-300">
                  {statusMsg}
                </Text>
              </View>
            ) : null}

            {activeTab === 'generate' ? (
              <>
                <View>
                  <Text className="text-xs font-nunito-bold text-inkSecondary dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Describe Your Image
                  </Text>
                  <TextInput
                    value={genPrompt}
                    onChangeText={setGenPrompt}
                    multiline
                    placeholder="e.g. Minimalist pastel coffee cup on a sunlit stone table..."
                    placeholderTextColor={colors.textMuted}
                    className="min-h-[88px] rounded-2xl border border-canvasBorder dark:border-[#272E3F] bg-canvasSubtle dark:bg-[#1C2230] p-3 font-nunito text-sm text-inkPrimary dark:text-slate-100"
                    textAlignVertical="top"
                  />
                </View>

                {/* Prompt Ideas */}
                <View>
                  <Text className="text-xs font-nunito-bold text-inkMuted dark:text-slate-400 mb-2">
                    Try a Prompt
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerClassName="gap-2"
                  >
                    {GENERATE_IDEAS.map((idea) => (
                      <Pressable
                        key={idea}
                        onPress={() => setGenPrompt(idea)}
                        className="px-3 py-1.5 rounded-full bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F]"
                      >
                        <Text
                          className="text-xs font-nunito-semibold text-inkSecondary dark:text-slate-300 max-w-[200px]"
                          numberOfLines={1}
                        >
                          {idea}
                        </Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>

                {/* Style Presets */}
                <View>
                  <Text className="text-xs font-nunito-bold text-inkMuted dark:text-slate-400 mb-2">
                    Visual Style
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerClassName="gap-2"
                  >
                    {STYLE_OPTIONS.map((opt) => {
                      const active = stylePreset === opt.id;
                      return (
                        <Pressable
                          key={opt.id}
                          onPress={() => setStylePreset(opt.id)}
                          className={`px-3.5 py-1.5 rounded-full border ${
                            active
                              ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                              : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                          }`}
                        >
                          <Text
                            className={`text-xs font-nunito-bold ${
                              active
                                ? 'text-white dark:text-slate-900'
                                : 'text-inkPrimary dark:text-slate-200'
                            }`}
                          >
                            {opt.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>

                {/* Aspect Ratio */}
                <View>
                  <Text className="text-xs font-nunito-bold text-inkMuted dark:text-slate-400 mb-2">
                    Aspect Ratio
                  </Text>
                  <View className="flex-row gap-2">
                    {ASPECT_OPTIONS.map((opt) => {
                      const active = aspect === opt.id;
                      return (
                        <Pressable
                          key={opt.id}
                          onPress={() => setAspect(opt.id)}
                          className={`flex-1 py-2 rounded-xl border items-center ${
                            active
                              ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                              : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                          }`}
                        >
                          <Text
                            className={`text-xs font-nunito-bold ${
                              active
                                ? 'text-white dark:text-slate-900'
                                : 'text-inkPrimary dark:text-slate-200'
                            }`}
                          >
                            {opt.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <Pressable
                  onPress={() => void handleGenerate()}
                  disabled={isLoading}
                  className="h-12 rounded-2xl bg-brandIndigo items-center justify-center flex-row gap-2"
                >
                  {isLoading ? (
                    <>
                      <ActivityIndicator size="small" color="#FFFFFF" />
                      <Text className="text-sm font-nunito-bold text-white">
                        Generating image…
                      </Text>
                    </>
                  ) : (
                    <>
                      <Ionicons name="sparkles" size={16} color="#FFFFFF" />
                      <Text className="text-sm font-nunito-bold text-white">
                        Generate AI Image
                      </Text>
                    </>
                  )}
                </Pressable>

                {genResult ? (
                  <View className="rounded-2xl border border-canvasBorder dark:border-[#272E3F] bg-canvasSubtle dark:bg-[#1C2230] p-3 gap-3">
                    <View className="h-[220px] rounded-xl overflow-hidden bg-white dark:bg-[#0B0D12] items-center justify-center">
                      <Image
                        source={{ uri: genResult.uri }}
                        className="w-full h-full"
                        resizeMode="contain"
                      />
                    </View>
                    <View className="flex-row gap-2.5">
                      <Pressable
                        onPress={() => {
                          onSetGeneratedAsBackground(genResult.uri);
                          onClose();
                        }}
                        className="flex-1 h-11 rounded-xl border border-canvasBorderStrong dark:border-[#364056] bg-white dark:bg-[#141821] items-center justify-center"
                      >
                        <Text className="text-xs font-nunito-bold text-inkPrimary dark:text-slate-100">
                          Set Background
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          onAddGeneratedLayer(genResult, 'AI Image');
                          onClose();
                        }}
                        className="flex-1 h-11 rounded-xl bg-inkPrimary dark:bg-slate-100 items-center justify-center"
                      >
                        <Text className="text-xs font-nunito-bold text-white dark:text-slate-900">
                          Add to Canvas
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ) : null}
              </>
            ) : (
              <>
                {/* Target Photo Card */}
                {targetImageLayer ? (
                  <View className="flex-row items-center gap-3 p-3 rounded-2xl bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F]">
                    <Image
                      source={{ uri: targetImageLayer.uri }}
                      className="w-14 h-14 rounded-xl bg-white dark:bg-[#0B0D12]"
                      resizeMode="cover"
                    />
                    <View className="flex-1">
                      <Text
                        className="text-sm font-nunito-bold text-inkPrimary dark:text-slate-100"
                        numberOfLines={1}
                      >
                        {targetImageLayer.name}
                      </Text>
                      <Text className="text-xs font-nunito text-inkMuted dark:text-slate-400 mt-0.5">
                        {targetImageLayer.naturalWidth} × {targetImageLayer.naturalHeight} px
                      </Text>
                    </View>
                    <Pressable
                      onPress={onPickPhotoForEdit}
                      className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#141821] border border-canvasBorder dark:border-[#272E3F]"
                    >
                      <Text className="text-xs font-nunito-bold text-inkPrimary dark:text-slate-100">
                        Switch
                      </Text>
                    </Pressable>
                  </View>
                ) : (
                  <View className="p-4 rounded-2xl bg-canvasSubtle dark:bg-[#1C2230] border border-dashed border-canvasBorderStrong dark:border-[#364056] items-center gap-2">
                    <Feather name="image" size={24} color={colors.textMuted} />
                    <Text className="text-sm font-nunito-bold text-inkPrimary dark:text-slate-100">
                      No photo selected
                    </Text>
                    <Text className="text-xs font-nunito text-inkMuted dark:text-slate-400 text-center">
                      Import a photo to edit it with AI prompts or smart tone looks.
                    </Text>
                    <Pressable
                      onPress={onPickPhotoForEdit}
                      className="mt-1 px-4 py-2 rounded-full bg-inkPrimary dark:bg-slate-100"
                    >
                      <Text className="text-xs font-nunito-bold text-white dark:text-slate-900">
                        Pick Photo
                      </Text>
                    </Pressable>
                  </View>
                )}

                {/* Edit Instruction */}
                <View>
                  <Text className="text-xs font-nunito-bold text-inkSecondary dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    What Would You Like to Change?
                  </Text>
                  <TextInput
                    value={editPrompt}
                    onChangeText={setEditPrompt}
                    multiline
                    placeholder="e.g. Replace background with a soft pastel studio, add warm sunset lighting..."
                    placeholderTextColor={colors.textMuted}
                    className="min-h-[84px] rounded-2xl border border-canvasBorder dark:border-[#272E3F] bg-canvasSubtle dark:bg-[#1C2230] p-3 font-nunito text-sm text-inkPrimary dark:text-slate-100"
                    textAlignVertical="top"
                  />
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerClassName="gap-2"
                >
                  {EDIT_IDEAS.map((idea) => (
                    <Pressable
                      key={idea}
                      onPress={() => setEditPrompt(idea)}
                      className="px-3 py-1.5 rounded-full bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F]"
                    >
                      <Text
                        className="text-xs font-nunito-semibold text-inkSecondary dark:text-slate-300 max-w-[210px]"
                        numberOfLines={1}
                      >
                        {idea}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>

                <View className="flex-row gap-2.5">
                  <Pressable
                    onPress={() => void handleAiEdit()}
                    disabled={isLoading || !targetImageLayer}
                    className={`flex-1 h-12 rounded-2xl bg-brandIndigo items-center justify-center flex-row gap-2 ${
                      !targetImageLayer ? 'opacity-45' : ''
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <ActivityIndicator size="small" color="#FFFFFF" />
                        <Text className="text-sm font-nunito-bold text-white">
                          Editing…
                        </Text>
                      </>
                    ) : (
                      <>
                        <Ionicons name="sparkles" size={16} color="#FFFFFF" />
                        <Text className="text-sm font-nunito-bold text-white">
                          Apply AI Edit
                        </Text>
                      </>
                    )}
                  </Pressable>

                  {!geminiKey && targetImageLayer ? (
                    <Pressable
                      onPress={handleApplyPromptSmartTone}
                      className="px-4 h-12 rounded-2xl border border-canvasBorderStrong dark:border-[#364056] bg-canvasSubtle dark:bg-[#1C2230] items-center justify-center"
                    >
                      <Text className="text-xs font-nunito-bold text-inkPrimary dark:text-slate-100">
                        Smart Tone
                      </Text>
                    </Pressable>
                  ) : null}
                </View>

                {editResult && targetImageLayer ? (
                  <View className="rounded-2xl border border-canvasBorder dark:border-[#272E3F] bg-canvasSubtle dark:bg-[#1C2230] p-3 gap-3">
                    <View className="h-[220px] rounded-xl overflow-hidden bg-white dark:bg-[#0B0D12] items-center justify-center">
                      <Image
                        source={{ uri: editResult.uri }}
                        className="w-full h-full"
                        resizeMode="contain"
                      />
                    </View>
                    <View className="flex-row gap-2.5">
                      <Pressable
                        onPress={() => {
                          onAddGeneratedLayer(
                            editResult,
                            `${targetImageLayer.name} (AI)`
                          );
                          onClose();
                        }}
                        className="flex-1 h-11 rounded-xl border border-canvasBorderStrong dark:border-[#364056] bg-white dark:bg-[#141821] items-center justify-center"
                      >
                        <Text className="text-xs font-nunito-bold text-inkPrimary dark:text-slate-100">
                          Add as Layer
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          onReplaceTargetLayer(targetImageLayer.id, editResult);
                          onClose();
                        }}
                        className="flex-1 h-11 rounded-xl bg-inkPrimary dark:bg-slate-100 items-center justify-center"
                      >
                        <Text className="text-xs font-nunito-bold text-white dark:text-slate-900">
                          Replace Photo
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ) : null}

                {/* Instant Key-Free Smart AI Looks */}
                {targetImageLayer ? (
                  <View className="pt-1">
                    <Text className="text-xs font-nunito-bold text-inkMuted dark:text-slate-400 mb-2">
                      Instant Smart Looks (Offline · Free)
                    </Text>
                    <View className="flex-row flex-wrap gap-2">
                      {SMART_LOOK_PRESETS.map((preset) => (
                        <Pressable
                          key={preset.id}
                          onPress={() => {
                            onApplySmartLook(targetImageLayer.id, preset);
                            setStatusMsg(`Applied "${preset.label}" look.`);
                          }}
                          className="px-3 py-2 rounded-xl bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F]"
                        >
                          <Text className="text-xs font-nunito-bold text-inkPrimary dark:text-slate-100">
                            {preset.label}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                ) : null}
              </>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
