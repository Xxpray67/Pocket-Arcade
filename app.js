// Pocket Arcade — главный скрипт: реестр игр, вкладки, профиль, настройки, живой свет
// Палитры: [название, цвет 1, цвет 2]
const PALS={sunset:['Закат','#ff3d6e','#ff9f1c'],ocean:['Океан','#2f6bff','#00d4c8'],lime:['Лайм','#00d36a','#8ee000'],violet:['Фиолет','#8a4dff','#3d9bff'],red:['Красный','#d4001f','#ff2d55']};
function setPal(k){document.documentElement.dataset.pal=k;try{localStorage.setItem('pal',k)}catch(e){}document.querySelectorAll('#pal button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===k))}
let sp='ocean';try{sp=localStorage.getItem('pal')||sp}catch(e){}
if(!PALS[sp])sp='ocean';
Object.keys(PALS).forEach(k=>{const b=document.createElement('button');b.dataset.p=k;b.setAttribute('aria-label',PALS[k][0]);b.style.background='linear-gradient(135deg,'+PALS[k][1]+','+PALS[k][2]+')';b.onclick=()=>setPal(k);document.getElementById('pal').appendChild(b)});
setPal(sp);

// Реестр игр: чтобы добавить игру, добавьте объект сюда
const GAMES=[
 {id:'snake',title:'Змейка',emoji:'🐍',desc:'Ешьте и растите',start:startSnake,hint:'Свайп по полю, кнопки или стрелки и WASD'},
 {id:'flappy',title:'Летящая птица',emoji:'🐦',desc:'Тап, чтобы взлететь',start:startFlappy,pad:false,hint:'Тап по полю, пробел или ↑ — взмах крыльями'},
 {id:'next',title:'Новая игра',emoji:'🎮',desc:'Скоро',soon:true}
];
const $=id=>document.getElementById(id);
const canvas=$('c'),ctx=canvas.getContext('2d');
let stop=null,cur=null;
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function bestGet(id){try{return +localStorage.getItem('best:'+id)||0}catch(e){return 0}}
function bestSet(id,v){try{localStorage.setItem('best:'+id,v)}catch(e){}}

function open(g){cur=g;TABS.forEach(x=>$(x).style.display='none');$('dock').style.display='none';$('view').style.display='block';$('title').textContent=g.title;scrollTo(0,0);run()}
function run(){
  plays();document.querySelector('.pad').style.display=cur.pad===false?'none':'';document.querySelector('#view .hint').textContent=cur.hint||'';if(stop)stop();$('ov').style.display='none';$('score').textContent=0;$('best').textContent=bestGet(cur.id);
  stop=cur.start(canvas,ctx,{
    score:s=>{$('score').textContent=s},
    over:s=>{const b=Math.max(s,bestGet(cur.id));bestSet(cur.id,b);$('best').textContent=b;
      $('res').textContent=s===b&&s>0?'Новый рекорд: '+s:'Счёт: '+s;$('ov').style.display='flex'}
  });
}
$('again').onclick=run;
$('back').onclick=()=>{if(stop)stop();stop=null;go(tab);renderAll()};
addEventListener('keydown',e=>{if(e.key==='Enter'&&$('ov').style.display==='flex')run()});

// ---- Живой свет: курсор, касание и наклон телефона ----
const root=document.documentElement;
let tx=.5,ty=.3,cx=.5,cy=.3,running=false,tiltOn=false;
const clamp=v=>Math.max(0,Math.min(1,v));
function loop(){
  cx+=(tx-cx)*.1;cy+=(ty-cy)*.1;
  root.style.setProperty('--lx',cx.toFixed(3));root.style.setProperty('--ly',cy.toFixed(3));
  if(Math.abs(tx-cx)+Math.abs(ty-cy)>.001)requestAnimationFrame(loop);else running=false;
}
function kick(){if(!running){running=true;requestAnimationFrame(loop)}}
function local(e,clear){
  const el=e.target.closest&&e.target.closest('.glass');if(!el)return;
  if(clear){el.style.removeProperty('--lx');el.style.removeProperty('--ly');return}
  const r=el.getBoundingClientRect();
  el.style.setProperty('--lx',clamp((e.clientX-r.left)/r.width).toFixed(3));
  el.style.setProperty('--ly',clamp((e.clientY-r.top)/r.height).toFixed(3));
}
addEventListener('pointermove',e=>{local(e);if(!tiltOn){tx=clamp(e.clientX/innerWidth);ty=clamp(e.clientY/innerHeight);kick()}});
addEventListener('pointerdown',e=>local(e));
addEventListener('pointerout',e=>{const el=e.target.closest&&e.target.closest('.glass');if(el&&!el.contains(e.relatedTarget)&&!(e.pointerType==='touch'&&el.classList.contains('frame')))local(e,true)});
addEventListener('pointerup',e=>{if(e.pointerType==='touch'&&!(e.target.closest&&e.target.closest('.frame')))setTimeout(()=>local(e,true),300)});
addEventListener('pointercancel',e=>local(e,true));

// ---- Экранные клавиши: подсветка при нажатии (и на настоящей клавиатуре) ----
const norm={w:'ArrowUp',s:'ArrowDown',a:'ArrowLeft',d:'ArrowRight'};
const keyBtn=e=>document.querySelector('.key[data-k="'+(norm[e.key]||e.key)+'"]');
addEventListener('keydown',e=>{const b=keyBtn(e);if(b)b.classList.add('lit')});
addEventListener('keyup',e=>{const b=keyBtn(e);if(b)b.classList.remove('lit')});
document.querySelectorAll('.key').forEach(b=>{
  const k=b.dataset.k;
  b.addEventListener('pointerdown',()=>dispatchEvent(new KeyboardEvent('keydown',{key:k,cancelable:true})));
  ['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,()=>dispatchEvent(new KeyboardEvent('keyup',{key:k}))));
});

// ---- Профиль, избранное, вкладки, настройки ----
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let user=store.get('user',null),favs=store.get('favs',[]),tab='home';
const TABS=['home','games','settings'];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function plays(){store.set('plays',store.get('plays',0)+1)}
function tile(g){
  const c=document.createElement('div');c.className='cell';
  const b=document.createElement('button');b.className='glass tile';b.disabled=!!g.soon;
  b.innerHTML='<span class="em">'+g.emoji+'</span><span><b>'+g.title+'</b><small>'+g.desc+'</small></span>';
  b.onclick=()=>open(g);
  const s=document.createElement('button');s.className='star';s.textContent='★';
  s.setAttribute('aria-label','Избранное: '+g.title);s.setAttribute('aria-pressed',favs.includes(g.id));
  s.onclick=()=>{favs=favs.includes(g.id)?favs.filter(x=>x!==g.id):[...favs,g.id];store.set('favs',favs);renderAll()};
  c.append(b,s);return c;
}
function renderHome(){
  $('hi').textContent=user?'Привет, '+user.name+'!':'Наклоните телефон или водите курсором: свет следует за вами.';
  $('favs').replaceChildren(...favs.map(id=>GAMES.find(g=>g.id===id)).filter(Boolean).map(g=>tile(g)));
  $('favEmpty').style.display=favs.length?'none':'block';
}
function renderGames(){$('all').replaceChildren(...GAMES.map(g=>tile(g)))}
function avatar(){return user.photo?'<img class="av" src="'+esc(user.photo)+'" alt="" referrerpolicy="no-referrer">':'<div class="av">'+esc(user.name[0].toUpperCase())+'</div>'}
function renderProfile(){
  const a=$('acct');
  if(!user){a.innerHTML='<div class="glass flat srow who"><div class="av">?</div><div style="flex:1"><b>Гость</b><small>Войдите, чтобы сохранять рекорды</small></div><button class="glass pill" id="signin">Войти</button></div>';$('signin').onclick=openSheet;return}
  const rec=GAMES.filter(g=>bestGet(g.id)>0).length;
  a.innerHTML='<div class="glass flat srow who">'+avatar()+'<div style="flex:1"><b>'+esc(user.name)+'</b><small>'+esc(user.provider||'Демо')+' · игр: '+store.get('plays',0)+' · рекордов: '+rec+'</small></div><button class="glass pill" id="signout">Выйти</button></div>';
  $('signout').onclick=()=>{user=null;store.set('user',null);renderAll()};
}
function renderAll(){renderHome();renderGames();renderProfile()}
function go(t){
  tab=t;TABS.forEach(x=>$(x).style.display=x===t?'block':'none');
  $('view').style.display='none';$('dock').style.display='flex';$('bar').style.setProperty('--i',TABS.indexOf(t));
  document.querySelectorAll('#bar [data-t]').forEach(b=>b.dataset.t===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  scrollTo(0,0);
}
// Панель вкладок: тап или перетаскивание «линзы» пальцем
(function(){
  const bar=$('bar'),btns=[...bar.querySelectorAll('[data-t]')];
  let drag=null;
  const clampI=v=>Math.max(0,Math.min(2,v));
  const mark=i=>btns.forEach((b,j)=>j===i?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  bar.addEventListener('pointerdown',e=>{drag={x0:e.clientX,moved:false};bar.classList.add('press');bar.setPointerCapture(e.pointerId)});
  bar.addEventListener('pointermove',e=>{
    if(!drag)return;
    if(!drag.moved&&Math.abs(e.clientX-drag.x0)>6){drag.moved=true;bar.classList.add('drag')}
    if(!drag.moved)return;
    const r=bar.getBoundingClientRect(),w=(r.width-12)/3,f=clampI((e.clientX-r.left-6)/w-.5);
    bar.style.setProperty('--i',f.toFixed(3));mark(Math.round(f));
  });
  bar.addEventListener('pointerup',e=>{
    if(!drag)return;const d=drag;drag=null;bar.classList.remove('press','drag');
    const r=bar.getBoundingClientRect(),w=(r.width-12)/3;
    const i=d.moved?Math.round(parseFloat(bar.style.getPropertyValue('--i'))):Math.floor((e.clientX-r.left-6)/w);
    go(TABS[clampI(i)]);
  });
  bar.addEventListener('pointercancel',()=>{if(drag){drag=null;bar.classList.remove('press','drag');go(tab)}});
  btns.forEach(b=>b.onclick=e=>{if(e.detail===0)go(b.dataset.t)});
})();
$('toGames').onclick=()=>go('games');
// Вход (демо): позже заменим на настоящий Google через Firebase
function openSheet(){$('sheet').style.display='flex';$('uname').value='';setTimeout(()=>$('uname').focus(),50)}
function closeSheet(){$('sheet').style.display='none'}
$('ucancel').onclick=closeSheet;
document.querySelectorAll('#sheet [data-p]').forEach(b=>b.onclick=()=>{user={name:($('uname').value.trim()||'Игрок').slice(0,24),provider:'Вход через '+b.dataset.p};store.set('user',user);closeSheet();renderAll()});
$('uok').onclick=()=>{const n=$('uname').value.trim();if(!n){$('uname').focus();$('uname').placeholder='Сначала введите ник';return}user={name:n.slice(0,24),provider:'Локальный профиль'};store.set('user',user);closeSheet();renderAll()};
$('uname').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('uok').click()});
// Настройки
function applyTheme(t){t==='auto'?root.removeAttribute('data-theme'):root.setAttribute('data-theme',t);try{localStorage.setItem('theme',t)}catch(e){}document.querySelectorAll('#seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.th===t))}
document.querySelectorAll('#seg button').forEach(b=>b.onclick=()=>applyTheme(b.dataset.th));
let th='auto';try{th=localStorage.getItem('theme')||'auto'}catch(e){}applyTheme(th);
function applyFx(on){root.dataset.fx=on?'on':'off';$('fx').setAttribute('aria-pressed',on);try{localStorage.setItem('fx',on?'1':'0')}catch(e){}}
let fxOn=true;try{fxOn=localStorage.getItem('fx')!=='0'}catch(e){}applyFx(fxOn);
$('fx').onclick=()=>applyFx($('fx').getAttribute('aria-pressed')!=='true');
let rt;$('reset').onclick=()=>{const r=$('reset');
  if(r.dataset.arm){GAMES.forEach(g=>{try{localStorage.removeItem('best:'+g.id)}catch(e){}});store.set('plays',0);delete r.dataset.arm;r.textContent='Рекорды сброшены';renderAll();return}
  r.dataset.arm=1;r.textContent='Нажмите ещё раз для сброса';clearTimeout(rt);rt=setTimeout(()=>{delete r.dataset.arm;r.textContent='Сбросить рекорды'},3000)};
renderAll();go('home');
