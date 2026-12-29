import { lerpFit, resolveShapeFit } from './fit';
import {
    buildLinkGrid,
    collectLinkTargets,
    LINK_ALPHA_EPS,
    linkBreakDist,
    linkDeathPhase,
    linkDeathRgb,
    linkDieHoldSec,
    linkRevealDelayMs,
    MORPH_LINK_REVEAL_MAX_MS,
    packLinkKey,
    shiftLinkTargets,
    type LinkState,
} from './links';
import { ModelMotion, modelTarget } from './models';
import { easeOutCubic, Flow, introBurstAmount, morphBurstAmount, rayToViewportEdge } from './motion';
import type { Command, Context, FitBox, FitTokens, Notify, Options, Point, Rgb, Source, View } from './protocol';
import { Quality } from './quality';
import { Batches } from './renderer';
import {
    createAmbientParticles,
    particleBudget,
    ShapeCache,
    trimParticles,
    type Particle,
    type Pixels,
} from './shapes';

const LINK_ALPHA_IN = 40;
const LINK_ALPHA_IN_STAGGER = 7;
const LINK_ALPHA_OUT = 4;
const LINK_DIE_MIN_ALPHA = 0.28;
const LINK_DIE_FADE_FLOOR = 0.2;
const LINK_DIE_STAGGER_MAX_MS = 360;
const LINK_DIE_STAGGER_IDLE_MAX_MS = 200;
const LINK_BREAK_SNAP_RATIO = 2.5;
const DRIFT_SPEED = 0.4;
const DRIFT_AMP_MOBILE = 0.4;
const BREATH_SPEED = 0.4;
const BREATH_AMOUNT = 0.022;
const MORPH_BURST_MIN = 42;
const MORPH_BURST_SPAN = 110;

const MORPH_RECONNECT_AT = 0.48;
const MORPH_LINK_OUT = 1.6;
const MORPH_PARTICLE_SHARE = 0.4;

const LINK_REBUILD_FRAMES_MORPH = 8;
const EMPTY_LINK_TARGETS = new Map<number, number>();
const IMAGE_URL = '/static/img/key-visual-hero.jpg';

export class Engine {
    private view: View;
    private hidden: boolean;
    private source?: Source;
    private cache: ShapeCache;
    private exposed = false;
    private frameTotal = 0;
    private frameStart = 0;
    private fps = 0;
    private density = 1;
    private animateAllowed: boolean;
    private isMobile = false;
    private linkDistance = 34;
    private cursorRadius = 110;
    private fitTokens: FitTokens;
    private linkNeon: Rgb;
    private particles: Particle[] = [];
    private readonly linkStates = new Map<number, LinkState>();
    private aspect = 1;
    private shapeEpoch = 0;
    private rafId = 0;
    private running = false;
    private destroyed = false;
    private ready = false;
    private startTime = 0;
    private lastTime = 0;
    private cssWidth = 1;
    private cssHeight = 1;
    private batches = new Batches();
    private flow = new Flow();
    private models = new ModelMotion();
    private modelMobile?: boolean;
    private quality: Quality;
    private fit: FitBox = { left: 0, top: 0, width: 1, height: 1 };
    private morphing = false;
    private morphT = 0;
    private morphStart = 0;
    private morphOutgoingCount = 0;
    private fitFrom: FitBox = { left: 0, top: 0, width: 1, height: 1 };
    private fitTo: FitBox = { left: 0, top: 0, width: 1, height: 1 };
    private linkRebuildCooldown = 0;
    private cachedLinkTargets = EMPTY_LINK_TARGETS;
    private linkStaggerStart = 0;
    private morphWasExploding = false;
    private introAssembling = false;

    constructor(
        private readonly ctx: Context,
        options: Options,
        read: Pixels,
        private readonly notify: Notify,
        floor = 0,
    ) {
        this.quality = new Quality(floor);
        this.view = options.view;
        this.hidden = options.hidden;
        this.animateAllowed = options.animate;
        this.cache = new ShapeCache(read);
        this.linkNeon = this.view.neon;
        this.fitTokens = this.view.tokens;
        this.resize(options.view);
    }
    send(message: Command) {
        if (message.type === 'resize') this.resize(message.view);
        else if (message.type === 'shape') this.setSource(message.source);
        else if (message.type === 'visibility') this.setHidden(message.hidden);
        else this.interact(message);
    }
    private interact(message: Extract<Command, { type: 'tap' | 'input' }>) {
        if (message.type === 'input') {
            this.flow.input(message.pointer, message.tilt);
            this.models.input(message.pointer, message.scroll);
        } else if (this.animateAllowed && this.ready) this.tap(message.point);
    }
    private tap(point: Point) {
        if (this.modelMobile === undefined) this.flow.tap(point, this.particles, this.cursorRadius);
        else if (!this.morphing) this.models.tap(point, this.particles, this.isMobile);
    }
    private setHidden(hidden: boolean) {
        this.hidden = hidden;

        if (hidden) {
            this.pause();

            return;
        }

        if (!this.animateAllowed && this.ready) this.redrawStatic();
        this.resume();
    }
    private setSource(source: Source) {
        if (this.source?.url === source.url && this.source.fallback === source.fallback) return;
        this.source = source;

        this.requestShape(source, false);
    }
    private resolveCurrentFit(aspect = this.aspect) {
        return resolveShapeFit(this.view, aspect);
    }
    private resize(view: View) {
        const changed = this.isMobile !== view.mobile;

        this.view = view;
        this.isMobile = view.mobile;
        this.cssWidth = view.width;
        this.cssHeight = view.height;
        this.fitTokens = view.tokens;
        this.linkNeon = view.neon;
        this.configureCanvas(view, changed);

        if (this.morphing) this.fitTo = this.resolveCurrentFit();
        else this.fit = this.resolveCurrentFit();

        if (changed && this.source) this.requestShape(this.source, true);
        this.refreshStatic();
    }
    private refreshStatic() {
        if (this.ready && !this.running && !this.hidden) this.redrawStatic();
    }
    private configureCanvas(view: View, changed: boolean) {
        if (changed) this.quality.reset(true);
        this.linkDistance = view.mobile ? 26 : 34;
        this.cursorRadius = view.mobile ? 70 : 110;
        this.setResolution(view.dpr * this.quality.settings.scale);
    }
    private setResolution(dpr: number) {
        const canvas = this.ctx.canvas;
        const width = Math.round(this.cssWidth * dpr),
            height = Math.round(this.cssHeight * dpr);

        if (canvas.width !== width) canvas.width = width;

        if (canvas.height !== height) canvas.height = height;
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    private requestShape(source: Source, reset: boolean) {
        const url = source.url ?? IMAGE_URL;
        const target = modelTarget(url);

        if (!reset && this.switchModel(target)) return;
        void this.load(url, source.fallback, reset, target).catch(() => this.notify({ type: 'error' }));
    }
    private isCurrent(epoch: number) {
        return !this.destroyed && epoch === this.shapeEpoch;
    }
    private async readShape(url: string, fallback: string, epoch: number) {
        const candidates = new Set([url, fallback].filter(Boolean));

        for (const candidate of candidates) {
            if (!this.isCurrent(epoch)) break;
            try {
                return await this.cache.load(candidate, this.isMobile);
            } catch {
                continue;
            }
        }

        return { shape: [], aspect: 1 };
    }
    private async load(url: string, fallback: string, reset: boolean, target: number | null) {
        const epoch = ++this.shapeEpoch;

        const result = url ? await this.readShape(url, fallback, epoch) : { shape: [], aspect: 1 };

        if (!this.isCurrent(epoch)) return;

        this.selectModel(target, result.shape);

        if (reset) this.resetParticles(result.shape, result.aspect);
        else this.showShape(result.shape, result.aspect, url);
        this.report();
    }
    private selectModel(target: number | null, shape: Particle[]) {
        this.models.wave.clear();
        this.modelMobile = shape[0]?.model ? this.isMobile : undefined;

        if (target !== null) this.models.setTarget(target, false);
    }
    private switchModel(target: number | null) {
        if (target === null || this.modelMobile !== this.isMobile) return false;
        this.shapeEpoch++;
        this.models.wave.clear();
        this.models.setTarget(target, this.animateAllowed);
        this.refreshStatic();
        this.report();

        return true;
    }
    private showShape(shape: Particle[], aspect: number, url: string) {
        if (!url || shape.length || !this.ready) this.applyShape(shape, aspect);
    }
    private resetParticles(shape: Particle[], aspect: number) {
        this.particles = [];
        this.cachedLinkTargets = EMPTY_LINK_TARGETS;
        this.linkStaggerStart = 0;
        this.linkRebuildCooldown = 0;
        this.commitParticles(shape, aspect);
    }
    private report() {
        this.notify({
            type: 'stats',
            fps: this.fps,
            level: this.quality.level,
            count: this.particles.reduce((total, p) => total + Number(p.detail > 0.05), 0),
            revision: this.source?.revision ?? 0,
        });
    }
    private reveal() {
        if (!this.exposed) {
            this.exposed = true;
            this.notify({ type: 'ready' });
        }
    }
    private redrawStatic() {
        this.layoutParticles(0);
        this.drawFrame(1 / 60, true);
        this.reveal();
    }

    private ensureAmbient() {
        const ambient = this.particles.filter((particle) => particle.ambient);

        if (ambient.length > 0) {
            return ambient;
        }

        return createAmbientParticles(this.isMobile);
    }

    private hasShapeParticles() {
        return this.particles.some((particle) => !particle.ambient);
    }

    private finishMorph() {
        const outgoingCount = this.morphOutgoingCount;
        const ambient = this.particles.filter((particle) => particle.ambient);
        const incoming = this.particles.filter((particle) => !particle.ambient).slice(outgoingCount);

        for (const particle of incoming) {
            particle.fade = 1;
            particle.burstX = 0;
            particle.burstY = 0;
        }

        this.reindexLinksAfterMorph(outgoingCount);
        this.morphing = false;
        this.morphT = 0;
        this.morphOutgoingCount = 0;
        this.morphWasExploding = false;
        this.introAssembling = false;
        this.fit = this.fitTo;
        this.particles = [...incoming, ...ambient];
        this.report();
    }

    // fallow-ignore-next-line complexity
    private reindexLinksAfterMorph(outgoingCount: number) {
        const next = new Map<number, LinkState>();

        for (const state of this.linkStates.values()) {
            if (state.dying || state.i < outgoingCount || state.j < outgoingCount) {
                continue;
            }

            const i = state.i - outgoingCount;
            const j = state.j - outgoingCount;

            next.set(packLinkKey(i, j), {
                i,
                j,
                alpha: state.alpha,
                dying: false,
                dieAge: 0,
                dieHold: 0,
            });
        }

        this.linkStates.clear();

        for (const [key, state] of next) {
            this.linkStates.set(key, state);
        }

        this.linkRebuildCooldown = 0;
        this.cachedLinkTargets = EMPTY_LINK_TARGETS;
    }

    private beginLinkStagger(now = performance.now()) {
        this.linkStaggerStart = now;
    }

    // fallow-ignore-next-line complexity
    private gateLinkTargets(targets: Map<number, number>, now: number) {
        if (this.linkStaggerStart <= 0) {
            return targets;
        }

        const elapsed = now - this.linkStaggerStart;

        if (elapsed >= MORPH_LINK_REVEAL_MAX_MS) {
            this.linkStaggerStart = 0;

            return targets;
        }

        const gated = new Map<number, number>();

        for (const [key, alpha] of targets) {
            if (this.linkStates.has(key)) {
                gated.set(key, alpha);
                continue;
            }

            const j = key % 65536;
            const i = (key - j) / 65536;
            const a = this.particles[i];
            const b = this.particles[j];

            if (!a || !b) {
                continue;
            }

            if (elapsed >= linkRevealDelayMs(a, b)) {
                gated.set(key, alpha);
            }
        }

        return gated;
    }

    private rebuildLinkTargets() {
        const { cssWidth, linkDistance, morphOutgoingCount, morphing, particles } = this;
        const cols = Math.ceil(cssWidth / linkDistance) + 1;
        const shape = particles.filter((particle) => !particle.ambient);

        if (morphing && morphOutgoingCount > 0) {
            const incoming = shape.slice(morphOutgoingCount);
            const grid = buildLinkGrid(incoming, linkDistance, cols);
            const local = collectLinkTargets(incoming, grid, cols, linkDistance, this.quality.settings.links);

            this.cachedLinkTargets = shiftLinkTargets(local, morphOutgoingCount);

            return;
        }

        const grid = buildLinkGrid(shape, linkDistance, cols);

        this.cachedLinkTargets = collectLinkTargets(shape, grid, cols, linkDistance, this.quality.settings.links);
    }

    private assignMorphBursts(particles: Particle[]) {
        const cx = this.fit.left + this.fit.width * 0.5;
        const cy = this.fit.top + this.fit.height * 0.5;

        for (const particle of particles) {
            const dx = particle.x - cx;
            const dy = particle.y - cy;
            const len = Math.hypot(dx, dy);
            const ux = len > 0.001 ? dx / len : Math.cos(particle.phase);
            const uy = len > 0.001 ? dy / len : Math.sin(particle.phase);
            const power = MORPH_BURST_MIN + Math.random() * MORPH_BURST_SPAN;

            particle.burstX = ux * power + (Math.random() - 0.5) * 28;
            particle.burstY = uy * power + (Math.random() - 0.5) * 28;
        }
    }

    private assignIntroEdgeBursts(particles: Particle[]) {
        const cx = this.fit.left + this.fit.width * 0.5;
        const cy = this.fit.top + this.fit.height * 0.5;
        const pad = Math.max(48, Math.min(this.cssWidth, this.cssHeight) * 0.04);

        for (const particle of particles) {
            if (particle.ambient) {
                particle.burstX = 0;
                particle.burstY = 0;
                continue;
            }

            const edge = rayToViewportEdge(cx, cy, particle.x, particle.y, this.cssWidth, this.cssHeight, pad);

            particle.burstX = edge.x - particle.x + (Math.random() - 0.5) * 18;
            particle.burstY = edge.y - particle.y + (Math.random() - 0.5) * 18;
        }
    }

    private seedMorphExplosion() {
        this.cachedLinkTargets = EMPTY_LINK_TARGETS;
        this.linkRebuildCooldown = 0;
        this.linkStaggerStart = 0;
        this.morphWasExploding = true;

        for (const state of this.linkStates.values()) {
            if (state.dying) {
                continue;
            }

            state.dying = true;
            state.dieAge = 0;
            state.dieHold = linkDieHoldSec(LINK_DIE_STAGGER_MAX_MS);
        }
    }

    private isMorphExploding() {
        return this.morphing && this.morphT < MORPH_RECONNECT_AT;
    }

    private beginMorph(shape: Particle[], aspect: number) {
        const ambient = this.ensureAmbient();
        const outgoingBudget = Math.round(particleBudget(this.isMobile).maxShape * MORPH_PARTICLE_SHARE);
        const outgoing = trimParticles(
            this.particles.filter((particle) => !particle.ambient),
            outgoingBudget,
        );
        const incoming = shape;

        for (const particle of outgoing) {
            particle.fade = 1;
        }

        for (const particle of incoming) {
            particle.fade = 0;
        }

        this.introAssembling = false;
        this.fitFrom = { ...this.fit };
        this.aspect = aspect;
        this.fitTo = this.resolveCurrentFit(aspect);
        this.morphOutgoingCount = outgoing.length;
        this.morphStart = performance.now();
        this.morphT = 0;
        this.morphing = true;
        this.particles = [...outgoing, ...incoming, ...ambient];
        const morphNow = performance.now();

        this.layoutParticles(this.running ? (morphNow - this.startTime) / 1000 : 0);
        this.assignMorphBursts([...outgoing, ...incoming]);
        this.seedMorphExplosion();
        this.ready = true;

        this.resume();
    }

    private beginIntroAssemble(shape: Particle[], aspect: number) {
        const ambient = createAmbientParticles(this.isMobile);

        for (const particle of shape) {
            particle.fade = 0;
        }

        this.aspect = aspect;
        this.fit = this.resolveCurrentFit(aspect);
        this.fitFrom = { ...this.fit };
        this.fitTo = { ...this.fit };
        this.morphOutgoingCount = 0;
        this.morphStart = performance.now();
        this.morphT = 0;
        this.morphing = true;
        this.introAssembling = true;
        this.particles = [...shape, ...ambient];
        this.linkStates.clear();

        this.layoutParticles(0);
        this.assignIntroEdgeBursts(shape);
        this.layoutParticles(0);
        this.cachedLinkTargets = EMPTY_LINK_TARGETS;
        this.linkRebuildCooldown = 0;
        this.linkStaggerStart = 0;
        this.morphWasExploding = true;
        this.ready = true;

        this.resume();
    }

    private commitParticles(shape: Particle[], aspect: number) {
        this.morphing = false;
        this.morphT = 0;
        this.morphOutgoingCount = 0;
        this.introAssembling = false;
        this.particles = [...shape, ...this.ensureAmbient()];
        this.aspect = aspect;
        this.linkStates.clear();
        this.ready = true;

        this.fit = this.resolveCurrentFit(aspect);
        const commitNow = performance.now();

        this.layoutParticles(this.running ? (commitNow - this.startTime) / 1000 : 0);

        if (this.animateAllowed) {
            this.resume();
        } else {
            this.drawFrame(1 / 60, true);
            this.reveal();
        }
    }

    // fallow-ignore-next-line complexity
    private applyShape(shape: Particle[], aspect: number) {
        if (this.ready && this.animateAllowed && this.hasShapeParticles()) {
            this.beginMorph(shape, aspect);

            return;
        }

        if (this.animateAllowed && shape.length > 0) {
            this.beginIntroAssemble(shape, aspect);

            return;
        }

        this.commitParticles(shape, aspect);
    }

    private updateMorph(now: number) {
        if (!this.morphing) {
            return;
        }

        const duration = Math.max(this.fitTokens.morphMs, 1);
        const t = Math.max(0, Math.min(1, (now - this.morphStart) / duration));
        const eased = easeOutCubic(t);

        this.morphT = t;
        this.fit = lerpFit(this.fitFrom, this.fitTo, eased);

        this.fadeMorphParticles(eased);

        if (t >= 1) this.finishMorph();
    }

    private fadeMorphParticles(eased: number) {
        let shapeIndex = 0;

        for (const particle of this.particles) {
            if (particle.ambient) {
                continue;
            }

            particle.fade = shapeIndex < this.morphOutgoingCount ? 1 - eased : eased;
            shapeIndex += 1;
        }
    }

    // fallow-ignore-next-line complexity
    private layoutParticles(time: number, delta = 0) {
        const { left, top, width, height } = this.fit;
        const quality = this.quality.settings;
        const t = time * DRIFT_SPEED;

        if (this.modelMobile !== undefined || this.morphing) this.models.frame(this.view, delta);
        const breath = 1 + Math.sin(time * BREATH_SPEED) * BREATH_AMOUNT;
        let burst = 0;

        if (this.morphing) {
            burst = this.introAssembling ? introBurstAmount(this.morphT) : morphBurstAmount(this.morphT);
        }

        this.models.beginHover(burst ? null : this.flow.hoverPoint, this.cursorRadius, delta);
        const shapeAnchorX = left + width * 0.5;
        const shapeAnchorY = top + height * 0.5;
        const viewAnchorX = this.cssWidth * 0.5;
        const viewAnchorY = this.cssHeight * 0.5;

        for (const particle of this.particles) {
            const density = particle.ambient ? quality.ambient : quality.shape;
            const visible = particle.rank < density ? 1 : 0;

            particle.detail += (visible - particle.detail) * 0.12;

            if (particle.detail < 0.01) continue;

            if (particle.model) {
                this.models.project(particle, particle.model, time);
                this.flow.move(particle, particle.x, particle.y, this.cursorRadius, burst);
                continue;
            }
            const homeX = particle.ambient ? particle.ox * this.cssWidth : left + particle.ox * width;
            const homeY = particle.ambient ? particle.oy * this.cssHeight : top + particle.oy * height;
            const anchorX = particle.ambient ? viewAnchorX : shapeAnchorX;
            const anchorY = particle.ambient ? viewAnchorY : shapeAnchorY;
            const restedX = anchorX + (homeX - anchorX) * breath;
            const restedY = anchorY + (homeY - anchorY) * breath;
            const wave = t * particle.freq;
            const amp = particle.amp * (this.isMobile ? DRIFT_AMP_MOBILE : 1);
            const depth = 0.65 + 0.65 * particle.depth;
            const flow = particle.ambient ? 2.4 : 0.65;
            const driftX = (Math.sin(wave + particle.phase) + flow * Math.sin(t * 1.2 + particle.oy * 8)) * amp * depth;
            const driftY =
                (Math.cos(wave * 0.92 + particle.phase) + flow * Math.cos(t + particle.ox * 7)) * amp * depth;

            this.flow.move(particle, restedX + driftX, restedY + driftY, this.cursorRadius, burst);
        }
        this.models.finishFrame(delta);
    }

    // fallow-ignore-next-line complexity
    private syncLinkStates(targets: Map<number, number>, delta: number, snap: boolean) {
        const exploding = this.isMorphExploding();
        const outRate = exploding ? MORPH_LINK_OUT : LINK_ALPHA_OUT;
        const inRate = this.linkStaggerStart > 0 ? LINK_ALPHA_IN_STAGGER : LINK_ALPHA_IN;
        const enter = snap ? 1 : 1 - Math.exp(-inRate * delta);
        const exit = snap ? 1 : 1 - Math.exp(-outRate * delta);
        const breakDist = linkBreakDist(this.linkDistance, exploding);
        const snapDist = this.linkDistance * LINK_BREAK_SNAP_RATIO;

        for (const [key, target] of targets) {
            const current = this.linkStates.get(key);

            if (current?.dying) {
                continue;
            }

            const alpha = current?.alpha ?? 0;
            const next = alpha + (target - alpha) * (target > alpha ? enter : exit);

            if (current) {
                current.alpha = next;
                continue;
            }
            const j = key % 65536;
            const i = (key - j) / 65536;

            this.linkStates.set(key, {
                i,
                j,
                alpha: next,
                dying: false,
                dieAge: 0,
                dieHold: 0,
            });
        }

        for (const [key, state] of this.linkStates) {
            const particleA = this.particles[state.i];
            const particleB = this.particles[state.j];

            if (!particleA || !particleB) {
                this.linkStates.delete(key);
                continue;
            }

            const distSquared = (particleB.x - particleA.x) ** 2 + (particleB.y - particleA.y) ** 2;

            if (distSquared > snapDist * snapDist) {
                this.linkStates.delete(key);
                continue;
            }

            if (distSquared > breakDist * breakDist) {
                if (!state.dying) {
                    state.dying = true;
                    state.dieAge = 0;
                }

                state.dieHold = 0;
            }

            if (targets.has(key) && !state.dying) {
                continue;
            }

            if (!state.dying) {
                if (state.alpha <= LINK_ALPHA_EPS) {
                    this.linkStates.delete(key);
                    continue;
                }

                state.dying = true;
                state.dieAge = 0;
                const delay = exploding ? LINK_DIE_STAGGER_MAX_MS : LINK_DIE_STAGGER_IDLE_MAX_MS;

                state.dieHold = snap ? 0 : linkDieHoldSec(delay);
            }

            if (snap) {
                this.linkStates.delete(key);
                continue;
            }

            if (state.dieHold > 0) {
                state.dieHold = Math.max(0, state.dieHold - delta);
                continue;
            }

            state.dieAge += delta;

            if (!linkDeathPhase(state.dieAge).alive) {
                this.linkStates.delete(key);
            }
        }
    }

    // fallow-ignore-next-line complexity
    private strokeLinkStates(ctx: Context) {
        ctx.lineCap = 'round';
        const breakDist = linkBreakDist(this.linkDistance, this.isMorphExploding());

        for (const { i, j, alpha, dying, dieAge, dieHold } of this.linkStates.values()) {
            if (!dying || dieHold > 0) {
                continue;
            }

            const { neon, brightness, alive } = linkDeathPhase(dieAge);

            if (!alive) {
                continue;
            }

            const drawAlpha = Math.max(alpha, LINK_DIE_MIN_ALPHA) * brightness;

            if (drawAlpha <= LINK_ALPHA_EPS) {
                continue;
            }

            const particleA = this.particles[i];
            const particleB = this.particles[j];

            if (!particleA || !particleB) {
                continue;
            }

            if ((particleB.x - particleA.x) ** 2 + (particleB.y - particleA.y) ** 2 > breakDist * breakDist) {
                continue;
            }

            const fade = Math.max(particleA.fade * particleB.fade, LINK_DIE_FADE_FLOOR * neon);

            if (fade <= LINK_ALPHA_EPS) {
                continue;
            }

            const { r, g, b: blue } = linkDeathRgb(neon, this.linkNeon);
            const strength = Math.min(1, drawAlpha * fade);

            ctx.strokeStyle = `rgb(${r},${g},${blue})`;
            ctx.lineWidth = 1 + 0.25 * neon;
            ctx.globalAlpha = strength * 0.12;
            ctx.beginPath();
            ctx.moveTo(particleA.x, particleA.y);
            ctx.lineTo(particleB.x, particleB.y);
            ctx.stroke();

            ctx.lineWidth = 0.8 + 0.15 * neon;
            ctx.globalAlpha = strength * 0.72;
            ctx.beginPath();
            ctx.moveTo(particleA.x, particleA.y);
            ctx.lineTo(particleB.x, particleB.y);
            ctx.stroke();
        }

        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 0.85;

        for (const { i, j, alpha, dying, dieHold } of this.linkStates.values()) {
            if (dying && dieHold <= 0) {
                continue;
            }

            if (alpha <= LINK_ALPHA_EPS) {
                continue;
            }

            const particleA = this.particles[i];
            const particleB = this.particles[j];

            if (!particleA || !particleB) {
                continue;
            }

            if ((particleB.x - particleA.x) ** 2 + (particleB.y - particleA.y) ** 2 > breakDist * breakDist) {
                continue;
            }

            const fade = particleA.fade * particleB.fade * particleA.detail * particleB.detail;

            if (fade <= LINK_ALPHA_EPS) {
                continue;
            }

            this.batches.line(particleA, particleB, alpha * fade);
        }

        ctx.globalAlpha = 1;
    }

    // fallow-ignore-next-line complexity
    private drawFrame(delta = 1 / 60, snap = false, now = performance.now()) {
        const { ctx, cssWidth, cssHeight, particles } = this;

        ctx.clearRect(0, 0, cssWidth, cssHeight);

        const exploding = this.isMorphExploding();

        if (this.morphWasExploding && !exploding) {
            this.beginLinkStagger(now);
        }

        this.morphWasExploding = exploding;

        if (exploding) {
            this.syncLinkStates(EMPTY_LINK_TARGETS, delta, snap);
        } else {
            this.linkRebuildCooldown -= 1;

            if (snap || this.linkRebuildCooldown <= 0) {
                this.linkRebuildCooldown =
                    this.morphing || this.models.moving || this.linkStaggerStart > 0
                        ? LINK_REBUILD_FRAMES_MORPH
                        : this.quality.settings.interval;
                this.rebuildLinkTargets();
            }

            const targets =
                snap || this.linkStaggerStart <= 0
                    ? this.cachedLinkTargets
                    : this.gateLinkTargets(this.cachedLinkTargets, now);

            this.syncLinkStates(targets, delta, snap);
        }

        this.strokeLinkStates(ctx);
        this.density += (this.quality.settings.shape - this.density) * 0.12;
        this.batches.flush(ctx, particles, this.density);
    }

    private trackFrame(now: number, elapsed: number) {
        if (this.quality.sample(elapsed)) {
            this.resize(this.view);
            this.linkRebuildCooldown = 0;
            this.report();
        }
        this.frameTotal++;

        if (now - this.frameStart >= 1000) {
            this.fps = Math.round((this.frameTotal * 1000) / (now - this.frameStart));
            this.frameTotal = 0;
            this.frameStart = now;
            this.report();
        }
    }

    private tick = (now: number) => {
        if (!this.running || this.destroyed) {
            return;
        }

        const elapsed = now - this.lastTime;
        const delta = Math.max(0, Math.min(elapsed / 1000, 0.05));

        this.lastTime = now;

        this.trackFrame(now, elapsed);
        this.flow.step(now, delta);
        this.models.step(delta, this.fitTokens.morphMs);
        this.updateMorph(now);
        this.layoutParticles((now - this.startTime) / 1000, delta);
        this.drawFrame(delta, false, now);
        this.reveal();
        this.rafId = requestAnimationFrame(this.tick);
    };

    private pause() {
        if (!this.running) {
            return;
        }

        this.running = false;
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
    }

    private canAnimate() {
        return this.animateAllowed && this.ready && !this.hidden && !this.destroyed;
    }

    private resume() {
        if (!this.canAnimate() || this.running) {
            return;
        }

        this.quality.reset();
        this.running = true;
        const now = performance.now();

        if (!this.startTime) {
            this.startTime = now;
        }

        this.lastTime = now;
        this.frameStart = now;
        this.frameTotal = 0;
        this.rafId = requestAnimationFrame(this.tick);
    }

    destroy() {
        if (this.destroyed) {
            return;
        }

        this.destroyed = true;
        this.pause();

        this.particles = [];
        this.linkStates.clear();
    }
}
