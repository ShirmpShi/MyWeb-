"use client";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Search, SlidersHorizontal, ArrowUpRight, ArrowRight, Settings2, X, Menu, Mountain, Compass, PackageCheck, MessageCircle, Plus, Pencil, Trash2, LogOut, Upload, Check, ChevronDown } from "lucide-react";
import { whatsappHref } from "@/lib/social";
import { categories, defaultSettings, money, price, type Product, type Settings } from "@/lib/catalog";

type Listing = Omit<Product,"cost"|"shipping"|"markup"> & {price:number;rub:number;yuan:number};
type Currency = "KZT"|"RUB";
async function request(path:string, method="GET", body?:unknown):Promise<any> {
  const response=await fetch("/api/"+path,{method,headers:body && !(body instanceof FormData)?{"Content-Type":"application/json"}:undefined,body:body===undefined?undefined:body instanceof FormData?body:JSON.stringify(body)});
  const data=await response.json() as any;
  if(!response.ok) throw new Error(data.error||"Не удалось выполнить запрос");
  return data;
}
function InstagramIcon(){
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>
}
function Mark({small=false}:{small?:boolean}) {
  return <span className={"brand "+(small?"brand-small":"")}><svg viewBox="0 0 48 43" aria-hidden="true"><path d="M2 36 18 7l9 15 6-10 13 24H2Z"/><path d="m12 18 6 4 5-7m4 7 6 4 4-5"/></svg><span>ShanYe <b>Sport</b></span></span>;
}
function Modal({title,onClose,children,wide=false}:{title:string;onClose:()=>void;children:ReactNode;wide?:boolean}) {
  useEffect(()=>{const fn=(e:KeyboardEvent)=>{if(e.key==="Escape")onClose()};document.addEventListener("keydown",fn); const old=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.removeEventListener("keydown",fn);document.body.style.overflow=old}},[onClose]);
  return <div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><section className={"modal "+(wide?"modal-wide":"")} role="dialog" aria-modal="true" aria-label={title}><div className="modal-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Закрыть"><X size={21}/></button></div>{children}</section></div>;
}
export default function Home({winterPage=false}:{winterPage?:boolean}) {
  const [currency,setCurrency]=useState<Currency>("KZT");
  const [items,setItems]=useState<Listing[]>([]);
  const [telegram,setTelegram]=useState("");
  const [instagram,setInstagram]=useState("");
  const [whatsapp,setWhatsapp]=useState("");
  const [category,setCategory]=useState("Все товары");
  const season=winterPage;
  const [query,setQuery]=useState("");
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [modal,setModal]=useState<"admin"|"order"|"how"|null>(null);
  const [selected,setSelected]=useState<Listing|null>(null);
  const [menu,setMenu]=useState(false);
  const [copied,setCopied]=useState(false);
  useEffect(()=>{const saved=localStorage.getItem("shanye-currency");if(saved==="RUB"||saved==="KZT")setCurrency(saved);},[]);
  const refresh=async()=>{try{const data=await request("catalog");setItems(data.products);setTelegram(data.telegram||"");setInstagram(data.instagram||"");setWhatsapp(data.whatsapp||"");setError("");}catch(e){setError((e as Error).message)}finally{setLoading(false)}};
  useEffect(()=>{void refresh()},[]);
  function changeCurrency(c:Currency){setCurrency(c);localStorage.setItem("shanye-currency",c)}
  function showCatalog(){
    if(winterPage){window.location.href="/#catalog";return}
    setCategory("Все товары");setQuery("");setMenu(false);document.getElementById("catalog")?.scrollIntoView({behavior:"smooth"});
  }
  function displayImage(p:Listing) {
    const n=/^\/images\/product-([0-3])\.webp$/.exec(p.image);
    return winterPage&&p.demo&&n?"/images/winter-"+n[1]+".webp":p.image;
  }
  const filtered=useMemo(()=>items.filter(p=>(!season||p.season==="Зима")&&(category==="Все товары"||p.category===category)&&[p.name,p.brand,p.category,p.specs].join(" ").toLowerCase().includes(query.toLowerCase().trim())),[items,season,category,query]);
  const visibleCategories=season?categories.filter(c=>items.some(p=>p.season==="Зима"&&p.category===c)):categories;
  const amount=(p:Listing)=>currency==="KZT"?money(p.price)+" ₸":money(p.rub)+" ₽";
  const orderText=selected?`Здравствуйте! Хочу заказать: ${selected.name}${selected.brand?" · "+selected.brand:""}. Цена в каталоге: ${amount(selected)}. Подскажите наличие и доставку.`:"";
  async function copy(){try{await navigator.clipboard.writeText(orderText);setCopied(true)}catch{setCopied(false)}}
  return <div className={winterPage?"site winter-theme":"site forest-theme"}>
    <header className="site-header"><div className="header-inner">
      <a href="/" className="brand-link" aria-label="ShanYe Sport, главная"><Mark/></a>
      <nav className={menu?"nav nav-open":"nav"} aria-label="Навигация">
        <button onClick={()=>showCatalog()}>Каталог</button>
        <a className={winterPage?"nav-current":""} href="/winter">Зимняя коллекция</a>
        <button onClick={()=>{setModal("how");setMenu(false)}}>Как заказать</button>
      </nav>
      <div className="header-actions">
        <div className="currency" aria-label="Валюта цены">{(["KZT","RUB"] as Currency[]).map(c=><button key={c} className={currency===c?"chosen":""} aria-pressed={currency===c} onClick={()=>changeCurrency(c)}>{c==="KZT"?"₸":"₽"}</button>)}</div>
        <button className="icon-btn admin-trigger" onClick={()=>setModal("admin")} title="Управление каталогом" aria-label="Управление каталогом"><Settings2 size={20}/></button>
        <button className="icon-btn menu-trigger" onClick={()=>setMenu(!menu)} aria-label="Меню"><Menu size={22}/></button>
      </div>
    </div></header>
    <main>
      <section className={winterPage?"hero winter-hero":"hero forest-hero"}>
        <div className="hero-image"/>
        <div className="hero-inner">
          <div className="eyebrow hero-label"><span className="line"/> {winterPage?"SHANYE SPORT / WINTER":"SHANYE SPORT / OUTDOOR"}</div>
          <h1>{winterPage?<>Зимняя<br/>коллекция</>:<>Снаряжение<br/>для природы</>}</h1>
          <p>{winterPage?"Экипировка для снега, гор и зимних маршрутов. Подбор под заказ из Китая.":"Спорт, путешествия и активный отдых. Подбираем снаряжение в Китае для ваших маршрутов."}</p>
          {winterPage?<button className="hero-button" onClick={()=>document.getElementById("catalog")?.scrollIntoView({behavior:"smooth"})}>Смотреть коллекцию <ArrowRight size={19}/></button>:<button className="hero-button" onClick={()=>showCatalog()}>Смотреть каталог <ArrowRight size={19}/></button>}
        </div>
        <div className="hero-caption"><Compass size={17}/> {winterPage?"Зимний сезон":"Активный отдых круглый год"}</div>
      </section>
      {!winterPage&&<section className="collection-promo">
        <div className="promo-image"/>
        <div className="promo-copy"><div className="eyebrow"><span className="line"/> СЕЗОННАЯ ПОДБОРКА</div><h2>Зимняя коллекция</h2><p>Сноуборды, одежда и аксессуары для гор.</p><a className="hero-button" href="/winter">Открыть коллекцию <ArrowRight size={18}/></a></div>
        <span className="promo-index">[ WINTER / OUTDOOR ]</span>
      </section>}
      <section id="catalog" className="catalog">
        <div className="section-top"><div><div className="eyebrow section-label"><span className="line"/> {winterPage?"WINTER / CATALOG":"OUTDOOR / CATALOG"}</div><h2>{season?"Снаряжение для зимы":"Каталог снаряжения"}</h2></div>
          <a className="season-btn" href={winterPage?"/#catalog":"/winter"}><Mountain size={18}/>{winterPage?"Весь каталог":"Зимняя коллекция"}</a>
        </div>
        <div className="filter-row">
          <div className="chips">{["Все товары",...visibleCategories].map(c=><button key={c} className={category===c?"chip active":"chip"} onClick={()=>setCategory(c)}>{c}</button>)}</div>
          <label className="search"><Search size={18}/><input placeholder="Поиск товара" value={query} onChange={e=>setQuery(e.target.value)}/></label>
        </div>
        <div className="results-line"><span>{loading?"Загрузка…":`Найдено: ${filtered.length}`}</span><span>Цена ориентировочная · под заказ</span></div>
        {error?<div className="empty">{error} <button onClick={()=>void refresh()}>Повторить</button></div>:loading?<div className="empty">Загружаем каталог…</div>:filtered.length===0?<div className="empty">Товары не найдены. Измените фильтры.</div>:
        <div className="product-grid">{filtered.map(p=><article className="product-card" key={p.id}>
          <button className={"product-image "+(/^\/images\/(qleo|burton)\//.test(p.image)?"portrait":"")} onClick={()=>{setSelected(p);setCopied(false);setModal("order")}} aria-label={"Подробнее: "+p.name}>
            <img src={displayImage(p)} alt={p.name}/>{p.demo&&<span className="demo-tag">Пример</span>}<span className="image-open"><ArrowUpRight size={18}/></span>
          </button>
          <div className="product-info"><div className="product-category">{p.category}{p.brand?" / "+p.brand:""}</div><h3>{p.name}</h3><div className="spec">{p.specs||"Характеристики по запросу"}</div>
            <div className="card-bottom"><div className="price-stack"><strong>{amount(p)}</strong><small>{money(p.yuan)} ¥</small></div><button className="card-action" onClick={()=>{setSelected(p);setCopied(false);setModal("order")}} aria-label={"Заказать: "+p.name}><ArrowRight size={19}/></button></div>
          </div>
        </article>)}</div>}
        <div className="service-strip"><div><PackageCheck size={23}/><span>Подбор и проверка товара</span></div><div><Mountain size={23}/><span>Товары для активного отдыха</span></div><div><MessageCircle size={23}/><span>Заказ через сообщения</span></div></div>
      </section>
      {winterPage&&<section className="winter-landscape"><div><div className="eyebrow"><span className="line"/> SHANYE SPORT / WINTER</div><h2>Горы зовут</h2><a className="hero-button" href="/">На главную <ArrowRight size={18}/></a></div></section>}
    </main>
    <footer><Mark small/><span>Снаряжение под заказ из Китая</span>
      <div className="social-links">
        {instagram&&<a href={"https://www.instagram.com/"+instagram+"/"} target="_blank" rel="noreferrer"><InstagramIcon/> Instagram <ArrowUpRight size={14}/></a>}
        {whatsapp&&<a href={whatsappHref(whatsapp)} target="_blank" rel="noreferrer"><MessageCircle size={18}/> WhatsApp <ArrowUpRight size={14}/></a>}
      </div>
    </footer>
    {modal==="how"&&<Modal title="Как заказать" onClose={()=>setModal(null)}><div className="modal-body"><ol className="steps"><li>Выберите товар в каталоге.</li><li>Отправьте запрос с выбранной моделью.</li><li>Уточните наличие, размер, итоговую цену и доставку.</li></ol><p className="muted">Цены в каталоге ориентировочные. Стоимость подтверждается перед заказом.</p><button className="primary" onClick={()=>{setModal(null);showCatalog()}}>Перейти в каталог</button></div></Modal>}
    {modal==="order"&&selected&&<Modal title={selected.name} onClose={()=>setModal(null)}><div className="modal-body order-body"><img className="order-img" src={displayImage(selected)} alt={selected.name}/><div className="product-category">{selected.category} {selected.brand&&" / "+selected.brand}</div><h3 className="order-price">{amount(selected)}</h3><p>{selected.description}</p><p className="muted">{selected.specs}</p>{selected.demo&&<p className="notice">Демонстрационная карточка. Фото и цена приведены для примера.</p>}
      <textarea readOnly value={orderText} aria-label="Текст запроса"/>
      {telegram&&<a className="primary" href={"https://t.me/"+telegram.replace(/^@/,"")+"?text="+encodeURIComponent(orderText)} target="_blank" rel="noreferrer">Написать в Telegram <ArrowUpRight size={17}/></a>}
      {whatsapp&&<a className="primary" href={whatsappHref(whatsapp,orderText)} target="_blank" rel="noreferrer">Написать в WhatsApp <ArrowUpRight size={17}/></a>}
      <button className={telegram||whatsapp?"secondary":"primary"} onClick={()=>void copy()}>{copied?<><Check size={17}/> Скопировано</>:"Скопировать запрос"}</button>
      {whatsapp.startsWith("https://wa.me/message/")&&<p className="muted">Скопируйте запрос и вставьте его в чат WhatsApp.</p>}
      {!telegram&&!whatsapp&&<p className="muted">Контакты для заказа можно добавить в настройках каталога.</p>}
    </div></Modal>}
    {modal==="admin"&&<Admin onClose={()=>setModal(null)} onChanged={()=>void refresh()}/>}
  </div>;
}
function Admin({onClose,onChanged}:{onClose:()=>void;onChanged:()=>void}) {
  const [logged,setLogged]=useState(false);
  const [ready,setReady]=useState(false);
  const [password,setPassword]=useState("");
  const [err,setErr]=useState("");
  const [products,setProducts]=useState<Product[]>([]);
  const [settings,setSettings]=useState<Settings>(defaultSettings);
  const [edit,setEdit]=useState<Product|null>(null);
  const [isNew,setIsNew]=useState(false);
  const [tab,setTab]=useState<"products"|"settings">("products");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function load(){const data=await request("admin");setProducts(data.products);setSettings({...defaultSettings,...data.settings})}
  useEffect(()=>{request("session").then(async s=>{if(s.authorized){await load();setLogged(true)}}).catch(()=>{}).finally(()=>setReady(true))},[]);
  async function run(fn:()=>Promise<void>){setErr("");setMessage("");setBusy(true);try{await fn()}catch(e){setErr((e as Error).message)}finally{setBusy(false)}}
  async function login(e:FormEvent){e.preventDefault();await run(async()=>{await request("session","POST",{password});await load();setLogged(true);setPassword("")})}
  function add(){setIsNew(true);setEdit({id:"",name:"",brand:"",category:"Сноуборды",season:"Зима",image:"",description:"",specs:"",cost:0,shipping:0,markup:20,active:true})}
  async function saveProduct(e:FormEvent){e.preventDefault();if(!edit)return;await run(async()=>{await request(isNew?"products":"products/"+edit.id,isNew?"POST":"PUT",edit);setEdit(null);await load();onChanged();setMessage("Товар сохранён")})}
  async function upload(file?:File){if(!file||!edit)return;await run(async()=>{const f=new FormData();f.append("file",file);const data=await request("upload","POST",f);setEdit({...edit,image:data.url})})}
  async function remove(p:Product){if(!confirm("Удалить товар «"+p.name+"»?"))return;await run(async()=>{await request("products/"+p.id,"DELETE");await load();onChanged();setMessage("Товар удалён")})}
  async function saveSettings(e:FormEvent){e.preventDefault();await run(async()=>{await request("settings","PUT",settings);onChanged();setMessage("Настройки сохранены")})}
  const change=<K extends keyof Product>(k:K,v:Product[K])=>setEdit(old=>old?{...old,[k]:v}:old);
  return <Modal title="Управление каталогом" onClose={onClose} wide={logged}>
    <div className="modal-body">
    {err&&<p className="error">{err}</p>}{message&&<p className="success">{message}</p>}
    {!ready?<p>Загрузка…</p>:!logged?<form className="stack" onSubmit={login}><p className="muted">Войдите с паролем администратора.</p><label>Пароль<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="primary" disabled={busy}>Войти</button></form>:
    <>
      <div className="admin-tabs"><button className={tab==="products"?"chip active":"chip"} onClick={()=>{setTab("products");setEdit(null)}}>Товары</button><button className={tab==="settings"?"chip active":"chip"} onClick={()=>{setTab("settings");setEdit(null)}}>Курсы и контакты</button><button className="icon-btn logout" title="Выйти" onClick={()=>void run(async()=>{await request("session","DELETE");setLogged(false);setEdit(null)})}><LogOut size={18}/></button></div>
      {tab==="settings"?<form className="stack" onSubmit={saveSettings}><p className="muted">Укажите стоимость одного юаня в каждой валюте. Все цены пересчитаются после сохранения.</p>
        <label>1 CNY в тенге<input type="number" step="any" min="0.0001" required value={settings.cnyKzt} onChange={e=>setSettings({...settings,cnyKzt:Number(e.target.value)})}/></label>
        <label>1 CNY в рублях<input type="number" step="any" min="0.0001" required value={settings.cnyRub} onChange={e=>setSettings({...settings,cnyRub:Number(e.target.value)})}/></label>
        <label>Telegram для заказов<input placeholder="@username" value={settings.telegram} onChange={e=>setSettings({...settings,telegram:e.target.value})}/></label>
        <label>Instagram<input placeholder="@username или ссылка" value={settings.instagram||""} onChange={e=>setSettings({...settings,instagram:e.target.value})}/></label>
        <label>WhatsApp<input type="text" placeholder="Ссылка wa.me или номер с кодом страны" value={settings.whatsapp||""} onChange={e=>setSettings({...settings,whatsapp:e.target.value})}/></label>
        <button className="primary" disabled={busy}>Сохранить настройки</button></form>:
      edit?<form className="stack" onSubmit={saveProduct}>
        <div className="form-grid"><label>Название<input required value={edit.name} onChange={e=>change("name",e.target.value)}/></label><label>Бренд<input value={edit.brand} onChange={e=>change("brand",e.target.value)}/></label>
        <label>Категория<select value={edit.category} onChange={e=>change("category",e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
        <label>Сезон<select value={edit.season} onChange={e=>change("season",e.target.value as Product["season"])}>{["Зима","Лето","Круглый год"].map(c=><option key={c}>{c}</option>)}</select></label></div>
        <label>Ссылка на фото<input required placeholder="https://…" value={edit.image} onChange={e=>change("image",e.target.value)}/></label>
        <label className="upload-label"><Upload size={17}/> Загрузить фото до 4 МБ<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>void upload(e.target.files?.[0])}/></label>
        {edit.image&&<img className={"thumb "+(/^\/images\/(qleo|burton)\//.test(edit.image)?"portrait-preview":"")} src={edit.image} alt="Фото товара"/>}
        <label>Характеристики<input value={edit.specs} onChange={e=>change("specs",e.target.value)}/></label>
        <label>Описание<textarea value={edit.description} onChange={e=>change("description",e.target.value)}/></label>
        <div className="form-grid three">{([["cost","Закупка, ¥"],["shipping","Доставка, ¥"],["markup","Наценка, %"]] as const).map(([k,label])=><label key={k}>{label}<input required type="number" min="0" step="any" value={edit[k]} onChange={e=>change(k,Number(e.target.value))}/></label>)}</div>
        <p className="muted">Цена продажи {money(price(edit,settings).kzt)} ₸ / {money(price(edit,settings).rub)} ₽</p>
        <label className="checkbox"><input type="checkbox" checked={edit.active} onChange={e=>change("active",e.target.checked)}/> Показывать в каталоге</label>
        {edit.demo&&<label className="checkbox"><input type="checkbox" checked={!!edit.demo} onChange={e=>change("demo",e.target.checked)}/> Демонстрационная карточка</label>}
        <div className="button-row"><button className="primary" disabled={busy}>Сохранить</button><button type="button" className="secondary" onClick={()=>setEdit(null)}>Отмена</button></div>
      </form>:<>
        <button className="primary add-btn" onClick={add}><Plus size={18}/> Добавить товар</button>
        <div className="admin-list">{products.map(p=><div className="admin-item" key={p.id}><img src={p.image} alt=""/><div><b>{p.name} {p.brand}</b><small>{p.specs||p.category} · {p.active?"В каталоге":"Черновик"}</small></div><button className="icon-btn" aria-label="Редактировать" onClick={()=>{setEdit(p);setIsNew(false)}}><Pencil size={17}/></button><button className="icon-btn" aria-label="Удалить" onClick={()=>void remove(p)}><Trash2 size={17}/></button></div>)}</div>
      </>}
    </>}
    </div>
  </Modal>;
}
