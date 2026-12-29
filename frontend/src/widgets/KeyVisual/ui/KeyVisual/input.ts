import type { Channel, Point } from '../../lib/protocol';

const controls = 'a,button,input,textarea,select,label,summary,[role="button"],[contenteditable],[data-press]';
const limit = (value: number) => Math.max(-1, Math.min(1, value));

function isControl(target: EventTarget | null) {
    return target instanceof Element && target.closest(controls);
}

function readOrientation({ gamma, beta }: DeviceOrientationEvent): Point | null {
    if (gamma === null || beta === null || !Number.isFinite(gamma + beta)) return null;

    return { x: gamma, y: beta };
}

function screenAngle() {
    return ((window.screen.orientation?.angle ?? 0) * Math.PI) / 180;
}

function tracksHover(e: PointerEvent, hover: boolean) {
    return hover && e.pointerType !== 'touch' && e.isPrimary;
}

function startsTap(e: PointerEvent) {
    return e.isPrimary && e.button === 0 && !isControl(e.target);
}

export function bindInput(signal: AbortSignal, send: Channel['send']) {
    const options = { signal, passive: true };
    const hover = matchMedia('(any-hover: hover), (hover: hover) and (pointer: fine)');
    let pointer: Point | null = null;
    let tilt = { x: 0, y: 0 };
    let origin: Point | null = null;
    let down: { id: number; start: number; x: number; y: number } | null = null;
    let frame = 0;
    let sectionTop: number | null = null;
    const schedule = () => {
        if (frame || document.hidden) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            const scroll = sectionTop === null ? 0 : (sectionTop - window.scrollY) / Math.max(1, window.innerHeight);

            send({ type: 'input', pointer, tilt, scroll });
        });
    };
    const reset = () => {
        pointer = null;
        down = null;
        origin = null;
        tilt = { x: 0, y: 0 };
        schedule();
    };
    const moved = (e: PointerEvent) => down && Math.hypot(down.x - e.clientX, down.y - e.clientY) > 9;

    const isTap = (e: PointerEvent) => {
        if (!down || down.id !== e.pointerId) return false;

        return !moved(e) && e.timeStamp - down.start < 400;
    };

    document.addEventListener(
        'pointerdown',
        (e) => {
            down = null;

            if (!startsTap(e)) return;

            if (e.pointerType === 'mouse') {
                send({ type: 'tap', point: { x: e.clientX, y: e.clientY } });

                return;
            }
            down = { id: e.pointerId, start: e.timeStamp, x: e.clientX, y: e.clientY };
        },
        options,
    );
    document.addEventListener(
        'pointermove',
        (e) => {
            if (moved(e)) down = null;

            if (!tracksHover(e, hover.matches)) return;
            pointer = { x: e.clientX, y: e.clientY };
            schedule();
        },
        options,
    );
    document.addEventListener(
        'pointerup',
        (e) => {
            if (isTap(e) && !isControl(e.target)) {
                send({ type: 'tap', point: { x: e.clientX, y: e.clientY } });
            }
            down = null;
        },
        options,
    );
    document.addEventListener(
        'pointercancel',
        () => {
            down = null;
        },
        options,
    );
    document.documentElement.addEventListener(
        'pointerleave',
        () => {
            pointer = null;
            schedule();
        },
        options,
    );
    window.addEventListener('blur', reset, options);
    document.addEventListener('visibilitychange', reset, options);
    signal.addEventListener('abort', () => cancelAnimationFrame(frame));

    const trackSection = (top: number | null) => {
        if (top === null) window.removeEventListener('scroll', schedule);
        else window.addEventListener('scroll', schedule, options);
        sectionTop = top;

        if (top !== null) schedule();
    };

    if (!matchMedia('(any-pointer: coarse)').matches || !window.isSecureContext) return trackSection;
    window.screen.orientation?.addEventListener('change', reset, options);
    window.addEventListener(
        'deviceorientation',
        (e) => {
            const orientation = readOrientation(e);

            if (document.hidden || !orientation) return;
            origin ??= orientation;
            const angle = screenAngle();
            const x = (orientation.x - origin.x) / 22,
                y = (orientation.y - origin.y) / 22;

            tilt = {
                x: limit(x * Math.cos(angle) + y * Math.sin(angle)),
                y: limit(y * Math.cos(angle) - x * Math.sin(angle)),
            };
            schedule();
        },
        options,
    );

    return trackSection;
}
