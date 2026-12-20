export const categories = ["Сноуборды","Одежда","Маски","Шлемы","Лыжи","Кемпинг","Аксессуары"] as const;
export type Product = {
  id: string; name: string; brand: string; category: string; season: "Зима" | "Круглый год" | "Лето";
  image: string; description: string; specs: string; cost: number; shipping: number; markup: number; active: boolean; demo?: boolean;
};
export type Settings = { cnyKzt: number; cnyRub: number; telegram: string; instagram?: string; whatsapp?: string };
export const defaultSettings: Settings = {cnyKzt: 70, cnyRub: 12, telegram: "", instagram:"", whatsapp:""};
export const demoProducts: Product[] = [
  {id:"demo-board", name:"Сноуборд",brand:"Burton",category:"Сноуборды",season:"Зима",image:"/images/product-0.webp",description:"Сноуборд для зимней коллекции. Модель и доступные размеры уточняются при заказе.",specs:"Жёсткость уточняется",cost:1200,shipping:150,markup:20,active:true,demo:true},
  {id:"demo-jacket",name:"Горнолыжная куртка",brand:"QLEO",category:"Одежда",season:"Зима",image:"/images/product-1.webp",description:"Техническая куртка для зимнего отдыха. Цвет и размер уточняются у поставщика.",specs:"Размеры по запросу",cost:950,shipping:100,markup:20,active:true,demo:true},
  {id:"demo-goggles",name:"Горнолыжная маска",brand:"",category:"Маски",season:"Зима",image:"/images/product-2.webp",description:"Маска для катания. Доступные варианты линз уточняются при заказе.",specs:"Линза по запросу",cost:240,shipping:40,markup:20,active:true,demo:true},
  {id:"demo-helmet",name:"Горнолыжный шлем",brand:"",category:"Шлемы",season:"Зима",image:"/images/product-3.webp",description:"Шлем для зимнего спорта. Размер и наличие уточняются при заказе.",specs:"Размеры по запросу",cost:350,shipping:65,markup:20,active:true,demo:true}
];
export function price(p:Product,s:Settings) {
  const total = (p.cost+p.shipping)*(1+p.markup/100);
  return {kzt:Math.round(total*s.cnyKzt), rub:Math.round(total*s.cnyRub)};
}
export function money(n:number) { return new Intl.NumberFormat("ru-RU").format(n); }
