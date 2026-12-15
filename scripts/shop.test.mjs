import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {books} from '../static/js/books.js';
import {categories,featured,moods,shelves} from '../static/js/views.js';
import {results} from '../static/js/search.js';

const find=(p,saved=[])=>results(books,p,saved).items.map(b=>b.slug);
test('Persian queries combine words across title, author, publisher and translator',()=>{
  for(const q of ['شازده کوچولو قاضی','قاضي اميركبير شازده','کوچولو‌ قاضی']){
    assert.deepEqual(find({q}),['shazdeh-koochooloo']);
  }
  for(const q of ['۱۹۸۴','1984','١٩٨٤'])assert.deepEqual(find({q}),['1984']);
  assert.deepEqual(find({q:'عادتهای اتمی'}),['adat-haye-atomi']);
  assert.equal(results(books,{q:'دانشورر'},[]).approx,true);
  assert.equal(results(books,{q:'قاضی'},[]).approx,false);
});
test('Categories, stock, price, length and discounts combine',()=>{
  assert.equal(find({stock:1}).length,22);
  assert.deepEqual(find({sale:1,max:400000,sort:'cheap'}),['honar-e-zarif','1984']);
  assert.deepEqual(find({length:'short',cat:'iranian-novel',stock:1}),['boof-e-koor']);
  assert.deepEqual(find({view:'saved',min:300000},['bigane','1984']),['1984']);
  assert.equal(find({q:'شازده',cat:'psychology'}).length,0);
});
test('Recommendations, book details and illustrations are complete',()=>{
  assert.equal(new Set(books.map(b=>b.slug)).size,24);
  for(const b of books){
    assert.ok(b.reason&&categories[b.category]&&b.pages>0);
    assert.ok(!b.old_price||b.old_price>b.price);
    assert.ok(existsSync('static/covers/'+b.cover));
    const page=readFileSync('book/'+b.slug+'/index.html','utf8');
    assert.ok(page.includes(b.reason));
    assert.equal(page.includes('id="buy"'),b.stock>0);
  }
  for(const tag of Object.keys(moods))assert.ok(books.some(b=>b.stock&&b.tags.includes(tag)));
  for(const shelf of Object.keys(shelves))assert.ok(find({shelf}).length);
  featured.forEach((b,i)=>assert.ok(b.stock&&existsSync('static/art/scene-'+i+'.svg')));
});
test('Each static page resolves its relative links and assets',()=>{
  for(const dir of ['', 'cart','checkout','done',...books.map(b=>'book/'+b.slug)]){
    const file=join(dir,'index.html');
    for(const [,url] of readFileSync(file,'utf8').matchAll(/(?:src|href)="([^"]+)"/g)){
      if(/^(https:|#|\?)/.test(url))continue;
      const path=url.split('?')[0];
      assert.ok(existsSync(join(dirname(file),path,path.endsWith('/')?'index.html':'')),file+' → '+path);
    }
  }
});
