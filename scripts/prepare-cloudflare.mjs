import { readFile, writeFile } from "node:fs/promises";
const { CLOUDFLARE_D1_DATABASE_ID, CLOUDFLARE_D1_DATABASE_NAME, CLOUDFLARE_R2_BUCKET } = process.env;
if (!CLOUDFLARE_D1_DATABASE_ID || !CLOUDFLARE_D1_DATABASE_NAME || !CLOUDFLARE_R2_BUCKET) {
  throw new Error("Set CLOUDFLARE_D1_DATABASE_ID, CLOUDFLARE_D1_DATABASE_NAME and CLOUDFLARE_R2_BUCKET first.");
}
const path = "dist/server/wrangler.json";
const config = JSON.parse(await readFile(path, "utf8"));
config.name = "shanye-sport";
config.d1_databases = [{ binding: "DB", database_name: CLOUDFLARE_D1_DATABASE_NAME, database_id: CLOUDFLARE_D1_DATABASE_ID }];
config.r2_buckets = [{ binding: "BUCKET", bucket_name: CLOUDFLARE_R2_BUCKET }];
await writeFile(path, JSON.stringify(config, null, 2));
