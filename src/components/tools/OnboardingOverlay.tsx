/**
 * Onboarding Overlay Component
 * Shows first-time users how to use the app
 */

'use client';

import React, { useState, useEffect } from 'react';
import { X, BookOpen, Volume2, Sliders, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui';
import './tools.css';

const ONBOARDING_KEY = 'adhd-kryptonite-onboarded';

export function OnboardingOverlay() {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const hasOnboarded = localStorage.getItem(ONBOARDING_KEY);
            if (!hasOnboarded) {
                setIsVisible(true);
            }
        }
    }, []);

    const handleDismiss = () => {
        setIsVisible(false);
        if (typeof window !== 'undefined') {
            localStorage.setItem(ONBOARDING_KEY, 'true');
        }
    };

    if (!isVisible) return null;

    return (
        <div className="onboarding-overlay" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
            <div className="onboarding-content">
                <button
                    className="onboarding-close"
                    onClick={handleDismiss}
                    aria-label="Close onboarding"
                >
                    <X size={20} />
                </button>

                <h2 id="onboarding-title" className="onboarding-title">
                    <Sparkles size={28} />
                    Welcome to ADHD Kryptonite
                </h2>

                <p className="onboarding-subtitle">
                    Your distraction-free reading companion
                </p>

                <div className="onboarding-steps">
                    <div className="onboarding-step">
                        <div className="onboarding-step-icon">
                            <BookOpen size={24} />
                        </div>
                        <div>
                            <h3>1. Paste any article URL</h3>
                            <p>We&apos;ll extract the content and show a clean Reader View</p>
                        </div>
                    </div>

                    <div className="onboarding-step">
                        <div className="onboarding-step-icon">
                            <Volume2 size={24} />
                        </div>
                        <div>
                            <h3>2. Press Play or Space</h3>
                            <p>Listen while reading with synced highlighting</p>
                        </div>
                    </div>

                    <div className="onboarding-step">
                        <div className="onboarding-step-icon">
                            <Sliders size={24} />
                        </div>
                        <div>
                            <h3>3. Customize your focus</h3>
                            <p>Use bionic reading, line focus, fonts & themes</p>
                        </div>
                    </div>
                </div>

                <div className="onboarding-shortcuts">
                    <span><kbd>Space</kbd> Play/Pause</span>
                    <span><kbd>J/K</kbd> Navigate</span>
                    <span><kbd>+/-</kbd> Speed</span>
                </div>

                <Button onClick={handleDismiss} variant="primary" style={{ width: '100%' }}>
                    Get Started
                </Button>
            </div>
        </div>
    );
}
