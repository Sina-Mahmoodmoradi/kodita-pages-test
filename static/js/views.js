import { books } from './books.js';

export const moods = {short:'کوتاه و عمیق', suspense:'پرتعلیق', love:'عاشقانه', fantasy:'خیال‌انگیز', growth:'رشد فردی', iran:'قصه‌های ایرانی'};
export const categories = {'iranian-novel':'رمان ایرانی', 'foreign-novel':'رمان خارجی',psychology:'روان‌شناسی و خودیاری',kids:'کودک و نوجوان'};
export const shelves = {pick:'انتخاب کتاب‌فروش', quick:'زیر ۱۵۰ صفحه', iran:'سفر به ادبیات ایران', gift:'برای هدیه دادن', last:'آخرین نسخه‌ها'};
export const featured = ['shazdeh-koochooloo','1984','savushun','mahi-siah'].map(slug=>books.find(b=>b.slug===slug));
export function inShelf(b,key){
  switch(key){
    case 'pick': return featured.includes(b);
    case 'quick': return b.pages<150;
    case 'iran': return b.category==='iranian-novel';
    case 'gift': return b.tags.includes('gift');
    case 'last': return b.stock>0 && b.stock<=3;
    default: return true;
  }
}
const paths = {
  logo:'M2 21H22 M20 17V4H16V17 M12 17V8H9V17 M6 17L3 6',
  bag:'M5 7H19L21 19Q21 21 19 21H5Q3 21 3 19ZM9 9V6a3 3 0 0 1 6 0v3',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  save:'M6 3H18Q19 3 19 4V21L12 16L5 21V4Q5 3 6 3Z',
  home:'M3 10L12 3L21 10V20H15V14H9V20H3Z',
  left:'M20 12H4M11 5L4 12L11 19',right:'M4 12H20M13 5L20 12L13 19',
  close:'M6 6L18 18M6 18L18 6',filter:'M3 7H8M12 7H21M3 17H13M17 17H21M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  sparkle:'M10 4Q11 12 18 13Q11 14 10 22Q9 14 2 13Q9 12 10 4ZM19 2V8M16 5H22M20 17V21M18 19H22',
  share:'M12 15V2M7 7L12 2L17 7M6 10H4V21H20V10H18',
  zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15L21 21M10 7V13M7 10H13',
  check:'M4 13L9 18L20 6',
  book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
  moon:'M20 15A9 9 0 0 1 9 3A9 9 0 1 0 20 15ZM17 3V9M14 6H20'
};
export const icon = key=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[key]}"/>${key==='logo'?'<path fill="#cb6043" stroke="none" d="M8 2H13V10L10.5 8L8 10Z"/>':''}</svg>`;
export const digits=n=>n.toLocaleString('fa-IR');
export const price=b=>`<strong class="price">${digits(b.price)} <small>تومان</small></strong>`;
export const discount=b=>b.old_price>b.price?`<span class="discount">${digits(Math.round(100*(1-b.price/b.old_price)))}٪</span>`:'';
export const stock=b=>`<span class="stock ${!b.stock?'out':b.stock<4?'low':''}">${!b.stock?'ناموجود':b.stock<4?'فقط '+digits(b.stock)+' نسخه':'موجود'}</span>`;
export const saveButton=b=>`<button class="save square" data-save="${b.slug}" aria-pressed="false" aria-label="نشان کردن ${b.title}">${icon('save')}</button>`;
export const cover=(b,base='./',lazy=true)=>`<span class="cover"><img src="${base}static/covers/${b.cover}" width="225" height="330" alt="جلد ${b.title}" ${lazy?'loading="lazy"':'fetchpriority="high"'}></span>`;
export function card(b,base='./',reason=false){
  return `<article class="card" data-id="${b.slug}">
    <a href="${base}book/${b.slug}/">
      <div class="paper" style="--tint:${b.color}">${cover(b,base)}${discount(b)}</div>
      <h3>${b.title}</h3><span class="writer">${b.author}</span>
      ${reason?`<p class="why">${b.reason}</p>`:''}
      <div class="card-end">${price(b)}${stock(b)}</div>
    </a>${saveButton(b)}
  </article>`;
}
export function hero(b,i){
  return `<a class="slide scene-${i}" href="./book/${b.slug}/">
    <div class="land"></div>
    <div class="hero-copy"><span class="eyebrow">${icon('sparkle')} انتخاب کتاب‌فروش</span>
      <h2>${b.title}</h2><p class="by">${b.author}</p>
      <p class="intro">${b.reason}</p>
      <div class="hero-buy"><span class="btn cream">دیدن کتاب ${icon('left')}</span>${price(b)}</div>
    </div>
    <div class="hero-art">${cover(b,'./',false)}</div>
  </a>`;
}
export function quantity(b,n){
  return `<div class="stepper">
    <button data-change="1" aria-label="یک نسخه بیشتر" ${n>=b.stock?'disabled':''}>+</button>
    <output>${digits(n)}</output>
    <button data-change="-1" aria-label="${n===1?'حذف از سبد':'یک نسخه کمتر'}">−</button>
  </div>`;
}
