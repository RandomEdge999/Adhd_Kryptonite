/**
 * Typography Controls Component
 */

'use client';

import React from 'react';
import { Type, AlignLeft } from 'lucide-react';
import { Slider } from '@/components/ui';
import { UserPreferences, FontFamily } from '@/types';
import './tools.css';

export interface TypographyControlsProps {
    preferences: UserPreferences;
    onPreferenceChange: <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => void;
}

export function TypographyControls({ preferences, onPreferenceChange }: TypographyControlsProps) {
    const fonts: { value: FontFamily; label: string }[] = [
        { value: 'default', label: 'System Default' },
        { value: 'accessible', label: 'Atkinson Hyperlegible' },
        { value: 'dyslexic', label: 'OpenDyslexic' },
    ];

    return (
        <div className="tools-section">
            <div className="tools-section-title">
                <Type size={14} />
                <span>Typography</span>
            </div>

            <div className="tools-section-content typography-controls">
                {/* Font Family */}
                <div className="voice-select-wrapper" style={{ marginBottom: 'var(--space-4)' }}>
                    <select
                        className="voice-select"
                        value={preferences.fontFamily}
                        onChange={(e) => onPreferenceChange('fontFamily', e.target.value as FontFamily)}
                        aria-label="Select font"
                    >
                        {fonts.map((font) => (
                            <option key={font.value} value={font.value}>
                                {font.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Font Size */}
                <div className="animate-in delay-100">
                    <Slider
                        value={preferences.fontSize}
                        onChange={(v) => onPreferenceChange('fontSize', v)}
                        min={14}
                        max={28}
                        step={1}
                        label="Font Size"
                        valueLabel={(v) => `${v}px`}
                    />
                </div>

                {/* Line Height */}
                <div className="animate-in delay-200">
                    <Slider
                        value={preferences.lineHeight}
                        onChange={(v) => onPreferenceChange('lineHeight', v)}
                        min={1.2}
                        max={2.4}
                        step={0.1}
                        label="Line Height"
                        valueLabel={(v) => v.toFixed(1)}
                    />
                </div>

                {/* Paragraph Spacing */}
                <div className="animate-in delay-300">
                    <Slider
                        value={preferences.paragraphSpacing}
                        onChange={(v) => onPreferenceChange('paragraphSpacing', v)}
                        min={0.5}
                        max={3}
                        step={0.25}
                        label="Paragraph Spacing"
                        valueLabel={(v) => `${v}em`}
                    />
                </div>

                {/* Column Width */}
                <div className="animate-in delay-400">
                    <Slider
                        value={preferences.columnWidth}
                        onChange={(v) => onPreferenceChange('columnWidth', v)}
                        min={400}
                        max={900}
                        step={20}
                        label="Column Width"
                        valueLabel={(v) => `${v}px`}
                    />
                </div>

                {/* Zoom */}
                <div className="animate-in delay-400">
                    <Slider
                        value={preferences.zoom}
                        onChange={(v) => onPreferenceChange('zoom', v)}
                        min={80}
                        max={140}
                        step={5}
                        label="Zoom"
                        valueLabel={(v) => `${v}%`}
                    />
                </div>
            </div>
        </div>
    );
}
