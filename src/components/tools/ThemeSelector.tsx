/**
 * Theme Selector Component
 */

'use client';

import React from 'react';
import { Sun, Moon, Coffee, Palette, Contrast } from 'lucide-react';
import { Toggle, Slider } from '@/components/ui';
import { ThemeType, UserPreferences } from '@/types';
import './tools.css';

export interface ThemeSelectorProps {
    preferences: UserPreferences;
    onPreferenceChange: <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => void;
}

export function ThemeSelector({ preferences, onPreferenceChange }: ThemeSelectorProps) {
    const themes: { value: ThemeType; label: string; icon: React.ReactNode }[] = [
        { value: 'light', label: 'Light', icon: <Sun size={16} /> },
        { value: 'dark', label: 'Dark', icon: <Moon size={16} /> },
        { value: 'sepia', label: 'Sepia', icon: <Coffee size={16} /> },
    ];

    return (
        <div className="tools-section">
            <div className="tools-section-title">
                <Palette size={14} />
                <span>Theme</span>
            </div>

            <div className="segmented-control">
                <div
                    className="segmented-item"
                    data-active={preferences.theme === 'light'}
                    onClick={() => onPreferenceChange('theme', 'light')}
                >
                    Light
                </div>
                <div
                    className="segmented-item"
                    data-active={preferences.theme === 'sepia'}
                    onClick={() => onPreferenceChange('theme', 'sepia')}
                >
                    Sepia
                </div>
                <div
                    className="segmented-item"
                    data-active={preferences.theme === 'dark'}
                    onClick={() => onPreferenceChange('theme', 'dark')}
                >
                    Dark
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--space-2)' }}>
                <span style={{ fontSize: '13px', color: 'hsl(var(--fg-secondary))', fontWeight: 500 }}>High Contrast</span>
                <Toggle
                    checked={preferences.highContrast}
                    onChange={(checked) => onPreferenceChange('highContrast', checked)}
                    label="High Contrast Mode"
                />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--space-2)' }}>
                <span style={{ fontSize: '13px', color: 'hsl(var(--fg-secondary))', fontWeight: 500 }}>Reduced Motion</span>
                <Toggle
                    checked={preferences.reducedMotion}
                    onChange={(checked) => onPreferenceChange('reducedMotion', checked)}
                    label="Reduced Motion"
                />
            </div>

            <div className="control-row" style={{ marginTop: 'var(--space-2)' }}>
                <Contrast size={14} className="control-icon" />
                <Slider
                    value={preferences.contrast}
                    onChange={(v) => onPreferenceChange('contrast', v)}
                    min={80}
                    max={140}
                    step={5}
                    label="Contrast"
                    valueLabel={(v) => `${v}%`}
                />
            </div>
        </div>
    );
}
