/**
 * Quick Actions Component
 * Copy selection, export notes, save article locally
 */

'use client';

import React, { useState } from 'react';
import { Copy, Download, ExternalLink, Share2, Check } from 'lucide-react';
import { Button } from '@/components/ui';
import { ExtractedArticle } from '@/types';
import './tools.css';

export interface QuickActionsProps {
    article: ExtractedArticle | null;
    onReadSelection?: () => void;
}

export function QuickActions({ article, onReadSelection }: QuickActionsProps) {
    const [copied, setCopied] = useState(false);
    const [saved, setSaved] = useState(false);

    const handleCopySelection = async () => {
        const selection = window.getSelection();
        if (selection && selection.toString()) {
            try {
                await navigator.clipboard.writeText(selection.toString());
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            } catch {
                console.error('Failed to copy');
            }
        }
    };

    const handleOpenOriginal = () => {
        if (article?.url) {
            window.open(article.url, '_blank', 'noopener,noreferrer');
        }
    };

    const handleSaveLocally = () => {
        if (!article) return;

        try {
            // Save to localStorage
            const savedArticles = JSON.parse(localStorage.getItem('saved-articles') || '[]');
            const exists = savedArticles.some((a: { url: string }) => a.url === article.url);

            if (!exists) {
                savedArticles.push({
                    url: article.url,
                    title: article.title,
                    excerpt: article.excerpt,
                    savedAt: new Date().toISOString(),
                });
                localStorage.setItem('saved-articles', JSON.stringify(savedArticles));
            }

            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch {
            console.error('Failed to save article');
        }
    };

    const handleExportMarkdown = () => {
        if (!article) return;

        const markdown = `# ${article.title}\n\n${article.byline ? `*By ${article.byline}*\n\n` : ''}${article.plainText}`;
        const blob = new Blob([markdown], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${article.title.slice(0, 50).replace(/[^a-z0-9]/gi, '_')}.md`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="tools-section">
            <div className="tools-section-title">
                <Share2 size={14} />
                <span>Quick Actions</span>
            </div>

            <div className="tools-section-content quick-actions">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)' }}>
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleCopySelection}
                        disabled={!article}
                        className="justify-start"
                    >
                        {copied ? <Check size={16} /> : <Copy size={16} />}
                        {copied ? 'Copied' : 'Copy'}
                    </Button>

                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={onReadSelection}
                        disabled={!article}
                        className="justify-start"
                    >
                        <Share2 size={16} />
                        Read Select
                    </Button>

                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleOpenOriginal}
                        disabled={!article}
                        className="justify-start"
                    >
                        <ExternalLink size={16} />
                        Original
                    </Button>

                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleSaveLocally}
                        disabled={!article}
                        className="justify-start"
                    >
                        {saved ? <Check size={16} /> : <Download size={16} />}
                        {saved ? 'Saved' : 'Save'}
                    </Button>
                </div>

                <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleExportMarkdown}
                    disabled={!article}
                    style={{ width: '100%' }}
                >
                    <Download size={16} />
                    Export Markdown
                </Button>
            </div>
        </div>
    );
}
