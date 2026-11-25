# Jitka A.

Англоязычное портфолио пражской художницы Йитки Анлауфовой с галереей из 100 картин.

[Открыть портфолио на Cloudflare](https://artbymate.cfto.workers.dev/)

## Локальный просмотр

Запустите сервер из корня репозитория и откройте [портфолио в браузере](http://127.0.0.1:8000/).

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory site/dist
```

## Обновление сайта на Cloudflare

Из корня репозитория выполните команды с pnpm 11 для публикации в подключённом аккаунте Cloudflare. Wrangler загрузит содержимое `site/dist` в Worker `artbymate`.

```sh
pnpm install --frozen-lockfile
pnpm run deploy
```

## Материалы проекта

- [Сайт, репродукции и шрифты](site/dist/)
- [Канвас с референсами и историей решений](canvas/index.html)
- [Маршрут зрителя](product/IA.md) и [первые каркасы](product/wireframes.html)
