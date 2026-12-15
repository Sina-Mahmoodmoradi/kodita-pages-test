import {inShelf} from './views.js';
export function normalize(q){
  return q.toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[ۀة]/g,'ه')
    .replace(/[إأآ]/g,'ا').replace(/ؤ/g,'و').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\u0640\u064b-\u065f\u0670]/g,'')
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
// One insertion, deletion, replacement or swap within a word.
function close(a,b){
  if(a.length<4||Math.abs(a.length-b.length)>1)return false;
  let i=0;
  while(i<a.length&&a[i]===b[i])i++;
  if(a.length===b.length)return a.slice(i+1)===b.slice(i+1)||
    (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
  return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1);
}
export function results(books,p,saved){
  const words=normalize(p.q||'').split(' ');
  const matches=[],near=[];
  for(const b of books){
    if((p.view==='saved'&&!saved.includes(b.slug))||!inShelf(b,p.shelf)||
      (p.cat&&p.cat!==b.category)||(p.stock&&!b.stock)||(p.sale&&!b.old_price)||
      (p.min&&b.price<Number(p.min))||(p.max&&b.price>Number(p.max))||
      (p.length==='short'&&b.pages>=150)||(p.length==='mid'&&(b.pages<150||b.pages>300))||
      (p.length==='long'&&b.pages<=300)) continue;
    const tokens=normalize([b.title,b.author,b.translator,b.publisher].join(' ')).split(' ');
    const text=tokens.join('');
    const missing=words.filter(w=>!text.includes(w));
    if(!missing.length)matches.push(b);
    else if(missing.every(w=>tokens.some(t=>close(w,t))))near.push(b);
  }
  const items=matches.length?matches:near;
  if(p.sort)items.sort((a,b)=>(a.price-b.price)*(p.sort==='cheap'?1:-1));
  return {items,approx:!matches.length&&near.length>0};
}
