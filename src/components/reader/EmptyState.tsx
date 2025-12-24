/**
 * Empty State Component
 */

import React from 'react';
import { BookOpen } from 'lucide-react';
import './reader.css';

export function EmptyState() {
    return (
        <div className="empty-state" role="status">
            <BookOpen className="empty-state-icon" aria-hidden="true" />
            <h2>Ready to Focus</h2>
            <p>
                Paste any article URL above to get started. We&apos;ll extract the content
                and give you a clean, distraction-free reading experience with
                narration and focus tools.
            </p>
        </div>
    );
}
