import { waitForPaint } from "../promise.helper";

describe("waitForPaint", () => {
    it("resolves only after two frames: the second one comes after the paint", async () => {
        const frames: FrameRequestCallback[] = [];
        const raf = jest.spyOn(globalThis, "requestAnimationFrame").mockImplementation((cb) => {
            frames.push(cb);
            return frames.length;
        });
        const resolved = jest.fn();

        waitForPaint().then(resolved);

        frames.shift()!(0);
        await Promise.resolve();
        expect(resolved).not.toHaveBeenCalled();

        frames.shift()!(16);
        await Promise.resolve();
        expect(resolved).toHaveBeenCalled();

        raf.mockRestore();
    });
});
