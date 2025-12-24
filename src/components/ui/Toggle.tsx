/**
 * Toggle Component
 */

'use client';

import React from 'react';
import './ui.css';

export interface ToggleProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: string;
    disabled?: boolean;
    id?: string;
}

export function Toggle({
    checked,
    onChange,
    label,
    disabled = false,
    id,
}: ToggleProps) {
    const handleClick = () => {
        if (!disabled) {
            onChange(!checked);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
        }
    };

    return (
        <div className="toggle-wrapper">
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={label}
                id={id}
                className="toggle"
                data-state={checked ? 'checked' : 'unchecked'}
                onClick={handleClick}
                onKeyDown={handleKeyDown}
                disabled={disabled}
            >
                <span className="toggle-thumb" />
            </button>
            {label && (
                <label
                    htmlFor={id}
                    className="toggle-label"
                    data-disabled={disabled}
                >
                    {label}
                </label>
            )}
        </div>
    );
}
