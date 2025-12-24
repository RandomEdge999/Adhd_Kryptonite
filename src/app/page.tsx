/**
 * ADHD Kryptonite - Main Dashboard
 * Two-pane layout with Reader View and Focus Tools
 */

'use client';

import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { Focus, PanelRightOpen, Settings, X } from 'lucide-react';
import {
  URLInput,
  ReaderView,
  LoadingSkeleton,
  EmptyState,
  ErrorState
} from '@/components/reader';
import {
  NarrationControls,
  ThemeSelector,
  FocusModes,
  TypographyControls,
  OnboardingOverlay,
  QuickActions,
  CommandPalette
} from '@/components/tools';
import { Button } from '@/components/ui';
import { useArticle, usePreferences } from '@/hooks';
import { useSpeech } from '@/lib/narration';
import { BrandMark } from '@/components/BrandMark';
import {
  findSentenceIndex,
  findWordIndex,
  getSentenceRanges,
  getWordStarts,
  type SentenceRange
} from '@/lib/narration/segments';
import { ArticleBlock, ThemeType } from '@/types';
import './page.css';

function focusUrlInput() {
  const input = document.querySelector<HTMLInputElement>('input[aria-label="Article URL"]');
  if (input) {
    input.focus();
    input.select();
  }
}

export default function Home() {
  const { preferences, updatePreference, isLoaded } = usePreferences();
  const { state, loadArticle, retry, article, isLoading, error } = useArticle();

  const [toolsPaneOpen, setToolsPaneOpen] = useState(true);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [speakingBlockId, setSpeakingBlockId] = useState<string | null>(null);
  const [rulerPosition, setRulerPosition] = useState(0);
  const [narrationError, setNarrationError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(max-width: 1024px)').matches) {
      setToolsPaneOpen(false);
    }
  }, []);

  const speakingBlockIdRef = useRef<string | null>(null);
  const wordStartsRef = useRef<number[]>([]);
  const activeWordRef = useRef<HTMLElement | null>(null);
  const sentenceRangesRef = useRef<SentenceRange[]>([]);
  const activeSentenceRef = useRef<{ blockId: string; startWordIndex: number; endWordIndex: number } | null>(null);

  const clearActiveWordHighlight = useCallback(() => {
    if (activeWordRef.current) {
      activeWordRef.current.classList.remove('word-active');
      activeWordRef.current = null;
    }
  }, []);

  const clearSentenceHighlight = useCallback(() => {
    if (!activeSentenceRef.current) return;
    const { blockId, startWordIndex, endWordIndex } = activeSentenceRef.current;
    const container = document.querySelector<HTMLElement>(`[data-block-id="${blockId}"]`);
    if (container) {
      for (let i = startWordIndex; i <= endWordIndex; i++) {
        const word = container.querySelector<HTMLElement>(`[data-word-index="${i}"]`);
        if (word) {
          word.classList.remove('sentence-active');
        }
      }
    }
    activeSentenceRef.current = null;
  }, []);

  // Speech synthesis
  const blocks = article?.blocks || [];
  const speech = useSpeech(blocks, {
    provider: preferences.ttsProvider,
    openTtsUrl: preferences.openTtsUrl,
    openTtsVoice: preferences.openTtsVoice,
    rate: preferences.speechRate,
    pitch: preferences.speechPitch,
    volume: preferences.speechVolume,
    voiceUri: preferences.voiceUri,
    onError: (message) => setNarrationError(message),
    onBlockStart: (blockId) => {
      setSpeakingBlockId(blockId);
      speakingBlockIdRef.current = blockId;
      clearActiveWordHighlight();
      clearSentenceHighlight();

      if (preferences.highlightMode === 'word' || preferences.highlightMode === 'sentence') {
        const block = blocks.find((item) => item.id === blockId);
        wordStartsRef.current = block ? getWordStarts(block.content) : [];
        sentenceRangesRef.current = block && preferences.highlightMode === 'sentence'
          ? getSentenceRanges(block.content, wordStartsRef.current)
          : [];
      } else {
        wordStartsRef.current = [];
        sentenceRangesRef.current = [];
      }
    },
    onBlockEnd: () => {
      setSpeakingBlockId(null);
      speakingBlockIdRef.current = null;
      wordStartsRef.current = [];
      sentenceRangesRef.current = [];
      clearActiveWordHighlight();
      clearSentenceHighlight();
    },
    onWord: (charIndex) => {
      if (preferences.highlightMode === 'word') {
        const blockId = speakingBlockIdRef.current;
        if (!blockId) return;

        const wordStarts = wordStartsRef.current;
        if (!wordStarts.length) return;

        const wordIndex = findWordIndex(wordStarts, charIndex);
        const container = document.querySelector<HTMLElement>(`[data-block-id="${blockId}"]`);
        if (!container) return;

        const next = container.querySelector<HTMLElement>(`[data-word-index="${wordIndex}"]`);
        if (!next || next === activeWordRef.current) return;

        if (activeWordRef.current) {
          activeWordRef.current.classList.remove('word-active');
        }
        next.classList.add('word-active');
        activeWordRef.current = next;
        return;
      }

      if (preferences.highlightMode !== 'sentence') return;
      const blockId = speakingBlockIdRef.current;
      if (!blockId) return;

      const ranges = sentenceRangesRef.current;
      if (!ranges.length) return;

      const sentenceIndex = findSentenceIndex(ranges, charIndex);
      const range = ranges[sentenceIndex];
      if (!range) return;

      if (
        activeSentenceRef.current
        && activeSentenceRef.current.blockId === blockId
        && activeSentenceRef.current.startWordIndex === range.startWordIndex
        && activeSentenceRef.current.endWordIndex === range.endWordIndex
      ) {
        return;
      }

      const container = document.querySelector<HTMLElement>(`[data-block-id="${blockId}"]`);
      if (!container) return;

      clearSentenceHighlight();
      for (let i = range.startWordIndex; i <= range.endWordIndex; i++) {
        const word = container.querySelector<HTMLElement>(`[data-word-index="${i}"]`);
        if (word) {
          word.classList.add('sentence-active');
        }
      }
      activeSentenceRef.current = {
        blockId,
        startWordIndex: range.startWordIndex,
        endWordIndex: range.endWordIndex,
      };
    },
    onEnd: () => {
      setSpeakingBlockId(null);
      speakingBlockIdRef.current = null;
      wordStartsRef.current = [];
      sentenceRangesRef.current = [];
      clearActiveWordHighlight();
      clearSentenceHighlight();
    },
  });

  const supportsWordHighlight = speech.supportsWordBoundary !== false;

  // Handle block click for read-paragraph
  const handleBlockClick = useCallback((block: ArticleBlock) => {
    speech.speakSingleBlock(block);
  }, [speech]);

  // Read selected text
  const handleReadSelection = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim()) {
      setNarrationError(null);
      speech.speakText(selection.toString());
    }
  }, [speech]);

  const handlePlay = useCallback(() => {
    setNarrationError(null);
    speech.play();
  }, [speech]);

  const handlePause = useCallback(() => {
    speech.pause();
  }, [speech]);

  const handleStop = useCallback(() => {
    speech.stop();
    setNarrationError(null);
  }, [speech]);

  useEffect(() => {
    setNarrationError(null);
  }, [preferences.ttsProvider, preferences.openTtsUrl, preferences.openTtsVoice]);

  useEffect(() => {
    if (preferences.focusMode && toolsPaneOpen) {
      setToolsPaneOpen(false);
    }
  }, [preferences.focusMode, toolsPaneOpen]);

  const isSpeaking = speech.isPlaying && !speech.isPaused;

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
        return;
      }

      if (commandPaletteOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setCommandPaletteOpen(false);
        }
        return;
      }

      // Ignore if typing in input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key) {
        case ' ':
          e.preventDefault();
          if (isSpeaking) {
            handlePause();
          } else {
            handlePlay();
          }
          break;
        case 'Escape':
          handleStop();
          clearActiveWordHighlight();
          clearSentenceHighlight();
          setToolsPaneOpen(false);
          updatePreference('focusMode', false);
          updatePreference('lineFocus', false);
          updatePreference('readingRuler', false);
          window.getSelection()?.removeAllRanges();
          break;
        case 'j':
        case 'J':
          speech.nextBlock();
          break;
        case 'k':
        case 'K':
          speech.prevBlock();
          break;
        case '=':
        case '+':
          updatePreference('speechRate', Math.min(2, preferences.speechRate + 0.1));
          break;
        case '-':
          updatePreference('speechRate', Math.max(0.5, preferences.speechRate - 0.1));
          break;
        case 'r':
        case 'R':
          // Read selection shortcut
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            handleReadSelection();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    speech,
    isSpeaking,
    preferences.speechRate,
    updatePreference,
    handleReadSelection,
    handlePause,
    handlePlay,
    handleStop,
    commandPaletteOpen,
    clearActiveWordHighlight,
    clearSentenceHighlight,
  ]);

  // Reading ruler mouse tracking
  useEffect(() => {
    if (!preferences.readingRuler) return;

    const handleMouseMove = (e: MouseEvent) => {
      setRulerPosition(e.clientY - 30);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [preferences.readingRuler]);

  useEffect(() => {
    if (preferences.highlightMode !== 'word') {
      clearActiveWordHighlight();
    }
    if (preferences.highlightMode !== 'sentence') {
      clearSentenceHighlight();
    }
  }, [preferences.highlightMode, clearActiveWordHighlight, clearSentenceHighlight]);

  const commandActions = useMemo(() => {
    const cycleTheme = () => {
      const order: ThemeType[] = ['light', 'sepia', 'dark'];
      const next = order[(order.indexOf(preferences.theme) + 1) % order.length];
      updatePreference('theme', next);
    };

    return [
      {
        id: 'play-pause',
        label: speech.isPlaying ? (speech.isPaused ? 'Resume narration' : 'Pause narration') : 'Play narration',
        shortcut: 'Space',
        onSelect: speech.isPlaying ? (speech.isPaused ? handlePlay : handlePause) : handlePlay,
        disabled: !article,
      },
      {
        id: 'stop',
        label: 'Stop narration',
        shortcut: 'Esc',
        onSelect: handleStop,
        disabled: !article,
      },
      {
        id: 'prev-sentence',
        label: 'Previous sentence',
        onSelect: speech.prevSentence,
        disabled: !article,
      },
      {
        id: 'next-sentence',
        label: 'Next sentence',
        onSelect: speech.nextSentence,
        disabled: !article,
      },
      {
        id: 'restart-paragraph',
        label: 'Restart paragraph',
        onSelect: speech.restartBlock,
        disabled: !article,
      },
      {
        id: 'read-selection',
        label: 'Read selection',
        shortcut: 'Ctrl+R',
        onSelect: handleReadSelection,
        disabled: !article,
      },
      {
        id: 'focus-url',
        label: 'Focus URL bar',
        shortcut: 'Ctrl+L',
        onSelect: focusUrlInput,
      },
      {
        id: 'toggle-bionic',
        label: preferences.bionicReading ? 'Disable bionic reading' : 'Enable bionic reading',
        onSelect: () => updatePreference('bionicReading', !preferences.bionicReading),
      },
      {
        id: 'toggle-line-focus',
        label: preferences.lineFocus ? 'Disable line focus' : 'Enable line focus',
        onSelect: () => updatePreference('lineFocus', !preferences.lineFocus),
      },
      {
        id: 'toggle-ruler',
        label: preferences.readingRuler ? 'Hide reading ruler' : 'Show reading ruler',
        onSelect: () => updatePreference('readingRuler', !preferences.readingRuler),
      },
      {
        id: 'cycle-theme',
        label: 'Cycle theme',
        onSelect: cycleTheme,
      },
      {
        id: 'toggle-tools',
        label: toolsPaneOpen ? 'Close tools panel' : 'Open tools panel',
        onSelect: () => setToolsPaneOpen((prev) => !prev),
      },
      {
        id: 'toggle-focus',
        label: preferences.focusMode ? 'Exit focus mode' : 'Enter focus mode',
        onSelect: () => updatePreference('focusMode', !preferences.focusMode),
      },
    ];
  }, [
    article,
    handleReadSelection,
    preferences.bionicReading,
    preferences.lineFocus,
    preferences.readingRuler,
    preferences.theme,
    setToolsPaneOpen,
    speech.isPaused,
    speech.isPlaying,
    handlePause,
    handlePlay,
    speech.nextSentence,
    speech.prevSentence,
    speech.restartBlock,
    handleStop,
    toolsPaneOpen,
    updatePreference,
    preferences.focusMode,
  ]);

  // Don't render until preferences are loaded
  if (!isLoaded) {
    return null;
  }

  return (
    <div
      className="app-container"
      data-focus-mode={preferences.focusMode}
      data-tools-open={toolsPaneOpen}
    >
      {/* Onboarding for first-time users */}
      <OnboardingOverlay />

      <main className="reader-pane">
        <div className="reader-header-area">
          <div className="dashboard-logo">
            <BrandMark size={32} />
            <div>
              <div className="logo-title">ADHD Kryptonite</div>
              <div className="logo-subtitle">Focus-first reader</div>
            </div>
          </div>
          <URLInput
            onSubmit={loadArticle}
            isLoading={isLoading}
          />
          <div className="reader-header-actions">
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={() => updatePreference('focusMode', !preferences.focusMode)}
              aria-label={preferences.focusMode ? 'Exit focus mode' : 'Enter focus mode'}
              title={preferences.focusMode ? 'Exit focus mode' : 'Enter focus mode'}
            >
              <Focus size={18} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={() => setToolsPaneOpen((prev) => !prev)}
              aria-label={toolsPaneOpen ? 'Close tools panel' : 'Open tools panel'}
              title={toolsPaneOpen ? 'Close tools panel' : 'Open tools panel'}
            >
              <PanelRightOpen size={18} />
            </Button>
          </div>
        </div>

        {state.status === 'idle' && <EmptyState />}
        {state.status === 'loading' && <LoadingSkeleton />}
        {state.status === 'error' && error && (
          <ErrorState error={error} onRetry={retry} />
        )}
        {state.status === 'success' && article && (
          <ReaderView
            article={article}
            speakingBlockId={speakingBlockId}
            onBlockClick={handleBlockClick}
            preferences={preferences}
            supportsWordHighlight={supportsWordHighlight}
          />
        )}

        {/* Reading Ruler */}
        {preferences.readingRuler && (
          <div className="reading-ruler-container" aria-hidden="true">
            <div
              className="reading-ruler"
              style={{ top: rulerPosition }}
            />
          </div>
        )}
      </main>

      {/* Tools Pane - Floating Sidebar */}
      <aside
        className="tools-pane"
        data-open={toolsPaneOpen}
        aria-label="Focus Tools"
      >
        <div className="tools-panel">
          <div className="tools-header">
            <h2 className="tools-title">Control Center</h2>
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={() => setToolsPaneOpen(false)}
              className="tools-pane-close"
              aria-label="Close tools"
            >
              <X size={18} />
            </Button>
          </div>

          <NarrationControls
            isPlaying={speech.isPlaying}
            isPaused={speech.isPaused}
            onPlay={handlePlay}
            onPause={handlePause}
            onStop={handleStop}
            onPrevSentence={speech.prevSentence}
            onNextSentence={speech.nextSentence}
            onRestartParagraph={speech.restartBlock}
            preferences={preferences}
            onPreferenceChange={updatePreference}
            voices={speech.voices}
            openTtsVoices={speech.openTtsVoices}
            openTtsStatus={speech.openTtsStatus}
            openTtsError={speech.openTtsError}
            onRefreshSystemVoices={speech.refreshSystemVoices}
            onRefreshOpenTtsVoices={speech.refreshOpenTtsVoices}
            narrationError={narrationError}
            disabled={!article}
            supportsWordHighlight={speech.supportsWordBoundary}
          />

          <QuickActions
            article={article || null}
            onReadSelection={handleReadSelection}
          />

          <ThemeSelector
            preferences={preferences}
            onPreferenceChange={updatePreference}
          />

          <FocusModes
            preferences={preferences}
            onPreferenceChange={updatePreference}
          />

          <TypographyControls
            preferences={preferences}
            onPreferenceChange={updatePreference}
          />

          <div className="shortcuts-hint">
            <div className="shortcut-row"><span>Space</span> <span>Play/Pause</span></div>
            <div className="shortcut-row"><span>J / K</span> <span>Next/Prev</span></div>
            <div className="shortcut-row"><span>Ctrl+R</span> <span>Read Select</span></div>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {toolsPaneOpen && (
        <div
          className="tools-pane-overlay"
          onClick={() => setToolsPaneOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Floating Tools Toggle (Mobile) */}
      <Button
        variant="primary"
        iconOnly
        className="tools-pane-toggle"
        onClick={() => setToolsPaneOpen(true)}
        aria-label="Open tools panel"
      >
        <Settings size={28} />
      </Button>

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        actions={commandActions}
      />
    </div>
  );
}
