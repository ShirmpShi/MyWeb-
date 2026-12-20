export function instagramHandle(value:string):string|null {
  let s=value.trim();
  if(!s) return "";
  if(/^https?:\/\//i.test(s)) {
    try {
      const url=new URL(s);
      if(!["instagram.com","www.instagram.com"].includes(url.hostname.toLowerCase())) return null;
      const parts=url.pathname.split("/").filter(Boolean);
      if(parts.length!==1) return null;
      s=parts[0];
    } catch {return null}
  }
  s=s.replace(/^@/,"");
  return /^[a-zA-Z0-9._]{1,30}$/.test(s)?s:null;
}
export function whatsappNumber(value:string):string|null {
  let s=value.trim();
  if(!s) return "";
  if(/^https?:\/\//i.test(s)) {
    try {
      const url=new URL(s);
      if(url.hostname.toLowerCase()!=="wa.me") return null;
      s=url.pathname.replace(/^\//,"").replace(/\/$/,"");
    } catch {return null}
  }
  s=s.replace(/[\s()+-]/g,"");
  return /^[1-9][0-9]{7,14}$/.test(s)?s:null;
}
export function whatsappContact(value:string):string|null {
  const s=value.trim();
  if(/^https:\/\/wa\.me\/message\/[A-Za-z0-9]+\/?$/.test(s)) return s.replace(/\/$/,"");
  return whatsappNumber(s);
}
export function whatsappHref(value:string, message?:string):string {
  const contact=whatsappContact(value);
  if(!contact) return "";
  if(contact.startsWith("https://")) return contact;
  return "https://wa.me/"+contact+(message?"?text="+encodeURIComponent(message):"");
}
