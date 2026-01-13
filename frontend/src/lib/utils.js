/**
 * Utility function to merge Tailwind CSS classes
 */
export function cn(...inputs) {
    return inputs.filter(Boolean).join(' ');
}
