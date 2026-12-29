export type FitBox = {
    left: number;
    top: number;
    width: number;
    height: number;
};

export type FitTokens = {
    bleed: number;
    frameInline: number;
    frameAspect: number;
    frameBlock: number;
    contentGap: number;
    morphMs: number;
};

export type Rgb = {
    r: number;
    g: number;
    b: number;
};

export type View = {
    width: number;
    height: number;
    mobile: boolean;
    dpr: number;
    tokens: FitTokens;
    frame: FitBox | null;
    neon: Rgb;
};
export type Point = { x: number; y: number };
export type Source = { url: string | null; fallback: string; revision: number };
export type Command =
    | { type: 'resize'; view: View }
    | { type: 'shape'; source: Source }
    | { type: 'input'; pointer: Point | null; tilt: Point; scroll: number }
    | { type: 'tap'; point: Point }
    | { type: 'visibility'; hidden: boolean };
export type Options = { view: View; animate: boolean; hidden: boolean };
export type Init = { type: 'init'; canvas: OffscreenCanvas; options: Options };
export type Reply =
    | { type: 'ready' | 'error' | 'started' }
    | { type: 'stats'; fps: number; level: number; count: number; revision: number };
export type Notify = (message: Reply) => void;
export type Channel = { send: (command: Command) => void; destroy: () => void };
export type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
