# Feature map

Single map of user-facing frontend behavior. The agent proves a behavior by driving its recipe below in the real browser; a behavior that gets a recipe adds or updates its row here in the same change.

- The agent reads this table, compares it with its own diff, and drives the recipes of the features the change can touch. The reply lists the recipes driven and each one skipped with a reason.
- `pnpm lint:feature-map` fails when an accessible name passed with `--name` below is not in `frontend/src` product code (stories and tests do not count), a row links no recipe or a missing one, or a recipe step is made of code handles. Husky pre-push runs it.

## Features

| Feature             | User paths covered                                                                                          | Recipe                 |
| ------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------- |
| Every route renders | direct URL `/`, `/cases/`, `/en/`, `/en/cases/`: HTTP 200, no console or page errors                        | [recipe](#route-smoke) |
| Particle models     | Laptop and portrait react to hover and clicks on the home page | [recipe](#particle-models) |
| Home route          | `/` shows name heading, intro landmark, Cases/Contact CTAs                                                  | [recipe](#home-route)  |
| Section navigation  | Open the bottom panel, drag it down, reopen it and switch sections                                         | [recipe](#section-navigation) |
| Site header         | logo home, primary nav (Обо мне / Кейсы / Контакт), language switch                                         | [recipe](#site-header) |
| Skip link           | Tab/Enter to `#main`                                                                                        | [recipe](#skip-link)   |
| Cases catalog       | `/cases/` and `/en/cases/` list case groups and filter them by category                                        | [recipe](#cases-catalog) |
| Website development | Russian home → section navigation, website formats, case studies and contacts | [recipe](#website-development) |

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

### Particle models

- Open `/` with motion enabled at 1440 × 900. Move the pointer from the top left to the bottom right. The laptop follows and rests when the pointer stops.
- Move across the hinge and hands. Particles slide along the surface under the pointer. Hovering the glasses leaves the face behind them in place.
- Click the laptop bezel or tap the glasses. A pulse travels along the rim and fades. The face behind the glasses stays still. Clicking empty space starts no pulse.
- Scroll down slowly. The laptop tilts, then the portrait appears. Move the pointer left and right and check the face follows. Scroll back up to return to the laptop.
- Repeat on `/en/` with reduced motion. The shapes switch without rotation.

### Site header

- **Logo.** `$CTRL browser --viewport 1440 flow`: `goto /cases/` → `click --role link --name "Главная"` → address becomes `/`.
- **Nav.** `snapshot --aria` → navigation `Primary` with links `--name "Обо мне"`, `--name "Кейсы"`, `--name "Контакт"`.

### Skip link

- **Present.** `$CTRL browser --viewport 1440 flow`: `goto /` → `snapshot --aria` → navigation `Ссылки для быстрого перехода` with link `--name "Перейти к основному содержанию"`.
- **Activate.** `goto /` → `press --key Tab` → `press --key Enter` → heading `Andrew Melnichenko` at top of main.

### Route smoke

- `node .agents/skills/verify-ui/scripts/console-check.mjs / /razrabotka-saytov-pod-klyuch/ /cases/ /en/ /en/cases/` → exit 0: every route answers 2xx and prints no console or page error.

### Cases catalog

- `$CTRL browser --viewport 1440 goto /cases/` → HTTP 200.
- `$CTRL browser snapshot --aria` → «Все» selected, groups visible in `main`, Telegram Mini Apps last.
- Select radio «Mini-app Telegram» → SOMA and Тренлог are visible. Select radio «Все» → the full catalog returns.
- Select radio «Полная реализация» → four websites followed by a separate Telegram group with SOMA and Тренлог. Open «TNF», then switch gallery slides using «Следующий слайд».
- Select radio «Ключевая реализация» → only the five websites in that group are visible.
- Repeat the Telegram filter on `/en/cases/` at mobile width and open Trenlog.

### Website development

- `goto /` → `click --role link --name "Разработка сайтов под ключ"` → heading "Разработка сайтов под ключ".
- `click --role link --name "от 60 000 ₽"` → heading "Сколько стоит сделать сайт?". Scroll to "Примеры работ", open РЭН and go back.
- `goto /razrabotka-saytov-pod-klyuch/` → `click --role link --name "Обсудить проект"` → Telegram and andrew.melnich@yandex.ru.
- On the home and pricing pages, click «Показать навигацию по разделам» → the bottom panel shows the current section. Use «Следующий раздел» and «Предыдущий раздел» → the heading and panel label change together. Press Escape → the panel collapses.
- With motion enabled, scroll from the pricing page title to the contacts. Headings assemble letter by letter, text and rows rise into view, and project cards scale in. With reduced motion the content is visible immediately.
