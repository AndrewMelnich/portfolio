import { CONTACT_EMAIL } from '@/shared/config';
import { track, watchPrices } from '../../analytics';
import { duration, estimate, examples, infrastructure, offers, priceFrom } from './prices';
import { translateOffer } from './translations';

type Draft = { step: number; fields: FormData };
const sessions = new Map<string, { current: string; drafts: Map<string, Draft> }>();

function quoteSession(offer = 'overview') {
    const session = sessions.get(offer) ?? { current: 'default', drafts: new Map<string, Draft>() };

    sessions.set(offer, session);

    return session;
}

function initCalculator(dialog: HTMLDialogElement) {
    const en = document.documentElement.lang === 'en';
    const copy = (ru: string, english: string) => (en ? english : ru);
    const titles = en
        ? ['What do you need?', 'What’s included?', 'Your estimate']
        : ['Что нужно сделать?', 'Что войдёт в работу?', 'Ваш расчёт'];
    const nextLabel = copy('Далее', 'Next');
    const summaryLabel = copy('Показать расчёт', 'Show estimate');
    const t = (text: string) => translateOffer(text, en);
    const find = <T extends HTMLElement = HTMLElement>(selector: string) => dialog.querySelector<T>(selector)!;
    const form = find<HTMLFormElement>('form');
    const body = find('.js-quote-body');
    const amount = find('[data-total]');
    const hostingPanel = find('[data-hosting]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stages = [...dialog.querySelectorAll<HTMLElement>('[data-stage]')];
    const animations = new WeakMap<HTMLElement, Animation>();
    const easing = 'cubic-bezier(0.22, 1, 0.36, 1)';
    const stepEasing = 'cubic-bezier(0.4, 0, 0.6, 1)';
    let renderedSummary = '';
    let stepExit: Animation | undefined;

    function animate(element: HTMLElement, frames: Keyframe[], duration: number, timing = easing) {
        animations.get(element)?.cancel();

        if (!reducedMotion.matches) {
            animations.set(element, element.animate(frames, { duration, easing: timing }));
        }
    }

    function setText(element: HTMLElement, value: string) {
        if (element.textContent === value) return;

        element.textContent = value;

        if (dialog.open) animate(element, [{ opacity: 0.58 }, { opacity: 1 }], 235);
    }

    function animateStep(previousHeight: number) {
        const height = form.offsetHeight;

        if (height !== previousHeight) {
            animate(
                form,
                [{ height: previousHeight + 'px' }, { height: height + 'px' }],
                420,
                'cubic-bezier(0.33, 0.24, 0.67, 0.76)',
            );
        }

        animate(body, [{ opacity: 0 }, { opacity: 0.08, offset: 0.22 }, { opacity: 1 }], 400, stepEasing);
    }
    const groups = [...dialog.querySelectorAll<HTMLElement>('[data-options]')];
    const kinds = [...dialog.querySelectorAll<HTMLInputElement>('[name="kind"]')];
    const back = find('[data-back]');
    const next = find('[data-next]');
    const telegram = find<HTMLButtonElement>('[data-telegram]');
    const email = find<HTMLButtonElement>('[data-email]');
    const comment = find<HTMLTextAreaElement>('[data-notes]');
    const manualCopy = find<HTMLTextAreaElement>('[data-manual-copy]');
    const copyStatus = find('[data-copy-status]');
    let draft = '';
    const adminInput = find<HTMLInputElement>('[name="admin"]');
    const hosting = infrastructure.map((item) => ({
        ...item,
        input: find<HTMLSelectElement>('[name="' + item.name + '"]'),
    }));
    const answers: Record<string, string> = {
        yes: copy('есть', 'available'),
        no: copy('нет', 'needed'),
        unknown: copy('уточнить', 'to be confirmed'),
    };
    const session = quoteSession(form.dataset.offer);
    const firstStep = form.dataset.offer === undefined ? 0 : 1;
    let step = 0;

    function save() {
        session.drafts.set(session.current, { step, fields: new FormData(form) });
    }
    function restore(key: string) {
        session.current = key;
        form.reset();
        const saved = session.drafts.get(key);

        step = saved?.step ?? 0;

        if (!saved) return;
        form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('[name]').forEach((input) => {
            if (input instanceof HTMLInputElement && ['checkbox', 'radio'].includes(input.type)) {
                input.checked = saved.fields.getAll(input.name).includes(input.value);
            } else {
                input.value = String(saved.fields.get(input.name) ?? input.value);
            }
        });
    }
    restore(session.current);
    document.addEventListener('astro:before-swap', save, { once: true });
    const counters = [...dialog.querySelectorAll<HTMLElement>('[data-count]')].map((container) => ({
        container,
        label: container.querySelector('label')!.textContent.trim(),
        input: container.querySelector<HTMLInputElement>('input')!,
        buttons: [...container.querySelectorAll<HTMLButtonElement>('button')],
    }));
    const count = (value: number) => Math.min(999, Math.max(1, Math.trunc(value || 1)));

    function update() {
        const kind = kinds.findIndex((input) => input.checked);
        const offer = offers[kind]!;
        const group = groups[kind]!;
        const selected = [...group.querySelectorAll<HTMLInputElement>('input:checked')].map((input) =>
            Number(input.value),
        );
        const admin = adminInput.checked;
        const setup = hosting.filter(({ input }) => input.value === 'no').map(({ name }) => name);
        const { rows, options, total } = estimate(offer, quantity(kind), selected, admin, setup);

        hostingPanel.inert = !admin;
        setText(find('[data-admin-price]'), priceFrom(offer.admin, en));

        groups.forEach((el) => {
            el.hidden = el !== group;
        });
        group.querySelectorAll<HTMLElement>('[data-price]').forEach((el, i) => {
            setText(el, priceFrom(options[i]!.price, en));
        });
        find('[data-included]').textContent = t(offer.includes);
        updateCounters(kind);
        setText(amount, priceFrom(total, en));
        setText(find('[data-duration]'), duration(offer, en));

        if (step !== 2) return;

        updateSummary({ offer, rows, total });
    }

    function updateSummary({
        offer,
        rows,
        total,
    }: Pick<ReturnType<typeof estimate>, 'rows' | 'total'> & { offer: (typeof offers)[number] }) {
        const admin = adminInput.checked;
        const kind = offers.indexOf(offer);
        const summary = rows.map((row) => t(row.label) + ' — ' + priceFrom(row.price, en));
        const scope = counters[kind]!.label + ' — ' + quantity(kind);
        const details = (admin ? hosting : hosting.slice(0, 1)).map(
            ({ label, input }) => t(label) + ' — ' + answers[input.value],
        );

        draft = [
            copy('Здравствуйте! Хочу обсудить проект.', 'Hi Andrew, I’d like to discuss a project.'),
            scope,
            copy('Ориентировочный срок — ', 'Estimated time — ') + duration(offer, en),
            ...summary,
            ...details,
            copy('Итого — ', 'Total — ') + priceFrom(total, en),
            comment.value.trim(),
        ].join('\n');
        copyStatus.textContent = '';
        manualCopy.hidden = true;
        telegram.onclick = () => {
            track('contact_telegram', offer.title);
            window.open(telegram.dataset.href + '?text=' + encodeURIComponent(draft), '_blank', 'noopener,noreferrer');
        };
        email.onclick = () => {
            track('contact_email', offer.title);
            window.location.href =
                `mailto:${CONTACT_EMAIL}?subject=` +
                encodeURIComponent(t(offer.title)) +
                '&body=' +
                encodeURIComponent(draft);
        };
        const scopeLine = [scope, ...details].join(' · ');
        const summaryKey = JSON.stringify([scopeLine, summary]);

        if (renderedSummary === summaryKey) return;

        renderedSummary = summaryKey;
        const items = find('[data-items]');

        items.replaceChildren(
            scopeLine,
            ...rows.map((row) => {
                const line = document.createElement('div');
                const price = document.createElement('span');

                line.className = 'text-m';
                price.textContent = priceFrom(row.price, en);
                line.append(t(row.label), price);

                return line;
            }),
        );
    }

    function renderStep(index: number) {
        step = index;

        stages.forEach((el, i) => {
            el.hidden = i !== step;
        });
        const position = step + 1 - firstStep;
        const total = stages.length - firstStep;

        find('[data-progress]').textContent = en ? `Step ${position} of ${total}` : `Шаг ${position} из ${total}`;
        back.hidden = step === firstStep;
        next.hidden = step === 2;
        setText(next, step ? summaryLabel : nextLabel);
        email.hidden = telegram.hidden = step !== 2;
        const title = find('#quote-title');

        title.textContent = titles[step]!;
        update();
    }

    function show(index: number) {
        const previousHeight = form.offsetHeight;

        animations.get(form)?.cancel();
        renderStep(index);

        if (!dialog.open) dialog.showModal();
        find('#quote-title').focus({ preventScroll: true });
        body.scrollTop = 0;

        if (previousHeight && !reducedMotion.matches) animateStep(previousHeight);
    }

    find('[data-copy]').onclick = async () => {
        try {
            await navigator.clipboard.writeText(draft);
            copyStatus.textContent = copy('Скопировано', 'Copied');
            track('estimate_copy');
        } catch {
            manualCopy.value = draft;
            manualCopy.hidden = false;
            manualCopy.select();
            copyStatus.textContent = copy('Скопируйте выделенный текст', 'Copy the selected text');
        }
    };

    function openDraft(key: string) {
        track('estimate_open');

        if (key === session.current) return;
        save();
        restore(key);
    }

    document.querySelectorAll<HTMLElement>('[data-estimate]').forEach((button) => {
        button.onclick = () => {
            track('estimate_open');

            if (firstStep && !step) track('service_selected', offers[Number(form.dataset.offer)]!.title);
            show(Math.max(firstStep, step));
        };
    });

    document.querySelectorAll<HTMLElement>('[data-example]').forEach((button) => {
        const { offer: kind, selected, admin } = examples[Number(button.dataset.example)]!;
        const key = 'example-' + button.dataset.example;

        button.onclick = () => {
            openDraft(key);

            if (step > 0 && kinds[kind]!.checked) {
                show(step);

                return;
            }

            track('service_selected', offers[kind]!.title);

            adminInput.checked = admin;
            groups[kind]!.querySelectorAll<HTMLInputElement>('input').forEach((input, index) => {
                input.checked = selected.includes(index);
            });
            kinds[kind]!.checked = true;
            show(1);
        };
    });

    function quantity(kind: number) {
        return count(counters[kind]?.input.valueAsNumber ?? 1);
    }

    function updateCounters(kind: number) {
        counters.forEach(({ container, buttons }, index) => {
            container.hidden = kind !== index;
            buttons[0]!.disabled = quantity(index) === 1;
            buttons[1]!.disabled = quantity(index) === 999;
        });
    }

    counters.forEach(({ input, buttons }) => {
        input.onchange = () => {
            input.value = String(count(input.valueAsNumber));
            update();
        };
        buttons.forEach((button) => {
            button.onclick = () => {
                input.value = String(count(count(input.valueAsNumber) + Number(button.dataset.delta)));
                update();
            };
        });
    });
    function cancelStepExit() {
        stepExit?.cancel();
        stepExit = undefined;
    }

    function changeStep(index: number) {
        if (stepExit) return;

        if (reducedMotion.matches) {
            show(index);

            return;
        }

        const opacity = getComputedStyle(body).opacity;

        animations.get(body)?.cancel();
        const exit = body.animate([{ opacity }, { opacity: 0 }], {
            duration: 230,
            easing: stepEasing,
            fill: 'forwards',
        });

        stepExit = exit;
        void exit.finished.then(
            () => {
                if (stepExit !== exit) return;

                cancelStepExit();

                if (dialog.open) show(index);
            },
            () => {
                if (stepExit === exit) stepExit = undefined;
            },
        );
    }

    form.oninput = update;
    next.onclick = (event) => {
        if (event.detail >= 2 || stepExit) return;

        const kind = kinds.findIndex((input) => input.checked);

        if (!step) {
            session.current = 'default';
            track('service_selected', offers[kind]!.title);
        } else {
            track('estimate_ready', offers[kind]!.title);
        }
        changeStep(step + 1);
    };
    back.onclick = (event) => {
        if (event.detail < 2) changeStep(step - 1);
    };
    dialog.addEventListener('close', cancelStepExit);
    dialog.addEventListener(
        'pointerdown',
        () => {
            dialog.dataset.pointerFocus = '';
        },
        { capture: true, passive: true },
    );

    dialog.addEventListener(
        'keydown',
        (event) => {
            if (event.key === 'Tab') delete dialog.dataset.pointerFocus;
        },
        { capture: true },
    );

    dialog.onclick = (event) => {
        if (event.target === dialog) dialog.close();
    };
}

function boot() {
    const form = document.querySelector<HTMLFormElement>('#quote-form[hidden]');

    if (!form) return;

    const dialog = document.createElement('dialog');

    dialog.className = 'quote';
    dialog.setAttribute('aria-labelledby', 'quote-title');
    form.replaceWith(dialog);
    dialog.append(form);
    form.method = 'dialog';
    form.hidden = false;
    initCalculator(dialog);
    watchPrices(document.querySelector<HTMLElement>('#prices h2')!);
}
document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('[data-website] a');

    if (link) trackContact(link);
});

function trackContact(link: HTMLAnchorElement) {
    if (link.protocol === 'mailto:') track('contact_email');

    if (link.hostname === 't.me') track('contact_telegram');
}
document.addEventListener('astro:page-load', boot);
boot();
