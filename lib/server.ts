import { env } from "cloudflare:workers";
import { demoProducts, defaultSettings, type Product, type Settings } from "./catalog";
import { importedDrafts } from "./imported-products";
export function database() {
  if (!env.DB) throw new Error("Database unavailable");
  return env.DB;
}
export async function initialize() {
  const db=database();
  const flag=await db.prepare("SELECT value FROM settings WHERE key = 'initialized'").first();
  if (!flag) await db.batch([
    ...demoProducts.map(p=>db.prepare("INSERT OR IGNORE INTO products (id,data,updated) VALUES (?,?,?)").bind(p.id,JSON.stringify(p),Date.now())),
    db.prepare("INSERT OR IGNORE INTO settings (key,value) VALUES ('rates',?)").bind(JSON.stringify(defaultSettings)),
    db.prepare("INSERT OR IGNORE INTO settings (key,value) VALUES ('initialized','1')")
  ]);
  const imported=await db.prepare("SELECT value FROM settings WHERE key = 'shanye-imports-v1'").first();
  if (!imported) await db.batch([
    ...importedDrafts.map(p=>db.prepare("INSERT OR IGNORE INTO products (id,data,updated) VALUES (?,?,?)").bind(p.id,JSON.stringify(p),Date.now())),
    db.prepare("INSERT OR IGNORE INTO settings (key,value) VALUES ('shanye-imports-v1','1')")
  ]);
  const whatsapp=await db.prepare("SELECT value FROM settings WHERE key = 'shanye-whatsapp-v1'").first();
  if (!whatsapp) await db.batch([
    db.prepare("UPDATE settings SET value = json_set(value, '$.whatsapp', 'https://wa.me/message/LH73CRYAVQB4J1') WHERE key = 'rates' AND coalesce(json_extract(value, '$.whatsapp'), '') = ''"),
    db.prepare("INSERT OR IGNORE INTO settings (key,value) VALUES ('shanye-whatsapp-v1','1')")
  ]);
  const social=await db.prepare("SELECT value FROM settings WHERE key = 'shanye-instagram-v1'").first();
  if (!social) await db.batch([
    db.prepare("UPDATE settings SET value = json_set(value, '$.instagram', 'shanye_sport') WHERE key = 'rates' AND coalesce(json_extract(value, '$.instagram'), '') = ''"),
    db.prepare("INSERT OR IGNORE INTO settings (key,value) VALUES ('shanye-instagram-v1','1')")
  ]);
  const markup=await db.prepare("SELECT value FROM settings WHERE key = 'shanye-markup-20-v1'").first();
  if (!markup) await db.batch([
    db.prepare("UPDATE products SET data = json_set(data, '$.markup', 20)"),
    db.prepare("INSERT OR IGNORE INTO settings (key,value) VALUES ('shanye-markup-20-v1','1')")
  ]);
}
export async function getCatalog() {
  await initialize();
  const db=database();
  const [rows,rate]=await Promise.all([
    db.prepare("SELECT data FROM products ORDER BY updated DESC").all<{data:string}>(),
    db.prepare("SELECT value FROM settings WHERE key = 'rates'").first<{value:string}>()
  ]);
  return {products:rows.results.map(r=>JSON.parse(r.data) as Product),settings:rate?JSON.parse(rate.value) as Settings:defaultSettings};
}
function bytesToHex(b:ArrayBuffer) {return Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,"0")).join("");}
async function sign(value:string) {
  const secret=(env as unknown as {ADMIN_PASSWORD?:string}).ADMIN_PASSWORD;
  if (!secret) throw new Error("Admin password unavailable");
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return bytesToHex(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(value)));
}
function equal(a:string,b:string) {
  if(a.length!==b.length) return false;
  let diff=0; for(let i=0;i<a.length;i++) diff|=a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}
export async function loginCookie(password:string) {
  const secret=(env as unknown as {ADMIN_PASSWORD?:string}).ADMIN_PASSWORD;
  if (!secret || !equal(await sign(password),await sign(secret))) return null;
  const expiry=String(Date.now()+8*60*60*1000);
  return expiry+"."+await sign("session:"+expiry);
}
export async function authorized(req:Request) {
  const cookie=req.headers.get("cookie")?.split(";").map(x=>x.trim()).find(x=>x.startsWith("shanye_session="))?.slice(15);
  if (!cookie) return false;
  const [expiry,signature]=cookie.split(".");
  if (!expiry || !signature || !Number.isFinite(Number(expiry)) || Number(expiry)<Date.now()) return false;
  try {return equal(signature,await sign("session:"+expiry));} catch {return false;}
}
export function sameOrigin(req:Request) {
  const origin=req.headers.get("origin");
  return !!origin && origin===new URL(req.url).origin;
}
