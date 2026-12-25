/* Chicken Studio: styl swiateczno-zimowy (snieg, osniezone przyciski, laski cukrowe, czapki, prezenty, darmowe Pro).
   Dziala od 1 grudnia do 6 stycznia; salda i nagrody sa w kurczaki.js. */
(()=>{
if(window.ZIMA)return;window.ZIMA=true;
const svg=(vb,body,extra='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${extra}>${body}</svg>`;
const url=s=>'url("data:image/svg+xml,'+encodeURIComponent(s)+'")';
const SNOW=url(svg('0 0 40 12','<path d="M0 7Q0 2 6 3Q10 0 17 3Q23 0 29 3Q37 1 40 7Q36 9 33 7Q31 12 27 8Q21 7 17 9Q13 12 10 8Q4 7 0 7Z" fill="#fff" stroke="#b9d3ee" stroke-width=".8"/>','preserveAspectRatio="none"'));
/* laska cukrowa: bialy pret w czerwone paski */
const CANE=svg('0 0 40 90','<g fill="none" stroke-linecap="round"><path d="M28 84V26a10 10 0 0 0-20 0v6" stroke="#b9323a" stroke-width="12"/><path d="M28 84V26a10 10 0 0 0-20 0v6" stroke="#fff" stroke-width="9"/><path d="M28 84V26a10 10 0 0 0-20 0v6" stroke="#e23b45" stroke-width="9" stroke-linecap="butt" stroke-dasharray="7 7"/></g>');
const TREE=svg('0 0 80 110','<rect x="34" y="88" width="12" height="18" fill="#8a5a2b"/><path d="M40 8L62 40H52L70 66H58L76 92H4L22 66H10L28 40H18Z" fill="#2f8f4e" stroke="#2b2118" stroke-width="2.5" stroke-linejoin="round"/><path d="M28 40q6 6 12 0t12 0M22 66q9 7 18 0t18 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="33" cy="54" r="4" fill="#e23b45"/><circle cx="50" cy="78" r="4" fill="#f5c518"/><circle cx="28" cy="81" r="4" fill="#4fa3e0"/><circle cx="47" cy="34" r="3.5" fill="#f5c518"/><path d="M40 1l3 7 7 .5-5.5 4.5 2 7-6.5-4-6.5 4 2-7L30 8.500l7-.5Z" fill="#f5c518" stroke="#2b2118" stroke-width="1.5"/>');
const MAN=svg('0 0 80 100','<g fill="#fff" stroke="#2b2118" stroke-width="2.5"><circle cx="40" cy="74" r="23"/><circle cx="40" cy="39" r="16"/></g><path d="M27 51q13 7 27 0l1 7q-14 7-29 0ZM49 56l5 17-8 2-3-17Z" fill="#e23b45" stroke="#2b2118" stroke-width="1.5"/><path d="M28 25h24M32 25V10h16v15" fill="#2b2118" stroke="#2b2118" stroke-width="4"/><circle cx="34" cy="36" r="2.200"/><circle cx="46" cy="36" r="2.200"/><path d="M40 41l13 3-13 3Z" fill="#f08a24"/><circle cx="40" cy="68" r="2.500"/><circle cx="40" cy="80" r="2.500"/>');
/* czapka Mikolaja w ukladzie obrazka kurczaka 64x64 (glowa u gory po lewej) */
const HAT='<g class="zhat"><path d="M9 10Q12-6 24-4Q31-2 31 9L27 6Q25 2 24 10Z" fill="#e23b45" stroke="#2b2118" stroke-width="1.3" stroke-linejoin="round"/><rect x="7" y="8" width="19" height="5" rx="2.500" fill="#fff" stroke="#2b2118" stroke-width="1"/><circle cx="31" cy="10" r="3.500" fill="#fff" stroke="#2b2118" stroke-width="1"/></g>';
const BOX=[['#e23b45','#f5c518'],['#2f8f4e','#fff'],['#4fa3e0','#fff'],['#7b5cf0','#f5c518'],['#f5c518','#e23b45']];
const gift=i=>{const[a,b]=BOX[i%BOX.length];return svg('0 0 64 64',`<g stroke="#2b2118" stroke-width="2.500" stroke-linejoin="round"><g class="zbody"><rect x="10" y="30" width="44" height="30" rx="3" fill="${a}"/><rect x="27" y="30" width="10" height="30" fill="${b}"/></g><g class="zlid"><rect x="6" y="20" width="52" height="12" rx="3" fill="${a}"/><rect x="27" y="20" width="10" height="12" fill="${b}"/><path d="M32 20Q14 16 18 8Q26 4 32 20Q38 4 46 8Q50 16 32 20Z" fill="${b}"/></g></g>`)};

const CSS=`
body.zima.light{--bg:#eaf3fc;--card:#fff;--hov:#e0edfa;--ln:#cfe0f2}
.zima header{border-bottom:0}
.zima header::after{content:'';position:absolute;left:0;right:0;bottom:-6px;height:6px;background:repeating-linear-gradient(115deg,#e23b45 0 12px,#fff 12px 24px)}
.zima .bt:not(#lk):not(#cb){position:relative;overflow:visible}
.zima .bt:not(#lk):not(#cb)::after,.zima #ckp span::after{content:'';position:absolute;left:3px;right:3px;top:-5px;height:11px;background:${SNOW} left top/40px 100% repeat-x;pointer-events:none}
.zima #ckp span{position:relative}
.zima #nav .bt::after{display:none}.zima #nav .bt.on::after,.zima #nav .bt:hover::after{display:block}
.zima .cd{position:relative}.zima .cd::before{content:'';position:absolute;z-index:3;left:0;right:0;top:-2px;height:14px;background:${SNOW} left top/52px 100% repeat-x;pointer-events:none}
.zima input#q{box-shadow:0 -4px 0 -1px #fff,0 0 0 1px #b9d3ee}
.zima main h2,.zima main h1{text-shadow:0 2px 0 #fff}
#zsnow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:25}
#zlights{position:absolute;left:0;right:0;top:74px;height:22px;display:flex;justify-content:space-around;pointer-events:none;z-index:29}
#zlights i{width:9px;height:14px;border-radius:50% 50% 50% 50%/40% 40% 60% 60%;margin-top:3px;animation:zblink 1.600s infinite alternate}
.zdeco{position:fixed;pointer-events:none;z-index:1}.zdeco svg{width:100%;height:auto;display:block}
.zed .zdeco,.zed #zlights{display:none}
#zp{position:relative;z-index:22;display:flex;flex-direction:column;align-items:center;gap:10px;margin:8px auto 18px}
#zp .zpro{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:10px;background:linear-gradient(135deg,#c22b36,#8f1d2a);color:#fff;border:3px solid #fff;border-radius:18px;padding:10px 16px;box-shadow:0 8px 20px #8f1d2a44;font-weight:800;text-align:center}
#zp .zpro .bt{background:#fff;color:#8f1d2a}
#zp .zcount{background:var(--card);border:2px dashed #e23b45;border-radius:14px;padding:6px 14px;font-weight:800;text-align:center}
.zg{position:fixed;z-index:35;width:52px;height:52px;border:0;background:none;padding:0;cursor:pointer;animation:zbob 2.400s ease-in-out infinite;-webkit-tap-highlight-color:transparent}
.zg svg{width:100%;height:100%;overflow:visible;display:block}
.zg:hover svg,.zg:focus-visible svg{animation:zshake .5s infinite}
.zg.open{animation:none;cursor:default}.zg.open svg{animation:none}
.zfx{position:fixed;z-index:95;pointer-events:none;font:900 18px var(--F);white-space:nowrap}
@keyframes zbob{50%{transform:translateY(-5px)}}
@keyframes zshake{25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}}
@keyframes zblink{to{filter:brightness(1.500) drop-shadow(0 0 6px currentColor);opacity:.55}}
@media(max-width:800px){#zlights i:nth-child(2n){display:none}.zdeco{opacity:.9}#ztree,#zman{display:none}.zcane{width:22px!important}}
@media(max-width:800px),(max-height:500px){#zp{flex-direction:row;justify-content:center;align-items:stretch;margin:2px auto 0;gap:6px}#zp .zpro{flex-wrap:nowrap;padding:4px 8px;gap:6px;font-size:12px;line-height:1.3;border-width:2px}#zp .zpro .bt{min-height:34px;padding:4px 10px;font-size:13px}#zp .zcount{font-size:11px;padding:4px 8px;max-width:150px;display:flex;align-items:center}}
body>#zp{position:fixed;z-index:35;left:50%;top:6px;transform:translateX(-50%);margin:0;white-space:nowrap}body>#zp .zpro small{display:inline}body>#zp .zcount{max-width:none;white-space:nowrap}body>#zp .zl{display:none}
@media(prefers-reduced-motion:reduce){.zg,.zg svg,#zlights i{animation:none!important}}`;

const low=matchMedia('(max-height:500px) and (orientation:landscape)');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(tag,a={},html='')=>{const e=document.createElement(tag);if(html)e.innerHTML=html;Object.assign(e,a);return e};

/* wybuch platkow, monetek i gwiazdek + napis z nagroda */
function burst(x,y,r){
  const fly=(node,dx,dy,ms,spin)=>{node.className='zfx';node.style.left=x+'px';node.style.top=y+'px';document.body.append(node);
    node.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:1},{transform:`translate(calc(-50% + ${dx*.7}px),calc(-50% + ${dy-30}px)) scale(1.200) rotate(${spin/2}deg)`,opacity:1,offset:.55},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy+50}px)) scale(.8) rotate(${spin}deg)`,opacity:0}],{duration:ms,easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'}).onfinish=()=>node.remove()};
  for(let i=0;i<(calm?0:26);i++){const a=Math.random()*Math.PI*2,d=40+Math.random()*90,n=el('span');
    if(i%4==0)n.append(CHK.coinEl(24));else if(i%4==1)n.append(CHK.tokenEl(24));else{n.textContent=i%4==2?'❄':'★';n.style.color=i%4==2?'#4fa3e0':'#f5c518'}
    fly(n,Math.cos(a)*d,Math.sin(a)*d,900+Math.random()*500,Math.random()*360-180)}
  const t=el('div',{className:'zfx'},`+${r.coins} monetek<br>+${r.tokens} tokenów`);
  t.style.cssText=`left:${Math.max(90,Math.min(innerWidth-90,x))}px;top:${y}px;text-align:center;color:#8f1d2a;background:#fff;border:3px solid #e23b45;border-radius:14px;padding:6px 14px`;document.body.append(t);
  t.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:0},{transform:'translate(-50%,-130%) scale(1.150)',opacity:1,offset:.2},{transform:'translate(-50%,-140%) scale(1)',opacity:1,offset:.8},{transform:'translate(-50%,-200%)',opacity:0}],{duration:2200,fill:'forwards'}).onfinish=()=>t.remove()}

async function open(b,i){
  if(b.classList.contains('open'))return;const r=CHK.openGift(i);if(!r){b.remove();return}b.classList.add('open');
  /* na ekranie ze skala (zoom na <html>) wspolrzedne trzeba przeliczyc */
  const q=b.getBoundingClientRect(),z=+document.documentElement.style.zoom||1,x=(q.left+q.width/2)/z,y=(q.top+q.height/2)/z;
  if(!calm){await b.animate([{transform:'rotate(0)'},{transform:'rotate(-14deg) scale(1.100)'},{transform:'rotate(14deg) scale(1.150)'},{transform:'rotate(-10deg) scale(1.200)'},{transform:'rotate(0) scale(1.200,.85)'}],{duration:550}).finished}
  b.querySelector('.zlid').animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:'translate(18px,-46px) rotate(55deg)',opacity:0}],{duration:600,easing:'ease-out',fill:'forwards'});
  burst(x,y,r);
  await b.animate([{transform:'scale(1)',opacity:1},{transform:'scale(1.150)',opacity:1,offset:.5},{transform:'scale(0) rotate(25deg)',opacity:0}],{duration:600,delay:450,fill:'forwards'}).finished;
  b.remove();panel()}

/* kryjowki prezentow: inna podstrona dla kazdego, wystaja tylko kawalkiem zza krawedzi ekranu */
const SPOTS=[['gry','right:-22px;top:58%'],['graj','left:-24px;top:44%'],['minecraft','right:-26px;bottom:120px'],['pisanie','left:-20px;bottom:110px'],['sklep','right:-24px;top:34%']];
function hidden(){const h=(location.hash.slice(1)||'home').split('/'),off=document.body.classList.contains('zed')||(h[0]!='minecraft'&&h.length>1);
  SPOTS.forEach(([page,css],i)=>{let b=document.getElementById('zg'+i);const want=!off&&h[0]==page&&!CHK.giftOpened(i);
    if(b&&b.classList.contains('open'))return;if(!want){b?.remove();return}if(b)return;
    b=el('button',{id:'zg'+i,className:'zg',type:'button'},gift(i));b.setAttribute('aria-label','Otwórz ukryty prezent');b.style.cssText=css;b.onclick=()=>open(b,i);document.body.append(b)})}

/* panel na stronie glownej: darmowe Pro i prezenty */
function panel(){const m=document.querySelector('main');if(!m)return;let p=document.getElementById('zp');
  if(document.body.classList.contains('zed')||(location.hash.slice(1)||'home')!='home'){p?.remove();return}
  /* niski ekran (telefon w poziomie): panel w gornym pasku, zeby nie zaslanial rysunku i linkow */
  const host=low.matches?document.body:m;
  const f=CHK.freePro(),found=[...Array(CHK.GIFTS).keys()].filter(i=>CHK.giftOpened(i)).length;
  const state=JSON.stringify([f,found]);if(p&&p.parentNode==host&&p.dataset.s==state)return;
  p?.remove();p=el('div',{id:'zp'});p.dataset.s=state;
  if(f&&!f.taken){const c=el('div',{className:'zpro'},`<span>🎁 ${f.days} dni darmowego Pro<br><small>do odbioru do 1 stycznia</small></span>`);
    const bt=el('button',{className:'bt',type:'button',textContent:'Odbierz'});bt.onclick=()=>{if(CHK.takeFreePro()){const q=bt.getBoundingClientRect(),z=+document.documentElement.style.zoom||1;confetti((q.left+q.width/2)/z,q.top/z);panel()}};c.append(bt);p.append(c)}
  p.append(el('div',{className:'zcount'},found<CHK.GIFTS?`🔎<span class="zl"> Na stronie ukryły się prezenty! Znalezione:</span> ${found}/${CHK.GIFTS}`:'🎄<span class="zl"> Wszystkie prezenty znalezione. Wesołych Świąt!</span>'));
  host.prepend(p)}
function confetti(x,y){if(calm)return;for(let i=0;i<30;i++){const n=el('span',{className:'zfx',textContent:'❄★🎄'.match(/./gu)[i%3]});n.style.cssText=`left:${x}px;top:${y}px;color:${BOX[i%5][0]}`;document.body.append(n);
  const a=Math.random()*Math.PI*2,d=50+Math.random()*120;n.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d+60}px) rotate(${d*3}deg)`,opacity:0}],{duration:1100+Math.random()*500,easing:'ease-out',fill:'forwards'}).onfinish=()=>n.remove()}}

/* czapki na kurczakach z ozdob i z przyciskowej strony glownej */
function hats(){
  document.querySelectorAll('#deco svg image, .zck image, #nav .lgo image').forEach(im=>{if(!/kurczak-|^data:/.test(im.getAttribute('href')||'')||im.parentNode.querySelector('.zhat'))return;
    im.insertAdjacentHTML('afterend',HAT)});
  document.querySelectorAll('#lg').forEach(i=>{const s=el('span',{className:'zck'},svg('0 -8 64 72',`<image href="${i.getAttribute('src')}" width="64" height="64"/>`,i.id=='lg'?'width="40" height="45"':''));i.replaceWith(s)})}

function snow(){if(calm)return;const c=el('canvas',{id:'zsnow'});c.setAttribute('aria-hidden','true');document.body.append(c);const x=c.getContext('2d');let W,H,F=[];
  const size=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight;F=Array.from({length:Math.min(130,W/9|0)},()=>({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*2.600,v:.3+Math.random()*.8,p:Math.random()*7}))};
  size();addEventListener('resize',size);let last=0;
  const tick=t=>{requestAnimationFrame(tick);const k=Math.min(3,(t-last)/16);last=t;x.clearRect(0,0,W,H);x.fillStyle='#fff';x.strokeStyle='#8fb8e0';x.lineWidth=.8;
    for(const f of F){f.y+=f.v*k;f.x+=Math.sin(f.p+=.015*k)*.4;if(f.y>H+4){f.y=-4;f.x=Math.random()*W}x.beginPath();x.arc(f.x,f.y,f.r,0,7);x.fill();x.stroke()}};
  requestAnimationFrame(tick)}

function start(){
  if(!window.CHK||!CHK.xmas())return;
  document.getElementById('zcss')?.remove();document.head.append(el('style',{id:'zcss'},CSS));document.body.classList.add('zima');
  const pg=document.getElementById('pg');if(!pg)return;
  if(window.top===window){
    const l=el('div',{id:'zlights'});l.setAttribute('aria-hidden','true');for(let i=0;i<24;i++){const b=el('i');b.style.cssText=`background:${BOX[i%5][0]};color:${BOX[i%5][0]};animation-delay:${-(i%5)*.3}s`;l.append(b)}document.body.append(l);
    const put=(id,html,css,cls='zdeco')=>{const d=el('div',{id,className:cls},html);d.style.cssText=css;d.setAttribute('aria-hidden','true');document.body.append(d)};
    put('zcane1',CANE,'left:4px;bottom:8px;width:34px;transform:rotate(-12deg)','zdeco zcane');
    put('zcane2',CANE,'right:4px;bottom:8px;width:34px;transform:scaleX(-1) rotate(-12deg)','zdeco zcane');
    put('ztree',TREE,'left:46px;bottom:6px;width:90px');put('zman',MAN,'right:46px;bottom:6px;width:74px');
    snow()}
  const upd=()=>{document.body.classList.toggle('zed',document.body.classList.contains('ed'));hats();if(window.top===window){panel();hidden()}};
  let wait=0;const later=()=>{if(!wait)wait=requestAnimationFrame(()=>{wait=0;upd()})};
  new MutationObserver(later).observe(pg,{childList:true,subtree:true});addEventListener('hashchange',later);addEventListener('resize',later);CHK.onChange(later);upd()}
if(document.readyState=='complete')start();else addEventListener('load',start);
})();
