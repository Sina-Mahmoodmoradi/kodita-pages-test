import {catalog} from './cart.js';
export const $=s=>document.querySelector(s);
export const all=s=>[...document.querySelectorAll(s)];
const key=name=>'qafaseh-'+name;
export function list(name){
  try{
    const a=JSON.parse(localStorage.getItem(key(name)));
    return Array.isArray(a)?a.filter(s=>typeof s==='string' && (name==='queries'||catalog.has(s))):[];
  }catch{return []}
}
export function store(name,items){
  try{localStorage.setItem(key(name),JSON.stringify(items));return true}
  catch{return false}
}
let timer;
export function toast(text){
  const box=$('.toast');
  const dialog=$('dialog[open]');
  (dialog||document.body).append(box);
  box.textContent=text;
  box.hidden=false;
  clearTimeout(timer);
  timer=setTimeout(()=>box.hidden=true,2400);
}
export function marks(){
  const saved=list('saved');
  all('[data-save]').forEach(btn=>{
    const active=saved.includes(btn.dataset.save);
    btn.setAttribute('aria-pressed',active);
    btn.setAttribute('aria-label',(active?'حذف نشان ':'نشان کردن ')+catalog.get(btn.dataset.save).title);
  });
}
window.addEventListener('pageshow',marks);
window.addEventListener('storage',marks);
window.addEventListener('scroll',()=>$('.top').classList.toggle('compact',scrollY>70),{passive:true});
document.addEventListener('click',async e=>{
  const btn=e.target.closest('[data-save]');
  if(btn){
    const id=btn.dataset.save, saved=list('saved'), remove=saved.includes(id);
    if(!store('saved',remove?saved.filter(s=>s!==id):[id,...saved])) return toast('مرورگر اجازهٔ ذخیره نمی‌دهد.');
    marks();
    document.dispatchEvent(new Event('marks-changed'));
    toast(remove?'نشان کتاب حذف شد':'به نشان‌شده‌ها اضافه شد');
  }
  if(e.target.closest('[data-close]')||e.target.matches('dialog')){
    const dialog=e.target.closest('dialog');
    const r=dialog.getBoundingClientRect();
    if(e.target.closest('[data-close]') || e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
  }
  if(e.target.closest('[data-share]')){
    const url=location.href;
    try{
      if(navigator.share) await navigator.share({title:document.title,url});
      else {await navigator.clipboard.writeText(url);toast('لینک کپی شد')}
    }catch(err){if(err.name!=='AbortError')window.prompt('لینک را کپی کن',url)}
  }
});
marks();
