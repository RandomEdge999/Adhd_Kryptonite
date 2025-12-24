/**
 * Button Component
 */

import React from 'react';
import './ui.css';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    iconOnly?: boolean;
    children: React.ReactNode;
}

export function Button({
    variant = 'primary',
    size = 'md',
    iconOnly = false,
    className = '',
    children,
    ...props
}: ButtonProps) {
    const classes = [
        'button',
        `button-${variant}`,
        size !== 'md' && `button-${size}`,
        iconOnly && 'button-icon-only',
        className,
    ].filter(Boolean).join(' ');

    return (
        <button className={classes} {...props}>
            {children}
        </button>
    );
}
