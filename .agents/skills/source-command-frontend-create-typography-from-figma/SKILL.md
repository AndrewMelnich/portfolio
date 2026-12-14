---
name: "source-command-frontend-create-typography-from-figma"
description: "Migrated source command `frontend-create_typography_from_figma`"
---

# source-command-frontend-create-typography-from-figma

Use this skill when the user asks to run the migrated source command `frontend-create_typography_from_figma`.

## Command Template

# Сверстать стили типографики из Figma

Сверстай типографику. Напиши css-классы названий стилей типографики в `frontend/src/app/css/layout/_typography.scss`.

## Как сделать

- Letter-spacing только в em.
- Адаптивный font-size с помощью scss-миксина `responsive-font-size`. Например: `@include responsive-font-size(16px, 20px, 1280px, 1920px);`.
