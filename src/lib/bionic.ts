/**
 * Bionic Reading Transformation
 * Bolds the first portion of each word to create visual anchors
 */

/**
 * Transform text to bionic reading format
 * @param text - Plain text to transform
 * @param intensity - Percentage of word to bold (0-100)
 * @returns HTML string with bionic formatting
 */
export function toBionicText(text: string, intensity: number = 40): string {
    // Handle empty string
    if (!text) return '';

    // Split into words while preserving whitespace
    const tokens = text.split(/(\s+)/);

    return tokens.map(token => {
        // Skip whitespace
        if (/^\s+$/.test(token)) {
            return token;
        }

        // Calculate how many characters to bold
        const chars = token.length;
        const boldCount = Math.max(1, Math.ceil(chars * (intensity / 100)));

        // Split word into bold and regular parts
        const boldPart = token.slice(0, boldCount);
        const regularPart = token.slice(boldCount);

        if (!regularPart) {
            return `<span class="bionic-bold">${boldPart}</span>`;
        }

        return `<span class="bionic-bold">${boldPart}</span>${regularPart}`;
    }).join('');
}

/**
 * Transform HTML content to bionic reading format
 * Only transforms text nodes, preserves HTML structure
 */
export function toBionicHtml(html: string, intensity: number = 40): string {
    // Simple approach: transform text between tags
    // This is a simplified implementation; a full implementation would use a proper HTML parser

    let result = '';
    let inTag = false;
    let currentText = '';

    for (let i = 0; i < html.length; i++) {
        const char = html[i];

        if (char === '<') {
            // End of text content, apply bionic
            if (currentText) {
                result += toBionicText(currentText, intensity);
                currentText = '';
            }
            inTag = true;
            result += char;
        } else if (char === '>') {
            inTag = false;
            result += char;
        } else if (inTag) {
            result += char;
        } else {
            currentText += char;
        }
    }

    // Handle trailing text
    if (currentText) {
        result += toBionicText(currentText, intensity);
    }

    return result;
}
