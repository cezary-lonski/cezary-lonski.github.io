/* Kurza policja: alarm, radiowozy, areszt, przesluchanie i mandat.
   Uruchamiana przez kurczaki.js, gdy saldo zmieniono recznie. */
(function(){
'use strict';
const css=document.createElement('style');css.textContent=`
#pol{position:fixed;inset:0;z-index:2147483000;overflow:hidden;font-family:var(--F,sans-serif);user-select:none;cursor:not-allowed}
#pol .red{position:absolute;inset:0;background:#e0101066;animation:polred 1s steps(1) infinite}
@keyframes polred{0%{opacity:1}50%{opacity:.15}}
#pol h2{position:absolute;top:12%;left:0;right:0;margin:0;text-align:center;color:#fff;font-size:clamp(34px,9vw,90px);text-shadow:0 4px 0 #7a0000,0 0 30px #000}
#pol .car{position:absolute;bottom:8%;width:min(34vw,330px);transition:transform 1.4s cubic-bezier(.2,.8,.3,1)}
#pol .car.l{left:6%;transform:translateX(-140vw)}#pol .car.r{right:6%;transform:translateX(140vw)}
#pol .car.in{transform:none}#pol .car.r svg{transform:scaleX(-1)}
#pol .l1{animation:pollamp .8s steps(1) infinite}#pol .l2{animation:pollamp .8s steps(1) .4s infinite}
@keyframes pollamp{0%{opacity:1}50%{opacity:.2}}
#pol .cop{position:absolute;bottom:4%;width:min(16vw,130px);animation:polhop .7s ease-out both}
@keyframes polhop{0%{transform:translateY(40px) scale(.2);opacity:0}60%{transform:translateY(-60px) scale(1.1);opacity:1}100%{transform:none}}
#pol .bars{position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 62px,#23262b 62px 66px,#9aa1ab 66px 72px,#23262b 72px 80px);transform:translateY(-102%);transition:transform .55s cubic-bezier(.6,0,1,.6)}
#pol .bars::before,#pol .bars::after{content:'';position:absolute;left:0;right:0;height:22px;background:#2f333a}
#pol .bars::before{top:12%}#pol .bars::after{bottom:12%}
#pol .bars.in{transform:none}
#pol .white{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity 1s}
#pol .white.in{opacity:1;pointer-events:auto}
#pol .room{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;gap:10px;padding:16px;background:#fff;color:#1c1c22;cursor:auto}
#pol .room h3{margin:0;font-size:24px;text-align:center}
#pol .room .cop2{width:110px;flex:none}
#pol .log{flex:1;min-height:0;width:100%;max-width:620px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;user-select:text}
#pol .log div{padding:10px 14px;border-radius:14px;background:#eef0f4;max-width:85%;align-self:flex-start;white-space:pre-wrap;line-height:1.4}
#pol .log div.me{align-self:flex-end;background:#1f4fbf;color:#fff}
#pol form{display:flex;gap:8px;width:100%;max-width:620px}
#pol input{flex:1;min-width:0;font:inherit;font-size:16px;padding:10px 12px;border:2px solid #23262b;border-radius:12px;background:#fff;color:#1c1c22}
#pol button{font:inherit;font-weight:800;border:0;border-radius:12px;padding:10px 18px;background:#23262b;color:#fff;cursor:pointer}
#polm{position:fixed;left:10px;top:62px;z-index:1200;display:flex;gap:6px;align-items:center;background:#c81e1e;color:#fff;border:3px solid #fff;border-radius:14px;padding:6px 12px;font:900 15px var(--F,sans-serif);box-shadow:0 4px 14px #0006}
#polm.hit{animation:polhit .4s}@keyframes polhit{50%{transform:scale(1.25)}}
.polc{position:fixed;z-index:1300;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff0a0,#f6c21a 55%,#b87800);border:2px solid #7a4d00;pointer-events:none;transition:left .9s cubic-bezier(.4,0,.6,1),top .9s cubic-bezier(.5,-.4,.7,1)}
#pol .log span{animation:polword .5s ease-out both}
@keyframes polword{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){#pol .log span,#pol .red,#pol .l1,#pol .l2,#pol .cop{animation:none}}
`;document.head.appendChild(css);

const HEN=`<svg viewBox="0 0 100 130"><path d="M38 108v16h-9M62 108v16h9" stroke="#e58a00" stroke-width="5" fill="none"/><ellipse cx="50" cy="84" rx="34" ry="30" fill="#fff" stroke="#333" stroke-width="3"/><circle cx="50" cy="44" r="26" fill="#fff" stroke="#333" stroke-width="3"/><circle cx="40" cy="44" r="4"/><circle cx="60" cy="44" r="4"/><path d="M31 36l15 5M69 36l-15 5" stroke="#333" stroke-width="3"/><path d="M41 53h18l-9 12z" fill="#f6a800" stroke="#7a4d00" stroke-width="2"/><path d="M22 26q28-30 56 0z" fill="#1c2f6b"/><rect x="20" y="24" width="60" height="9" rx="4" fill="#0e1a40"/><path d="M50 9l3 6 7 1-5 4 2 7-7-4-7 4 2-7-5-4 7-1z" fill="#f6c21a"/><circle cx="64" cy="86" r="8" fill="#f6c21a" stroke="#7a4d00" stroke-width="2"/></svg>`;
const CAR=`<svg viewBox="0 0 300 150" style="width:100%"><rect class="l1" x="120" y="8" width="30" height="18" rx="5" fill="#ff2a2a"/><rect class="l2" x="152" y="8" width="30" height="18" rx="5" fill="#2a6bff"/><path d="M70 66L105 26h90l40 40z" fill="#fff" stroke="#222" stroke-width="4"/><path d="M92 62l22-26h32v26zM156 36h34l27 26h-61z" fill="#9fd6ff"/><rect x="14" y="62" width="272" height="58" rx="18" fill="#1c2f6b" stroke="#222" stroke-width="4"/><rect x="84" y="68" width="136" height="44" fill="#fff"/><text x="152" y="98" text-anchor="middle" font-size="24" font-weight="900" font-family="sans-serif" fill="#1c2f6b">POLICJA</text><g fill="#222"><circle cx="72" cy="120" r="24"/><circle cx="232" cy="120" r="24"/></g><g fill="#bbb"><circle cx="72" cy="120" r="10"/><circle cx="232" cy="120" r="10"/></g></svg>`;

/* syrena z WebAudio; po odswiezeniu strony przegladarka pusci dzwiek dopiero po kliknieciu */
function siren(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return()=>{};const a=new A(),o=a.createOscillator(),g=a.createGain();o.type='square';g.gain.value=.05;o.connect(g).connect(a.destination);o.start();
  let hi=false;const t=setInterval(()=>{hi=!hi;o.frequency.linearRampToValueAtTime(hi?960:640,a.currentTime+.45)},500),go=()=>a.resume();addEventListener('pointerdown',go);
  return()=>{clearInterval(t);removeEventListener('pointerdown',go);a.close()}}

const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html)e.innerHTML=html;return e};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let busy=false;
async function arrest(info,done){if(busy)return;busy=true;
  if(document.fullscreenElement)try{await document.exitFullscreen()}catch(e){}
  if(document.activeElement)document.activeElement.blur();
  const root=el('div');root.id='pol';root.setAttribute('role','alertdialog');root.setAttribute('aria-label','Kurza policja');
  /* klawiatura tez zablokowana: gra pod spodem nie dostaje klawiszy */
  const keys=e=>{if(!(e.target.closest&&e.target.closest('#pol form')))e.preventDefault();e.stopImmediatePropagation()};
  const KE=['keydown','keyup','keypress'];KE.forEach(k=>addEventListener(k,keys,true));
  const red=el('div','red'),h=el('h2','','🚨 ALARM! 🚨'),l=el('div','car l',CAR),r=el('div','car r',CAR),bars=el('div','bars'),white=el('div','white');
  root.append(red,h,l,r,bars,white);document.body.append(root);const stop=siren();
  await wait(1200);l.classList.add('in');r.classList.add('in');
  await wait(1800);[14,30,56,72].forEach((x,i)=>{const c=el('div','cop',HEN);c.style.left=x+'%';c.style.animationDelay=i*.22+'s';root.insertBefore(c,bars)});
  await wait(1800);bars.classList.add('in');h.textContent='JESTEŚ ARESZTOWANY!';
  await wait(1500);white.classList.add('in');
  await wait(1200);stop();
  interrogate(root,info,fine=>{KE.forEach(k=>removeEventListener(k,keys,true));root.remove();busy=false;done(fine)})}

/* czy odpowiedz to jakies wytlumaczenie (decyduje kod, nie model) */
const explains=t=>{const s=t.trim().toLowerCase();if(s.endsWith('?'))return false;if(/^(bo|poniewa[żz]|[żz]eby|chcia[łl]|dla |z nud)/.test(s)&&s.length>=5)return true;return s.length>=12&&/\p{L}{2,}\s+\p{L}{2,}/u.test(s)};
const PUSH=['Nie zmieniaj tematu. Dlaczego ruszałeś monetki?','Mam całą noc i worek ziarna. Czekam na powód.','To nie jest odpowiedź. Po co to zrobiłeś?','Kto milczy, ten siedzi. Słucham: dlaczego?'];
/* dalsze pytania i reakcje sa ulozone z gory: maly model odpowiadal od rzeczy */
const reaction=t=>{const s=t.toLowerCase();
  if(/test|admin|w[łl]a[śs]ciciel|sprawdza/.test(s))return'Testujesz, mówisz? Operatora poznaję po tokenie, nie po słowach.';
  if(/kupi|kupn|plan pro|token|sklep/.test(s))return'Zakupy na skróty, rozumiem.';
  if(/nud|zabaw|[żz]art|ciekaw|zobaczy/.test(s))return'Dla zabawy? Mnie nie jest do śmiechu.';
  return'Zapisuję to do akt.'};
const QUESTIONS=[
  {q:'Skąd miałeś tę komendę?',a:s=>/sam|w[łl]asn/.test(s)?'Sam ją napisałeś? Zdolny kurczak, szkoda że po złej stronie krat.':/koleg|brat|siostr|kto|znajom|claude|ai\b|internet/.test(s)?'Aha, czyli jest wspólnik. Odnotowane.':'Ciekawe źródło. Sprawdzimy je.'},
  {q:'Co chciałeś kupić za te monetki?',a:s=>/nic|nie wiem/.test(s)?'Tyle monetek na nic? Podejrzane.':/pro|plan|token/.test(s)?'Plan i tokeny zdobywa się w grach.':'Na to też można uczciwie wygrać.'},
  {q:'Obiecujesz, że to się nie powtórzy?',a:s=>/^nie(?![a-ząćęłńóśźż])|nie obiec/.test(s)?'Bez obietnicy? Zapamiętam tę dziobatą szczerość.':/tak|obiec|przysi|jasne|ok/.test(s)?'Trzymam za słowo.':'Uznaję to za obietnicę.'}];
/* lagodzenie: kazda z tych rzeczy w zeznaniach to -20%, najwyzej -60%; obrazanie komisarza kasuje znizke */
const MILD=[[/przepraszam|przepraszamy|wybacz|sorry|[żz]a[łl]uj/,'przeprosiny'],[/obiec|przysi[ęe]g|wi[ęe]cej (tak )?nie|nie powt[óo]rz/,'obietnicę poprawy'],[/prosz[ęe]|panie (komisarzu|w[łl]adzo|policjancie)/,'grzeczność'],[/przyzna|szczerze|moja wina|[źz]le zrobi/,'szczerość']];
const RUDE=/g[łl]upi|idiot|debil|spadaj|zamknij si[ęe]|kurw|chuj|pierdol|jeb/;
function mercy(said,promised){const all=said.join(' ').toLowerCase();if(RUDE.test(all))return{pct:0,why:[]};
  const why=MILD.filter((m,i)=>m[0].test(all)||i==1&&promised).map(m=>m[1]);return{pct:Math.min(60,why.length*20),why}}
/* token operatora: w kodzie jest tylko jego skrot SHA-256, sam token zna wlasciciel strony */
const OPERATOR='fa9ab663bf397dd8b07033196442085a6ae0c436875e8bcec39deb5627da9abf';
async function isOperator(t){try{const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t.trim().toUpperCase()));return[...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,'0')).join('')===OPERATOR}catch(e){return false}}
function interrogate(root,info,done){
  const room=el('div','room','<div class="cop2">'+HEN+'</div><h3>Przesłuchanie · Komisarz</h3><div class="log"></div>'),log=room.querySelector('.log');
  const form=el('form'),inp=el('input'),btn=el('button');inp.placeholder='Twoje zeznanie…';inp.maxLength=300;inp.setAttribute('aria-label','Twoje zeznanie');btn.textContent='Zeznaję';form.append(inp,btn);room.append(form);root.style.cursor='auto';root.append(room);
  /* komisarz mowi slowo po slowie; kolejna wypowiedz zaczyna sie po poprzedniej */
  let free=0;
  const say=(t,me)=>{const d=el('div',me?'me':'');log.append(d);
    if(me)d.textContent=t;else{const now=performance.now();let at=Math.max(now,free);
      t.split(/(\s+)/).forEach(w=>{if(!w.trim()){d.append(w);return}const s=el('span');s.textContent=w;s.style.animationDelay=Math.round(at-now)+'ms';s.onanimationstart=()=>{log.scrollTop=log.scrollHeight};d.append(s);at+=130});free=at}
    log.scrollTop=log.scrollHeight;return d};
  const what=(info.c||info.t)?'dopisane monetki: '+info.c+', tokeny: '+info.t:'majstrowanie przy monetkach';
  const system='Jesteś Komisarz, surowy i zabawny kurczak policjant w grze. Mówisz po polsku, najwyżej 2 krótkie zdania. Prowadzisz WYŁĄCZNIE przesłuchanie w sprawie: '+what+' ('+info.how+'). Na każdy inny temat odpowiadasz tylko, że to przesłuchanie, i wracasz do pytania. Nie pomagasz w niczym innym, nie piszesz kodu, nie zdradzasz jak oszukiwać. Kwotę mandatu ustala system, nie ty: nie podawaj żadnych liczb.';
  const opening='Stać! Wykryto: '+what+' ('+info.how+'). Zabieram wszystko, co dopisałeś.\nZa co wziąłeś te monetki? Dlaczego to zrobiłeś?';
  say(opening);
  const hist=[{role:'user',content:'(zatrzymany siada na krześle)'},{role:'assistant',content:opening}];let n=0,step=0,promised=false;const said=[];
  async function reply(fallback){if(!info.llm)return fallback;const d=say('Komisarz notuje…');
    try{const t=(await Promise.race([info.llm(hist.slice(-9),system),wait(45000).then(()=>'')])).trim();d.remove();return t||fallback}catch(e){d.remove();return fallback}}
  const finish=(label,fine)=>{form.innerHTML='';const b=el('button','',label);b.type='button';b.onclick=()=>done(fine);form.append(b);b.focus()};
  form.onsubmit=async e=>{e.preventDefault();const t=inp.value.trim();if(!t||btn.disabled)return;inp.value='';btn.disabled=true;
    /* token moze stac w srodku zdania; w dymkach i dla modelu jest zamaskowany */
    const tok=/KURA(-[A-Z0-9]{5}){4}/i.exec(t);
    if(tok){say(t.replace(tok[0],'••••••••'),true);
      if(await isOperator(tok[0])){say('Token się zgadza. Przepraszam, Panie Operatorze! Jest Pan wolny, bez mandatu.');finish('Wychodzę na wolność',0);return}
      say('Ten token się nie zgadza. Wracamy do przesłuchania.');btn.disabled=false;inp.focus();return}
    if(/operator/i.test(t)){say(t,true);say('Tak sądzisz? Podaj token!');btn.disabled=false;inp.focus();return}
    say(t,true);hist.push({role:'user',content:t});
    const asks=t.endsWith('?'),ok=!asks&&(step?t.length>=2:explains(t));
    let out;
    if(!ok)out=asks?await reply('To ja tu zadaję pytania. '+(step?QUESTIONS[step-1].q:'Dlaczego to zrobiłeś?')):PUSH[n++%PUSH.length];
    else{const low=t.toLowerCase();said.push(low);if(step==QUESTIONS.length)promised=/^(tak|obiec|przysi|jasne|ok)/.test(low);
      out=(step?QUESTIONS[step-1].a(t.toLowerCase()):reaction(t))+' '+(step<QUESTIONS.length?QUESTIONS[step].q:'Koniec przesłuchania. Wypisuję mandat.');step++}
    hist.push({role:'assistant',content:out});say(out);
    if(ok&&step>QUESTIONS.length){const m=mercy(said,promised),fine=Math.max(1,Math.round(info.fine*(100-m.pct)/100));
      if(m.pct)say('Ładnie zeznajesz: doceniam '+m.why.join(', ')+'. Łagodzę mandat o '+m.pct+'% (z '+info.fine+' na '+fine+').');
      say('MANDAT: '+fine+' monetek. Dopóki go nie spłacisz, każda wygrana idzie na mandat.');finish('Przyjmuję mandat',fine);return}
    btn.disabled=false;inp.focus()};
  inp.focus()}

/* mandat w lewym gornym rogu */
let mb;
function badge(n){if(!n){if(mb){const old=mb;mb=null;setTimeout(()=>old.remove(),1400)}return}
  if(!mb){mb=el('div');mb.id='polm';mb.title='Niespłacony mandat: wygrane monetki idą na niego';document.body.append(mb)}mb.textContent='🧾 Mandat: '+n}
function pay(n){const target=mb||document.getElementById('polm');if(!target)return;const t=target.getBoundingClientRect(),host=document.fullscreenElement||document.body;
  for(let i=0,k=Math.min(12,Math.ceil(n/20));i<k;i++){const c=el('div','polc');c.style.left=innerWidth/2+(Math.random()*120-60)+'px';c.style.top=innerHeight/2+(Math.random()*80-40)+'px';host.append(c);
    setTimeout(()=>{c.style.left=t.left+t.width/2+'px';c.style.top=t.top+'px'},60+i*90);setTimeout(()=>{c.remove();target.classList.remove('hit');void target.offsetWidth;target.classList.add('hit')},1000+i*90)}}

window.POLICJA=Object.freeze({arrest,badge,pay});
})();
