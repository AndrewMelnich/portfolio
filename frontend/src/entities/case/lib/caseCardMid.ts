const GRID = '.js-case-card-mid-grid';
const CARD = `${GRID} .js-case-card`;
const MID = 'is-mid';
const TABLET_MQ = '(max-width: 1199px)';
const ROW_TOP_EPSILON = 8;

let media: MediaQueryList | null = null;
let active: HTMLElement[] = [];
let cards: HTMLElement[] = [];
const visible = new Set<HTMLElement>();
let observer: IntersectionObserver | undefined;
let ticking = false;
let listening = false;

function sameActive(next: HTMLElement[]) {
    if (active.length !== next.length) {
        return false;
    }

    return active.every((card, index) => card === next[index]);
}

function setMid(next: HTMLElement[]) {
    if (sameActive(next)) {
        return;
    }

    for (const card of active) {
        card.classList.remove(MID);
    }

    active = next;

    for (const card of active) {
        card.classList.add(MID);
    }
}

function clearMid() {
    setMid([]);
}

type MidEntry = {
    card: HTMLElement;
    top: number;
    centerY: number;
    grid: Element | null;
};

function toEntry(card: HTMLElement): MidEntry {
    const rect = card.getBoundingClientRect();

    return {
        card,
        top: rect.top,
        centerY: rect.top + rect.height / 2,
        grid: card.closest(GRID),
    };
}

function closestEntry(entries: MidEntry[], viewportMid: number) {
    let best = entries[0];
    let bestDelta = Math.abs(best.centerY - viewportMid);

    for (let index = 1; index < entries.length; index += 1) {
        const entry = entries[index];
        const delta = Math.abs(entry.centerY - viewportMid);

        if (delta >= bestDelta) {
            continue;
        }

        best = entry;
        bestDelta = delta;
    }

    return { best, bestDelta };
}

function rowFor(best: MidEntry, entries: MidEntry[]) {
    return entries
        .filter((entry) => entry.grid === best.grid && Math.abs(entry.top - best.top) <= ROW_TOP_EPSILON)
        .map((entry) => entry.card);
}

function pickMidCards() {
    if (!cards.length) {
        clearMid();

        return;
    }

    const viewportMid = window.innerHeight / 2;
    const entries = [...visible].map(toEntry);

    if (!entries.length) {
        clearMid();

        return;
    }
    const { best, bestDelta } = closestEntry(entries, viewportMid);

    if (bestDelta > viewportMid) {
        clearMid();

        return;
    }

    setMid(rowFor(best, entries));
}

function onFrame() {
    ticking = false;
    pickMidCards();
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
    observer ??= new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                const card = entry.target as HTMLElement;

                if (!card.isConnected) continue;

                if (entry.isIntersecting) visible.add(card);
                else visible.delete(card);
            }
            schedulePick();
        },
        { rootMargin: '15% 0px' },
    );

    for (const card of cards) observer.observe(card);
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
    observer?.disconnect();
    visible.clear();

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
    pickMidCards();
}

function onMediaChange() {
    syncEnabled();
}

export function initCaseCardMid() {
    if (!media) {
        media = window.matchMedia(TABLET_MQ);
        media.addEventListener('change', onMediaChange);
    }

    syncEnabled();
}
