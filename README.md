# ShanYe Sport

Каталог снаряжения с зимней коллекцией, переключением валют, управлением товарами и контактами. Приложение использует Vinext и Cloudflare Workers, D1 и R2.

## Локальный запуск

Нужен Node.js 22.13 или новее.

```bash
npm ci
npm run build
```

Для локальной разработки используйте `npm run dev`. Для работы каталога необходимы таблицы из `drizzle/0000_lyrical_cargill.sql`. Админке требуется секрет `ADMIN_PASSWORD`.

## Развёртывание в собственном Cloudflare

GitHub Pages не запускает серверные маршруты каталога. Для полного функционала можно использовать Cloudflare Workers с D1 и R2.

1. В Cloudflare создайте D1 и R2 bucket. Авторизуйтесь в Wrangler командой `npx wrangler login`.
2. Выполните сборку и подготовьте конфигурацию, подставив свои значения переменных окружения.

```bash
npm ci
npm run build
export CLOUDFLARE_D1_DATABASE_ID="ваш-id-d1"
export CLOUDFLARE_D1_DATABASE_NAME="имя-d1"
export CLOUDFLARE_R2_BUCKET="имя-bucket"
node scripts/prepare-cloudflare.mjs
```

3. Создайте таблицы в новой базе и опубликуйте Worker.

```bash
npx wrangler d1 execute DB --remote --file=drizzle/0000_lyrical_cargill.sql --config dist/server/wrangler.json
npx wrangler deploy --config dist/server/wrangler.json
npx wrangler secret put ADMIN_PASSWORD --config dist/server/wrangler.json
```

SQL выполняется один раз для новой базы. Для существующей базы применяйте только необходимые миграции. Секрет задайте в Cloudflare, не добавляйте его в Git.

4. Подключите домен в разделе Workers & Pages → ваш Worker → Settings → Domains & Routes. Для Custom Domain доменная зона должна быть доступна в вашем Cloudflare. Настройте DNS согласно выбранному способу подключения.

Данные работающего сайта и загруженные через админку файлы хранятся отдельно в D1/R2. При переносе существующего сайта их нужно перенести отдельно. Начальная загрузка создаёт демонстрационный каталог и исходные карточки из кода.

## Проверки

```bash
npx tsc --noEmit
npm run build
```
