import {books} from './books.js';
import {catalog,fa} from './cart.js';
import {card,hero,featured,moods,categories,shelves,cover} from './views.js';
import {normalize,results} from './search.js';
import {$,all,marks,list,store} from './common.js';

const input=$('.search input'), filters=$('#filters'), form=filters.querySelector('form');
const cards=new Map(all('#results .card').map(el=>[el.dataset.id,el]));
const fields=['sort','cat','length','min','max','stock','sale'];
const state=()=> {
  const p=Object.fromEntries(new URLSearchParams(location.search));
  if(p.q)p.q=p.q.slice(0,80);
  if(!Object.hasOwn(categories,p.cat))delete p.cat;
  if(!Object.hasOwn(shelves,p.shelf))delete p.shelf;
  return p;
};
function navigate(p,replace=false,up=false){
  const params=new URLSearchParams(Object.entries(p).filter(([,v])=>v));
  history[replace?'replaceState':'pushState']({},'',location.pathname+(params.size?'?'+params:''));
  render();
  if(up)window.scrollTo(0,0);
}
function choice(selector,test){
  all(selector).forEach(el=>test(el)?el.setAttribute('aria-current','true'):el.removeAttribute('aria-current'));
}

let active=0, start;
function changeSlide(index){
  active=(index+featured.length)%featured.length;
  const url=new URL(location.href);
  url.searchParams.set('feature',featured[active].slug);
  history.replaceState({},'',url);
  $('#showcase').innerHTML=hero(featured[active],active);
  all('[data-slide]').forEach((el,i)=>el.setAttribute('aria-pressed',active===i));
}
all('[data-step]').forEach(el=>el.onclick=()=>changeSlide(active+Number(el.dataset.step)));
all('[data-slide]').forEach(el=>el.onclick=()=>changeSlide(Number(el.dataset.slide)));
$('.hero').addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
$('.hero').addEventListener('touchend',e=>{
  if(!start)return;
  const t=e.changedTouches[0],dx=t.clientX-start.clientX;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(t.clientY-start.clientY))changeSlide(active+Math.sign(dx));
  start=null;
},{passive:true});

function recommend(key){
  const mood=Object.hasOwn(moods,key)?key:'short';
  choice('[data-mood]',el=>el.dataset.mood===mood);
  const current=$('[data-mood][aria-current]');
  const strip=current.parentElement;
  const rect=current.getBoundingClientRect();
  if(rect.left<0||rect.right>innerWidth)strip.scrollLeft+=rect.left+(rect.width-innerWidth)/2;
  const items=books.filter(b=>b.tags.includes(mood)&&b.stock);
  $('#suggestions').innerHTML=items.slice(0,4).map(b=>card(b,'./',true)).join('');
  marks();
}
all('[data-mood]').forEach(el=>el.onclick=e=>{
  if(e.ctrlKey||e.metaKey)return;
  e.preventDefault();
  const url=new URL(location.href);
  url.searchParams.set('mood',el.dataset.mood);
  history.replaceState({},'',url);
  recommend(el.dataset.mood);
});
let drawn;
all('[data-random]').forEach(btn=>btn.onclick=()=>{
  const pool=books.filter(b=>b.stock&&b!==drawn);
  drawn=pool[Math.floor(Math.random()*pool.length)];
  $('.draw').innerHTML=`<div class="shuffle" aria-hidden="true">${pool.slice(0,2).map(b=>cover(b,'./',false)).join('')}</div>`+card(drawn,'./',true);
  if(!$('#surprise').open)$('#surprise').showModal();
  marks();
});
function remember(){
  const q=input.value.trim();
  if(q.length>1)store('queries',[q,...list('queries').filter(s=>s!==q)].slice(0,5));
}
function historyButtons(show){
  const host=$('#history'),queries=list('queries');
  host.hidden=!show||!queries.length;
  host.replaceChildren();
  if(host.hidden)return;
  for(const q of queries){
    const button=document.createElement('button');
    button.textContent=q;
    button.onclick=()=>navigate({...state(),q},true,true);
    host.append(button);
  }
  const clear=document.createElement('button');
  clear.textContent='حذف سابقه';
  clear.onclick=()=>{store('queries',[]);host.hidden=true};
  host.append(clear);
}
function render(){
  const p=state(),saved=list('saved');
  const home=!(p.view||p.q||p.shelf||fields.some(k=>p[k]));
  const searching=p.view==='search'||!!p.q;
  if(input.value!==(p.q||''))input.value=p.q||'';
  $('[data-exit]').hidden=!searching;
  $('#discover').hidden=!home;
  document.body.classList.toggle('browsing',!home);
  choice('[data-link]',el=>el.dataset.link===(home?'home':searching?'search':p.view||'all'));
  if(home){
    const index=featured.findIndex(b=>b.slug===p.feature);
    if(index>=0&&index!==active)changeSlide(index);
    else if(index<0&&active)changeSlide(0);
    recommend(p.mood);
    const recent=list('recent').slice(0,4);
    $('#recent').hidden=!recent.length;
    $('#recent .grid').innerHTML=recent.map(id=>card(catalog.get(id))).join('');
  }
  $('#list-title').textContent=shelves[p.shelf]|| (p.view==='saved'?'نشان‌شده‌ها':searching?'جست‌وجو':'همهٔ کتاب‌ها');
  choice('[data-cat]',el=>el.dataset.cat===(p.cat||''));
  const {items,approx}=results(books,p,saved);
  const grid=$('#results .grid');
  grid.replaceChildren(...items.map(b=>cards.get(b.slug)));
  grid.hidden=!items.length;
  $('#count').textContent=(approx?'نزدیک‌ترین نتیجه‌ها · ':'')+fa(items.length)+' کتاب';
  $('[data-reset]').hidden=!fields.some(k=>p[k]);
  $('[data-share]').hidden=!p.shelf;
  historyButtons(searching&&!p.q);
  $('#results .empty').hidden=!!items.length;
  const blank=p.view==='saved'&&!saved.length;
  $('#results .empty h3').textContent=blank?'هنوز کتابی نشان نکردی':'کتابی پیدا نشد';
  $('#results .empty p').textContent=blank?'روی نشانک کنار جلد بزن تا کتاب اینجا بماند.':'عبارت کوتاه‌تری بنویس یا فیلترها را تغییر بده.';
  marks();
}
function search(){
  if(!$('#discover').hidden)navigate({view:'search'},false,true);
  else if(state().view!=='search'&&!state().q)navigate({...state(),view:'search'},false,true);
}
input.onfocus=search;
input.oninput=()=>navigate({...state(),view:'search',q:input.value},true,true);
$('.search').onsubmit=e=>{e.preventDefault();remember();input.blur();render()};
$('.search').onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();$('[data-exit]').click()}};
$('[data-exit]').onclick=()=>{input.blur();navigate({},false,true)};
$('[data-link="search"]').onclick=e=>{e.preventDefault();navigate({view:'search'},false,true);input.focus()};
document.addEventListener('click',e=>{if(e.target.closest('.card a')&&state().q)remember()});
all('[data-cat]').forEach(el=>el.onclick=e=>{
  e.preventDefault();
  navigate({...state(),view:state().view||'all',cat:el.dataset.cat},false,true);
});
$('[data-all]').onclick=()=>navigate({view:'all'},false,true);
function cleared(){
  const p=state();
  fields.forEach(k=>delete p[k]);
  return {...p,view:p.view||'all'};
}
$('[data-reset]').onclick=()=>navigate(cleared(),false,true);
function values(){
  const p={...cleared(),...Object.fromEntries(new FormData(form))};
  for(const k of ['min','max'])p[k]=normalize(p[k]).replace(/\D/g,'');
  return p;
}
function preview(){
  const p=values(),invalid=p.min&&p.max&&Number(p.min)>Number(p.max);
  const submit=form.querySelector('[type=submit]');
  submit.disabled=!!invalid;
  submit.textContent=invalid?'بازهٔ قیمت نادرست است':'نمایش '+fa(results(books,p,list('saved')).items.length)+' کتاب';
}
$('[data-filter]').onclick=()=>{
  const p=state();
  for(const key of fields){
    const el=form.elements.namedItem(key);
    if(el.type==='checkbox')el.checked=!!p[key];
    else el.value=p[key]||'';
  }
  preview();filters.showModal();
};
form.oninput=preview;
$('[data-clear]').onclick=()=>{form.reset();preview()};
form.onsubmit=e=>{e.preventDefault();filters.close();navigate(values(),false,true)};
window.addEventListener('popstate',render);
window.addEventListener('pageshow',e=>{if(e.persisted)render()});
for(const event of ['storage','marks-changed'])window.addEventListener(event,()=>{if(state().view==='saved')render()},true);
render();
if(state().view==='search'&&!state().q)input.focus();
