// Layered landscapes share a horizon and leave space on the right for the copy.
const range=n=>Array.from({length:n},(_,i)=>i);
const tree=(x,y,h)=>`<g transform="translate(${x} ${y}) scale(${h/100})"><path d="M0 0V-97M0-8Q-21-19 0-100Q21-19 0-8" stroke="#092e2c" fill="#092e2c"/><path d="M0-4V-84M0-15L-6-28M0-35L6-47M0-50L-4-60" stroke="#508074" fill="none"/></g>`;
const star=(x,y,r)=>`<path transform="translate(${x} ${y}) scale(${r/10})" d="M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11" fill="#ffdf92"/>`;
const stars=range(78).map(i=>`<circle cx="${(i*131+17)%822}" cy="${(i*i*7+11*i+5)%285}" r="${i%5*.28+.45}" fill="#ffefc6" opacity="${.28+.1*(i%6)}"/>`).join('')+[[48,93,9],[185,42,6],[460,83,12],[509,154,6],[612,54,9],[86,185,5],[380,28,5],[551,248,8],[712,121,5]].map(a=>star(...a)).join('');
const hills=`<path fill="#376b5d" d="M0 174Q143 301 301 253T599 248T970 235V420H0Z"/>
<path fill="#225449" d="M0 282Q103 214 249 304T521 302T932 320V420H0Z"/>
<path fill="#0c3733" d="M0 285Q82 276 220 355Q318 401 508 314T960 360V420H0Z"/>
${[[17,298,124],[41,304,87],[74,312,80],[103,325,146],[125,331,100],[147,344,49],[465,338,68],[484,333,115],[507,321,82],[551,302,47],[574,297,84],[599,292,52]].map(a=>tree(...a)).join('')}
<path d="M0 377Q164 305 358 369T879 354V420H0Z" fill="#17483f"/>
${range(7).map(i=>`<path d="M-50 ${414+i*7}Q50 ${306+i*7} 277 ${364+i*7} T577 ${354+i*7} T929 370" stroke="#eac788" stroke-width="1" opacity=".58" fill="none"/>`).join('')}`;
const scenes=[
`${stars}<g fill="none" stroke="#ffd889"><circle cx="244" cy="180" r="151" opacity=".7"/><circle cx="244" cy="180" r="158" opacity=".3"/></g>
<circle cx="244" cy="180" r="139" fill="url(#sun)"/><path d="M50 155L107 103L122 74M440 156L499 115L568 137L608 103" stroke="#f7d697" opacity=".45" fill="none"/>${[[50,155],[107,103],[122,74],[440,156],[499,115],[568,137],[608,103]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#f3d298"/>`).join('')}${hills}`,
`<circle cx="237" cy="173" r="153" fill="#de6041"/>${range(16).map(i=>`<path d="M270 357L${i*85-400} 0" stroke="#ff9d66" stroke-width="16" opacity=".19"/>`).join('')}
${range(26).map(i=>`<path fill="#321e23" d="M${i*32} 420v-${85+(i*87)%149}h30V420Z"/>`).join('')}
${range(9).map(i=>`<path d="M0 ${330+i*12}L753 ${274+i*16}" stroke="#c45843" opacity=".45"/>`).join('')}
<path d="M20 111Q89 44 156 111Q89 175 20 111" fill="#ffc48b"/><circle cx="88" cy="111" r="30" fill="#351e24"/><circle cx="80" cy="103" r="7" fill="#ffd491"/>`,
`${stars}<circle cx="255" cy="177" r="143" fill="url(#sun)"/>
${range(9).map(i=>`<path d="M${i*80} 420V195q40-98 80 0V420" stroke="#e4b272" stroke-width="7" fill="none"/>`).join('')}${hills}`,
`${stars}<circle cx="223" cy="183" r="135" fill="url(#sun)"/>${range(8).map(i=>`<path transform="translate(0 ${i*20})" d="M0 240Q90 165 195 230T404 230T608 230T825 230V422H0Z" stroke="#90d5d1" stroke-width="1.5" fill="${i%2?'#105467':'#157382'}"/>`).join('')}
${range(8).map(i=>`<circle cx="${445+i*17}" cy="${220-i*19}" r="${4+i%4*2}" stroke="#92d7cc" fill="none"/>`).join('')}`
];
export const landscapes=scenes.map(content=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 420" preserveAspectRatio="none">
<defs><linearGradient id="sun" x2="0" y2="1"><stop stop-color="#ffe2a0"/><stop offset="1" stop-color="#cc8c48"/></linearGradient></defs>
${content}</svg>`);
