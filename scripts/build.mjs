import {readFileSync,writeFileSync,mkdirSync,existsSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {books} from '../static/js/books.js';
import {moods,categories,shelves,featured,icon,card,price,discount,stock,saveButton,cover,hero,digits} from '../static/js/views.js';
import {landscapes} from './art.mjs';

const read=file=>readFileSync(file,'utf8');
const version=path=>createHash('sha256').update(read('static/'+path)).digest('hex').slice(0,10);
// Bust cached transitive modules too when catalog data or cart behavior changes.
const modules=readdirSync('static/js').filter(file=>file.endsWith('.js'));
const contact='https://www.instagram.com/kodita.ir/';
const brand=`${icon('logo')}قفسه`;
const close=`<button class="square close" aria-label="بستن" data-close>${icon('close')}</button>`;
const heading=(text,action='')=>`<div class="section-title"><h2>${text}</h2>${action}</div>`;
const options=obj=>Object.entries(obj).map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
const grid=items=>`<div class="grid">${items.join('\n')}</div>`;
const steps=n=>`<ol class="steps">${['سبد خرید','اطلاعات ارسال','تأیید سفارش'].map((t,i)=>`<li ${i===n?'aria-current="step"':''} class="${i<=n?'passed':''}"><span>${i<n?icon('check'):digits(i+1)}</span>${t}</li>`).join('')}</ol>`;
const cartLink=(root,caption='')=>`<a href="${root}cart/" class="bag" aria-label="سبد خرید">${icon('bag')}<span data-cart-count hidden></span>${caption}</a>`;
const search=`<form class="search" role="search" action="./">
  ${icon('search')}<input type="search" name="q" autocomplete="off" placeholder="نام کتاب، نویسنده، مترجم یا ناشر" maxlength="80" aria-label="جست‌وجوی کتاب">
  <button type="button" class="square" data-exit hidden aria-label="بستن جست‌وجو">${icon('close')}</button>
</form>`;
function page(name,title,content,script,book){
  const home=name==='catalog', dir=home?'':book?'book/'+book.slug+'/':name+'/';
  const base=home?'./':book?'../../':'../';
  const find=base+'?view=search', saved=base+'?view=saved';
  const description=book?.description||'کتاب بعدی‌ات را در قفسه پیدا کن. نمونه‌کار کتاب‌فروشی آنلاین کدیتا با سفارش آزمایشی.';
  const fullTitle=title+' · قفسه';
  const html=`<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#fbf8f0">
<title>${fullTitle}</title>
<meta name="description" content="${description}">
<meta property="og:title" content="${fullTitle}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="https://ketab.kodita.ir/static/covers/${(book||featured[0]).cover}">
<link rel="icon" href="${base}static/art/logo.svg">
<link rel="preload" href="${base}static/fonts/Estedad-Regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}static/css/app.css?v=${version('css/app.css')}">
<script type="importmap">${JSON.stringify({imports:Object.fromEntries(modules.map(file=>{
    const url=base+'static/js/'+file;
    return [url,url+'?v='+version('js/'+file)];
  }))})}</script>
<script type="module" src="${base}static/js/${script}.js?v=${version('js/'+script+'.js')}"></script>
</head>
<body data-page="${name}">
<header class="top"><div class="wrap bar">
  <a class="brand" href="${base}">${brand}</a>
  <nav class="links"><a href="${base}" data-link="home">خانه</a><a href="${base}?view=all" data-link="all">همهٔ کتاب‌ها</a><a href="${base}?shelf=gift">برای هدیه</a></nav>
  ${home?search:`<a href="${find}" class="finder">${icon('search')} <span>جست‌وجوی کتاب</span></a>`}
  <div class="tools"><a class="square" href="${saved}" data-link="saved" aria-label="نشان‌شده‌ها">${icon('save')}</a>${cartLink(base)}</div>
  <a class="signature" href="${contact}">دموی <b>کدیتا</b></a>
</div></header>
<main class="wrap">${content}</main>
<footer><div class="wrap"><a href="${base}" class="brand">${brand}</a>
  <p>این فروشگاه نمونه‌کار است و سفارش واقعی ثبت نمی‌کند.</p>
  <a class="contact" href="${contact}">طراحی فروشگاه با کدیتا ${icon('left')}</a>
</div></footer>
${home?`<nav class="dock" aria-label="دسترسی سریع">
  <a href="./" data-link="home">${icon('home')}خانه</a>
  <a href="${find}" data-link="search">${icon('search')}جست‌وجو</a>
  <a href="${saved}" data-link="saved">${icon('save')}نشان‌شده‌ها</a>
  ${cartLink(base,'سبد خرید')}
</nav>`:''}
<div class="toast" role="status" hidden></div>
<noscript>برای امکانات تعاملی و خرید آزمایشی، جاوااسکریپت را فعال کنید.</noscript>
</body></html>`;
  if(dir) mkdirSync(dir,{recursive:true});
  writeFileSync(dir+'index.html',html.replace(/[ \t]+$/gm,'')+'\n');
}

landscapes.forEach((s,i)=>writeFileSync('static/art/scene-'+i+'.svg',s));
writeFileSync('static/art/logo.svg',icon('logo').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor','#195449'));
const home=`
<h1 class="sr">کتاب‌فروشی آنلاین قفسه</h1>
<section id="discover">
  <div class="hero" aria-label="انتخاب کتاب‌فروش" aria-roledescription="گردونه">
    <div id="showcase" aria-live="polite">${hero(featured[0],0)}</div>
    <div class="slider"><button class="square" data-step="-1" aria-label="کتاب قبلی">${icon('right')}</button>
      <div class="dots">${featured.map((b,i)=>`<button aria-label="${b.title}" data-slide="${i}" aria-pressed="${!i}"></button>`).join('')}</div>
      <button class="square" data-step="1" aria-label="کتاب بعدی">${icon('left')}</button>
    </div>
  </div>
  <section class="block mood">
    ${heading(icon('moon')+'امشب چی بخونم؟',`<button class="random" data-random>${icon('sparkle')} غافلگیرم کن</button>`)}
    <div class="chips">${Object.entries(moods).map(([key,title])=>`<a href="?mood=${key}" data-mood="${key}">${title}</a>`).join('')}</div>
    <div class="grid" id="suggestions"></div>
  </section>
  <section class="block collections">
    ${heading('قفسه‌های موضوعی')}
    <div class="shelves">${Object.entries(shelves).map(([key,t],i)=>`<a href="?shelf=${key}"><span>${t}${icon('left')}</span>${cover(books[[1,7,5,21,15][i]])}</a>`).join('')}</div>
  </section>
  <section id="recent" class="block" hidden>${heading('تازه دیدی')}<div class="grid"></div></section>
</section>
<section id="results" class="block">
  <div class="section-title"><h2 id="list-title">همهٔ کتاب‌ها</h2><button class="btn outline" data-filter>${icon('filter')} فیلتر و ترتیب</button></div>
  <div id="history" hidden></div>
  <div class="chips cats">${Object.entries({'':'همه',...categories}).map(([k,t])=>`<a href="?cat=${k}" data-cat="${k}">${t}</a>`).join('')}</div>
  <div class="result-meta"><span id="count" role="status"></span><button data-reset hidden>پاک کردن فیلترها</button><button data-share hidden>${icon('share')} اشتراک‌گذاری</button></div>
  ${grid(books.map(b=>card(b)))}
  <div class="empty" hidden>${icon('book')}<h3></h3><p></p><button class="btn" data-all>همهٔ کتاب‌ها</button></div>
</section>
<dialog id="filters"><form>
  ${heading('فیلتر و ترتیب',close)}
  <label>مرتب‌سازی<select name="sort"><option value="">پیشنهادی</option><option value="cheap">ارزان‌ترین</option><option value="expensive">گران‌ترین</option></select></label>
  <label>دسته‌بندی<select name="cat"><option value="">همهٔ کتاب‌ها</option>${options(categories)}</select></label>
  <label>تعداد صفحات<select name="length"><option value="">همه</option><option value="short">زیر ۱۵۰ صفحه</option><option value="mid">۱۵۰ تا ۳۰۰ صفحه</option><option value="long">بیش از ۳۰۰ صفحه</option></select></label>
  <div class="range">${['min','max'].map((name,i)=>`<label>${i?'تا':'از'} (تومان)<input name="${name}" inputmode="numeric" maxlength="12" placeholder="${i?'۳٬۳۲۵٬۰۰۰':'۰'}"></label>`).join('')}</div>
  <label><input type="checkbox" name="stock" value="1">فقط کتاب‌های موجود</label>
  <label><input type="checkbox" name="sale" value="1">فقط تخفیف‌دارها</label>
  <div class="actions"><button type="submit" class="btn"></button><button type="button" data-clear>حذف فیلترها</button></div>
</form></dialog>
<dialog id="surprise">${heading('پیشنهاد شانسی',close)}<div class="draw" aria-live="polite"></div><button class="random" data-random>${icon('sparkle')} یک کتاب دیگر</button></dialog>`;
page('catalog','کتاب‌فروشی آنلاین',home,'catalog');

for(const b of books){
  if(!existsSync('static/covers/'+b.cover)) throw Error(b.slug);
  const score=o=>o.tags.filter(t=>b.tags.includes(t)).length*2+Number(o.category===b.category);
  const similar=books.filter(o=>o!==b && o.stock).sort((a,b)=>score(b)-score(a)).slice(0,4);
  const by=b.author+(b.translator?' · ترجمهٔ '+b.translator:'');
  const content=`
<nav class="crumb"><a href="../../?view=all" data-back>${icon('right')} بازگشت به کتاب‌ها</a><a href="../../?cat=${b.category}">${categories[b.category]}</a></nav>
<article class="product" data-book="${b.slug}">
  <div class="portrait" style="--tint:${b.color}">
    <button class="enlarge" aria-label="بزرگ‌نمایی جلد">${cover(b,'../../',false)}${icon('zoom')}</button>
    ${saveButton(b)}<button class="square share" aria-label="اشتراک‌گذاری کتاب" data-share>${icon('share')}</button>
  </div>
  <div class="details">
    <h1>${b.title}</h1><p class="byline">${by}</p>
    <div class="facts"><span>${icon('book')} ${digits(b.pages)} صفحه</span><span>ناشر · ${b.publisher}</span>${stock(b)}</div>
    <div class="purchase"><div class="buy-price">${b.old_price?`<div>${discount(b)} <del>${digits(b.old_price)}</del></div>`:''}${price(b)}</div>
      ${b.stock?'<div id="buy"><button class="btn" data-change="1" disabled>افزودن به سبد</button></div>':'<a class="btn" href="#similar">گزینه‌های مشابه</a>'}
    </div>
    <div class="note"><h2>${icon('sparkle')} این کتاب مناسب توئه اگر…</h2><p>${b.reason}</p></div>
    <h2>دربارهٔ کتاب</h2><p>${b.description}</p>
  </div>
</article>
<section class="block" id="similar">${heading(b.stock?'شاید این‌ها رو هم دوست داشته باشی':'به‌جاش این‌ها رو ببین')}${grid(similar.map(o=>card(o,'../../')))}</section>
<dialog id="zoom">${close}${cover(b,'../../')}</dialog>
<dialog id="basket">${heading('به سبد اضافه شد',close)}
<div class="basket-row">${cover(b,'../../')}<div><h3>${b.title}</h3><div id="adjust"></div><small data-limit hidden>همهٔ موجودی در سبد شماست.</small></div></div>
<div class="total">جمع سبد <strong></strong></div><div class="actions"><a class="btn" href="../../cart/">مشاهدهٔ سبد ${icon('left')}</a><button data-close>ادامهٔ خرید</button></div></dialog>`;
  page('book',b.title,content,'book',b);
}

const empty=`<div class="empty" data-empty hidden>${icon('bag')}<h2>سبد خریدت خالیه</h2><p>کتاب بعدی‌ات را از بین پیشنهادهای قفسه پیدا کن.</p><a class="btn" href="../">گشتن در قفسه</a></div>`;
const summary=`<details class="panel order-summary" open><summary>خلاصهٔ سفارش</summary>
<ul data-summary></ul><div class="total">جمع کل <strong data-summary-total></strong></div></details>`;
page('cart','سبد خرید',`${steps(0)}<div class="flow">
${heading('سبد خرید','<a href="../?view=all">ادامهٔ خرید</a>')}
<p role="alert" data-storage-error hidden>ذخیرهٔ سبد در این مرورگر در دسترس نیست.</p>
<p class="sr" data-cart-status role="status"></p>
<section class="cart-layout" data-filled hidden>
  <ul data-items></ul><div class="panel cart-total">
  <div class="total" data-saving hidden>سود شما از تخفیف <strong></strong></div>
  <div class="total">جمع کل <strong data-cart-total></strong></div>
  <a class="btn" href="../checkout/">ادامه و ثبت سفارش ${icon('left')}</a></div>
</section>${empty}
<div class="undo" role="status" hidden><span></span><button>بازگردانی</button></div>
${read('scripts/row.html')}</div>`,'cart-page');
page('checkout','اطلاعات ارسال',`${steps(1)}<div class="flow">
${heading('اطلاعات ارسال','<a href="../cart/">ویرایش سبد</a>')}
<section class="checkout-layout" data-filled hidden>${summary}${read('scripts/form.html')}</section>${empty}</div>`,'checkout');
page('done','تأیید سفارش',`${steps(2)}<div class="receipt" data-filled hidden>
  <svg class="parcel" viewBox="0 0 120 102" fill="none" stroke="#15493f" stroke-width="2.5" stroke-linejoin="round"><path fill="#efcf91" d="M17 30L61 10L104 30V74L61 95L17 74Z"/><path d="M17 30L61 51L104 30M61 51V95M36 21L80 41V63L87 60V38L44 18" fill="#fff1d2"/><circle cx="92" cy="73" r="20" fill="#185549"/><path class="tick" d="M82 73L89 80L103 65" stroke="white" stroke-width="4"/></svg>
  <h1>سفارش آزمایشی ثبت شد</h1><p>شمارهٔ سفارش <bdi data-reference></bdi></p>
  ${summary}<p>این یک تمرین خرید بود. اطلاعات فرم ارسال یا ذخیره نشد.</p>
  <a class="btn" href="../" data-restart>شروع دوبارهٔ دمو</a>
  <a class="contact" href="${contact}">برای فروشگاه خودت سایت می‌خوای؟ به کدیتا پیام بده ${icon('left')}</a></div>
  <div data-empty class="empty" hidden>در این تب رسیدی پیدا نشد.<a class="btn" href="../">بازگشت به فروشگاه</a></div>`,'confirmation');
