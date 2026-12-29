import type { ModelPair } from './models';
import type { Point } from './protocol';
import type { Particle } from './shapes';
import type { Rotation } from './surface';

type Model = keyof ModelPair;
type Vertex = ModelPair[Model];
type Node = { particle: Particle; vertex: Vertex; distance: number; queued: boolean };

const zeroOffset = { x: 0, y: 0, z: 0 };
const speed = 1.12;
const pulseWidth = 0.23;
const reach = 1.85;

function hitScore(p: Particle, point: Point, scale: number) {
    if (!p.model || p.detail < 0.1) return Infinity;
    const offset = p.displacement ?? zeroOffset;
    const dx = p.x - offset.x - point.x;
    const dy = p.y - offset.y - point.y;
    const squared = dx * dx + dy * dy;

    return squared > 24 ** 2 ? Infinity : squared - (p.depth * scale - offset.z) * 2;
}

function pick(particles: Particle[], point: Point, scale: number) {
    let best = Infinity;
    let hit: Particle | undefined;

    for (const p of particles) {
        const score = hitScore(p, point, scale);

        if (score < best) {
            hit = p;
            best = score;
        }
    }

    return hit;
}

function cell(v: Vertex, radius: number) {
    return Math.floor(v.x / radius) + Math.floor(v.y / radius) * 64 + Math.floor(v.z / radius) * 4096;
}

function connect(from: Node, to: Node, radius: number, queue: Node[]) {
    const a = from.vertex;
    const b = to.vertex;
    const squared = (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2;

    if (squared > radius * radius) return;
    const bend = 1 - (a.nx * b.nx + a.ny * b.ny + a.nz * b.nz);
    const distance = from.distance + Math.sqrt(squared) * (1 + 0.45 * bend);

    if (distance >= to.distance || distance > reach) return;
    to.distance = distance;

    if (!to.queued) queue.push(to);
    to.queued = true;
}

const neighbors = Array.from(
    { length: 27 },
    (_, i) => (i % 3) - 1 + ((Math.floor(i / 3) % 3) - 1) * 64 + (Math.floor(i / 9) - 1) * 4096,
);

function propagate(grid: Map<number, Node[]>, queue: Node[], radius: number) {
    for (let i = 0; i < queue.length; i++) {
        const from = queue[i]!;

        from.queued = false;
        const key = cell(from.vertex, radius);

        for (const offset of neighbors) {
            const bucket = grid.get(key + offset);

            if (!bucket) continue;

            for (const to of bucket) connect(from, to, radius, queue);
        }
    }
}

export function traceWave(particles: Particle[], hit: Particle, model: Model, mobile: boolean) {
    const layer = hit.model![model].layer;
    const radius = mobile ? 0.095 : 0.046;
    const grid = new Map<number, Node[]>();
    const queue: Node[] = [];
    const nodes: Node[] = [];

    for (const particle of particles) {
        const vertex = particle.model?.[model];

        if (vertex?.layer !== layer) continue;
        const origin = particle === hit;
        const node = { particle, vertex, distance: origin ? 0 : Infinity, queued: origin };

        nodes.push(node);

        if (origin) queue.push(node);
        const key = cell(vertex, radius);
        const bucket = grid.get(key) ?? [];

        bucket.push(node);
        grid.set(key, bucket);
    }
    propagate(grid, queue, radius);

    return nodes.filter((node) => Number.isFinite(node.distance)).sort((a, b) => a.distance - b.distance);
}

function crest(node: Node, phase: number, rotation: Rotation, scale: number) {
    const { particle: p, vertex: v, distance } = node;
    const { sinYaw, cosYaw, sinPitch, cosPitch } = rotation;
    const normalZ = v.nz * cosYaw - v.nx * sinYaw;
    const envelope = Math.sin(phase * Math.PI) ** 2 * Math.exp(-1.03 * distance);
    const lift = envelope * Math.sin(phase * Math.PI * 2) * Math.min(scale * 0.027, 18);

    p.x += lift * (v.nx * cosYaw + v.nz * sinYaw);
    p.y += lift * (v.ny * cosPitch + normalZ * sinPitch);
    p.depth = Math.max(0, Math.min(1, p.depth + (lift * (normalZ * cosPitch - v.ny * sinPitch)) / scale));
    p.brightness += (255 - p.brightness) * envelope;
    p.size *= 1 + envelope * 0.95;
}

export class SurfaceWave {
    private nodes: Node[] = [];
    private elapsed = 0;
    private first = 0;

    clear() {
        this.nodes = [];
        this.first = 0;
        this.elapsed = 0;
    }
    tap(point: Point, particles: Particle[], model: Model, mobile: boolean, scale: number) {
        const hit = pick(particles, point, scale);

        if (!hit) return;
        this.clear();
        this.nodes = traceWave(particles, hit, model, mobile);
    }
    apply(delta: number, rotation: Rotation, scale: number) {
        if (!this.nodes.length) return;
        this.elapsed += delta;

        for (let i = this.first; i < this.nodes.length; i++) {
            const node = this.nodes[i]!;
            const phase = (this.elapsed - node.distance / speed) / pulseWidth;

            if (phase < 0) break;

            if (phase >= 1) this.first = i + 1;
            else crest(node, phase, rotation, scale);
        }

        if (this.first === this.nodes.length) this.clear();
    }
}
