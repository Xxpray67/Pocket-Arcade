// Игра «Змейка». Подключается раньше app.js
// ---- Змейка ----
function startSnake(cv,ctx,ui){
  const N=20,S=cv.width/N;
  let snake=[{x:10,y:10},{x:9,y:10},{x:8,y:10}],dir={x:1,y:0},next=dir,score=0,food,ripple=null,raf,over=false;
  const place=()=>{do{food={x:Math.floor(Math.random()*N),y:Math.floor(Math.random()*N)}}while(snake.some(p=>p.x===food.x&&p.y===food.y))};
  place();
  function turn(x,y){if(x!==-dir.x||y!==-dir.y)next={x,y}} // нельзя развернуться на 180°
  function draw(){
    const A=css('--a'),B=css('--b'),M=css('--muted'),now=Date.now();
    ctx.clearRect(0,0,cv.width,cv.height);ctx.shadowBlur=0;
    ctx.fillStyle=M;ctx.globalAlpha=.22;
    for(let i=0;i<N;i++)for(let j=0;j<N;j++){ctx.fillRect(i*S+S/2-1,j*S+S/2-1,2,2)}
    ctx.globalAlpha=1;
    const afx=food.x*S+S/2,afy=food.y*S+S/2,sc=1+Math.sin(now/180)*.05;
    ctx.save();ctx.translate(afx,afy+1);ctx.scale(sc,sc);
    ctx.shadowColor='#ff3b3b';ctx.shadowBlur=14;ctx.fillStyle='#ff3040';
    ctx.beginPath();ctx.moveTo(0,-4);ctx.bezierCurveTo(4,-9,10,-5,9,2);ctx.bezierCurveTo(8,9,3,10,0,8);
    ctx.bezierCurveTo(-3,10,-8,9,-9,2);ctx.bezierCurveTo(-10,-5,-4,-9,0,-4);ctx.fill();
    ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.ellipse(-4.5,-1,1.8,3,.3,0,7);ctx.fill();
    ctx.strokeStyle='#7a4a1f';ctx.lineWidth=2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,-4);ctx.quadraticCurveTo(0,-7,2,-9);ctx.stroke();
    ctx.fillStyle='#3ddc6e';ctx.beginPath();ctx.ellipse(5,-8,4.5,2,-.5,0,7);ctx.fill();
    ctx.restore();
    ctx.shadowColor=B;ctx.shadowBlur=12;
    for(let i=snake.length-1;i>=1;i--){
      const p=snake[i],sz=i===snake.length-1?S-9:S-5,x=p.x*S+(S-sz)/2,y=p.y*S+(S-sz)/2;
      ctx.globalAlpha=Math.max(.55,1-i/snake.length*.4);ctx.fillStyle=B;
      ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,sz,sz,6):ctx.rect(x,y,sz,sz);ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.3)';ctx.beginPath();ctx.arc(p.x*S+S/2,p.y*S+S/2,2,0,7);ctx.fill();
    }
    ctx.globalAlpha=1;
    const hd=snake[0],hx=hd.x*S+S/2,hy=hd.y*S+S/2,fx=dir.x,fy=dir.y,px=-dir.y,py=dir.x;
    if(Math.floor(now/220)%2===0){
      const tx=hx+fx*S/2,ty=hy+fy*S/2,ex=tx+fx*7,ey=ty+fy*7;
      ctx.shadowBlur=0;ctx.strokeStyle='#ff3040';ctx.lineWidth=2;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(ex,ey);ctx.moveTo(ex,ey);ctx.lineTo(ex+fx*3+px*3,ey+fy*3+py*3);ctx.moveTo(ex,ey);ctx.lineTo(ex+fx*3-px*3,ey+fy*3-py*3);ctx.stroke();
    }
    ctx.shadowColor=B;ctx.shadowBlur=14;ctx.fillStyle=B;
    ctx.beginPath();ctx.roundRect?ctx.roundRect(hd.x*S+.5,hd.y*S+.5,S-1,S-1,9):ctx.rect(hd.x*S+.5,hd.y*S+.5,S-1,S-1);ctx.fill();
    ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,.3)';ctx.fill();
    [1,-1].forEach(sd=>{const ex=hx+fx*3+px*sd*5,ey=hy+fy*3+py*sd*5;
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ex,ey,3.4,0,7);ctx.fill();
      ctx.fillStyle='#111';ctx.beginPath();ctx.arc(ex+fx*1.2,ey+fy*1.2,1.7,0,7);ctx.fill()});
    if(ripple){const k=(now-ripple.t)/400;if(k>=1)ripple=null;else{ctx.shadowBlur=0;ctx.strokeStyle=A;ctx.globalAlpha=1-k;ctx.lineWidth=2;ctx.beginPath();ctx.arc(ripple.x,ripple.y,S/2+k*S*1.5,0,7);ctx.stroke();ctx.globalAlpha=1}}
    ctx.shadowBlur=0;
  }
  function frame(){draw();if(!over||ripple)raf=requestAnimationFrame(frame)}
  function tick(){
    dir=next;const h={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
    if(h.x<0||h.y<0||h.x>=N||h.y>=N||snake.some(p=>p.x===h.x&&p.y===h.y)){over=true;clearInterval(t);ui.over(score);return}
    snake.unshift(h);
    if(h.x===food.x&&h.y===food.y){score++;ui.score(score);ripple={x:food.x*S+S/2,y:food.y*S+S/2,t:Date.now()};place()}else snake.pop();
  }
  const keys={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
  const onKey=e=>{const k=keys[e.key];if(k){e.preventDefault();turn(k[0],k[1])}};
  let sx,sy;
  const ts=e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY};
  const tm=e=>{
    if(sx==null)return;const dx=e.touches[0].clientX-sx,dy=e.touches[0].clientY-sy;
    if(Math.abs(dx)<20&&Math.abs(dy)<20)return;
    Math.abs(dx)>Math.abs(dy)?turn(dx>0?1:-1,0):turn(0,dy>0?1:-1);
    sx=e.touches[0].clientX;sy=e.touches[0].clientY;
  };
  addEventListener('keydown',onKey);cv.addEventListener('touchstart',ts,{passive:true});cv.addEventListener('touchmove',tm,{passive:true});
  let t;const delay=()=>Math.max(85,190-score*4);
  const loop=()=>{tick();if(!over)t=setTimeout(loop,delay())};
  t=setTimeout(loop,delay());frame();
  return()=>{clearInterval(t);cancelAnimationFrame(raf);over=true;removeEventListener('keydown',onKey);cv.removeEventListener('touchstart',ts);cv.removeEventListener('touchmove',tm)};
}
