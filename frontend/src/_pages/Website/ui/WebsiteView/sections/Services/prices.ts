const rubles = new Intl.NumberFormat('ru-RU');
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const rublesPerDollar = 81.9726;

export const formatPrice = (amount: number, en: boolean) =>
    en ? dollars.format(Math.round(amount / rublesPerDollar / 10) * 10) : rubles.format(amount) + ' ₽';

export const priceFrom = (amount: number, en: boolean) => (en ? 'From ' : 'от ') + formatPrice(amount, en);

type PriceLine = { label: string; price: number };
type Extra = PriceLine & { perBlock?: number };
type Offer = {
    title: string;
    price: number;
    days: number;
    includes: string;
    included: number;
    admin: number;
    extras: Extra[];
};

const dayUnits = new Intl.NumberFormat('ru-RU', { style: 'unit', unit: 'day', unitDisplay: 'long' });

export const duration = ({ days }: Offer, en: boolean) =>
    en ? 'from ' + days + ' days' : 'от ' + dayUnits.format(days).replace(/день$/, 'дня');

export const offers: Offer[] = [
    {
        title: 'Лендинг',
        days: 7,
        price: 60000,
        includes: 'Одна страница до 5 блоков по вашему макету. Адаптивная вёрстка, форма заявки и запуск.',
        included: 5,
        admin: 40000,
        extras: [
            { label: 'Разработать макет', price: 5000, perBlock: 1000 },
            { label: 'Написать тексты', price: 3000, perBlock: 600 },
            { label: 'Подобрать или создать изображения', price: 2000, perBlock: 400 },
        ],
    },
    {
        title: 'Корпоративный сайт',
        days: 21,
        price: 120000,
        includes: 'До 5 страниц с дизайном, адаптивной вёрсткой, формой заявки и запуском.',
        included: 5,
        admin: 60000,
        extras: [
            { label: 'Каталог с фильтрами', price: 40000 },
            { label: 'Передача заявок в CRM', price: 15000 },
        ],
    },
    {
        title: 'Креативный сайт',
        days: 28,
        price: 160000,
        includes: 'Промостраница с индивидуальным дизайном, адаптивной вёрсткой, сценарной анимацией и запуском.',
        included: 1,
        admin: 80000,
        extras: [{ label: 'Интерактивная 3D-сцена', price: 50000 }],
    },
    {
        title: 'Telegram Mini App',
        days: 14,
        price: 40000,
        includes: 'До 2 экранов, вход через Telegram, один основной сценарий, простое хранение данных и запуск в боте.',
        included: 2,
        admin: 15000,
        extras: [
            { label: 'Каталог, корзина и заявка в чат', price: 5000 },
            { label: 'Простое уведомление через бота', price: 5000 },
            { label: 'Аналитика', price: 8000 },
            { label: 'Совместный доступ и роли', price: 12000 },
            { label: 'Оплата и подписки', price: 10000 },
            { label: 'Интеграция с внешним сервисом', price: 10000 },
        ],
    },
];

export const infrastructure = [
    { name: 'domain', label: 'Домен', question: 'Есть домен?', setup: 'Подключение нового домена', price: 3000 },
    {
        name: 'server',
        label: 'Сервер',
        question: 'Есть сервер или хостинг?',
        setup: 'Подбор и настройка сервера',
        price: 12000,
    },
];

export const extraBlockPrice = 2000;
export const extraPagePrice = 10000;
export const extraScreenPrice = 5000;

const extraPages = { label: 'Дополнительные страницы × ', price: extraPagePrice };

const volumeCharges = [
    { label: 'Дополнительные блоки × ', price: extraBlockPrice },
    extraPages,
    extraPages,
    { label: 'Дополнительные экраны × ', price: extraScreenPrice },
];

function additionalVolume(offer: Offer, extra: number) {
    const volume = volumeCharges[offers.indexOf(offer)];

    return volume && extra ? [{ label: volume.label + extra, price: volume.price * extra }] : [];
}

function setupCharges(setup: string[], admin: boolean) {
    return infrastructure
        .filter(({ name }) => setup.includes(name) && (name !== 'server' || admin))
        .map(({ setup: label, price }) => ({ label, price }));
}

export function estimate(offer: Offer, quantity: number, selected: number[], admin = false, setup: string[] = []) {
    const extra = Math.max(0, quantity - offer.included);
    const extraBlocks = offer === offers[0] ? extra : 0;
    const rows: PriceLine[] = [{ label: offer.title, price: offer.price }];

    rows.push(...additionalVolume(offer, extra));
    const options = offer.extras.map(({ label, price, perBlock }) => ({
        label,
        price: price + (perBlock ?? 0) * extraBlocks,
    }));

    rows.push(...options.filter((_, index) => selected.includes(index)));

    if (admin) rows.push({ label: 'Панель управления', price: offer.admin });
    rows.push(...setupCharges(setup, admin));

    return { rows, options, total: rows.reduce((sum, row) => sum + row.price, 0) };
}

export const examples = [
    {
        title: 'Лендинг для курса',
        description: '5 блоков, готовый макет, тексты и фото',
        offer: 0,
        admin: false,
        selected: [],
    },
    {
        title: 'Сайт компании с каталогом',
        description: 'Дизайн, каталог с фильтрами и панель управления',
        offer: 1,
        admin: true,
        selected: [0],
    },
    {
        title: 'Промосайт с 3D',
        description: 'Индивидуальный дизайн, анимация и интерактивная 3D-сцена',
        offer: 2,
        admin: false,
        selected: [0],
    },
    {
        title: 'Мини-приложение в Telegram',
        description: '2 экрана, вход через Telegram, хранение данных и запуск',
        offer: 3,
        admin: false,
        selected: [],
    },
];
