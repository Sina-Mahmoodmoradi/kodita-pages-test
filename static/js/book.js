import {catalog,readCart,saveCart,changeQuantity,watchCart,total,toman} from './cart.js';
import {quantity,icon} from './views.js';
import {$,list,store,toast} from './common.js';

const slug=$('[data-book]').dataset.book,book=catalog.get(slug);
store('recent',[slug,...list('recent').filter(s=>s!==slug)].slice(0,4));
$('.enlarge').onclick=()=>$('#zoom').showModal();
if(document.referrer && new URL(document.referrer).origin===location.origin &&
  new URL(document.referrer).pathname===new URL('../../',location.href).pathname){
  $('[data-back]').onclick=e=>{if(!e.metaKey&&!e.ctrlKey&&history.length>1){e.preventDefault();history.back()}};
}

if(book.stock){
  const sheet=$('#basket');
  function render(cart){
    const n=cart.get(slug)||0;
    $('#buy').innerHTML=n?`<button class="btn" data-open>${icon('bag')} در سبد · ${n.toLocaleString('fa-IR')} نسخه</button>`:`<button class="btn" data-change="1">${icon('bag')} افزودن به سبد</button>`;
    if(!n){sheet.close();return}
    const focused=document.activeElement?.dataset.change;
    $('#adjust').innerHTML=quantity(book,n);
    $('[data-limit]').hidden=n<book.stock;
    $('#basket .total strong').textContent=toman(total(cart));
    if(sheet.open&&focused)($('#adjust [data-change="'+focused+'"]:enabled')||$('#adjust [data-change="-1"]')).focus();
  }
  function fly(){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const rect=$('.portrait img').getBoundingClientRect(),to=$('.tools .bag').getBoundingClientRect();
    const el=$('.portrait img').cloneNode();
    el.className='fly';
    el.style.left=rect.left+rect.width/2-36+'px';
    el.style.top=Math.max(50,rect.top+rect.height/2-52)+'px';
    document.body.append(el);
    const from=el.getBoundingClientRect();
    el.animate([{transform:'scale(1.3) rotate(-8deg)'},{transform:`translate(${to.left+to.width/2-from.left-36}px,${to.top+to.height/2-from.top-52}px) scale(.14) rotate(14deg)`,opacity:.45}],{duration:420,easing:'ease-in'}).onfinish=()=>el.remove();
  }
  document.addEventListener('click',event=>{
    if(event.target.closest('[data-open]')){sheet.showModal();return}
    const btn=event.target.closest('[data-change]');
    if(!btn)return;
    const cart=readCart();
    changeQuantity(cart,slug,Number(btn.dataset.change));
    if(!saveCart(cart)){
      if(sheet.open)sheet.close();
      toast('ذخیرهٔ سبد در این مرورگر ممکن نشد.');
      return;
    }
    const adding=!sheet.open;
    render(cart);
    if(adding){
      fly();
      setTimeout(()=>{if(!sheet.open&&readCart().has(slug)&&!$('#zoom').open)sheet.showModal()},matchMedia('(prefers-reduced-motion: reduce)').matches?0:430);
    }
  });
  render(readCart());
  watchCart(render);
}
