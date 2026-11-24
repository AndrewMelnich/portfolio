const CARD = '.js-cases-view__grid .js-case-card';
const MID = 'is-mid';
const TABLET_MQ = '(max-width: 1199px)';

let media: MediaQueryList | null = null;
let active: HTMLElement | null = null;
let cards: HTMLElement[] = [];
let ticking = false;
let listening = false;

function clearMid() {
    if (!active) {
        return;
    }

    active.classList.remove(MID);
    active = null;
}

function setMid(next: HTMLElement | null) {
    if (active === next) {
        return;
    }

    active?.classList.remove(MID);
    active = next;
    active?.classList.add(MID);
}

function centerDelta(card: HTMLElement, viewportMid: number) {
    const rect = card.getBoundingClientRect();

    return Math.abs(rect.top + rect.height / 2 - viewportMid);
}

function pickMidCard() {
    const viewportMid = window.innerHeight / 2;
    let best: HTMLElement | null = null;
    let bestDelta = Number.POSITIVE_INFINITY;

    for (const card of cards) {
        const delta = centerDelta(card, viewportMid);

        if (delta >= bestDelta) {
            continue;
        }

        bestDelta = delta;
        best = card;
    }

    setMid(bestDelta <= viewportMid ? best : null);
}

function onFrame() {
    ticking = false;
    pickMidCard();
}

function schedulePick() {
    if (ticking) {
        return;
    }

    ticking = true;
    requestAnimationFrame(onFrame);
}

function collectCards() {
    cards = [...document.querySelectorAll<HTMLElement>(CARD)];
}

function startListening() {
    if (listening) {
        return;
    }

    listening = true;
    window.addEventListener('scroll', schedulePick, { passive: true });
    window.addEventListener('resize', schedulePick, { passive: true });
}

function stopListening() {
    if (!listening) {
        return;
    }

    listening = false;
    window.removeEventListener('scroll', schedulePick);
    window.removeEventListener('resize', schedulePick);
    ticking = false;
}

function syncEnabled() {
    if (!media?.matches) {
        stopListening();
        clearMid();
        cards = [];

        return;
    }

    collectCards();

    if (!cards.length) {
        stopListening();
        clearMid();

        return;
    }

    startListening();
    pickMidCard();
}

function onMediaChange() {
    syncEnabled();
}

export function initCasesGridMid() {
    if (!media) {
        media = window.matchMedia(TABLET_MQ);
        media.addEventListener('change', onMediaChange);
    }

    syncEnabled();
}
