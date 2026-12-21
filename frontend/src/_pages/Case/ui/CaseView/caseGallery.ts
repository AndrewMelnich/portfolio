const ROOT = '.js-case-gallery';
const STAGE = '.js-case-gallery-stage';
const STAGE_IMAGE = '.js-case-gallery-image';
const FILM = '.js-case-gallery-film';
const THUMB = '.js-case-gallery-thumb';
const PREV = '.js-case-gallery-prev';
const NEXT = '.js-case-gallery-next';
const STATUS = '.js-case-gallery-status';
const ACTIVE = 'is-active';
const UNDER = 'is-under';
const BUSY = 'is-busy';
const FLY_MS = 860;
const FLY_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const THUMB_RADIUS_PX = 6;

type BoundRoot = HTMLElement & { __caseGalleryBound?: boolean };

function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function scrollThumbIntoView(film: HTMLElement, thumb: HTMLElement) {
    const filmRect = film.getBoundingClientRect();
    const thumbRect = thumb.getBoundingClientRect();
    const left = thumbRect.left - filmRect.left;
    const right = thumbRect.right - filmRect.right;

    film.scrollBy({ left: Math.min(left, 0) + Math.max(right, 0), behavior: 'instant' });
}

function createFlyClone(src: string) {
    const clone = document.createElement('img');

    clone.className = 'case-view__gallery-fly';
    clone.src = src;
    clone.alt = '';
    clone.setAttribute('aria-hidden', 'true');
    clone.draggable = false;
    clone.decoding = 'sync';
    clone.style.willChange = 'transform';

    return clone;
}

function animateFlyClone(clone: HTMLImageElement, from: DOMRect, to: DOMRect, stageRadius: string) {
    const sx = to.width ? from.width / to.width : 1;
    const sy = to.height ? from.height / to.height : 1;
    const dx = from.left - to.left;
    const dy = from.top - to.top;
    const startRadius = `${THUMB_RADIUS_PX / Math.max(sx, 0.001)}px`;

    return clone.animate(
        [
            {
                transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`,
                borderRadius: startRadius,
            },
            {
                transform: 'translate3d(0, 0, 0) scale(1, 1)',
                borderRadius: stageRadius,
            },
        ],
        {
            duration: FLY_MS,
            easing: FLY_EASING,
            fill: 'forwards',
        },
    );
}

// fallow-ignore-next-line complexity
function bindGallery(root: BoundRoot) {
    if (root.__caseGalleryBound) return;

    const stage = root.querySelector<HTMLElement>(STAGE);
    const film = root.querySelector<HTMLElement>(FILM);
    const images = [...root.querySelectorAll<HTMLImageElement>(STAGE_IMAGE)];
    const thumbs = [...root.querySelectorAll<HTMLButtonElement>(THUMB)];
    const prevBtn = root.querySelector<HTMLButtonElement>(PREV);
    const nextBtn = root.querySelector<HTMLButtonElement>(NEXT);
    const status = root.querySelector<HTMLElement>(STATUS);
    const total = images.length;

    if (!stage || !film || !total || !prevBtn || !nextBtn || thumbs.length !== total) return;

    root.__caseGalleryBound = true;

    let current = Math.max(
        0,
        images.findIndex((image) => image.classList.contains(ACTIVE)),
    );
    let under: number | null = null;
    let locked = false;
    let pending: number | null = null;
    let activeFly: Animation | null = null;

    const statusTemplate = root.dataset.galleryStatus ?? 'Slide {n} of {total}';

    const setStatus = (index: number) => {
        if (!status) return;

        status.textContent = statusTemplate.replace('{n}', String(index + 1)).replace('{total}', String(total));
    };

    const setNavDisabled = (index: number) => {
        const atStart = index <= 0;
        const atEnd = index >= total - 1;

        prevBtn.disabled = atStart;
        nextBtn.disabled = atEnd;
        prevBtn.setAttribute('aria-disabled', String(atStart));
        nextBtn.setAttribute('aria-disabled', String(atEnd));
    };

    const syncStage = (top: number, below: number | null) => {
        images.forEach((image, i) => {
            const isTop = i === top;
            const isBelow = below !== null && i === below && !isTop;

            image.classList.toggle(ACTIVE, isTop);
            image.classList.toggle(UNDER, isBelow);
            image.setAttribute('aria-hidden', String(!isTop));
        });
    };

    const syncThumbs = (index: number) => {
        thumbs.forEach((thumb, i) => {
            const active = i === index;

            thumb.classList.toggle(ACTIVE, active);
            thumb.setAttribute('aria-pressed', String(active));

            if (active) {
                thumb.setAttribute('aria-current', 'true');
            } else {
                thumb.removeAttribute('aria-current');
            }
        });
    };

    const applyActive = (index: number, below: number | null = under) => {
        const nextBelow = below !== null && below !== index ? below : null;

        syncStage(index, nextBelow);
        syncThumbs(index);
        setNavDisabled(index);
        setStatus(index);
        current = index;
        under = nextBelow;
    };

    const setBusy = (value: boolean) => {
        locked = value;
        root.classList.toggle(BUSY, value);
    };

    const unlockAndFlush = () => {
        setBusy(false);

        if (pending === null || pending === current) {
            pending = null;

            return;
        }

        const next = pending;

        pending = null;
        goTo(next);
    };

    // fallow-ignore-next-line complexity
    const flyTo = (index: number) => {
        const thumb = thumbs[index];
        const target = images[index];

        if (!thumb || !target) {
            applyActive(index, current);
            unlockAndFlush();

            return;
        }

        scrollThumbIntoView(film, thumb);

        const fromRect = thumb.getBoundingClientRect();
        const toRect = stage.getBoundingClientRect();

        if (fromRect.width < 1 || fromRect.height < 1 || toRect.width < 1 || toRect.height < 1) {
            applyActive(index, current);
            unlockAndFlush();

            return;
        }

        const prevTop = current;
        const prePrevious = under;

        if (prePrevious !== null && prePrevious !== prevTop) {
            const stale = images[prePrevious];

            stale?.classList.remove(ACTIVE, UNDER);
            stale?.setAttribute('aria-hidden', 'true');
        }

        if (prevTop !== index) {
            const keep = images[prevTop];

            keep?.classList.remove(ACTIVE);
            keep?.classList.add(UNDER);
            keep?.setAttribute('aria-hidden', 'true');
        }

        target.classList.remove(ACTIVE, UNDER);
        target.setAttribute('aria-hidden', 'true');

        syncThumbs(index);
        setNavDisabled(index);
        setStatus(index);

        const stageRadius = getComputedStyle(stage).borderRadius || `${THUMB_RADIUS_PX}px`;
        const clone = createFlyClone(target.currentSrc || target.src);

        root.appendChild(clone);

        // fallow-ignore-next-line complexity
        const startFly = () => {
            const liveFrom = thumb.getBoundingClientRect();
            const liveTo = stage.getBoundingClientRect();
            const flyFrom = liveFrom.width >= 1 && liveFrom.height >= 1 ? liveFrom : fromRect;
            const flyTo = liveTo.width >= 1 && liveTo.height >= 1 ? liveTo : toRect;

            const animation = animateFlyClone(clone, flyFrom, flyTo, stageRadius);

            activeFly = animation;

            const finish = () => {
                if (activeFly !== animation) return;

                activeFly = null;
                applyActive(index, prevTop);
                clone.style.willChange = '';
                clone.remove();
                unlockAndFlush();
            };

            animation.finished.then(finish).catch(finish);
        };

        if (clone.complete) {
            startFly();
        } else {
            clone
                .decode()
                .catch(() => undefined)
                .then(startFly);
        }
    };

    const showDecoded = (index: number) => {
        if (!prefersReducedMotion()) {
            flyTo(index);

            return;
        }
        applyActive(index, current);
        const thumb = thumbs[index];

        if (thumb) scrollThumbIntoView(film, thumb);
        unlockAndFlush();
    };

    // fallow-ignore-next-line complexity
    const goTo = (index: number) => {
        if (index < 0 || index >= total) return;

        if (locked) {
            pending = index;

            return;
        }
        const target = images[index];

        if (index === current || !target || !target.dataset.src) return;
        setBusy(true);
        target.loading = 'eager';

        const previous = target.getAttribute('src');

        if (previous !== target.dataset.src) target.src = target.dataset.src;
        target
            .decode()
            .then(() => {
                if (!root.isConnected) return;

                if (pending !== null && pending !== index) {
                    unlockAndFlush();

                    return;
                }

                showDecoded(index);
            })
            .catch(() => {
                if (previous) target.src = previous;
                unlockAndFlush();
            });
    };

    prevBtn.addEventListener('click', () => goTo(current - 1));
    nextBtn.addEventListener('click', () => goTo(current + 1));

    thumbs.forEach((thumb, index) => {
        thumb.addEventListener('click', () => {
            if (locked) return;

            goTo(index);
        });
    });

    // fallow-ignore-next-line complexity
    root.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            goTo(current - 1);
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            goTo(current + 1);
        } else if (event.key === 'Home') {
            event.preventDefault();
            goTo(0);
        } else if (event.key === 'End') {
            event.preventDefault();
            goTo(total - 1);
        }
    });

    applyActive(current, null);
}

export function initCaseGallery(container: ParentNode = document) {
    container.querySelectorAll<BoundRoot>(ROOT).forEach(bindGallery);
}
