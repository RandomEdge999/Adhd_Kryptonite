/**
 * Focus Modes Component
 * Bionic Reading, Line Focus, Reading Ruler
 */

'use client';

import React from 'react';
import { Focus, BookOpen, Ruler } from 'lucide-react';
import { Toggle, Slider } from '@/components/ui';
import { UserPreferences } from '@/types';
import './tools.css';

export interface FocusModesProps {
    preferences: UserPreferences;
    onPreferenceChange: <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => void;
}

export function FocusModes({ preferences, onPreferenceChange }: FocusModesProps) {
    return (
        <div className="tools-section">
            <div className="tools-section-title">
                <Focus size={14} />
                <span>Focus Modes</span>
            </div>

            <div className="tools-section-content focus-modes">
                {/* Focus Mode */}
                <div className="focus-mode-item">
                    <div className="focus-mode-header">
                        <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: '13px', fontWeight: 500 }}>
                            <Focus size={14} />
                            Focus Mode
                        </span>
                        <Toggle
                            checked={preferences.focusMode}
                            onChange={(v) => onPreferenceChange('focusMode', v)}
                            id="focus-mode-toggle"
                        />
                    </div>
                    <div className="hint-text">
                        Hide the tools panel for a full-screen reading view.
                    </div>
                </div>

                {/* Bionic Reading */}
                <div className="focus-mode-item">
                    <div className="focus-mode-header">
                        <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: '13px', fontWeight: 500 }}>
                            <BookOpen size={14} />
                            Bionic Reading
                        </span>
                        <Toggle
                            checked={preferences.bionicReading}
                            onChange={(v) => onPreferenceChange('bionicReading', v)}
                            id="bionic-toggle"
                        />
                    </div>
                    {preferences.bionicReading && (
                        <div className="animate-in">
                            <Slider
                                value={preferences.bionicIntensity}
                                onChange={(v) => onPreferenceChange('bionicIntensity', v)}
                                min={20}
                                max={60}
                                step={5}
                                label="Intensity"
                                valueLabel={(v) => `${v}%`}
                            />
                        </div>
                    )}
                </div>

                {/* Line Focus */}
                <div className="focus-mode-item">
                    <div className="focus-mode-header">
                        <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: '13px', fontWeight: 500 }}>
                            <Focus size={14} />
                            Line Focus
                        </span>
                        <Toggle
                            checked={preferences.lineFocus}
                            onChange={(v) => onPreferenceChange('lineFocus', v)}
                            id="line-focus-toggle"
                        />
                    </div>
                    {preferences.lineFocus && (
                        <div className="animate-in">
                            <Slider
                                value={preferences.lineFocusIntensity}
                                onChange={(v) => onPreferenceChange('lineFocusIntensity', v)}
                                min={30}
                                max={90}
                                step={10}
                                label="Dim Amount"
                                valueLabel={(v) => `${v}%`}
                            />
                        </div>
                    )}
                </div>

                {/* Reading Ruler */}
                <div className="focus-mode-item">
                    <div className="focus-mode-header">
                        <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: '13px', fontWeight: 500 }}>
                            <Ruler size={14} />
                            Reading Ruler
                        </span>
                        <Toggle
                            checked={preferences.readingRuler}
                            onChange={(v) => onPreferenceChange('readingRuler', v)}
                            id="ruler-toggle"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
