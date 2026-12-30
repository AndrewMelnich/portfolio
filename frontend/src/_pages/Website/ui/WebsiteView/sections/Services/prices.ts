const rubles = new Intl.NumberFormat('ru-RU');
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const rublesPerDollar = 81.9726;

export const priceAmount = (amount: number, en: boolean) =>
    en ? Math.round(amount / rublesPerDollar / 10) * 10 : amount;

export const formatPrice = (amount: number, en: boolean) =>
    en ? dollars.format(priceAmount(amount, en)) : rubles.format(amount) + ' ₽';

export const priceFrom = (amount: number, en: boolean) => (en ? 'From ' : 'от ') + formatPrice(amount, en);

type PriceLine = { label: string; price: number };
type Extra = PriceLine & { perBlock?: number };
type Offer = {
    title: string;
    price: number;
    days: number;
    summary: string;
    includes: string;
    included: number;
    unit: keyof typeof volumeCharges;
    admin: number;
    extras: Extra[];
};

const dayUnits = new Intl.NumberFormat('ru-RU', { style: 'unit', unit: 'day', unitDisplay: 'long' });

export const duration = ({ days }: Offer, en: boolean) =>
    en ? 'from ' + days + ' days' : 'от ' + dayUnits.format(days).replace(/день$/, 'дня');

const adminPrice = 60000;
const crmPrice = 15000;

export const offers: Offer[] = [
    {
        title: 'Лендинг',
        summary: 'До {count} блоков, ваш макет',
        days: 7,
        price: 60000,
        includes: 'Одна страница до 5 блоков по вашему макету. Адаптивная вёрстка, форма заявки и запуск.',
        unit: 'blocks',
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
        summary: 'До {count} страниц с дизайном',
        days: 21,
        price: 120000,
        includes: 'До 5 страниц с дизайном, адаптивной вёрсткой, формой заявки и запуском.',
        unit: 'pages',
        included: 5,
        admin: adminPrice,
        extras: [
            { label: 'Каталог с фильтрами', price: 40000 },
            { label: 'Передача заявок в CRM', price: crmPrice },
        ],
    },
    {
        title: 'Интернет-магазин',
        summary: 'Каталог и корзина',
        days: 45,
        price: 250000,
        includes: 'Дизайн, каталог с фильтрами, карточки товаров, корзина, отправка заказа менеджеру и запуск.',
        unit: 'templates',
        included: 5,
        admin: adminPrice,
        extras: [{ label: 'Передача заказов в CRM', price: crmPrice }],
    },
    {
        title: 'Креативный сайт',
        summary: 'Промосайт с анимацией',
        days: 28,
        price: 160000,
        includes: 'Промостраница с индивидуальным дизайном, адаптивной вёрсткой, сценарной анимацией и запуском.',
        unit: 'pages',
        included: 1,
        admin: 80000,
        extras: [{ label: 'Интерактивная 3D-сцена', price: 50000 }],
    },
    {
        title: 'Telegram Mini App',
        summary: 'До {count} экранов в боте',
        days: 14,
        price: 40000,
        includes: 'До 2 экранов, вход через Telegram, один основной сценарий, простое хранение данных и запуск в боте.',
        unit: 'screens',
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

const volumeCharges = {
    blocks: { label: 'Дополнительные блоки × ', price: extraBlockPrice },
    pages: { label: 'Дополнительные страницы × ', price: extraPagePrice },
    templates: { label: 'Дополнительные шаблоны × ', price: extraPagePrice },
    screens: { label: 'Дополнительные экраны × ', price: extraScreenPrice },
};

function additionalVolume(offer: Offer, extra: number) {
    const volume = volumeCharges[offer.unit];

    return extra ? [{ label: volume.label + extra, price: volume.price * extra }] : [];
}

function setupCharges(setup: string[], admin: boolean) {
    return infrastructure
        .filter(({ name }) => setup.includes(name) && (name !== 'server' || admin))
        .map(({ setup: label, price }) => ({ label, price }));
}

export function estimate(offer: Offer, quantity: number, selected: number[], admin = false, setup: string[] = []) {
    const extra = Math.max(0, quantity - offer.included);
    const extraBlocks = offer.unit === 'blocks' ? extra : 0;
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
        title: 'Лендинг с дизайном',
        description: 'Я делаю макет, вы присылаете тексты и фото',
        offer: 0,
        admin: false,
        selected: [0],
    },
    {
        title: 'Лендинг с подготовкой материалов',
        description: 'Я делаю дизайн, пишу тексты и подбираю изображения',
        offer: 0,
        admin: false,
        selected: [0, 1, 2],
    },
    {
        title: 'Сайт компании',
        description: 'До 5 страниц с дизайном и формой заявки',
        offer: 1,
        admin: false,
        selected: [],
    },
    {
        title: 'Сайт с подключением CRM',
        description: 'Заявки с сайта поступают в вашу CRM',
        offer: 1,
        admin: false,
        selected: [1],
    },
    {
        title: 'Сайт компании с каталогом',
        description: 'Дизайн, каталог с фильтрами и панель управления',
        offer: 1,
        admin: true,
        selected: [0],
    },
    {
        title: 'Магазин с корзиной',
        description: 'Менеджер получает заказ по почте',
        offer: 2,
        admin: false,
        selected: [],
    },
    {
        title: 'Магазин с CRM',
        description: 'Заказы сразу попадают в CRM',
        offer: 2,
        admin: false,
        selected: [0],
    },
    {
        title: 'Магазин с панелью управления',
        description: 'Вы сами обновляете товары и цены',
        offer: 2,
        admin: true,
        selected: [],
    },
    {
        title: 'Промосайт с анимацией',
        description: 'Детали продукта появляются при прокрутке',
        offer: 3,
        admin: false,
        selected: [],
    },
    {
        title: 'Промосайт с 3D-сценой',
        description: 'Посетитель сам поворачивает модель',
        offer: 3,
        admin: false,
        selected: [0],
    },
    {
        title: '3D и панель управления',
        description: 'Вы сами меняете тексты и фотографии',
        offer: 3,
        admin: true,
        selected: [0],
    },
    {
        title: 'Личный дневник',
        description: 'Список записей и форма для новой записи',
        offer: 4,
        admin: false,
        selected: [],
    },
    {
        title: 'Каталог с корзиной',
        description: 'Покупатель отправляет заказ в чат',
        offer: 4,
        admin: false,
        selected: [0],
    },
    {
        title: 'Общий дневник',
        description: 'Совместный доступ, роли и статистика',
        offer: 4,
        admin: false,
        selected: [2, 3],
    },
];
