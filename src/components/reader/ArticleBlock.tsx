/**
 * Article Block Component  
 * Individual paragraph/block that can be clicked to read
 */

'use client';

import React, { useMemo } from 'react';
import { ArticleBlock as ArticleBlockType, UserPreferences } from '@/types';
import { toBionicHtml } from '@/lib/bionic';
import './reader.css';

export interface ArticleBlockProps {
    block: ArticleBlockType;
    isActive?: boolean;
    isSpeaking?: boolean;
    onClick?: (block: ArticleBlockType) => void;
    preferences: UserPreferences;
    supportsWordHighlight?: boolean | null;
}

const WORD_WRAP_SKIP_TAGS = new Set(['CODE', 'PRE', 'SAMP', 'KBD']);

function wrapWordsHtml(html: string, intensity?: number): string {
    if (typeof window === 'undefined') return html;
    if (html.includes('data-word-index')) return html;

    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    let wordIndex = 0;

    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    const textNodes: Text[] = [];
    while (walker.nextNode()) {
        textNodes.push(walker.currentNode as Text);
    }

    textNodes.forEach((node) => {
        const parent = node.parentElement;
        if (!parent || WORD_WRAP_SKIP_TAGS.has(parent.tagName)) {
            return;
        }

        const text = node.textContent ?? '';
        if (!text) return;

        const fragment = doc.createDocumentFragment();
        const tokens = text.split(/(\s+)/);

        tokens.forEach((token) => {
            if (!token) return;
            if (/^\s+$/.test(token)) {
                fragment.appendChild(doc.createTextNode(token));
                return;
            }

            const span = doc.createElement('span');
            span.className = 'word-span';
            span.setAttribute('data-word-index', String(wordIndex++));

            if (typeof intensity === 'number') {
                const boldCount = Math.max(1, Math.ceil(token.length * (intensity / 100)));
                const boldSpan = doc.createElement('span');
                boldSpan.className = 'bionic-bold';
                boldSpan.textContent = token.slice(0, boldCount);
                span.appendChild(boldSpan);
                span.appendChild(doc.createTextNode(token.slice(boldCount)));
            } else {
                span.textContent = token;
            }

            fragment.appendChild(span);
        });

        parent.replaceChild(fragment, node);
    });

    return doc.body.innerHTML;
}

export function ArticleBlock({
    block,
    isActive = false,
    isSpeaking = false,
    onClick,
    preferences,
    supportsWordHighlight = true,
}: ArticleBlockProps) {
    const handleClick = () => {
        onClick?.(block);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick?.(block);
        }
    };

    const canWordHighlight = supportsWordHighlight !== false;
    const highlightMode = canWordHighlight ? preferences.highlightMode : 'paragraph';

    const shouldWordWrap = isSpeaking
        && (highlightMode === 'word' || highlightMode === 'sentence')
        && canWordHighlight;

    // Memoize content calculation to prevent jank
    const contentHtml = useMemo(() => {
        if (shouldWordWrap) {
            return wrapWordsHtml(
                block.htmlContent,
                preferences.bionicReading ? preferences.bionicIntensity : undefined
            );
        }
        if (preferences.bionicReading && block.type === 'paragraph') {
            return toBionicHtml(block.htmlContent, preferences.bionicIntensity);
        }
        return block.htmlContent;
    }, [
        block.htmlContent,
        block.type,
        preferences.bionicReading,
        preferences.bionicIntensity,
        shouldWordWrap,
    ]);

    const className = [
        'article-block',
        isActive && 'active',
        isSpeaking && 'speaking',
    ].filter(Boolean).join(' ');

    const isCurrent = isActive || isSpeaking;

    return (
        <div
            role="button"
            tabIndex={0}
            className={className}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            data-block-id={block.id}
            data-active={isCurrent}
            aria-label={`Paragraph: ${block.content.substring(0, 50)}...`}
            dangerouslySetInnerHTML={{ __html: contentHtml }}
        />
    );
}
