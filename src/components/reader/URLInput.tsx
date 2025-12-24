/**
 * URL Input Component
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Link, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui';
import './reader.css';

export interface URLInputProps {
    onSubmit: (url: string) => void;
    isLoading?: boolean;
    initialValue?: string;
}

export function URLInput({ onSubmit, isLoading = false, initialValue = '' }: URLInputProps) {
    const [url, setUrl] = useState(initialValue);
    const inputRef = useRef<HTMLInputElement>(null);

    // Focus on Ctrl+L
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'l') {
                e.preventDefault();
                inputRef.current?.focus();
                inputRef.current?.select();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedUrl = url.trim();
        if (trimmedUrl && !isLoading) {
            // Add https if no protocol
            const finalUrl = trimmedUrl.match(/^https?:\/\//)
                ? trimmedUrl
                : `https://${trimmedUrl}`;
            onSubmit(finalUrl);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="url-input-container">
            <div className="url-input">
                <Link size={20} className="url-input-icon" aria-hidden="true" />
                <input
                    ref={inputRef}
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Paste article URL here..."
                    aria-label="Article URL"
                    disabled={isLoading}
                />
            </div>
            <Button type="submit" disabled={!url.trim() || isLoading}>
                {isLoading ? (
                    <>
                        <Loader2 size={18} className="animate-spin" />
                        <span>Loading...</span>
                    </>
                ) : (
                    'Read'
                )}
            </Button>
        </form>
    );
}
