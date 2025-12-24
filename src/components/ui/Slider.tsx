/**
 * Slider Component
 */

'use client';

import React from 'react';
import './ui.css';

export interface SliderProps {
    value: number;
    onChange: (value: number) => void;
    min: number;
    max: number;
    step?: number;
    label?: string;
    valueLabel?: string | ((value: number) => string);
    disabled?: boolean;
    id?: string;
}

export function Slider({
    value,
    onChange,
    min,
    max,
    step = 1,
    label,
    valueLabel,
    disabled = false,
    id,
}: SliderProps) {
    const percentage = ((value - min) / (max - min)) * 100;

    const displayValue = typeof valueLabel === 'function'
        ? valueLabel(value)
        : valueLabel ?? value.toString();

    return (
        <div className="slider">
            {(label || valueLabel) && (
                <div className="slider-label">
                    {label && <span>{label}</span>}
                    <span>{displayValue}</span>
                </div>
            )}
            <div className="slider-track">
                <div className="slider-fill" style={{ width: `${percentage}%` }} />
                <input
                    type="range"
                    id={id}
                    className="slider-input"
                    value={value}
                    onChange={(e) => onChange(Number(e.target.value))}
                    min={min}
                    max={max}
                    step={step}
                    disabled={disabled}
                    aria-label={label}
                    aria-valuemin={min}
                    aria-valuemax={max}
                    aria-valuenow={value}
                />
            </div>
        </div>
    );
}
