# Публикация портфолио

Рабочая ветка — `master`. После коммита достаточно `git push origin master`. PR не требуется.

При первом запуске на новом компьютере установи Git LFS, Node из `.nvmrc` и pnpm 12.14.0. Выполни `pnpm install --frozen-lockfile` в корне для Husky и в `frontend` для локальных проверок, затем `git lfs pull`.

- Husky сохраняет проверки изменённых файлов. Перед отправкой в `master` он распаковывает отправляемый коммит во временный каталог и запускает `scripts/check-production.sh`. При ошибке Git останавливает пуш до передачи объектов LFS.
- [GitHub Actions](https://github.com/AndrewMelnich/portfolio/actions/workflows/portfolio.yml) повторяет сборку, TypeScript, Vitest, HTML и Playwright. Ошибка в GitHub оставляет коммит в ветке, но останавливает публикацию. Исправь ошибку и отправь новый коммит. При временном сбое инфраструктуры можно повторить запуск для текущей вершины `master`.
- Задание `deploy` скачивает проверенную сборку, сверяет SHA с `master` и передаёт архив на VPS. GitHub-окружение `production` содержит секрет `VPS_DEPLOY_KEY` и переменные `VPS_HOST`, `VPS_KNOWN_HOSTS`.
- У пользователя `portfolio-deploy` в SSH закреплена единственная команда `/usr/local/bin/publish-portfolio` (копия [скрипта](../scripts/publish-portfolio.py), обновляется администратором вручную). Nginx в Coolify читает `/data/portfolio/site/releases/current` через существующий том. При ошибке проверки HTTPS на VPS скрипт возвращает предыдущую версию.

Для ручного отката под администратором перейди в `/data/portfolio/site/releases`. Имя предыдущего каталога есть в логе успешного деплоя в строке `previous release`. Проверь наличие в нём `index.html`, затем выполни `ln -s ИМЯ_КАТАЛОГА .rollback && mv -Tf .rollback current`. Проверь сайт. Следующий успешный деплой заменит выбранную версию.

## Канонические адреса

Nginx в Coolify получает конфигурацию из `/data/portfolio/default.conf` на VPS. При переносе сервиса сохрани в блоке `server` правила для адресов без завершающего слеша и для явных запросов к `index.html`. Проверка по `$request_uri` исключает цикл при внутренней выдаче индексного файла.

```nginx
absolute_redirect off;

if ($request_uri ~ "^(/(?:.*/)?)index\.html(?:\?|$)") {
    return 301 https://andrewmelnichenko.com$1$is_args$args;
}
```

После изменения проверь конфигурацию через `nginx -t`. Адреса `/en/cases/ren` и `/en/cases/ren/index.html?from=test` должны за один переход вести на HTTPS-адрес со слешем и сохранять параметры запроса.
