import type { Product } from "./catalog";

const clothing = [
  ["black-camo", "Чёрная куртка / серый камуфляж"],
  ["burgundy-pink", "Бордовый / розовый"],
  ["black-red", "Чёрный / красный"]
];
const boards = [
  ["pink-mountains", "Розовые горы"],
  ["black-lime", "Чёрный / лаймовый"],
  ["pink-black", "Розовый / чёрный"],
  ["black-silver", "Чёрный / серебристый"],
  ["ink-mountains", "Серо-бежевые горы"]
];
export const importedDrafts: Product[] = [
  ...clothing.map(([key, specs]):Product=>({
    id:"qleo-"+key, name:"Горнолыжный комплект", brand:"QLEO",
    category:"Одежда", season:"Зима", image:"/images/qleo/"+key+".webp",
    description:"Комплект зимней одежды QLEO. Размеры и наличие уточняются при заказе.",
    specs, cost:0, shipping:0, markup:20, active:false
  })),
  ...boards.map(([key, specs]):Product=>({
    id:"burton-"+key, name:"Сноуборд", brand:"Burton",
    category:"Сноуборды", season:"Зима", image:"/images/burton/"+key+".webp",
    description:"Сноуборд Burton. Размеры и жёсткость уточняются при заказе.",
    specs, cost:3000, shipping:0, markup:20, active:true
  }))
];
