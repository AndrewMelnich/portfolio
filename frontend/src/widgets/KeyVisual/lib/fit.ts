import type { FitBox, View } from './protocol';

const FIT_EDGE_PAD = 3;

function clampFit(box: FitBox, viewportW: number, viewportH: number): FitBox {
    const width = Math.min(box.width, Math.max(1, viewportW - FIT_EDGE_PAD * 2));
    const height = Math.min(box.height, Math.max(1, viewportH - FIT_EDGE_PAD * 2));
    const left = Math.min(Math.max(FIT_EDGE_PAD, box.left), viewportW - width - FIT_EDGE_PAD);
    const top = Math.min(Math.max(FIT_EDGE_PAD, box.top), viewportH - height - FIT_EDGE_PAD);

    return { left, top, width, height };
}

function computeFit(cssWidth: number, cssHeight: number, aspect: number, bleed: number): FitBox {
    const viewAspect = cssWidth / cssHeight;
    let width = cssWidth;
    let height = cssHeight;

    if (viewAspect > aspect) {
        width = cssHeight * aspect * bleed;
        height = cssHeight * bleed;
    } else {
        width = cssWidth * bleed;
        height = (cssWidth / aspect) * bleed;
    }

    return {
        left: (cssWidth - width) / 2,
        top: (cssHeight - height) / 2,
        width,
        height,
    };
}

function computeFitInFrame(
    frameLeft: number,
    frameTop: number,
    frameWidth: number,
    frameHeight: number,
    aspect: number,
    bleed: number,
): FitBox {
    const inner = computeFit(frameWidth, frameHeight, aspect, bleed);

    return {
        left: frameLeft + inner.left,
        top: frameTop + inner.top,
        width: inner.width,
        height: inner.height,
    };
}

export function resolveShapeFit(view: View, aspect: number) {
    const { width: cssWidth, height: cssHeight, tokens, frame } = view;

    if (!frame) return computeFit(cssWidth, cssHeight, aspect, tokens.bleed);

    return clampFit(
        computeFitInFrame(frame.left, frame.top, frame.width, frame.height, aspect, tokens.bleed),
        cssWidth,
        cssHeight,
    );
}

export function lerpFit(from: FitBox, to: FitBox, t: number): FitBox {
    return {
        left: from.left + (to.left - from.left) * t,
        top: from.top + (to.top - from.top) * t,
        width: from.width + (to.width - from.width) * t,
        height: from.height + (to.height - from.height) * t,
    };
}
