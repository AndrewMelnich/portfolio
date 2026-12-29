import type { Point, View } from './protocol';
import type { Particle } from './shapes';
import { decodeSurface, perspective, SurfaceHover, type Surface } from './surface';
import { SurfaceWave } from './surfaceWave';

type Vertex = Surface & { x: number; y: number; z: number; light: number };
export type ModelPair = { laptop: Vertex; portrait: Vertex };

const vertexBytes = 9;
const positionScale = 32767;
const mix = (from: number, to: number, t: number) => from + (to - from) * t;
const clamp = (t: number) => Math.max(0, Math.min(1, t));
const smooth = (t: number) => t * t * (3 - 2 * t);

export function modelTarget(url: string) {
    if (url === 'model:laptop') return 0;

    if (url === 'model:portrait') return 1;

    return null;
}

function readVertex(data: DataView, offset: number): Vertex {
    return {
        x: data.getInt16(offset, true) / positionScale,
        y: data.getInt16(offset + 2, true) / positionScale,
        z: data.getInt16(offset + 4, true) / positionScale,
        light: data.getUint8(offset + 6),
        ...decodeSurface(data.getUint16(offset + 7, true)),
    };
}

export function decodeModels(buffer: ArrayBuffer, count: number): ModelPair[] {
    if (buffer.byteLength !== count * vertexBytes * 2) throw new Error('Invalid particle model size');
    const data = new DataView(buffer);

    return Array.from({ length: count }, (_, index) => {
        const offset = index * vertexBytes * 2;

        return { laptop: readVertex(data, offset), portrait: readVertex(data, offset + vertexBytes) };
    });
}

async function readModels(mobile: boolean, count: number) {
    const variant = mobile ? 'mobile' : 'desktop';
    const response = await fetch('/static/models/opening-' + variant + '.bin', { signal: AbortSignal.timeout(4000) });

    if (!response.ok) throw new Error('Particle models unavailable');

    return decodeModels(await response.arrayBuffer(), count);
}

export class ModelCache {
    private entries = new Map<boolean, Promise<ModelPair[]>>();
    load(mobile: boolean, count: number) {
        const current = this.entries.get(mobile);

        if (current) return current;
        const task = readModels(mobile, count).catch((error: unknown) => {
            this.entries.delete(mobile);
            throw error;
        });

        this.entries.set(mobile, task);

        return task;
    }
}

function laptopBox(width: number, height: number) {
    if (width < 768 || (width <= 1024 && height >= width)) {
        const size = Math.min(width * 0.85, height * 0.4);

        return { x: width * 0.5, y: 76 + size * 0.52, size };
    }
    const size = Math.min(width * 0.565, height * 0.77);

    return { x: Math.min(width * 0.66, width - size * 0.58), y: height * 0.535, size };
}
function portraitBox(width: number, height: number) {
    if (width < 1200) {
        const size = Math.min(width * 0.88, height * 0.62);

        return { x: width * 0.5, y: 96 + size * 0.5, size };
    }
    const size = Math.min(width * 0.49, height * 0.8);

    return { x: width * 0.5, y: height * 0.53, size };
}

export class ModelMotion {
    private value = 0;
    private goal = 0;
    private x = 0;
    private y = 0;
    private size = 0;
    private pointer: Point | null = null;
    private scroll = 0;
    private yaw = 0;
    private pitch = 0;
    readonly wave = new SurfaceWave();
    readonly hover = new SurfaceHover();
    private rotation = { sinYaw: 0, cosYaw: 1, sinPitch: 0, cosPitch: 1 };
    private dotScale = 1;
    get moving() {
        return this.value !== this.goal;
    }
    input(pointer: Point | null, scroll: number) {
        this.pointer = pointer;
        this.scroll = scroll;
    }
    setTarget(target: number, animate: boolean) {
        this.goal = target;

        if (!animate) this.value = target;
    }
    step(delta: number, duration: number) {
        if (!this.moving) return;
        const amount = (delta * 1000) / Math.max(duration, 1);

        this.value += Math.max(-amount, Math.min(amount, this.goal - this.value));
    }
    frame(view: Pick<View, 'width' | 'height' | 'mobile'>, delta: number) {
        const a = laptopBox(view.width, view.height);
        const b = portraitBox(view.width, view.height);
        const t = smooth(this.value);

        this.x = mix(a.x, b.x, t);
        this.y = mix(a.y, b.y, t);
        this.size = mix(a.size, b.size, t) * (1 - 0.26 * t * (1 - t));
        this.dotScale = view.mobile ? 1.25 : Math.min(1, Math.max(0.65, this.size / 640));
        this.orient(t, delta);
    }
    tap(point: Point, particles: Particle[], mobile: boolean) {
        if (this.moving) return;
        this.wave.tap(point, particles, this.goal === 0 ? 'laptop' : 'portrait', mobile, this.size);
    }
    finishFrame(delta: number) {
        this.hover.resolve();
        this.wave.apply(delta, this.rotation, this.size);
    }
    beginHover(cursor: Point | null, radius: number, delta: number) {
        const settled = Math.abs(this.value * 2 - 1);

        this.hover.begin(cursor, this.size, radius, smooth(clamp((settled - 0.5) * 2)), delta);
    }
    private orient(t: number, delta: number) {
        const focusY = this.y - t * this.size * 0.155;
        const reach = Math.max(1, this.size * 0.55);
        const horizontal = this.pointer ? Math.tanh((this.pointer.x - this.x) / reach) : 0;
        const vertical = this.pointer ? Math.tanh((this.pointer.y - focusY) / reach) : 0;
        const scroll = Math.tanh(this.scroll * 2);
        const ease = 1 - Math.exp(-9 * delta);
        const yawLimit = mix(0.21, 0.29, t);
        const pitchLimit = mix(0.12, 0.15, t);

        this.yaw = mix(this.yaw, horizontal * yawLimit - scroll * 0.065, ease);
        this.pitch = mix(this.pitch, vertical * pitchLimit + scroll * 0.14, ease);
        this.rotation.sinYaw = Math.sin(this.yaw);
        this.rotation.cosYaw = Math.cos(this.yaw);
        this.rotation.sinPitch = Math.sin(this.pitch);
        this.rotation.cosPitch = Math.cos(this.pitch);
    }
    project(p: Particle, pair: ModelPair, time: number) {
        const { laptop: a, portrait: b } = pair;
        const t = smooth(clamp((this.value - p.rank * 0.16) / 0.84));
        const arc = t * (1 - t);
        const x = mix(a.x, b.x, t) + (a.y - b.y) * arc * 0.57;
        const y = mix(a.y, b.y, t) + (b.x - a.x) * arc * 0.57;
        const z = mix(a.z, b.z, t) + arc * 0.23 * Math.cos(p.phase);
        const { sinYaw, cosYaw, sinPitch, cosPitch } = this.rotation;
        const turnedZ = z * cosYaw - x * sinYaw;
        const depth = turnedZ * cosPitch - y * sinPitch;
        const viewX = x * cosYaw + z * sinYaw;
        const viewY = y * cosPitch + turnedZ * sinPitch;
        const scale = this.size * (1 + depth * perspective);
        const drift = 0.58 + arc * 13;

        p.x = this.x + viewX * scale + drift * Math.sin(p.phase + time * 0.76);
        p.y = this.y + viewY * scale + drift * Math.cos(p.phase + time * 0.68);
        p.depth = clamp(0.5 + depth);
        p.brightness = mix(a.light, b.light, t);
        p.size = this.dotScale * (0.74 + p.brightness * 0.0054) * (0.84 + 0.33 * p.freq);
        this.hover.track(p, t < 0.5 ? a : b, this.rotation, viewX, viewY);
    }
}
