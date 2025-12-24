/**
 * Reader View Component
 * Displays extracted article content
 */

'use client';

import React from 'react';
import { Clock, User, Globe } from 'lucide-react';
import { ExtractedArticle, ArticleBlock as ArticleBlockType } from '@/types';
import { ArticleBlock } from './ArticleBlock';
import './reader.css';

import { UserPreferences } from '@/types';

export interface ReaderViewProps {
    article: ExtractedArticle;
    activeBlockId?: string | null;
    speakingBlockId?: string | null;
    supportsWordHighlight?: boolean | null;
    onBlockClick?: (block: ArticleBlockType) => void;
    preferences: UserPreferences;
}

export function ReaderView({
    article,
    activeBlockId,
    speakingBlockId,
    supportsWordHighlight = true,
    onBlockClick,
    preferences,
}: ReaderViewProps) {
    return (
        <article className="reader-container">
            <header className="article-header">
                <h1 className="article-title">{article.title}</h1>
                <div className="article-metadata">
                    {article.byline && (
                        <span className="reader-meta-item">
                            <User size={16} aria-hidden="true" />
                            {article.byline}
                        </span>
                    )}
                    {article.siteName && (
                        <span className="reader-meta-item">
                            <Globe size={16} aria-hidden="true" />
                            {article.siteName}
                        </span>
                    )}
                    <span className="reader-meta-item">
                        <Clock size={16} aria-hidden="true" />
                        {article.readingTime} min read
                    </span>
                </div>
            </header>

            <div
                className="article-content"
                role="main"
                id="main-content"
                data-line-focus={preferences.lineFocus}
            >
                {article.blocks.map((block) => (
                    <ArticleBlock
                        key={block.id}
                        block={block}
                        isActive={block.id === activeBlockId || block.id === speakingBlockId}
                        isSpeaking={block.id === speakingBlockId}
                        onClick={onBlockClick}
                        preferences={preferences}
                        supportsWordHighlight={supportsWordHighlight}
                    />
                ))}
            </div>
        </article>
    );
}
