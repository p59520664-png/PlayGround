const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');
const overlay = document.getElementById('overlay');
const title = document.getElementById('title');
const message = document.getElementById('message');
const start = document.getElementById('start');

let W=0,H=0,dpr=1,playing=false,last=0,time=0,score=0,shake=0;
const keys={left:false,right:false};
const player={x:0,y:0,vx:0,vy:0,r:26,growth:0,jiggle:0};
let drops=[]; let particles=[];

function resize(){
 dpr=Math.min(devicePixelRatio||1,2); W=innerWidth; H=innerHeight;
 canvas.width=W*dpr; canvas.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
 if(!player.x) player.x=W/2;
 player.y=Math.min(H-92, player.y||H-92);
}
addEventListener('resize',resize); resize();

function reset(){
 score=0; player.x=W/2; player.y=H-92; player.vx=0; player.vy=-11; player.growth=0; player.jiggle=0;
 drops=[]; particles=[]; shake=0;
 for(let i=0;i<7;i++) spawnDrop(i);
 scoreEl.textContent='0'; levelEl.textContent='1';
}
function spawnDrop(offset=0){
 const m=55;
 drops.push({x:m+Math.random()*Math.max(1,W-2*m), y:-30-Math.random()*H*.55-Math.max(0,offset)*30, r:12+Math.random()*5, vy:1.6+Math.random()*1.4, spin:Math.random()*6, got:false});
}
function startGame(){ reset(); playing=true; overlay.classList.add('hidden'); last=performance.now(); }
start.onclick=startGame;

addEventListener('keydown',e=>{if(['ArrowLeft','KeyA'].includes(e.code))keys.left=true;if(['ArrowRight','KeyD'].includes(e.code))keys.right=true;if(e.code==='Space'&&playing)player.vy-=3.5; if(e.code==='Enter'&&!playing)startGame();});
addEventListener('keyup',e=>{if(['ArrowLeft','KeyA'].includes(e.code))keys.left=false;if(['ArrowRight','KeyD'].includes(e.code))keys.right=false;});
for(const [id,key] of [['left','left'],['right','right']]){
 const b=document.getElementById(id);
 b.addEventListener('pointerdown',e=>{e.preventDefault();keys[key]=true;b.setPointerCapture(e.pointerId);});
 b.addEventListener('pointerup',()=>keys[key]=false); b.addEventListener('pointercancel',()=>keys[key]=false);
}

function burst(x,y,color='#fff'){ for(let i=0;i<12;i++){const a=Math.random()*Math.PI*2,s=1+Math.random()*5;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,r:2+Math.random()*4,c:color,life:1});}}

function update(dt){
 time+=dt;
 const accel=0.7; if(keys.left)player.vx-=accel;if(keys.right)player.vx+=accel;
 player.vx*=0.91; player.vx=Math.max(-8,Math.min(8,player.vx));
 player.vy+=0.48*dt; player.x+=player.vx*dt; player.y+=player.vy*dt;
 if(player.x<30){player.x=30;player.vx=Math.abs(player.vx)*.55} if(player.x>W-30){player.x=W-30;player.vx=-Math.abs(player.vx)*.55}
 const floor=H-70;
 if(player.y>floor){player.y=floor; player.vy=-11-Math.min(score*.08,5); player.jiggle=1; shake=6; burst(player.x,floor+18,'#ffe48a');}
 player.jiggle=Math.max(0,player.jiggle-.055*dt);

 for(const d of drops){d.y+=d.vy*dt;d.spin+=.04*dt;
  const dx=d.x-player.x,dy=d.y-player.y,dist=Math.hypot(dx,dy); const touch=18+player.r*.55+d.r;
  if(!d.got&&dist<touch){d.got=true;score++;scoreEl.textContent=score;player.growth=Math.min(10,score/12);levelEl.textContent=Math.min(5,1+Math.floor(score/3));player.vy=-13;player.jiggle=1;shake=7;burst(d.x,d.y,'#ffd9eb');if(score>=12){endWin();}}
 }
 drops=drops.filter(d=>d.y<H+60&&!d.got);
 while(drops.length<7)spawnDrop();
 particles.forEach(p=>{p.vy+=.08*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=.025*dt});particles=particles.filter(p=>p.life>0);
 shake*=.82;
}
function endWin(){playing=false;title.textContent='FULL BLOOM!';message.textContent=`You caught ${score} drops. Pip grew bigger, bouncier, and brighter!`;start.textContent='BOUNCE AGAIN';overlay.classList.remove('hidden');}

function roundRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function cloud(x,y,s){ctx.beginPath();ctx.arc(x,y,18*s,0,7);ctx.arc(x+22*s,y-8*s,24*s,0,7);ctx.arc(x+50*s,y,20*s,0,7);ctx.fill();}
function draw(){
 ctx.save();ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
 const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#86dcf5');sky.addColorStop(.68,'#bfeefa');sky.addColorStop(1,'#fff1c8');ctx.fillStyle=sky;ctx.fillRect(-10,-10,W+20,H+20);
 ctx.globalAlpha=.65;ctx.fillStyle='#fff';cloud(W*.12,H*.16,.8);cloud(W*.72,H*.11,1);cloud(W*.52,H*.29,.55);ctx.globalAlpha=1;
 // far hills
 ctx.fillStyle='#83cfa3';ctx.beginPath();ctx.moveTo(0,H-100);ctx.quadraticCurveTo(W*.18,H-180,W*.38,H-105);ctx.quadraticCurveTo(W*.62,H-190,W,H-100);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
 ctx.fillStyle='#66bd91';ctx.beginPath();ctx.moveTo(0,H-65);ctx.quadraticCurveTo(W*.28,H-135,W*.55,H-62);ctx.quadraticCurveTo(W*.8,H-145,W,H-70);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
 // floor
 ctx.fillStyle='#64a979';ctx.fillRect(0,H-60,W,60);ctx.fillStyle='#86cf9d';ctx.fillRect(0,H-60,W,7);

 for(const d of drops){ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.spin);ctx.fillStyle='rgba(255,255,255,.42)';ctx.beginPath();ctx.arc(0,0,d.r+7,0,7);ctx.fill();ctx.fillStyle='#7be2cb';ctx.beginPath();ctx.moveTo(0,-d.r);ctx.bezierCurveTo(d.r,-3,d.r*1.1,d.r*.7,0,d.r);ctx.bezierCurveTo(-d.r,d.r*.7,-d.r,-3,0,-d.r);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-3,-5,3,0,7);ctx.fill();ctx.restore();}

 particles.forEach(p=>{ctx.globalAlpha=p.life;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill();});ctx.globalAlpha=1;
 drawPlayer();ctx.restore();
}
function drawPlayer(){
 const g=player.growth*1.9;const squash=player.jiggle*Math.sin(time*.18)*.07;
 ctx.save();ctx.translate(player.x,player.y);
 ctx.fillStyle='rgba(38,52,90,.14)';ctx.beginPath();ctx.ellipse(0,38,35+g*.3,7,0,0,7);ctx.fill();
 // legs
 ctx.fillStyle='#5b63a8';roundRect(-20,18,15,32,7);roundRect(5,18,15,32,7);
 ctx.fillStyle='#fff';roundRect(-24,43,20,10,5);roundRect(4,43,20,10,5);
 // soft bloom suit/body: comically oversized, fully clothed 3D cartoon proportions
 const bodyGradient=ctx.createRadialGradient(-12,-24,3,0,-5,48+g);
 bodyGradient.addColorStop(0,'#ffc1d3');bodyGradient.addColorStop(.48,'#ff91b1');bodyGradient.addColorStop(1,'#d94e83');
 ctx.fillStyle=bodyGradient;ctx.beginPath();ctx.ellipse(0,-8,42+g*.55,39+g*.25,0,0,7);ctx.fill();
 ctx.fillStyle='#c84778';ctx.beginPath();ctx.ellipse(15+g*.2,3,29+g*.35,23+g*.2,-.18,0,Math.PI*.9);ctx.fill();
 // Large, deliberately silly bust silhouette with depth and highlights
 const bustSize=28+g*1.35;
 for(const side of [-1,1]){
  const cx=side*(18-bustSize*.08);
  const bust=ctx.createRadialGradient(cx-8,-12,2,cx,1,bustSize*.62);
  bust.addColorStop(0,'#ffc5d7');bust.addColorStop(.5,'#ff759f');bust.addColorStop(1,'#d94e83');
  ctx.fillStyle=bust;ctx.beginPath();ctx.ellipse(cx,1,bustSize*.48,bustSize*.57,side*.12,0,7);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.48)';ctx.beginPath();ctx.ellipse(cx-side*7,-13,bustSize*.12,bustSize*.24,-.3,0,7);ctx.fill();
 }
 // dimensional suit seam
 ctx.strokeStyle='rgba(123,46,84,.28)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-2,-32);ctx.quadraticCurveTo(-9,-12,0,18);ctx.stroke();
 // head
 ctx.fillStyle='#ffd4bb';ctx.beginPath();ctx.arc(0,-45,23+g*.15,0,7);ctx.fill();
 ctx.fillStyle='#573d68';ctx.beginPath();ctx.arc(-3,-52,24+g*.15,Math.PI,Math.PI*2);ctx.quadraticCurveTo(18,-42,14,-28);ctx.quadraticCurveTo(2,-38,-18,-30);ctx.quadraticCurveTo(-24,-42,-3,-52);ctx.fill();
 ctx.fillStyle='#26345a';ctx.beginPath();ctx.arc(-7,-43,2,0,7);ctx.arc(7,-43,2,0,7);ctx.fill();
 ctx.strokeStyle='#c46d73';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-38,6,.2*Math.PI,.8*Math.PI);ctx.stroke();
 // cheeks
 ctx.fillStyle='rgba(255,117,159,.45)';ctx.beginPath();ctx.ellipse(-14,-36,5,3,0,0,7);ctx.ellipse(14,-36,5,3,0,0,7);ctx.fill();
 // growth glow
 if(score>0){ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-12,46+g,0,7);ctx.stroke();}
 ctx.restore();
}

requestAnimationFrame(function tick(now){const dt=Math.min(2,(now-last)/16.667||1);last=now;if(playing)update(dt);draw();requestAnimationFrame(tick)});
