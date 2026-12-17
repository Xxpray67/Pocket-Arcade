// Игра «Летящая птица». Подключается раньше app.js
// ---- Летящая птица ----
function startFlappy(cv,ctx,ui){
  const W=cv.width,H=cv.height,G=.5,JUMP=-7.6,GAP=140,PW=58,SP=2.6,BX=100,R=13;
  let y=H/2,vy=0,pipes=[],score=0,state='ready',last=performance.now(),spawn=40,raf;
  const rr=(x,yy,w,h,r)=>{ctx.beginPath();ctx.roundRect?ctx.roundRect(x,yy,w,h,r):ctx.rect(x,yy,w,h);ctx.fill()};
  function flap(){if(state==='ready')state='play';if(state==='play')vy=JUMP}
  const onKey=e=>{if(e.key===' '||e.key==='ArrowUp'||e.key==='w'){e.preventDefault();flap()}};
  const onDown=e=>{e.preventDefault();flap()};
  function die(){state='dead';ui.over(score)}
  function step(k){
    vy+=G*k;y+=vy*k;spawn-=k;
    if(spawn<=0){spawn=95;{const g=Math.max(96,GAP-Math.floor(score/20)*8);pipes.push({x:W,top:40+Math.random()*(H-g-80),gap:g,passed:false})}}
    pipes.forEach(p=>p.x-=SP*k);pipes=pipes.filter(p=>p.x>-PW);
    for(const p of pipes){
      if(!p.passed&&p.x+PW<BX-R){p.passed=true;score++;ui.score(score)}
      if(BX+R>p.x&&BX-R<p.x+PW&&(y-R<p.top||y+R>p.top+p.gap))return die();
    }
    if(y+R>H||y-R<0)die();
  }
  function draw(now){
    const A=css('--a'),B=css('--b'),M=css('--muted');
    ctx.clearRect(0,0,W,H);
    ctx.shadowColor=B;ctx.shadowBlur=14;ctx.fillStyle=B;
    pipes.forEach(p=>{rr(p.x,-10,PW,p.top+10,10);rr(p.x,p.top+p.gap,PW,H-p.top-p.gap+10,10)});
    ctx.save();ctx.translate(BX,y);ctx.rotate(Math.max(-.4,Math.min(.8,vy*.06)));
    const fl=Math.sin(now/(state==='play'?55:200));
    ctx.shadowColor=A;ctx.shadowBlur=16;ctx.fillStyle='#ffd23f';
    ctx.beginPath();ctx.ellipse(-16,-1,5,3.5,-.5,0,7);ctx.fill();
    ctx.beginPath();ctx.ellipse(0,0,16,14,0,0,7);ctx.fill();
    ctx.shadowBlur=0;ctx.lineWidth=1.5;ctx.strokeStyle='rgba(0,0,0,.5)';ctx.stroke();
    ctx.fillStyle='#fff3c4';ctx.beginPath();ctx.ellipse(3,6,10,6,0,0,7);ctx.fill();
    ctx.fillStyle='#ff8a1f';ctx.beginPath();ctx.ellipse(16,3,6.5,3.3,0,0,7);ctx.fill();
    ctx.fillStyle='#e0661a';ctx.beginPath();ctx.ellipse(15,6.3,5,2.2,0,0,7);ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(7,-5,5.5,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#111';ctx.beginPath();ctx.arc(8.8,-5,2.5,0,7);ctx.fill();
    ctx.fillStyle='#ffe27a';ctx.strokeStyle='#d99a00';ctx.beginPath();ctx.ellipse(-5,2,8,5+fl*2.5,-.15,0,7);ctx.fill();ctx.stroke();
    ctx.restore();ctx.shadowBlur=0;
    
    if(state==='ready'){ctx.fillStyle=M;ctx.font='600 16px system-ui,sans-serif';ctx.textAlign='center';ctx.fillText('Тап или пробел — взмах',W/2,H*.78)}
  }
  function frame(now){
    const k=Math.min((now-last)/16.67,2.5);last=now;
    if(state==='play')step(k);else if(state==='ready')y=H/2+Math.sin(now/200)*6;
    draw(now);if(state!=='dead')raf=requestAnimationFrame(frame);
  }
  addEventListener('keydown',onKey);cv.addEventListener('pointerdown',onDown);
  raf=requestAnimationFrame(frame);
  return()=>{state='dead';cancelAnimationFrame(raf);removeEventListener('keydown',onKey);cv.removeEventListener('pointerdown',onDown)};
}
