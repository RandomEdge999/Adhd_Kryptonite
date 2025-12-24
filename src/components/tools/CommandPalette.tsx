/**
 * Command Palette Component
 */

'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { Command } from 'lucide-react';
import './tools.css';

export interface CommandAction {
    id: string;
    label: string;
    shortcut?: string;
    disabled?: boolean;
    onSelect: () => void;
}

export interface CommandPaletteProps {
    isOpen: boolean;
    onClose: () => void;
    actions: CommandAction[];
}

export function CommandPalette({ isOpen, onClose, actions }: CommandPaletteProps) {
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);

    useEffect(() => {
        if (!isOpen) {
            setQuery('');
            setSelectedIndex(0);
        }
    }, [isOpen]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return actions;
        return actions.filter(action => action.label.toLowerCase().includes(q));
    }, [actions, query]);

    useEffect(() => {
        setSelectedIndex(0);
    }, [query]);

    if (!isOpen) return null;

    const handleSelect = (action: CommandAction) => {
        if (action.disabled) return;
        action.onSelect();
        onClose();
    };

    return (
        <div className="command-palette-overlay" role="dialog" aria-modal="true" aria-labelledby="command-title">
            <div className="command-palette">
                <div className="command-header">
                    <Command size={16} />
                    <h2 id="command-title">Command Palette</h2>
                </div>

                <input
                    className="command-input"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Type a command..."
                    aria-label="Command search"
                    autoFocus
                    onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                            e.preventDefault();
                            onClose();
                            return;
                        }
                        if (e.key === 'ArrowDown') {
                            e.preventDefault();
                            setSelectedIndex((prev) => Math.min(prev + 1, filtered.length - 1));
                            return;
                        }
                        if (e.key === 'ArrowUp') {
                            e.preventDefault();
                            setSelectedIndex((prev) => Math.max(prev - 1, 0));
                            return;
                        }
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            const action = filtered[selectedIndex];
                            if (action) handleSelect(action);
                        }
                    }}
                />

                <div className="command-list" role="listbox" aria-label="Commands">
                    {filtered.length === 0 && (
                        <div className="command-empty">No matching commands.</div>
                    )}
                    {filtered.map((action, index) => (
                        <button
                            key={action.id}
                            type="button"
                            className="command-item"
                            data-active={index === selectedIndex}
                            onClick={() => handleSelect(action)}
                            disabled={action.disabled}
                            role="option"
                            aria-selected={index === selectedIndex}
                        >
                            <span>{action.label}</span>
                            {action.shortcut && (
                                <span className="command-shortcut">{action.shortcut}</span>
                            )}
                        </button>
                    ))}
                </div>
            </div>
            <button className="command-backdrop" aria-label="Close command palette" onClick={onClose} />
        </div>
    );
}
