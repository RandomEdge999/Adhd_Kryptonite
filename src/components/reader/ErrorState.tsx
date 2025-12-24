/**
 * Error State Component
 */

import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { ExtractionError } from '@/types';
import { Button } from '@/components/ui';
import './reader.css';

export interface ErrorStateProps {
    error: ExtractionError;
    onRetry?: () => void;
}

export function ErrorState({ error, onRetry }: ErrorStateProps) {
    return (
        <div className="reader-error card" role="alert">
            <h3>
                <AlertCircle size={20} aria-hidden="true" />
                {error.error}
            </h3>
            <p>{error.message}</p>
            {onRetry && (
                <Button onClick={onRetry} variant="secondary">
                    <RefreshCw size={16} />
                    Try Again
                </Button>
            )}
        </div>
    );
}
