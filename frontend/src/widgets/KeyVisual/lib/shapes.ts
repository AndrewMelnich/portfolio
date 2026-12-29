import { ModelCache, modelTarget, type ModelPair } from './models';
import type { Displacement } from './surface';

const SHAPE_BRIGHTNESS_MIN = 15;
const SHAPE_PARTICLE_SHARE = 0.8;
const AMBIENT_KEEP = 0.8;
const AMBIENT_BRIGHTNESS = 90;
const MAX_PARTICLES_DESKTOP = 4000;
const MAX_PARTICLES_MOBILE = 700;
const MIN_INK_SHAPE_DESKTOP = 1400;
const MIN_INK_SHAPE_MOBILE = 420;
const SHAPE_404_URL = '/static/img/404.png';
const SHAPE_404_PARTICLE_SCALE = 0.6;
const IMAGE_TIMEOUT_MS = 8_000;

export type Particle = {
    model?: ModelPair;
    displacement?: Displacement;
    ox: number;
    oy: number;
    x: number;
    y: number;
    phase: number;
    amp: number;
    freq: number;
    size: number;
    brightness: number;
    ambient: boolean;
    fade: number;
    burstX: number;
    burstY: number;
    impulseX: number;
    impulseY: number;
    depth: number;
    detail: number;
    rank: number;
};

type SampleMode = 'photo' | 'ink';

type SampledShape = {
    shape: Particle[];
    aspect: number;
};

function createParticle(ox: number, oy: number, brightness: number, ambient = false): Particle {
    return {
        ox,
        oy,
        x: 0,
        y: 0,
        phase: Math.random() * Math.PI * 2,
        amp: ambient ? 2.2 + Math.random() * 4.8 : 1.4 + Math.random() * 3.6,
        freq: ambient ? 0.45 + Math.random() * 1.2 : 0.65 + Math.random() * 1.55,
        size: ambient ? 0.5 + Math.random() * 0.7 : 0.6 + (brightness / 255) * 1.6 + Math.random() * 0.5,
        brightness,
        ambient,
        fade: 1,
        burstX: 0,
        burstY: 0,
        impulseX: 0,
        impulseY: 0,
        depth: Math.random(),
        detail: 1,
        rank: Math.random(),
    };
}

export function trimParticles(particles: Particle[], maxParticles: number) {
    if (particles.length <= maxParticles) {
        return particles;
    }

    const stride = particles.length / maxParticles;
    const trimmed: Particle[] = [];

    for (let i = 0; i < maxParticles; i++) {
        trimmed.push(particles[Math.floor(i * stride)]!);
    }

    return trimmed;
}

function edgeDensity(x: number, y: number, width: number, height: number, marginRatio = 0.16, floor = 0) {
    const marginX = Math.max(1, width * marginRatio);
    const marginY = Math.max(1, height * marginRatio);
    const nx = Math.min(x, width - 1 - x) / marginX;
    const ny = Math.min(y, height - 1 - y) / marginY;
    const t = Math.min(1, Math.min(nx, ny));
    const smooth = t * t * (3 - 2 * t);

    return floor + (1 - floor) * smooth;
}

// fallow-ignore-next-line complexity
function maybeShapeParticle(
    x: number,
    y: number,
    width: number,
    height: number,
    brightness: number,
    forceKeep = false,
) {
    const edge = edgeDensity(x, y, width, height);

    if (edge <= 0.02 || brightness < SHAPE_BRIGHTNESS_MIN) {
        return null;
    }

    if (!forceKeep) {
        const keepChance = (0.28 + (brightness / 255) * 0.72) * edge;

        if (Math.random() > keepChance) {
            return null;
        }
    }

    return createParticle(x / (width - 1), y / (height - 1), brightness * (0.35 + edge * 0.65));
}

function inkBrightness(r: number, g: number, b: number, a: number) {
    if (a < 28) {
        return 0;
    }

    const rgb = (r + g + b) / 3;

    return Math.max(48 + (a / 255) * 180, 255 - rgb, rgb);
}

// fallow-ignore-next-line complexity
function collectShapeParticles(
    data: Uint8ClampedArray,
    width: number,
    height: number,
    shapeStep: number,
    mode: SampleMode,
    forceKeep = false,
) {
    const shape: Particle[] = [];

    for (let y = 0; y < height; y += shapeStep) {
        for (let x = 0; x < width; x += shapeStep) {
            const i = (y * width + x) * 4;
            const r = data[i]!;
            const g = data[i + 1]!;
            const b = data[i + 2]!;
            const a = data[i + 3]!;
            const brightness = mode === 'ink' ? inkBrightness(r, g, b, a) : (r + g + b) / 3;
            const particle = maybeShapeParticle(x, y, width, height, brightness, forceKeep);

            if (particle) {
                shape.push(particle);
            }
        }
    }

    return shape;
}

function densifyShapeParticles(particles: Particle[], minParticles: number) {
    if (particles.length === 0 || particles.length >= minParticles) {
        return particles;
    }

    const densified = particles.slice();
    let cursor = 0;

    while (densified.length < minParticles) {
        const base = particles[cursor % particles.length]!;
        const ox = Math.min(1, Math.max(0, base.ox + (Math.random() - 0.5) * 0.014));
        const oy = Math.min(1, Math.max(0, base.oy + (Math.random() - 0.5) * 0.014));

        densified.push(createParticle(ox, oy, base.brightness));
        cursor += 1;
    }

    return densified;
}

function ensureInkShapeDensity(
    data: Uint8ClampedArray,
    width: number,
    height: number,
    shape: Particle[],
    minShape: number,
) {
    if (shape.length >= minShape) {
        return shape;
    }

    let denser = collectShapeParticles(data, width, height, 1, 'ink', true);

    if (denser.length < minShape) {
        denser = densifyShapeParticles(denser.length > 0 ? denser : shape, minShape);
    }

    return denser;
}

// fallow-ignore-next-line complexity
function collectAmbientField(count: number, cols: number, rows: number) {
    const ambient: Particle[] = [];
    const cellW = 1 / cols;
    const cellH = 1 / rows;

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const edge = edgeDensity(col + 0.5, row + 0.5, cols, rows, 0.12, 0.22);

            if (edge <= 0.02 || Math.random() > AMBIENT_KEEP * edge * 2.4) {
                continue;
            }

            const ox = (col + 0.15 + Math.random() * 0.7) * cellW;
            const oy = (row + 0.15 + Math.random() * 0.7) * cellH;
            const glow = AMBIENT_BRIGHTNESS * (0.7 + edge * 0.3) * (0.85 + Math.random() * 0.25);

            ambient.push(createParticle(ox, oy, glow, true));
        }
    }

    return trimParticles(ambient, count);
}

export type Pixels = (url: string, mobile: boolean, timeout: number) => Promise<ImageData>;
export function pixelSize(image: { width: number; height: number }, mobile: boolean) {
    const scale = Math.min(1, (mobile ? 360 : 520) / Math.max(image.width, image.height));

    return {
        width: Math.max(1, Math.round(image.width * scale)),
        height: Math.max(1, Math.round(image.height * scale)),
    };
}
// fallow-ignore-next-line complexity
function toInkSilhouette(imageData: ImageData) {
    const { data, width, height } = imageData;
    const out = new Uint8ClampedArray(data.length);
    const inkFloor = 48;
    const backgroundLuma = 210;

    for (let i = 0; i < data.length; i += 4) {
        const sourceAlpha = data[i + 3]!;
        let gray = Math.round(0.299 * data[i]! + 0.587 * data[i + 1]! + 0.114 * data[i + 2]!);

        if (sourceAlpha < 28) {
            out[i] = 0;
            out[i + 1] = 0;
            out[i + 2] = 0;
            out[i + 3] = 0;
            continue;
        }

        gray = Math.min(255, Math.max(0, Math.round((gray - 128) * 1.7 + 128)));

        if (gray >= backgroundLuma && sourceAlpha > 240) {
            out[i] = 0;
            out[i + 1] = 0;
            out[i + 2] = 0;
            out[i + 3] = 0;
            continue;
        }

        const ink = Math.max(gray, 255 - gray);

        gray = Math.round((ink * sourceAlpha) / 255);

        if (gray < inkFloor) {
            out[i] = 0;
            out[i + 1] = 0;
            out[i + 2] = 0;
            out[i + 3] = 0;
            continue;
        }

        out[i] = gray;
        out[i + 1] = gray;
        out[i + 2] = gray;
        out[i + 3] = 255;
    }

    return new ImageData(out, width, height);
}

// fallow-ignore-next-line complexity
export function particleBudget(isMobile: boolean) {
    const maxParticles = isMobile ? MAX_PARTICLES_MOBILE : MAX_PARTICLES_DESKTOP;
    const maxShape = Math.round(maxParticles * SHAPE_PARTICLE_SHARE);
    const minInkShape = Math.min(maxShape, isMobile ? MIN_INK_SHAPE_MOBILE : MIN_INK_SHAPE_DESKTOP);

    return {
        maxShape,
        minInkShape,
        maxAmbient: maxParticles - maxShape,
        shapeStep: isMobile ? 4 : 3,
        ambientCols: isMobile ? 28 : 42,
        ambientRows: isMobile ? 18 : 26,
    };
}

function sampleShape(url: string, isMobile: boolean, mode: SampleMode, pixels: ImageData): SampledShape {
    let imageData = pixels;

    if (mode === 'ink') {
        imageData = toInkSilhouette(imageData);
    }

    const { data, width, height } = imageData;
    const budget = particleBudget(isMobile);
    const scale = url === SHAPE_404_URL ? SHAPE_404_PARTICLE_SCALE : 1;
    const maxShape = Math.max(1, Math.round(budget.maxShape * scale));
    const minInkShape = Math.max(1, Math.round(budget.minInkShape * scale));
    let shape = collectShapeParticles(data, width, height, budget.shapeStep, mode);

    if (mode === 'ink') {
        shape = ensureInkShapeDensity(data, width, height, shape, minInkShape);
    }

    return {
        shape: trimParticles(shape, maxShape),
        aspect: width / Math.max(height, 1),
    };
}

export function createAmbientParticles(isMobile: boolean) {
    const { maxAmbient, ambientCols, ambientRows } = particleBudget(isMobile);

    return collectAmbientField(maxAmbient, ambientCols, ambientRows);
}

function sampleModeForSource(sourceKey: string): SampleMode {
    if (sourceKey.startsWith('/static/img/key-visual')) {
        return 'photo';
    }

    return 'ink';
}

export class ShapeCache {
    private entries = new Map<string, SampledShape>();
    private models = new ModelCache();
    constructor(private readonly read: Pixels) {}
    private async loadModel(mobile: boolean) {
        const points = await this.models.load(mobile, particleBudget(mobile).maxShape);
        const shape = points.map((model) => {
            const { x, y, light } = model.laptop;
            const p = createParticle(x + 0.5, y + 0.5, light);

            p.model = model;

            return p;
        });

        return { shape, aspect: 1 };
    }
    async load(url: string, mobile: boolean) {
        if (modelTarget(url) !== null) return this.loadModel(mobile);
        const mode = sampleModeForSource(url);
        const key = JSON.stringify([url, mobile, mode]);
        let sample = this.entries.get(key);

        if (!sample) {
            const pixels = await this.read(url, mobile, IMAGE_TIMEOUT_MS);

            sample = sampleShape(url, mobile, mode, pixels);

            if (this.entries.size >= 6) this.entries.delete(this.entries.keys().next().value!);
        }
        this.entries.delete(key);
        this.entries.set(key, sample);

        return { aspect: sample.aspect, shape: sample.shape.map((p) => ({ ...p })) };
    }
}
