export const delay = (ms: number): Promise<void> =>
    new Promise(resolve => setTimeout(resolve, ms));

/**
 * Resolves after the next frame has been drawn: lets a state change (a spinner) reach the screen
 * before blocking work starts. One frame callback runs before the paint, the second one after it.
 */
export const waitForPaint = (): Promise<void> =>
    new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
