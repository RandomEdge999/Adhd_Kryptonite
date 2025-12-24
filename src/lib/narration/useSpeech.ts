/**
 * Speech Synthesis Hook
 * Wrapper around the Web Speech API
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { ArticleBlock, TtsProvider } from '@/types';
import { getSentenceBoundaries } from './segments';
import { fetchOpenTtsAudio, fetchOpenTtsVoices, OpenTtsVoice } from './openTts';

export interface UseSpeechOptions {
    provider?: TtsProvider;
    openTtsUrl?: string;
    openTtsVoice?: string;
    rate?: number;
    pitch?: number;
    volume?: number;
    voiceUri?: string;
    onBlockStart?: (blockId: string) => void;
    onBlockEnd?: (blockId: string) => void;
    onWord?: (charIndex: number) => void;
    onEnd?: () => void;
    onError?: (message: string) => void;
}

export function useSpeech(blocks: ArticleBlock[], options: UseSpeechOptions = {}) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
    const [supportsWordBoundary, setSupportsWordBoundary] = useState<boolean | null>(null);
    const [openTtsVoices, setOpenTtsVoices] = useState<OpenTtsVoice[]>([]);
    const [openTtsStatus, setOpenTtsStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
    const [openTtsError, setOpenTtsError] = useState<string | null>(null);

    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
    const currentBlockRef = useRef(0);
    const boundaryEventFiredRef = useRef(false);
    const utteranceOffsetRef = useRef(0);
    const currentCharIndexRef = useRef(0);
    const utteranceIdRef = useRef(0);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const openTtsAbortRef = useRef<AbortController | null>(null);
    const openTtsRequestIdRef = useRef(0);
    const openTtsObjectUrlRef = useRef<string | null>(null);

    const provider: TtsProvider = options.provider ?? 'system';
    const openTtsUrl = options.openTtsUrl?.trim() ?? '';
    const openTtsVoice = options.openTtsVoice ?? '';

    const cleanupOpenTtsAudio = useCallback(() => {
        openTtsAbortRef.current?.abort();
        openTtsAbortRef.current = null;
        openTtsRequestIdRef.current += 1;
        const audio = audioRef.current;
        if (!audio) return;
        audio.pause();
        audio.src = '';
        audio.onended = null;
        audio.onerror = null;
        audio.onplay = null;
        audio.onpause = null;
        if (openTtsObjectUrlRef.current) {
            URL.revokeObjectURL(openTtsObjectUrlRef.current);
            openTtsObjectUrlRef.current = null;
        }
    }, []);

    // Load available voices (with retries for browsers that populate late)
    useEffect(() => {
        if (typeof window === 'undefined' || !window.speechSynthesis) return;

        let retries = 0;
        let retryTimeout: number | null = null;

        const loadVoices = () => {
            const availableVoices = window.speechSynthesis.getVoices() || [];
            const sorted = [...availableVoices].sort((a, b) => {
                const left = `${a.lang} ${a.name}`.toLowerCase();
                const right = `${b.lang} ${b.name}`.toLowerCase();
                return left.localeCompare(right);
            });
            setVoices(sorted);
        };

        const retryLoad = () => {
            loadVoices();
            if (window.speechSynthesis.getVoices().length === 0 && retries < 5) {
                retries += 1;
                retryTimeout = window.setTimeout(retryLoad, 300);
            }
        };

        retryLoad();
        window.speechSynthesis.onvoiceschanged = loadVoices;

        return () => {
            if (retryTimeout !== null) {
                window.clearTimeout(retryTimeout);
            }
            window.speechSynthesis.onvoiceschanged = null;
        };
    }, []);

    const refreshSystemVoices = useCallback(() => {
        if (typeof window === 'undefined' || !window.speechSynthesis) return;
        const availableVoices = window.speechSynthesis.getVoices() || [];
        const sorted = [...availableVoices].sort((a, b) => {
            const left = `${a.lang} ${a.name}`.toLowerCase();
            const right = `${b.lang} ${b.name}`.toLowerCase();
            return left.localeCompare(right);
        });
        setVoices(sorted);
    }, []);

    const refreshOpenTtsVoices = useCallback(() => {
        if (!openTtsUrl) {
            setOpenTtsVoices([]);
            setOpenTtsStatus('idle');
            setOpenTtsError(null);
            return;
        }

        const controller = new AbortController();
        setOpenTtsStatus('loading');
        setOpenTtsError(null);

        fetchOpenTtsVoices(openTtsUrl, controller.signal)
            .then((list) => {
                setOpenTtsVoices(list);
                setOpenTtsStatus('ready');
            })
            .catch((error: Error) => {
                if (controller.signal.aborted) return;
                setOpenTtsVoices([]);
                setOpenTtsStatus('error');
                setOpenTtsError(error.message);
            });

        return () => controller.abort();
    }, [openTtsUrl]);

    useEffect(() => {
        if (provider !== 'openTts') return;
        const cleanup = refreshOpenTtsVoices();
        return () => {
            if (typeof cleanup === 'function') cleanup();
        };
    }, [provider, refreshOpenTtsVoices]);

    useEffect(() => {
        if (provider === 'openTts') {
            setSupportsWordBoundary(false);
        } else {
            setSupportsWordBoundary(null);
        }
    }, [provider]);

    useEffect(() => {
        cleanupOpenTtsAudio();
        window.speechSynthesis?.cancel();
        setIsPlaying(false);
        setIsPaused(false);
        utteranceOffsetRef.current = 0;
        currentCharIndexRef.current = 0;
    }, [cleanupOpenTtsAudio, provider]);

    useEffect(() => {
        if (audioRef.current) return;
        audioRef.current = new Audio();
    }, []);

    const speakBlockOpenTts = useCallback((blockIndex: number, startOffset = 0) => {
        if (blockIndex >= blocks.length) {
            setIsPlaying(false);
            options.onEnd?.();
            return;
        }

        if (!openTtsUrl) {
            options.onError?.('OpenTTS server URL is not configured.');
            setIsPlaying(false);
            return;
        }

        if (!openTtsVoice) {
            options.onError?.('Select an OpenTTS voice to start narration.');
            setIsPlaying(false);
            return;
        }

        const block = blocks[blockIndex];
        if (!block || !block.content.trim()) {
            currentBlockRef.current = blockIndex + 1;
            setCurrentBlockIndex(blockIndex + 1);
            speakBlockOpenTts(blockIndex + 1, 0);
            return;
        }

        const clampedOffset = Math.max(0, Math.min(startOffset, block.content.length));
        if (clampedOffset >= block.content.length) {
            const nextIndex = blockIndex + 1;
            currentBlockRef.current = nextIndex;
            setCurrentBlockIndex(nextIndex);
            speakBlockOpenTts(nextIndex, 0);
            return;
        }

        currentBlockRef.current = blockIndex;
        setCurrentBlockIndex(blockIndex);
        utteranceOffsetRef.current = clampedOffset;
        currentCharIndexRef.current = clampedOffset;

        cleanupOpenTtsAudio();
        openTtsRequestIdRef.current += 1;
        const requestId = openTtsRequestIdRef.current;

        const controller = new AbortController();
        openTtsAbortRef.current = controller;

        const textToSpeak = clampedOffset > 0 ? block.content.slice(clampedOffset) : block.content;

        fetchOpenTtsAudio(openTtsUrl, openTtsVoice, textToSpeak, controller.signal)
            .then((blob) => {
                if (requestId !== openTtsRequestIdRef.current) return;
                const audio = audioRef.current ?? new Audio();
                audioRef.current = audio;

                if (openTtsObjectUrlRef.current) {
                    URL.revokeObjectURL(openTtsObjectUrlRef.current);
                }
                const objectUrl = URL.createObjectURL(blob);
                openTtsObjectUrlRef.current = objectUrl;

                audio.src = objectUrl;
                audio.playbackRate = options.rate || 1;
                audio.volume = options.volume || 1;

                audio.onplay = () => {
                    if (requestId !== openTtsRequestIdRef.current) return;
                    setIsPlaying(true);
                    setIsPaused(false);
                    options.onBlockStart?.(block.id);
                };

                audio.onpause = () => {
                    if (requestId !== openTtsRequestIdRef.current) return;
                    if (!audio.ended) {
                        setIsPaused(true);
                    }
                };

                audio.onended = () => {
                    if (requestId !== openTtsRequestIdRef.current) return;
                    options.onBlockEnd?.(block.id);

                    const nextIndex = blockIndex + 1;
                    currentBlockRef.current = nextIndex;
                    setCurrentBlockIndex(nextIndex);

                    if (nextIndex < blocks.length) {
                        speakBlockOpenTts(nextIndex, 0);
                    } else {
                        setIsPlaying(false);
                        options.onEnd?.();
                    }
                };

                audio.onerror = () => {
                    if (requestId !== openTtsRequestIdRef.current) return;
                    options.onError?.('OpenTTS playback failed.');
                    setIsPlaying(false);
                };

                audio.play().catch(() => {
                    if (requestId !== openTtsRequestIdRef.current) return;
                    options.onError?.('OpenTTS playback failed.');
                    setIsPlaying(false);
                });
            })
            .catch((error: Error) => {
                if (controller.signal.aborted) return;
                options.onError?.(error.message || 'OpenTTS request failed.');
                setIsPlaying(false);
            });
    }, [blocks, cleanupOpenTtsAudio, openTtsUrl, openTtsVoice, options]);

    // Speak a single block (optionally from a character offset)
    const speakBlock = useCallback((blockIndex: number, startOffset = 0) => {
        if (provider === 'openTts') {
            speakBlockOpenTts(blockIndex, startOffset);
            return;
        }

        if (!window.speechSynthesis || blockIndex >= blocks.length) {
            setIsPlaying(false);
            options.onEnd?.();
            return;
        }

        const block = blocks[blockIndex];
        if (!block || !block.content.trim()) {
            // Skip empty blocks
            currentBlockRef.current = blockIndex + 1;
            setCurrentBlockIndex(blockIndex + 1);
            speakBlock(blockIndex + 1, 0);
            return;
        }

        const clampedOffset = Math.max(0, Math.min(startOffset, block.content.length));
        if (clampedOffset >= block.content.length) {
            const nextIndex = blockIndex + 1;
            currentBlockRef.current = nextIndex;
            setCurrentBlockIndex(nextIndex);
            speakBlock(nextIndex, 0);
            return;
        }

        currentBlockRef.current = blockIndex;
        setCurrentBlockIndex(blockIndex);
        utteranceOffsetRef.current = clampedOffset;
        currentCharIndexRef.current = clampedOffset;

        // Cancel any ongoing speech and invalidate previous utterance handlers.
        utteranceIdRef.current += 1;
        const utteranceId = utteranceIdRef.current;
        window.speechSynthesis.cancel();

        const textToSpeak = clampedOffset > 0 ? block.content.slice(clampedOffset) : block.content;
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utteranceRef.current = utterance;
        boundaryEventFiredRef.current = false;

        // Apply settings
        utterance.rate = options.rate || 1;
        utterance.pitch = options.pitch || 1;
        utterance.volume = options.volume || 1;

        // Set voice
        if (options.voiceUri && voices.length > 0) {
            const voice = voices.find(v => v.voiceURI === options.voiceUri);
            if (voice) {
                utterance.voice = voice;
            }
        }

        // Events
        utterance.onstart = () => {
            if (utteranceId !== utteranceIdRef.current) return;
            options.onBlockStart?.(block.id);
        };

        utterance.onend = () => {
            if (utteranceId !== utteranceIdRef.current) return;
            options.onBlockEnd?.(block.id);
            if (!boundaryEventFiredRef.current) {
                setSupportsWordBoundary(prev => (prev === null ? false : prev));
            }
            // Move to next block
            const nextIndex = blockIndex + 1;
            currentBlockRef.current = nextIndex;
            setCurrentBlockIndex(nextIndex);

            if (nextIndex < blocks.length) {
                speakBlock(nextIndex, 0);
            } else {
                setIsPlaying(false);
                options.onEnd?.();
            }
        };

        utterance.onerror = (event) => {
            if (utteranceId !== utteranceIdRef.current) return;
            if (event.error !== 'canceled' && event.error !== 'interrupted') {
                console.error('Speech error:', event.error);
                options.onError?.('System narration failed.');
                setIsPlaying(false);
                setIsPaused(false);
            }
        };

        // Word boundary events (when available)
        utterance.onboundary = (event) => {
            if (utteranceId !== utteranceIdRef.current) return;
            const absoluteIndex = event.charIndex + utteranceOffsetRef.current;
            currentCharIndexRef.current = absoluteIndex;

            if (event.name === 'word') {
                boundaryEventFiredRef.current = true;
                setSupportsWordBoundary(true);
                options.onWord?.(absoluteIndex);
            }
        };

        window.speechSynthesis.speak(utterance);
    }, [blocks, options, provider, speakBlockOpenTts, voices]);

    // Play from current position
    const play = useCallback(() => {
        if (!blocks.length) {
            options.onError?.('No readable content available to narrate.');
            setIsPlaying(false);
            setIsPaused(false);
            return;
        }

        if (provider === 'openTts') {
            if (!openTtsUrl) {
                options.onError?.('OpenTTS server URL is not configured.');
                setIsPlaying(false);
                setIsPaused(false);
                return;
            }
            if (!openTtsVoice) {
                options.onError?.('Select an OpenTTS voice to start narration.');
                setIsPlaying(false);
                setIsPaused(false);
                return;
            }

            const audio = audioRef.current;
            if (isPaused && audio) {
                audio.play().then(() => {
                    setIsPaused(false);
                    setIsPlaying(true);
                }).catch(() => {
                    options.onError?.('OpenTTS playback failed.');
                });
                return;
            }
            speakBlock(currentBlockRef.current, utteranceOffsetRef.current);
            setIsPlaying(true);
            return;
        }

        if (!window.speechSynthesis) {
            options.onError?.('Speech synthesis is not available in this browser.');
            return;
        }

        if (isPaused) {
            window.speechSynthesis.resume();
            setIsPaused(false);
        } else {
            speakBlock(currentBlockRef.current);
        }
        setIsPlaying(true);
    }, [blocks.length, isPaused, openTtsUrl, openTtsVoice, options, provider, speakBlock]);

    // Pause
    const pause = useCallback(() => {
        if (provider === 'openTts') {
            const audio = audioRef.current;
            if (!audio) return;
            audio.pause();
            setIsPaused(true);
            return;
        }

        if (!window.speechSynthesis) return;
        window.speechSynthesis.pause();
        setIsPaused(true);
    }, [provider]);

    // Stop
    const stop = useCallback(() => {
        cleanupOpenTtsAudio();
        if (provider === 'openTts') {
            setIsPlaying(false);
            setIsPaused(false);
            currentBlockRef.current = 0;
            setCurrentBlockIndex(0);
            utteranceOffsetRef.current = 0;
            currentCharIndexRef.current = 0;
            return;
        }

        if (!window.speechSynthesis) return;
        utteranceIdRef.current += 1;
        window.speechSynthesis.cancel();
        setIsPlaying(false);
        setIsPaused(false);
        currentBlockRef.current = 0;
        setCurrentBlockIndex(0);
        utteranceOffsetRef.current = 0;
        currentCharIndexRef.current = 0;
    }, [cleanupOpenTtsAudio, provider]);

    // Jump to specific block
    const jumpToBlock = useCallback((index: number) => {
        if (index < 0 || index >= blocks.length) return;

        utteranceIdRef.current += 1;
        cleanupOpenTtsAudio();
        if (provider === 'system') {
            window.speechSynthesis?.cancel();
        }
        currentBlockRef.current = index;
        setCurrentBlockIndex(index);
        utteranceOffsetRef.current = 0;
        currentCharIndexRef.current = 0;
        setIsPaused(false);

        if (isPlaying) {
            speakBlock(index, 0);
        }
    }, [blocks.length, cleanupOpenTtsAudio, isPlaying, provider, speakBlock]);

    // Next/Previous paragraph
    const nextBlock = useCallback(() => {
        jumpToBlock(currentBlockRef.current + 1);
    }, [jumpToBlock]);

    const prevBlock = useCallback(() => {
        jumpToBlock(Math.max(0, currentBlockRef.current - 1));
    }, [jumpToBlock]);

    const startFrom = useCallback((index: number, charOffset: number) => {
        if (index < 0 || index >= blocks.length) return;
        setIsPaused(false);
        setIsPlaying(true);
        speakBlock(index, charOffset);
    }, [blocks.length, speakBlock]);

    const nextSentence = useCallback(() => {
        if (supportsWordBoundary === false) {
            nextBlock();
            return;
        }

        const blockIndex = currentBlockRef.current;
        const block = blocks[blockIndex];
        if (!block) return;

        const boundaries = getSentenceBoundaries(block.content);
        if (!boundaries.length) {
            nextBlock();
            return;
        }

        const charIndex = currentCharIndexRef.current;
        const nextBoundary = boundaries.find(boundary => boundary.start > charIndex);
        if (nextBoundary) {
            startFrom(blockIndex, nextBoundary.start);
            return;
        }

        if (blockIndex + 1 < blocks.length) {
            startFrom(blockIndex + 1, 0);
        }
    }, [blocks, nextBlock, startFrom, supportsWordBoundary]);

    const prevSentence = useCallback(() => {
        if (supportsWordBoundary === false) {
            prevBlock();
            return;
        }

        const blockIndex = currentBlockRef.current;
        const block = blocks[blockIndex];
        if (!block) return;

        const boundaries = getSentenceBoundaries(block.content);
        if (!boundaries.length) {
            prevBlock();
            return;
        }

        const charIndex = currentCharIndexRef.current;
        let currentIndex = -1;
        for (let i = 0; i < boundaries.length; i++) {
            if (charIndex >= boundaries[i].start && charIndex < boundaries[i].end) {
                currentIndex = i;
                break;
            }
        }

        if (currentIndex >= 0) {
            const current = boundaries[currentIndex];
            if (charIndex > current.start) {
                startFrom(blockIndex, current.start);
                return;
            }
            if (currentIndex > 0) {
                startFrom(blockIndex, boundaries[currentIndex - 1].start);
                return;
            }
        } else {
            for (let i = boundaries.length - 1; i >= 0; i--) {
                if (boundaries[i].start < charIndex) {
                    startFrom(blockIndex, boundaries[i].start);
                    return;
                }
            }
        }

        if (blockIndex > 0) {
            const previous = blocks[blockIndex - 1];
            if (!previous) return;
            const previousBoundaries = getSentenceBoundaries(previous.content);
            const start = previousBoundaries.length
                ? previousBoundaries[previousBoundaries.length - 1].start
                : 0;
            startFrom(blockIndex - 1, start);
        }
    }, [blocks, prevBlock, startFrom, supportsWordBoundary]);

    const restartBlock = useCallback(() => {
        if (!blocks.length) return;
        startFrom(currentBlockRef.current, 0);
    }, [blocks.length, startFrom]);

    // Speak a specific block (click to read)
    const speakSingleBlock = useCallback((block: ArticleBlock) => {
        if (provider === 'openTts') {
            if (!openTtsUrl) {
                options.onError?.('OpenTTS server URL is not configured.');
                return;
            }
            if (!openTtsVoice) {
                options.onError?.('Select an OpenTTS voice to start narration.');
                return;
            }

            cleanupOpenTtsAudio();
            openTtsRequestIdRef.current += 1;
            const requestId = openTtsRequestIdRef.current;
            const controller = new AbortController();
            openTtsAbortRef.current = controller;

            const blockIndex = blocks.findIndex(item => item.id === block.id);
            if (blockIndex >= 0) {
                currentBlockRef.current = blockIndex;
                setCurrentBlockIndex(blockIndex);
            }
            utteranceOffsetRef.current = 0;
            currentCharIndexRef.current = 0;

            fetchOpenTtsAudio(openTtsUrl, openTtsVoice, block.content, controller.signal)
                .then((blob) => {
                    if (requestId !== openTtsRequestIdRef.current) return;
                    const audio = audioRef.current ?? new Audio();
                    audioRef.current = audio;

                    if (openTtsObjectUrlRef.current) {
                        URL.revokeObjectURL(openTtsObjectUrlRef.current);
                    }
                    const objectUrl = URL.createObjectURL(blob);
                    openTtsObjectUrlRef.current = objectUrl;

                    audio.src = objectUrl;
                    audio.playbackRate = options.rate || 1;
                    audio.volume = options.volume || 1;

                    audio.onplay = () => {
                        if (requestId !== openTtsRequestIdRef.current) return;
                        options.onBlockStart?.(block.id);
                        setIsPlaying(true);
                        setIsPaused(false);
                    };

                    audio.onended = () => {
                        if (requestId !== openTtsRequestIdRef.current) return;
                        options.onBlockEnd?.(block.id);
                        setIsPlaying(false);
                    };

                    audio.onerror = () => {
                        if (requestId !== openTtsRequestIdRef.current) return;
                        options.onError?.('OpenTTS playback failed.');
                        setIsPlaying(false);
                    };

                    audio.play().catch(() => {
                        if (requestId !== openTtsRequestIdRef.current) return;
                        options.onError?.('OpenTTS playback failed.');
                        setIsPlaying(false);
                    });
                })
                .catch((error: Error) => {
                    if (controller.signal.aborted) return;
                    options.onError?.(error.message || 'OpenTTS request failed.');
                    setIsPlaying(false);
                });
            return;
        }

        if (!window.speechSynthesis) return;

        utteranceIdRef.current += 1;
        const utteranceId = utteranceIdRef.current;
        window.speechSynthesis.cancel();

        const blockIndex = blocks.findIndex(item => item.id === block.id);
        if (blockIndex >= 0) {
            currentBlockRef.current = blockIndex;
            setCurrentBlockIndex(blockIndex);
        }
        utteranceOffsetRef.current = 0;
        currentCharIndexRef.current = 0;

        const utterance = new SpeechSynthesisUtterance(block.content);
        utteranceRef.current = utterance;
        boundaryEventFiredRef.current = false;
        utterance.rate = options.rate || 1;
        utterance.pitch = options.pitch || 1;
        utterance.volume = options.volume || 1;

        if (options.voiceUri && voices.length > 0) {
            const voice = voices.find(v => v.voiceURI === options.voiceUri);
            if (voice) utterance.voice = voice;
        }

        utterance.onstart = () => {
            if (utteranceId !== utteranceIdRef.current) return;
            options.onBlockStart?.(block.id);
            setIsPlaying(true);
            setIsPaused(false);
        };

        utterance.onend = () => {
            if (utteranceId !== utteranceIdRef.current) return;
            options.onBlockEnd?.(block.id);
            if (!boundaryEventFiredRef.current) {
                setSupportsWordBoundary(prev => (prev === null ? false : prev));
            }
            setIsPlaying(false);
        };

        utterance.onboundary = (event) => {
            if (utteranceId !== utteranceIdRef.current) return;
            const absoluteIndex = event.charIndex + utteranceOffsetRef.current;
            currentCharIndexRef.current = absoluteIndex;

            if (event.name === 'word') {
                boundaryEventFiredRef.current = true;
                setSupportsWordBoundary(true);
                options.onWord?.(absoluteIndex);
            }
        };

        window.speechSynthesis.speak(utterance);
    }, [blocks, cleanupOpenTtsAudio, openTtsUrl, openTtsVoice, options, provider, voices]);

    const speakText = useCallback((text: string) => {
        const trimmed = text.trim();
        if (!trimmed) return;

        if (provider === 'openTts') {
            if (!openTtsUrl) {
                options.onError?.('OpenTTS server URL is not configured.');
                return;
            }
            if (!openTtsVoice) {
                options.onError?.('Select an OpenTTS voice to start narration.');
                return;
            }

            cleanupOpenTtsAudio();
            openTtsRequestIdRef.current += 1;
            const requestId = openTtsRequestIdRef.current;
            const controller = new AbortController();
            openTtsAbortRef.current = controller;

            fetchOpenTtsAudio(openTtsUrl, openTtsVoice, trimmed, controller.signal)
                .then((blob) => {
                    if (requestId !== openTtsRequestIdRef.current) return;
                    const audio = audioRef.current ?? new Audio();
                    audioRef.current = audio;

                    if (openTtsObjectUrlRef.current) {
                        URL.revokeObjectURL(openTtsObjectUrlRef.current);
                    }
                    const objectUrl = URL.createObjectURL(blob);
                    openTtsObjectUrlRef.current = objectUrl;

                    audio.src = objectUrl;
                    audio.playbackRate = options.rate || 1;
                    audio.volume = options.volume || 1;

                    audio.onplay = () => {
                        if (requestId !== openTtsRequestIdRef.current) return;
                        setIsPlaying(true);
                        setIsPaused(false);
                    };

                    audio.onended = () => {
                        if (requestId !== openTtsRequestIdRef.current) return;
                        setIsPlaying(false);
                    };

                    audio.onerror = () => {
                        if (requestId !== openTtsRequestIdRef.current) return;
                        options.onError?.('OpenTTS playback failed.');
                        setIsPlaying(false);
                    };

                    audio.play().catch(() => {
                        if (requestId !== openTtsRequestIdRef.current) return;
                        options.onError?.('OpenTTS playback failed.');
                        setIsPlaying(false);
                    });
                })
                .catch((error: Error) => {
                    if (controller.signal.aborted) return;
                    options.onError?.(error.message || 'OpenTTS request failed.');
                    setIsPlaying(false);
                });
            return;
        }

        if (!window.speechSynthesis) {
            options.onError?.('Speech synthesis is not available in this browser.');
            return;
        }

        utteranceIdRef.current += 1;
        const utteranceId = utteranceIdRef.current;
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(trimmed);
        utterance.rate = options.rate || 1;
        utterance.pitch = options.pitch || 1;
        utterance.volume = options.volume || 1;
        boundaryEventFiredRef.current = false;

        if (options.voiceUri && voices.length > 0) {
            const voice = voices.find(v => v.voiceURI === options.voiceUri);
            if (voice) utterance.voice = voice;
        }

        utterance.onstart = () => {
            if (utteranceId !== utteranceIdRef.current) return;
            setIsPlaying(true);
            setIsPaused(false);
        };

        utterance.onend = () => {
            if (utteranceId !== utteranceIdRef.current) return;
            if (!boundaryEventFiredRef.current) {
                setSupportsWordBoundary(prev => (prev === null ? false : prev));
            }
            setIsPlaying(false);
        };

        utterance.onerror = (event) => {
            if (utteranceId !== utteranceIdRef.current) return;
            if (event.error !== 'canceled' && event.error !== 'interrupted') {
                options.onError?.('System narration failed.');
                setIsPlaying(false);
                setIsPaused(false);
            }
        };

        window.speechSynthesis.speak(utterance);
    }, [cleanupOpenTtsAudio, openTtsUrl, openTtsVoice, options, provider, voices]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (typeof window !== 'undefined' && window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
            cleanupOpenTtsAudio();
        };
    }, [cleanupOpenTtsAudio]);

    // Reset state when content changes
    useEffect(() => {
        if (typeof window === 'undefined') return;
        cleanupOpenTtsAudio();
        utteranceIdRef.current += 1;
        window.speechSynthesis?.cancel();
        setIsPlaying(false);
        setIsPaused(false);
        currentBlockRef.current = 0;
        setCurrentBlockIndex(0);
        utteranceOffsetRef.current = 0;
        currentCharIndexRef.current = 0;
    }, [blocks, cleanupOpenTtsAudio]);

    return {
        isPlaying,
        isPaused,
        currentBlockIndex,
        currentBlockId: blocks[currentBlockIndex]?.id,
        supportsWordBoundary: provider === 'system' ? supportsWordBoundary : false,
        voices,
        openTtsVoices,
        openTtsStatus,
        openTtsError,
        refreshSystemVoices,
        refreshOpenTtsVoices,
        play,
        pause,
        stop,
        jumpToBlock,
        nextBlock,
        prevBlock,
        nextSentence,
        prevSentence,
        restartBlock,
        speakSingleBlock,
        speakText,
    };
}
