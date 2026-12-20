/**
 * The angle to turn to from `current` so that the arrow takes the shorter way:
 * from 350° to 10° it goes on to 370° instead of turning back through south.
 */
export const turnTo = (current: number, target: number): number => {
    const difference = (((target - current) % 360) + 540) % 360 - 180;
    return current + difference;
};
