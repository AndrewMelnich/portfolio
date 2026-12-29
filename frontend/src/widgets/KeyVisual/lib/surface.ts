import type { Point } from './protocol';
import type { Particle } from './shapes';

export type Surface = { layer: number; nx: number; ny: number; nz: number };
export type Rotation = { sinYaw: number; cosYaw: number; sinPitch: number; cosPitch: number };
export type Displacement = { x: number; y: number; z: number };

const pickLimit = 24;
const maxPush = 28;

export const perspective = 0.042;

export function decodeSurface(bits: number): Surface {
    const azimuth = ((bits & 127) * Math.PI) / 64;
    const polar = (((bits >> 7) & 63) * Math.PI) / 126;
    const radial = Math.sin(polar);

    return {
        layer: bits >> 13,
        nx: Math.cos(azimuth) * radial,
        ny: Math.sin(azimuth) * radial,
        nz: Math.cos(polar),
    };
}

type Contact = Surface & { p: Particle; dx: number; dy: number; z: number };

function projectNormal(out: Contact, surface: Surface, rotation: Rotation, x: number, y: number) {
    const { nx, ny, nz } = surface;
    const { sinYaw, cosYaw, sinPitch, cosPitch } = rotation;
    const z = nz * cosYaw - nx * sinYaw;

    const a = nx * cosYaw + nz * sinYaw;
    const b = ny * cosPitch + z * sinPitch;
    const c = (z * cosPitch - ny * sinPitch) * (1 + (out.p.depth - 0.5) * perspective) - perspective * (x * a + y * b);
    const inverse = 1 / Math.sqrt(a * a + b * b + c * c);

    out.nx = a * inverse;
    out.ny = b * inverse;
    out.nz = c * inverse;
}

function surfaceDepth(hit: Contact) {
    const offset = (hit.nx * hit.dx + hit.ny * hit.dy) / Math.max(0.25, hit.nz);

    return hit.z + Math.max(-pickLimit, Math.min(pickLimit, offset));
}

export class SurfaceHover {
    private contacts: Contact[] = [];
    private count = 0;
    private hit?: Contact;
    private best = Infinity;
    private thickness = 1;
    private cursor: Point | null = null;
    private scale = 1;
    private radius = 0;
    private ease = 1;
    private strength = 0;

    begin(cursor: Point | null, scale: number, radius: number, strength: number, delta: number) {
        this.cursor = cursor;
        this.scale = scale;
        this.thickness = Math.max(6, scale * 0.025);
        this.radius = radius;
        this.strength = strength;
        this.ease = 1 - Math.exp(-24 * delta);

        if (!cursor) this.contacts.length = 0;
        this.count = 0;
        this.hit = undefined;
        this.best = Infinity;
    }
    track(p: Particle, surface: Surface, rotation: Rotation, x: number, y: number) {
        if (!this.cursor || !this.strength) {
            this.release(p);

            return;
        }
        const dx = p.x - this.cursor.x;
        const dy = p.y - this.cursor.y;
        const squared = dx * dx + dy * dy;

        if (squared >= this.radius * this.radius) {
            this.release(p);

            return;
        }
        const contact = (this.contacts[this.count] ??= { p, dx, dy, z: 0, ...surface });

        this.count++;
        contact.p = p;
        contact.dx = dx;
        contact.dy = dy;
        contact.z = (p.depth - 0.5) * this.scale;
        contact.layer = surface.layer;
        projectNormal(contact, surface, rotation, x, y);
        this.pick(contact, squared);
    }
    private pick(contact: Contact, squared: number) {
        if (squared > pickLimit * pickLimit || contact.nz <= 0) return;
        const score = squared - contact.z * 2;

        if (score >= this.best) return;
        this.best = score;
        this.hit = contact;
    }
    resolve() {
        const hit = this.hit;
        const z = hit ? surfaceDepth(hit) : 0;
        const weight = hit ? Math.min(1, 2 - (2 * (hit.dx ** 2 + hit.dy ** 2)) / pickLimit ** 2) : 0;

        for (let i = 0; i < this.count; i++) {
            const contact = this.contacts[i]!;

            if (contact.layer === hit?.layer) this.push(contact, z, weight);
            else this.release(contact.p);
        }
    }
    private push(contact: Contact, z: number, weight: number) {
        const { p, dx, dy, nx, ny, nz } = contact;
        const dz = contact.z - z;
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (distance >= this.radius || nz <= 0) {
            this.release(p);

            return;
        }
        const normal = dx * nx + dy * ny + dz * nz;
        const alignment = Math.max(0, 1 - (normal / this.thickness) ** 2);
        const falloff = (1 - distance / this.radius) ** 2 * alignment;
        const force = (this.strength * weight * maxPush * falloff) / Math.max(3, distance);

        this.shift(p, (dx - normal * nx) * force, (dy - normal * ny) * force, (dz - normal * nz) * force);
    }
    private release(p: Particle) {
        const offset = p.displacement;

        if (!offset) return;
        this.shift(p, 0, 0, 0);

        if (offset.x ** 2 + offset.y ** 2 + offset.z ** 2 < 0.0001) p.displacement = undefined;
    }
    private shift(p: Particle, x: number, y: number, z: number) {
        const offset = (p.displacement ??= { x: 0, y: 0, z: 0 });

        offset.x += (x - offset.x) * this.ease;
        offset.y += (y - offset.y) * this.ease;
        offset.z += (z - offset.z) * this.ease;
        p.x += offset.x;
        p.y += offset.y;
        p.depth = Math.max(0, Math.min(1, p.depth + offset.z / this.scale));
    }
}
