import { env } from "cloudflare:workers";
import { authorized, database, getCatalog, initialize, loginCookie, sameOrigin } from "@/lib/server";
import { categories, type Product, type Settings } from "@/lib/catalog";
import { instagramHandle, whatsappContact } from "@/lib/social";
export const dynamic = "force-dynamic";
type Context = {params: Promise<{path:string[]}>};
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
const fail=(message:string,status=400)=>json({error:message},status);
export async function GET(req:Request,ctx:Context) {
  const {path}=await ctx.params;
  if(path[0]==="catalog") {
    const {products,settings}=await getCatalog();
    const hasRealProducts=products.some(p=>p.active&&!p.demo);
    return json({products:products.filter(p=>p.active&&(!p.demo||!hasRealProducts)).map(({cost,shipping,markup,...p})=>({...p,yuan:Math.round((cost+shipping)*(1+markup/100)*100)/100,price:Math.round((cost+shipping)*(1+markup/100)*settings.cnyKzt),rub:Math.round((cost+shipping)*(1+markup/100)*settings.cnyRub)})),telegram:settings.telegram,instagram:instagramHandle(settings.instagram||"")||"",whatsapp:whatsappContact(settings.whatsapp||"")||""});
  }
  if(path[0]==="session") return json({authorized:await authorized(req)});
  if(path[0]==="admin") {
    if(!await authorized(req)) return fail("Требуется вход",401);
    return json(await getCatalog());
  }
  if(path[0]==="image" && path[1] && /^[a-zA-Z0-9._-]+$/.test(path[1])) {
    const obj=await env.BUCKET?.get(path[1]);
    if(!obj) return fail("Файл не найден",404);
    return new Response(obj.body,{headers:{"Content-Type":obj.httpMetadata?.contentType||"application/octet-stream","Cache-Control":"public,max-age=31536000,immutable","X-Content-Type-Options":"nosniff"}});
  }
  return fail("Не найдено",404);
}
async function mutate(req:Request,ctx:Context,method:string) {
  if(!sameOrigin(req)) return fail("Недопустимый источник",403);
  const {path}=await ctx.params;
  if(path[0]==="session") {
    if(method==="DELETE") return new Response(JSON.stringify({ok:true}),{headers:{"Content-Type":"application/json","Set-Cookie":"shanye_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0"}});
    if(method!=="POST") return fail("Метод не поддерживается",405);
    const body=await req.json() as {password?:string};
    const token=typeof body.password==="string" && body.password.length<=200 ? await loginCookie(body.password):null;
    if(!token) return fail("Неверный пароль",401);
    return new Response(JSON.stringify({ok:true}),{headers:{"Content-Type":"application/json","Set-Cookie":`shanye_session=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`}});
  }
  if(!await authorized(req)) return fail("Требуется вход",401);
  await initialize();
  const db=database();
  if(path[0]==="upload" && method==="POST") {
    if(!env.BUCKET) return fail("Хранилище недоступно",503);
    const form=await req.formData(); const file=form.get("file");
    if(!(file instanceof File) || !["image/jpeg","image/png","image/webp"].includes(file.type) || file.size>4*1024*1024 || file.size===0) return fail("Выберите JPG, PNG или WebP до 4 МБ");
    const ext=({"image/jpeg":"jpg","image/png":"png","image/webp":"webp"} as Record<string,string>)[file.type];
    const key=crypto.randomUUID()+"."+ext;
    await env.BUCKET.put(key,await file.arrayBuffer(),{httpMetadata:{contentType:file.type}});
    return json({url:"/api/image/"+key});
  }
  if(path[0]==="settings" && method==="PUT") {
    const s=await req.json() as Settings;
    if(!Number.isFinite(s.cnyKzt)||s.cnyKzt<=0||s.cnyKzt>10000||!Number.isFinite(s.cnyRub)||s.cnyRub<=0||s.cnyRub>1000||typeof s.telegram!=="string"||!/^$|^@?[a-zA-Z0-9_]{5,32}$/.test(s.telegram)) return fail("Проверьте курсы и Telegram");
    const instagram=typeof s.instagram==="string"?instagramHandle(s.instagram):s.instagram==null?"":null;
    const whatsapp=typeof s.whatsapp==="string"?whatsappContact(s.whatsapp):s.whatsapp==null?"":null;
    if(instagram===null||whatsapp===null) return fail("Проверьте ссылку Instagram и ссылку или номер WhatsApp");
    await db.prepare("INSERT OR REPLACE INTO settings (key,value) VALUES ('rates',?)").bind(JSON.stringify({...s,instagram,whatsapp})).run();
    return json({ok:true});
  }
  if(path[0]==="products") {
    if(method==="DELETE" && path[1]) {
      await db.prepare("DELETE FROM products WHERE id=?").bind(path[1]).run();
      return json({ok:true});
    }
    if(method==="POST" || method==="PUT") {
      const p=await req.json() as Product;
      if(p.active && !(p.cost>0)) return fail("Укажите цену в юанях перед публикацией");
      if(typeof p.name!=="string"||!p.name.trim()||p.name.length>120||!categories.includes(p.category as typeof categories[number])||!["Зима","Лето","Круглый год"].includes(p.season)||![p.cost,p.shipping,p.markup].every(n=>Number.isFinite(n)&&n>=0&&n<=10000000)||typeof p.image!=="string"||!(/^(\/images\/|\/api\/image\/|https:\/\/)/.test(p.image))||typeof p.brand!=="string"||typeof p.specs!=="string"||typeof p.description!=="string") return fail("Проверьте поля товара");
      const id=method==="PUT"?path[1]:crypto.randomUUID();
      if(!id) return fail("Нет ID");
      const clean:Product={id,name:p.name.trim(),brand:p.brand.slice(0,100),category:p.category,season:p.season,image:p.image.slice(0,2000),description:p.description.slice(0,3000),specs:p.specs.slice(0,500),cost:p.cost,shipping:p.shipping,markup:p.markup,active:!!p.active,demo:!!p.demo};
      await db.prepare("INSERT OR REPLACE INTO products (id,data,updated) VALUES (?,?,?)").bind(id,JSON.stringify(clean),Date.now()).run();
      return json({ok:true,id});
    }
  }
  return fail("Метод не поддерживается",405);
}
export const POST=(r:Request,c:Context)=>mutate(r,c,"POST");
export const PUT=(r:Request,c:Context)=>mutate(r,c,"PUT");
export const DELETE=(r:Request,c:Context)=>mutate(r,c,"DELETE");
