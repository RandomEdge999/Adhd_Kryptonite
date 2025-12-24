/**
 * Narration Controls Component
 */

'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
    Play,
    Pause,
    SkipBack,
    SkipForward,
    Headphones,
    Volume2,
    Gauge,
    Square,
    AudioWaveform,
    Highlighter,
    RotateCcw,
    RefreshCw
} from 'lucide-react';
import { Button, Slider } from '@/components/ui';
import { TtsProvider, UserPreferences } from '@/types';
import { OpenTtsVoice } from '@/lib/narration';
import './tools.css';

export interface NarrationControlsProps {
    isPlaying: boolean;
    isPaused: boolean;
    onPlay: () => void;
    onPause: () => void;
    onStop: () => void;
    onPrevSentence: () => void;
    onNextSentence: () => void;
    onRestartParagraph: () => void;
    preferences: UserPreferences;
    onPreferenceChange: <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => void;
    voices: SpeechSynthesisVoice[];
    openTtsVoices: OpenTtsVoice[];
    openTtsStatus: 'idle' | 'loading' | 'ready' | 'error';
    openTtsError?: string | null;
    onRefreshSystemVoices: () => void;
    onRefreshOpenTtsVoices: () => void;
    narrationError?: string | null;
    disabled?: boolean;
    supportsWordHighlight?: boolean | null;
}

export function NarrationControls({
    isPlaying,
    isPaused,
    onPlay,
    onPause,
    onStop,
    onPrevSentence,
    onNextSentence,
    onRestartParagraph,
    preferences,
    onPreferenceChange,
    voices,
    openTtsVoices,
    openTtsStatus,
    openTtsError,
    onRefreshSystemVoices,
    onRefreshOpenTtsVoices,
    narrationError,
    disabled = false,
    supportsWordHighlight = true,
}: NarrationControlsProps) {
    const wordHighlightDisabled = supportsWordHighlight === false;
    const isActive = isPlaying && !isPaused;
    const [voiceQuery, setVoiceQuery] = useState('');
    const provider = preferences.ttsProvider;
    const supportsPitch = provider === 'system';

    useEffect(() => {
        setVoiceQuery('');
    }, [provider]);

    const filteredSystemVoices = useMemo(() => {
        if (!voiceQuery.trim()) return voices;
        const query = voiceQuery.trim().toLowerCase();
        return voices.filter((voice) => (
            `${voice.name} ${voice.lang}`.toLowerCase().includes(query)
        ));
    }, [voiceQuery, voices]);

    const filteredOpenTtsVoices = useMemo(() => {
        if (!voiceQuery.trim()) return openTtsVoices;
        const query = voiceQuery.trim().toLowerCase();
        return openTtsVoices.filter((voice) => (
            `${voice.name} ${voice.language ?? ''}`.toLowerCase().includes(query)
        ));
    }, [openTtsVoices, voiceQuery]);

    const handleProviderChange = (next: TtsProvider) => {
        onPreferenceChange('ttsProvider', next);
    };

    return (
        <div className="tools-section">
            <div className="tools-section-title">
                <Headphones size={14} />
                <span>Narration</span>
            </div>

            <div className="tools-section-content narration-controls">
                <div className="segmented-control">
                    <div
                        className="segmented-item"
                        data-active={provider === 'system'}
                        onClick={() => handleProviderChange('system')}
                    >
                        System
                    </div>
                    <div
                        className="segmented-item"
                        data-active={provider === 'openTts'}
                        onClick={() => handleProviderChange('openTts')}
                    >
                        OpenTTS
                    </div>
                </div>

                {/* Main Controls (Play/Pause/Skip) */}
                <div className="narration-main">
                    <Button
                        variant="ghost"
                        iconOnly
                        onClick={onPrevSentence}
                        disabled={disabled}
                        aria-label="Previous sentence"
                        title="Previous sentence"
                    >
                        <SkipBack size={20} />
                    </Button>

                    <Button
                        variant="ghost"
                        iconOnly
                        onClick={onRestartParagraph}
                        disabled={disabled}
                        aria-label="Restart paragraph"
                        title="Restart paragraph"
                    >
                        <RotateCcw size={20} />
                    </Button>

                    <button
                        className="play-button"
                        onClick={isActive ? onPause : onPlay}
                        disabled={disabled}
                        aria-label={isActive ? "Pause" : "Play"}
                        title={isActive ? "Pause" : "Play"}
                    >
                        {isActive ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
                    </button>

                    <Button
                        variant="ghost"
                        iconOnly
                        onClick={onStop}
                        disabled={disabled}
                        aria-label="Stop"
                        title="Stop"
                    >
                        <Square size={20} />
                    </Button>

                    <Button
                        variant="ghost"
                        iconOnly
                        onClick={onNextSentence}
                        disabled={disabled}
                        aria-label="Next sentence"
                        title="Next sentence"
                    >
                        <SkipForward size={20} />
                    </Button>
                </div>

                {/* Voice Controls */}
                <div className="voice-controls">
                    <div className="voice-search-row">
                        <input
                            className="voice-search"
                            type="search"
                            value={voiceQuery}
                            onChange={(e) => setVoiceQuery(e.target.value)}
                            placeholder="Search voices..."
                            aria-label="Search voices"
                            disabled={disabled}
                        />
                        <Button
                            variant="ghost"
                            size="sm"
                            iconOnly
                            onClick={provider === 'system' ? onRefreshSystemVoices : onRefreshOpenTtsVoices}
                            disabled={disabled}
                            aria-label="Refresh voices"
                            title="Refresh voices"
                        >
                            <RefreshCw size={16} />
                        </Button>
                    </div>

                    {provider === 'system' && (
                        <div className="voice-select-wrapper">
                            <select
                                className="voice-select"
                                value={preferences.voiceUri || ''}
                                onChange={(e) => onPreferenceChange('voiceUri', e.target.value)}
                                disabled={disabled}
                                aria-label="Select voice"
                            >
                                <option value="">Default System Voice</option>
                                {filteredSystemVoices.map((voice) => (
                                    <option key={voice.voiceURI} value={voice.voiceURI}>
                                        {voice.name} ({voice.lang})
                                    </option>
                                ))}
                            </select>
                            <div className="voice-meta">
                                {voices.length} system voices available
                            </div>
                            {voices.length === 0 && (
                                <div className="hint-text">
                                    No system voices detected. Click refresh or try another browser.
                                </div>
                            )}
                        </div>
                    )}

                    {provider === 'openTts' && (
                        <div className="voice-select-wrapper">
                            <input
                                className="voice-endpoint"
                                type="text"
                                value={preferences.openTtsUrl}
                                onChange={(e) => onPreferenceChange('openTtsUrl', e.target.value)}
                                placeholder="OpenTTS URL (e.g., http://localhost:5500)"
                                aria-label="OpenTTS server URL"
                                disabled={disabled}
                            />
                            <select
                                className="voice-select"
                                value={preferences.openTtsVoice || ''}
                                onChange={(e) => onPreferenceChange('openTtsVoice', e.target.value)}
                                disabled={disabled || !openTtsVoices.length}
                                aria-label="Select OpenTTS voice"
                            >
                                <option value="">Select OpenTTS Voice</option>
                                {filteredOpenTtsVoices.map((voice) => (
                                    <option key={voice.id} value={voice.id}>
                                        {voice.name}{voice.language ? ` (${voice.language})` : ''}
                                    </option>
                                ))}
                            </select>
                            <div className="voice-meta" data-state={openTtsStatus}>
                                {openTtsStatus === 'loading' && 'Loading OpenTTS voices...'}
                                {openTtsStatus === 'error' && openTtsError}
                                {openTtsStatus === 'ready' && `${openTtsVoices.length} OpenTTS voices available`}
                                {openTtsStatus === 'idle' && 'Enter an OpenTTS URL to load voices.'}
                            </div>
                            <div className="hint-text">
                                OpenTTS is self-hosted and privacy-first. Text is sent to your server only.
                            </div>
                        </div>
                    )}
                </div>

                {/* Speed Slider */}
                <div className="control-row">
                    <Gauge size={14} className="control-icon" />
                    <Slider
                        value={preferences.speechRate}
                        onChange={(v) => onPreferenceChange('speechRate', v)}
                        min={0.5}
                        max={2.0}
                        step={0.1}
                        label="Speed"
                        valueLabel={(v) => `${v}x`}
                        disabled={disabled}
                    />
                </div>

                {/* Pitch Slider */}
                <div className="control-row">
                    <AudioWaveform size={14} className="control-icon" />
                    <Slider
                        value={preferences.speechPitch}
                        onChange={(v) => onPreferenceChange('speechPitch', v)}
                        min={0.5}
                        max={2.0}
                        step={0.1}
                        label="Pitch"
                        valueLabel={(v) => `${v}x`}
                        disabled={disabled || !supportsPitch}
                    />
                </div>
                {!supportsPitch && (
                    <div className="hint-text">Pitch is not supported for OpenTTS.</div>
                )}

                {/* Volume Slider */}
                <div className="control-row">
                    <Volume2 size={14} className="control-icon" />
                    <Slider
                        value={preferences.speechVolume}
                        onChange={(v) => onPreferenceChange('speechVolume', v)}
                        min={0}
                        max={1}
                        step={0.1}
                        label="Volume"
                        valueLabel={(v) => `${Math.round(v * 100)}%`}
                        disabled={disabled}
                    />
                </div>

                {/* Highlighting */}
                <div className="highlight-controls">
                    <div className="tools-section-title">
                        <Highlighter size={14} />
                        <span>Highlighting</span>
                    </div>
                    <div className="segmented-control">
                        <div
                            className="segmented-item"
                            data-active={preferences.highlightMode === 'word'}
                            data-disabled={wordHighlightDisabled}
                            onClick={() => {
                                if (!wordHighlightDisabled) onPreferenceChange('highlightMode', 'word');
                            }}
                        >
                            Word
                        </div>
                        <div
                            className="segmented-item"
                            data-active={preferences.highlightMode === 'sentence'}
                            data-disabled={wordHighlightDisabled}
                            onClick={() => {
                                if (!wordHighlightDisabled) onPreferenceChange('highlightMode', 'sentence');
                            }}
                        >
                            Sentence
                        </div>
                        <div
                            className="segmented-item"
                            data-active={preferences.highlightMode === 'paragraph'}
                            onClick={() => onPreferenceChange('highlightMode', 'paragraph')}
                        >
                            Paragraph
                        </div>
                    </div>
                    {wordHighlightDisabled && (
                        <div className="hint-text">
                            Sentence and word highlighting are unavailable in this browser. Using paragraph highlight instead.
                        </div>
                    )}
                    {narrationError && (
                        <div className="hint-text">{narrationError}</div>
                    )}
                </div>
            </div>
        </div>
    );
}
