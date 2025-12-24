/**
 * User preferences for reading
 */

export type ThemeType = 'light' | 'dark' | 'sepia';
export type FontFamily = 'default' | 'dyslexic' | 'accessible';
export type TtsProvider = 'system' | 'openTts';

export interface UserPreferences {
    // Theme
    theme: ThemeType;
    highContrast: boolean;
    reducedMotion: boolean;
    contrast: number; // 80-140

    // Typography
    fontSize: number; // 12-32
    lineHeight: number; // 1.2-2.5
    paragraphSpacing: number; // 0.5-3
    columnWidth: number; // 400-900
    fontFamily: FontFamily;
    zoom: number; // 80-140

    // Narration
    ttsProvider: TtsProvider;
    speechRate: number; // 0.5-2
    speechPitch: number; // 0.5-2
    speechVolume: number; // 0-1
    voiceUri: string;
    openTtsUrl: string;
    openTtsVoice: string;
    highlightMode: 'word' | 'sentence' | 'paragraph';

    // Focus modes
    bionicReading: boolean;
    bionicIntensity: number; // 0-100
    lineFocus: boolean;
    lineFocusIntensity: number; // 0-100
    readingRuler: boolean;
    focusMode: boolean;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
    theme: 'light',
    highContrast: false,
    reducedMotion: false,
    contrast: 100,

    fontSize: 18,
    lineHeight: 1.8,
    paragraphSpacing: 1.5,
    columnWidth: 680,
    fontFamily: 'default',
    zoom: 100,

    ttsProvider: 'system',
    speechRate: 1,
    speechPitch: 1,
    speechVolume: 1,
    voiceUri: '',
    openTtsUrl: '',
    openTtsVoice: '',
    highlightMode: 'word',

    bionicReading: false,
    bionicIntensity: 40,
    lineFocus: false,
    lineFocusIntensity: 70,
    readingRuler: false,
    focusMode: false,
};
