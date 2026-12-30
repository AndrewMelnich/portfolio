# Feature map

Single map of user-facing frontend behavior. The agent proves a behavior by driving its recipe below in the real browser; a behavior that gets a recipe adds or updates its row here in the same change.

- The agent reads this table, compares it with its own diff, and drives the recipes of the features the change can touch. The reply lists the recipes driven and each one skipped with a reason.
- `pnpm lint:feature-map` fails when an accessible name passed with `--name` below is not in `frontend/src` product code (stories and tests do not count), a row links no recipe or a missing one, or a recipe step is made of code handles. Husky pre-push runs it.

## Features

| Feature             | User paths covered                                                                                          | Recipe                 |
| ------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------- |
| Every route renders | Russian and English home, cases, development and service pages in both languages, HTTP 200, no console or page errors                        | [recipe](#route-smoke) |
| Home route          | `/` shows name heading, intro landmark, Cases/Contact CTAs                                                  | [recipe](#home-route)  |
| Section navigation  | Open the bottom panel, drag it down, reopen it and switch sections                                         | [recipe](#section-navigation) |
| Site header         | logo home, primary nav (Обо мне / Кейсы / Контакт), language switch                                         | [recipe](#site-header) |
| Skip link           | Tab/Enter to `#main`                                                                                        | [recipe](#skip-link)   |
| Cases catalog       | `/cases/` and `/en/cases/` list case groups and filter them by category                                        | [recipe](#cases-catalog) |
| Website development | Russian home → section navigation, services and pricing, case studies and contacts | [recipe](#website-development) |
| Service details | Russian and English landing pages, business websites, online stores, interactive websites and Telegram Mini Apps, examples and estimates | [recipe](#service-details) |

## Handles

Prefer ARIA role + accessible name over CSS. Copy a handle from here when driving by hand.

| Control         | Handle                                                              |
| --------------- | ------------------------------------------------------------------- |
| Skip to content | `--role link --name "Перейти к основному содержанию"` → `#main`     |
| Logo home       | `--role link --name "Главная"` → `/`                                |
| Primary nav     | navigation `--name "Primary"`                                       |
| Home heading    | heading `--name "Andrew Melnichenko"`                               |
| Cases CTA       | `--role link --name "Смотреть работы"`                              |

## Recipes

`$CTRL` = `node .agents/skills/verify-ui/scripts/control.mjs` from the repo root. Preconditions for every recipe: `$CTRL doctor` reports `"ok": true`, `"stale": false`; drive only the doctor `url`, never the developer's `pnpm dev`. Evidence goes to `.cursor/fstack/artifacts/<feature>/`.

**A recipe is written as a user.** Allowed in a recipe: `goto <path>`, `click`/`hover`/`press`/`scroll --by`, a target as `--role R --name N` or `--selector` made only of `role=…` / `text=…` parts joined with `>>`, `wait --selector` on such a target, `wait --ms`, `snapshot --aria`, `screenshot`, and `eval --js "history.back()"` as the Back button. Banned: CSS classes, ids, data attributes, DOM queries, computed styles, window globals.

### Home route

- `$CTRL browser --viewport 1440 goto /` → HTTP 200.
- `$CTRL browser snapshot --aria` → heading `--name "Andrew Melnichenko"` in `main` and navigation `Primary` in `banner`.
- `$CTRL browser --viewport 1440 flow`: `goto /` → `click --role link --name "Смотреть работы"` → address includes `#work`.

### Section navigation

- Open `/` and click the bottom button `--name "Показать навигацию по разделам"`. Drag the section label down past the bottom edge in one quick movement and release. The button returns and stays in place when the pointer moves back.
- Reopen the panel. Drag from the next arrow to the previous arrow. The section stays unchanged. Click `--name "Следующий раздел"` to reach `#about`. Press Escape to return focus to the bottom button.
- A slow drag alone misses the case where the pointer leaves the panel on the first movement. Run `pnpm test:e2e page-navigation.spec.ts` from `frontend/` for the single-movement drag.

### Site header

- **Logo.** `$CTRL browser --viewport 1440 flow`: `goto /cases/` → `click --role link --name "Главная"` → address becomes `/`.
- **Nav.** `snapshot --aria` → navigation `Primary` with links `--name "Обо мне"`, `--name "Кейсы"`, `--name "Контакт"`.

### Skip link

- **Present.** `$CTRL browser --viewport 1440 flow`: `goto /` → `snapshot --aria` → navigation `Ссылки для быстрого перехода` with link `--name "Перейти к основному содержанию"`.
- **Activate.** `goto /` → `press --key Tab` → `press --key Enter` → heading `Andrew Melnichenko` at top of main.

### Route smoke

- `node .agents/skills/verify-ui/scripts/console-check.mjs / /razrabotka-saytov-pod-klyuch/ /landing-pod-klyuch/ /korporativnyy-sayt-pod-klyuch/ /internet-magazin-pod-klyuch/ /kreativnyy-sayt-pod-klyuch/ /telegram-mini-app-pod-klyuch/ /cases/ /cases/sibfarm/ /cases/tnf/ /cases/soma/ /cases/trenlog/ /en/ /en/cases/ /en/cases/sibfarm/ /en/razrabotka-saytov-pod-klyuch/ /en/landing-pod-klyuch/ /en/korporativnyy-sayt-pod-klyuch/ /en/internet-magazin-pod-klyuch/ /en/kreativnyy-sayt-pod-klyuch/ /en/telegram-mini-app-pod-klyuch/ /en/cases/soma/ /en/cases/trenlog/` should return 0. Every route answers 2xx and prints no console or page error.

### Cases catalog

- `$CTRL browser --viewport 1440 goto /cases/` → HTTP 200.
- `$CTRL browser snapshot --aria` → «Все» selected, groups visible in `main`, Telegram Mini Apps last.
- Select radio «Mini-app Telegram» → SOMA and Тренлог are visible. Select radio «Все» → the full catalog returns.
- Select «Корпоративные сайты». Nine sites appear across «Ключевая реализация» and «Техническое сопровождение», including Chillbase, «Заграница» and «КДЦ Октябрь». Vileda and Composit are absent.
- Select «Лендинги». Open the only result, «Сибфармконтракт», and return with «Назад». The filter stays selected. Repeat on mobile in English with «Corporate websites» and «Landing pages».
- Select «Интернет-магазины» or «Online stores». Only Vileda Professional and Composit appear. Open Composit and go back to check that the selection persists.
- Select radio «Полная реализация» and check the three websites followed by a separate Telegram group with SOMA and Тренлог. Open «TNF», then switch gallery slides using «Следующий слайд».
- Select radio «Ключевая реализация» → only the five websites in that group are visible.
- Select «Техническое сопровождение» and open «Сибфармконтракт». Verify the «Лендинг» tag, the contact form slide and the link to sibphcontract.ru. Repeat in English with «Technical support» and «Sibpharmcontract».
- Repeat the Telegram filter on `/en/cases/` at mobile width and open Trenlog.

### Website development

- `goto /` → `click --role link --name "Разработка сайтов под ключ"` → heading "Разработка сайтов под ключ".
- Click the starting price link below the heading. Check that it shows «от 60 000 ₽» and opens «Услуги и цены». One list shows five services with starting prices and delivery times. «Корпоративный сайт» starts at 120 000 ₽. Open «Рассчитать стоимость» and select a service. Close the calculator and scroll to "Примеры работ", open РЭН and go back.
- `goto /razrabotka-saytov-pod-klyuch/` → `click --role link --name "Обсудить проект"` → Telegram and andrew.melnich@yandex.ru.
- On the home and pricing pages, click «Показать навигацию по разделам» → the bottom panel shows the current section. Use «Следующий раздел» and «Предыдущий раздел» → the heading and panel label change together. Press Escape → the panel collapses.
- With motion enabled, scroll from the pricing page title to the contacts. Headings assemble letter by letter, text and rows rise into view, and project cards scale in. With reduced motion the content is visible immediately.

### Service details

- On the landing service page select «Посмотреть пример». Only «Сибфармконтракт» appears in «Пример лендинга». Open it, check the support role and go back to the same example.
- In «Примеры корпоративных сайтов» open all nine examples and check the «Корпоративный сайт» tag. Chillbase, «Заграница» and «КДЦ Октябрь» also retain their careers, portfolio and institution tags. Vileda Professional and Composit stay out of both selections. Check «Интернет-магазин» and «B2B» on both store cases.
- `goto /razrabotka-saytov-pod-klyuch/` → `click --role link --name "Лендинг"` → «Лендинг под ключ». Follow «Цены» and open «Лендинг с дизайном». The estimate starts at 65 000 ₽. Close it with Escape and open «Лендинг для курса» for 60 000 ₽.
- Close with Escape. After «Как устроен лендинг курса», follow «Корпоративный сайт под ключ». Check the five-page example and the price for extra pages. Open «Рассчитать стоимость» and add a page. The estimate rises from 120 000 ₽ to 130 000 ₽.
- Close the estimate. Open «Заказать корпоративный сайт» and check Telegram and email. Return via «Разработка сайтов под ключ» and follow «Корпоративный сайт» directly.
- Follow «Интернет-магазин под ключ» and check that «Примеры интернет-магазинов» contains only Vileda Professional and Composit. Check the starting price of 250 000 ₽ and minimum of 45 days against «Интернет-магазин» in the price list. Open «Магазин с CRM» and add a sixth page template. The estimate rises from 265 000 ₽ to 275 000 ₽.
- Open «Креативный сайт» in pricing or «Креативный сайт под ключ» from a related service. With motion enabled, tap the crystal and watch nearby particles scatter. Check the three estimates of 160 000 ₽, 210 000 ₽ and 290 000 ₽. Follow «Посмотреть пример», open «TNF Live» and return from the forum case.
- Follow «Telegram Mini App» in pricing. Check the starting price of 40 000 ₽ and minimum of 14 days. Open «Личный дневник», add two screens and check the estimate of 50 000 ₽ against the FAQ. Open SOMA and Тренлог from «Посмотреть работы». Both cases offer «Открыть в Telegram» and a link back to mini app pricing.
- Open all five services from the English pricing list. Check the starting prices in dollars, the three estimates per service, the English case links and the links to the other services. Switch to Russian and back on the same service.
- On mobile, open «Telegram Mini App» in English and choose «Catalogue with a cart». Add a screen and check that the estimate changes from $550 to $610. Open SOMA and return via «Telegram Mini App pricing». Switch to Russian and reopen the estimate. It should show three screens and 50 000 ₽.
