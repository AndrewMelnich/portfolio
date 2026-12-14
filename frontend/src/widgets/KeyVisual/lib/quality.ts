export const levels = [
    { interval: 2, links: 6, ambient: 1, scale: 1, shape: 1 },
    { interval: 4, links: 6, ambient: 1, scale: 1, shape: 1 },
    { interval: 4, links: 4, ambient: 1, scale: 1, shape: 1 },
    { interval: 5, links: 3, ambient: 0.55, scale: 1, shape: 1 },
    { interval: 6, links: 3, ambient: 0.55, scale: 0.8, shape: 1 },
    { interval: 7, links: 2, ambient: 0.35, scale: 0.75, shape: 0.75 },
    { interval: 8, links: 2, ambient: 0.25, scale: 0.7, shape: 0.55 },
];
const SEVERE_MISS_RATE = 0.55;

export class Quality {
    private elapsed = 0;
    private slow = 0;
    private frames = 0;
    private pressure = 0;
    private stable = 0;
    private recovery = 5;
    level: number;
    constructor(private floor = 0) {
        this.level = floor;
    }
    get settings() {
        return levels[this.level]!;
    }
    reset(restart = false) {
        if (restart) {
            this.level = this.floor;
            this.recovery = 5;
        }
        this.elapsed = this.slow = this.frames = this.pressure = this.stable = 0;
    }
    sample(ms: number) {
        if (ms <= 0) return false;
        this.elapsed += ms;
        this.frames++;

        if (ms > 22) this.slow++;

        if (this.elapsed < this.windowMs) return false;

        return this.evaluateWindow();
    }
    private get windowMs() {
        return this.slow / this.frames > SEVERE_MISS_RATE ? 400 : 1000;
    }
    private evaluateWindow() {
        const rate = this.slow / this.frames;

        this.elapsed = this.frames = this.slow = 0;
        this.pressure = rate > 0.12 ? this.pressure + 1 : 0;
        this.stable = rate < 0.03 ? this.stable + 1 : 0;

        if (this.pressure >= 2) return this.degrade(rate);

        return this.recover();
    }
    private degrade(rate: number) {
        if (this.level === levels.length - 1) return false;
        this.level += rate > SEVERE_MISS_RATE && this.level < 4 ? 2 : 1;
        this.reset();

        return true;
    }
    private recover() {
        if (this.stable < this.recovery || this.level <= this.floor) return false;
        this.level--;
        this.recovery = Math.min(this.recovery * 2, 40);
        this.reset();

        return true;
    }
}
