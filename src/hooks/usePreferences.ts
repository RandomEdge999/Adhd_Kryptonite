/**
 * usePreferences Hook
 * Manages user preferences with localStorage persistence
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { UserPreferences, DEFAULT_PREFERENCES, ThemeType, FontFamily } from '@/types';

const STORAGE_KEY = 'adhd-kryptonite-preferences';

export function usePreferences() {
    const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);
    const [isLoaded, setIsLoaded] = useState(false);

    // Load preferences from localStorage on mount
    useEffect(() => {
        if (typeof window !== 'undefined') {
            try {
                const stored = localStorage.getItem(STORAGE_KEY);
                if (stored) {
                    const parsed = JSON.parse(stored);
                    const updated = { ...DEFAULT_PREFERENCES, ...parsed };
                    if (!updated.openTtsUrl) {
                        const envUrl = process.env.NEXT_PUBLIC_OPEN_TTS_URL;
                        if (envUrl) {
                            updated.openTtsUrl = envUrl;
                        }
                    }
                    setPreferences(updated);
                } else {
                    const envUrl = process.env.NEXT_PUBLIC_OPEN_TTS_URL;
                    if (envUrl) {
                        setPreferences({ ...DEFAULT_PREFERENCES, openTtsUrl: envUrl });
                    }
                }
            } catch (e) {
                console.error('Failed to load preferences:', e);
            }
            setIsLoaded(true);
        }
    }, []);

    // Apply theme and other preferences to document
    useEffect(() => {
        if (typeof window !== 'undefined' && isLoaded) {
            document.documentElement.setAttribute('data-theme', preferences.theme);
            document.documentElement.setAttribute('data-high-contrast', String(preferences.highContrast));
            document.documentElement.setAttribute('data-reduced-motion', String(preferences.reducedMotion));
            document.documentElement.setAttribute('data-bionic', String(preferences.bionicReading));
            document.documentElement.setAttribute('data-line-focus', String(preferences.lineFocus));

            // Apply font family
            const fontMap: Record<FontFamily, string> = {
                default: 'var(--font-reading)',
                dyslexic: 'var(--font-dyslexic)',
                accessible: 'var(--font-accessible)',
            };
            document.documentElement.style.setProperty('--reader-font-family', fontMap[preferences.fontFamily]);

            // Apply reader settings
            const zoomScale = Math.min(1.6, Math.max(0.8, preferences.zoom / 100));
            document.documentElement.style.setProperty('--reader-font-size', `${Math.round(preferences.fontSize * zoomScale)}px`);
            document.documentElement.style.setProperty('--reader-line-height', String(preferences.lineHeight));
            document.documentElement.style.setProperty('--reader-paragraph-spacing', `${preferences.paragraphSpacing}em`);
            document.documentElement.style.setProperty('--reader-max-width', `${preferences.columnWidth}px`);
            const dimAmount = Math.min(0.9, Math.max(0.05, (100 - preferences.lineFocusIntensity) / 100));
            document.documentElement.style.setProperty('--line-focus-dim', String(dimAmount));
            document.documentElement.style.setProperty('--app-contrast', `${preferences.contrast}%`);
        }
    }, [preferences, isLoaded]);

    // Save preferences to localStorage
    const savePreferences = useCallback((newPrefs: Partial<UserPreferences>) => {
        setPreferences(prev => {
            const updated = { ...prev, ...newPrefs };
            if (typeof window !== 'undefined') {
                try {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
                } catch (e) {
                    console.error('Failed to save preferences:', e);
                }
            }
            return updated;
        });
    }, []);

    // Update individual preference
    const updatePreference = useCallback(<K extends keyof UserPreferences>(
        key: K,
        value: UserPreferences[K]
    ) => {
        savePreferences({ [key]: value });
    }, [savePreferences]);

    // Theme shortcuts
    const setTheme = useCallback((theme: ThemeType) => {
        updatePreference('theme', theme);
    }, [updatePreference]);

    // Reset to defaults
    const resetPreferences = useCallback(() => {
        setPreferences(DEFAULT_PREFERENCES);
        if (typeof window !== 'undefined') {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PREFERENCES));
            } catch (e) {
                console.error('Failed to reset preferences:', e);
            }
        }
    }, []);

    return {
        preferences,
        isLoaded,
        savePreferences,
        updatePreference,
        setTheme,
        resetPreferences,
    };
}
