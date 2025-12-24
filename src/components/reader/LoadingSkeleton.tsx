/**
 * Loading Skeleton Component
 */

import React from 'react';
import './reader.css';

export function LoadingSkeleton() {
    return (
        <div className="reader-skeleton" aria-label="Loading article...">
            <div className="skeleton skeleton-title" />
            <div className="skeleton-meta">
                <div className="skeleton skeleton-meta-item" />
                <div className="skeleton skeleton-meta-item" />
                <div className="skeleton skeleton-meta-item" />
            </div>
            <div className="skeleton skeleton-paragraph" />
            <div className="skeleton skeleton-paragraph" />
            <div className="skeleton skeleton-paragraph" />
            <div className="skeleton skeleton-paragraph" />
            <div className="skeleton skeleton-paragraph" />
        </div>
    );
}
