(() => {
  'use strict';
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const W = 960, H = 540, WORLD_END = 6420, EARTH_END = 2040, MOON_START = 4390;
  const stageEl = document.getElementById('stage'), distanceEl = document.getElementById('distance'), starsEl = document.getElementById('stars'), progressEl = document.getElementById('progress');
  const overlay = document.getElementById('overlay'), titleEl = document.getElementById('overlayTitle'), textEl = document.getElementById('overlayText'), eyebrowEl = document.getElementById('overlayEyebrow'), stickerEl = document.getElementById('sticker'), button = document.getElementById('startButton'), footerEl = document.getElementById('footerNote');
  const keys = {left:false,right:false,jump:false};
  const player = {x:90,y:390,w:68,h:42,vx:0,vy:0,onGround:false,face:1};
  let camera=0, state='title', stars=0, frame=0, lastTime=0, jumpQueued=false;
  const platforms = [
    {x:1940,y:421,w:170,type:'cloud'}, {x:2110,y:382,w:235,type:'cloud'}, {x:2370,y:341,w:210,type:'cloud'},
    {x:2600,y:382,w:215,type:'cloud'}, {x:2838,y:333,w:218,type:'cloud'}, {x:3075,y:292,w:210,type:'cloud'},
    {x:3308,y:345,w:220,type:'cloud'}, {x:3552,y:300,w:230,type:'cloud'}, {x:3806,y:348,w:220,type:'cloud'},
    {x:4050,y:390,w:235,type:'cloud'}, {x:4262,y:418,w:190,type:'moon'}
  ];
  const groundSpans=[{x:0,w:2020,y:440,type:'earth'},{x:4380,w:2200,y:420,type:'moon'}];
  const enemies = [
    makeEnemy(470,'MAZDA','#f4514a',0),makeEnemy(900,'TOYOTA','#f0a52e',1),makeEnemy(1370,'HONDA','#e9eef2',2),makeEnemy(1740,'NISSAN','#419ddb',0),
    makeEnemy(2230,'MAZDA','#d94044',1),makeEnemy(2700,'TOYOTA','#f3ab31',2),makeEnemy(3170,'HONDA','#ecf1f5',0),makeEnemy(3650,'NISSAN','#428dd2',1),makeEnemy(4135,'MAZDA','#dc4947',2),
    makeEnemy(4680,'TOYOTA','#f1ad32',0),makeEnemy(5160,'HONDA','#edf1f0',1),makeEnemy(5650,'NISSAN','#428ad0',2),makeEnemy(6120,'MAZDA','#e14743',0)
  ];
  function makeEnemy(x,brand,color,patrol){return {x,y:0,w:65,h:37,brand,color,home:x,range:patrol===0?36:patrol===1?52:28,phase:Math.random()*6.28,dir:1};}
  const obstacles=[{x:720,y:0,type:'cone'},{x:1195,y:0,type:'barrel'},{x:1570,y:0,type:'cone'},{x:1835,y:0,type:'sign'},{x:5000,y:0,type:'rock'},{x:5460,y:0,type:'rock'},{x:5940,y:0,type:'rock'}];
  const starItems=[{x:640,y:354},{x:1085,y:342},{x:1515,y:342},{x:2260,y:300},{x:2745,y:300},{x:3205,y:250},{x:3690,y:255},{x:4165,y:340},{x:4800,y:342},{x:5350,y:337},{x:5855,y:337}];
  const collected=new Set();
  const rand=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
  function roundRect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
  function drawBackground(){
    const mid=camera+W/2;
    let g;
    if(mid<EARTH_END+130){g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#68d2ff');g.addColorStop(.62,'#b9efff');g.addColorStop(1,'#ffecb3');}
    else if(mid<MOON_START+80){g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#3ea9f5');g.addColorStop(.6,'#95deff');g.addColorStop(1,'#dcf7ff');}
    else {g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#101d49');g.addColorStop(.72,'#263d78');g.addColorStop(1,'#5e69a0');}
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    if(mid<EARTH_END+240) drawEarthBack();
    if(mid>1790&&mid<MOON_START+350) drawSkyBack();
    if(mid>MOON_START-180) drawMoonBack();
  }
  function drawEarthBack(){
    // soft faraway Japanese mountain silhouettes
    ctx.save();ctx.translate(-camera*.18,0);ctx.fillStyle='#78bdba';ctx.beginPath();ctx.moveTo(-200,380);
    for(let x=-200;x<8000;x+=210){ctx.lineTo(x+95,225+rand(x)*85);ctx.lineTo(x+210,380);}ctx.lineTo(8000,540);ctx.lineTo(-200,540);ctx.fill();
    ctx.fillStyle='#fff6ed';ctx.beginPath();ctx.moveTo(-200,320);for(let x=-200;x<8000;x+=210){let peak=225+rand(x)*85;ctx.lineTo(x+95,peak);ctx.lineTo(x+76,peak+34);ctx.lineTo(x+105,peak+25);ctx.lineTo(x+122,peak+48);ctx.lineTo(x+210,380);}ctx.lineTo(8000,540);ctx.lineTo(-200,540);ctx.fill();
    ctx.restore();
    // Fuji
    const fx=510-camera*.36;ctx.fillStyle='#638fa8';ctx.beginPath();ctx.moveTo(fx-245,400);ctx.lineTo(fx,116);ctx.lineTo(fx+245,400);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(fx-83,212);ctx.lineTo(fx,116);ctx.lineTo(fx+90,216);ctx.lineTo(fx+52,205);ctx.lineTo(fx+20,227);ctx.lineTo(fx-12,203);ctx.lineTo(fx-46,228);ctx.closePath();ctx.fill();
    // distant city blocks
    ctx.save();ctx.translate(-camera*.47,0);for(let x=40;x<7300;x+=150){const h=55+rand(x+8)*95;ctx.fillStyle=['#87c9cf','#70b8c5','#f3af7c','#6eb5a5'][Math.floor(rand(x+4)*4)];ctx.fillRect(x,402-h,92,h);ctx.fillStyle='#fff4c2';for(let yy=414-h;yy<398;yy+=20)for(let xx=x+12;xx<x+83;xx+=22)ctx.fillRect(xx,yy,9,10);ctx.fillStyle='#56879d';ctx.fillRect(x+34,385-h,24,17);}ctx.restore();
    // stylized roadside trees
    ctx.save();ctx.translate(-camera*.75,0);for(let x=30;x<7500;x+=290){const bx=x+rand(x)*60;ctx.fillStyle='#95633f';ctx.fillRect(bx,355,13,70);ctx.fillStyle=['#43ad77','#64c777','#2e9c73'][Math.floor(rand(x)*3)];for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(bx+6,339-i*23,28-i*3,0,Math.PI*2);ctx.fill();}ctx.fillStyle='#c9f49c';ctx.beginPath();ctx.arc(bx-5,320,8,0,Math.PI*2);ctx.fill();}ctx.restore();
    // sun
    ctx.fillStyle='#fff3a7';ctx.beginPath();ctx.arc(790,103,39,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff9ce';ctx.beginPath();ctx.arc(779,93,13,0,Math.PI*2);ctx.fill();
  }
  function drawSkyBack(){
    // distant clouds, drifting gently
    for(let i=0;i<15;i++){let x=((i*197-camera*.28+frame*.12)%(W+260)+W+260)%(W+260)-100;let y=70+(i*79)%285;drawPuff(x,y,1.3+(i%3)*.25,'#ffffffaa');}
    // rainbow toward center of cloud country
    const rx=3060-camera*.45;if(rx>-260&&rx<W+260){ctx.save();ctx.globalAlpha=.52;ctx.lineWidth=17;for(const [r,c] of [[145,'#ff6a73'],[126,'#ffbd50'],[107,'#fff075'],[88,'#71e6a3'],[69,'#73d8ff'],[50,'#ab9bff']]){ctx.beginPath();ctx.strokeStyle=c;ctx.arc(rx,405,r,Math.PI,Math.PI*2);ctx.stroke();}ctx.restore();}
    // tiny paper-airplane cloud birds
    for(let i=0;i<5;i++){let x=(i*230+140-camera*.55)%(W+160);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,170+i%3*36);ctx.lineTo(x+10,165+i%3*36);ctx.lineTo(x+20,171+i%3*36);ctx.stroke();}
  }
  function drawMoonBack(){
    // stars in fixed screen space with subtle parallax
    for(let i=0;i<65;i++){const x=(i*137+37-camera*.09)%(W+30);const y=(i*83+21)%370;const r=1+(i%3)*.55;ctx.globalAlpha=.44+.45*Math.sin(frame*.035+i);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x<0?x+W+30:x,y,r,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
    const mx=573-camera*.16;ctx.fillStyle='#fff0be';ctx.beginPath();ctx.arc(mx,124,53,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d9bce2';ctx.beginPath();ctx.arc(mx+3,124,44,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff0be';ctx.beginPath();ctx.arc(mx-22,109,48,0,Math.PI*2);ctx.fill();
  }
  function drawPuff(x,y,s,color='#fff'){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,42*s,15*s,0,0,Math.PI*2);ctx.ellipse(x-23*s,y-9*s,20*s,18*s,0,0,Math.PI*2);ctx.ellipse(x+1*s,y-18*s,25*s,24*s,0,0,Math.PI*2);ctx.ellipse(x+27*s,y-8*s,22*s,17*s,0,0,Math.PI*2);ctx.fill();}
  function drawTerrain(){
    for(const span of groundSpans){if(span.x+span.w<camera-100||span.x>camera+W+100)continue;const x=span.x,y=span.y;
      if(span.type==='earth'){ctx.fillStyle='#efaa4e';ctx.fillRect(x,y,span.w,H-y);ctx.fillStyle='#fcda83';ctx.fillRect(x,y,span.w,13);ctx.fillStyle='#616d78';ctx.fillRect(x,y+13,span.w,H-y-13);ctx.fillStyle='#f8da82';for(let sx=x+20;sx<x+span.w;sx+=96){ctx.fillRect(sx,y+43,47,5);ctx.fillRect(sx+50,y+86,25,4);}ctx.fillStyle='#f4cf67';ctx.fillRect(x,y+13,span.w,4);}
      else{ctx.fillStyle='#8794c0';ctx.fillRect(x,y,span.w,H-y);ctx.fillStyle='#cbd3ee';ctx.fillRect(x,y,span.w,14);ctx.fillStyle='#e3d9bd';for(let i=0;i<40;i++){const rx=x+rand(i+span.x)*span.w,ry=y+35+rand(i+70+span.x)*(H-y-40);ctx.beginPath();ctx.ellipse(rx,ry,3+rand(i+8)*8,2+rand(i+5)*4,0,0,Math.PI*2);ctx.fill();}ctx.fillStyle='#e8f4ff';ctx.fillRect(x,y+14,span.w,4);}
    }
    for(const p of platforms){if(p.x+p.w<camera-80||p.x>camera+W+80)continue;if(p.type==='cloud'){drawPuff(p.x+p.w/2,p.y+10,p.w/112,'#ffffff');ctx.fillStyle='#a5dcf4';roundRect(ctx,p.x+15,p.y+8,p.w-30,13,7);ctx.fill();}
      else{ctx.fillStyle='#c9d2ec';roundRect(ctx,p.x,p.y,p.w,23,10);ctx.fill();ctx.fillStyle='#f4f3e8';roundRect(ctx,p.x,p.y,p.w,9,7);ctx.fill();}}
    // roadside rails, tiny flowers and lunar rocks
    for(let x=40;x<EARTH_END;x+=115){if(x<camera-50||x>camera+W+50)continue;ctx.fillStyle='#f4f0dc';ctx.fillRect(x,415,6,25);ctx.fillStyle='#e85b55';ctx.fillRect(x,415,6,9);}
    for(let x=MOON_START+25;x<WORLD_END;x+=125){if(x<camera-50||x>camera+W+50)continue;ctx.fillStyle='#6b75a5';ctx.beginPath();ctx.ellipse(x,414,11+rand(x)*12,5,0,Math.PI,Math.PI*2);ctx.fill();ctx.fillStyle='#e5c7e4';ctx.beginPath();ctx.arc(x+5,404,3,0,Math.PI*2);ctx.fill();}
  }
  function drawRoadside(){
    // torii gates, signs and little Japan-road flavor
    for(const x of [300,1040,1650]){if(x<camera-130||x>camera+W+100)continue;ctx.fillStyle='#e64e4a';ctx.fillRect(x,280,12,153);ctx.fillRect(x+88,280,12,153);ctx.fillRect(x-13,275,126,12);ctx.fillRect(x-2,258,104,10);ctx.fillStyle='#fff0d4';ctx.fillRect(x+14,293,5,123);ctx.fillRect(x+91,293,5,123);}
    for(const [x,label,color] of [[625,'TOKYO →','#fff0a2'],[1470,'↑ SKYWAY','#bff5ff']]){if(x<camera-100||x>camera+W+100)continue;ctx.fillStyle='#496d76';ctx.fillRect(x+31,338,8,100);ctx.fillStyle='#397f73';roundRect(ctx,x,302,72,48,7);ctx.fill();ctx.fillStyle=color;ctx.font='900 11px Nunito';ctx.textAlign='center';ctx.fillText(label,x+36,331);}
  }
  function drawStars(){starItems.forEach((s,i)=>{if(collected.has(i)||s.x<camera-50||s.x>camera+W+50)return;const y=s.y+Math.sin(frame*.07+i)*5;drawStar(s.x,y,10,'#ffe45e','#f6a83f');});}
  function drawStar(x,y,r,fill,stroke){ctx.save();ctx.translate(x,y);ctx.rotate(frame*.018);ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}ctx.closePath();ctx.fillStyle=fill;ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.fill();ctx.stroke();ctx.restore();}
  function platformYAt(x){for(const s of groundSpans)if(x>=s.x-4&&x<=s.x+s.w+4)return s.y;for(const p of platforms)if(x+player.w>p.x&&x<p.x+p.w)return p.y;return null;}
  function drawObstacles(){for(const o of obstacles){if(o.x<camera-60||o.x>camera+W+60)continue;const base=platformYAt(o.x);if(base===null)continue;o.y=base;
      if(o.type==='cone'){ctx.fillStyle='#fa7944';ctx.beginPath();ctx.moveTo(o.x,base);ctx.lineTo(o.x+19,base-38);ctx.lineTo(o.x+38,base);ctx.closePath();ctx.fill();ctx.fillStyle='#fff2d6';ctx.fillRect(o.x+10,base-17,18,6);ctx.fillStyle='#c64e34';ctx.fillRect(o.x-4,base-3,46,6);}
      else if(o.type==='barrel'){ctx.fillStyle='#f8af35';roundRect(ctx,o.x,base-35,31,34,6);ctx.fill();ctx.fillStyle='#fff1ca';ctx.fillRect(o.x+1,base-25,29,6);ctx.fillStyle='#df7930';ctx.fillRect(o.x+4,base-4,23,3);}
      else if(o.type==='sign'){ctx.fillStyle='#667e87';ctx.fillRect(o.x+15,base-54,6,52);ctx.fillStyle='#f5fbf4';roundRect(ctx,o.x,base-68,37,22,4);ctx.fill();ctx.fillStyle='#ee6952';ctx.font='900 9px Nunito';ctx.textAlign='center';ctx.fillText('SLOW',o.x+18,base-53);}
      else{ctx.fillStyle='#8189aa';ctx.beginPath();ctx.moveTo(o.x,base);ctx.lineTo(o.x+7,base-18);ctx.lineTo(o.x+22,base-30);ctx.lineTo(o.x+36,base-21);ctx.lineTo(o.x+43,base);ctx.closePath();ctx.fill();ctx.fillStyle='#aeb5d0';ctx.beginPath();ctx.arc(o.x+22,base-25,5,0,Math.PI*2);ctx.fill();}}
  }
  function drawEnemy(e){const gy=platformYAt(e.x+e.w/2);if(gy===null)return;e.y=gy-e.h;const bob=Math.sin(frame*.12+e.phase)*1.5;ctx.save();ctx.translate(e.x,e.y+bob);
    // cartoon sedan shell
    ctx.fillStyle='#00000022';ctx.beginPath();ctx.ellipse(32,38,34,5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=e.color;ctx.beginPath();ctx.moveTo(2,27);ctx.lineTo(6,16);ctx.quadraticCurveTo(8,12,18,11);ctx.lineTo(26,2);ctx.quadraticCurveTo(30,-3,40,0);ctx.lineTo(52,12);ctx.quadraticCurveTo(62,13,65,21);ctx.lineTo(66,31);ctx.quadraticCurveTo(64,36,57,36);ctx.lineTo(7,36);ctx.quadraticCurveTo(1,35,2,27);ctx.fill();
    ctx.fillStyle='#dff7ff';ctx.beginPath();ctx.moveTo(22,11);ctx.lineTo(29,3);ctx.quadraticCurveTo(32,1,39,3);ctx.lineTo(47,11);ctx.closePath();ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(34,3);ctx.lineTo(34,11);ctx.stroke();
    ctx.fillStyle='#fff7c8';roundRect(ctx,3,22,6,6,2);ctx.fill();ctx.fillStyle='#fffbde';roundRect(ctx,58,22,6,6,2);ctx.fill();ctx.fillStyle='#243647';ctx.beginPath();ctx.arc(17,34,7,0,Math.PI*2);ctx.arc(52,34,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#cad9df';ctx.beginPath();ctx.arc(17,34,3,0,Math.PI*2);ctx.arc(52,34,3,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#ffffff';roundRect(ctx,22,17,26,10,3);ctx.fill();ctx.fillStyle='#283e50';ctx.font='900 7px Nunito';ctx.textAlign='center';ctx.fillText(e.brand,35,24);ctx.restore();
  }
  function drawPlayer(){const x=player.x,y=player.y;const bounce=player.onGround?Math.sin(frame*.28)*1.2:0;ctx.save();ctx.translate(x,y+bounce);if(player.face<0){ctx.translate(player.w,0);ctx.scale(-1,1);}ctx.fillStyle='#00000028';ctx.beginPath();ctx.ellipse(35,44,34,5,0,0,Math.PI*2);ctx.fill();
    // red compact SUV with friendly headlights
    ctx.fillStyle='#d9493f';ctx.beginPath();ctx.moveTo(1,29);ctx.lineTo(4,17);ctx.quadraticCurveTo(6,12,17,11);ctx.lineTo(25,2);ctx.quadraticCurveTo(29,-3,41,0);ctx.lineTo(53,11);ctx.quadraticCurveTo(65,13,68,22);ctx.lineTo(68,32);ctx.quadraticCurveTo(67,38,60,38);ctx.lineTo(8,38);ctx.quadraticCurveTo(1,37,1,29);ctx.fill();
    ctx.fillStyle='#74d7fa';ctx.beginPath();ctx.moveTo(23,11);ctx.lineTo(29,3);ctx.quadraticCurveTo(31,2,39,2);ctx.lineTo(48,11);ctx.closePath();ctx.fill();ctx.strokeStyle='#e9fbff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(36,3);ctx.lineTo(36,11);ctx.stroke();
    ctx.fillStyle='#ffef9f';roundRect(ctx,3,22,7,7,3);ctx.fill();ctx.fillStyle='#fff7d1';roundRect(ctx,60,22,7,7,3);ctx.fill();ctx.fillStyle='#a82e30';roundRect(ctx,14,30,40,4,2);ctx.fill();
    // Suzuki S grille badge
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(36,26,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#14558d';ctx.font='900 11px Arial';ctx.textAlign='center';ctx.fillText('S',36,30);ctx.fillStyle='#fff';roundRect(ctx,26,31,21,6,2);ctx.fill();ctx.fillStyle='#21435b';ctx.font='900 5px Nunito';ctx.fillText('SUZUKI',36.5,36);
    ctx.fillStyle='#263846';ctx.beginPath();ctx.arc(17,37,8,0,Math.PI*2);ctx.arc(54,37,8,0,Math.PI*2);ctx.fill();ctx.fillStyle='#cfe3e9';ctx.beginPath();ctx.arc(17,37,3.3,0,Math.PI*2);ctx.arc(54,37,3.3,0,Math.PI*2);ctx.fill();
    // tiny friendly eye on windshield
    ctx.fillStyle='#17425a';ctx.beginPath();ctx.arc(31,8,1.5,0,Math.PI*2);ctx.arc(39,8,1.5,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  function render(){ctx.clearRect(0,0,W,H);drawBackground();ctx.save();ctx.translate(-camera,0);drawTerrain();drawRoadside();drawStars();drawObstacles();enemies.forEach(drawEnemy);drawPlayer();ctx.restore();
    // stage transition ribbon
    const wx=camera+W*.5;const stage=wx<EARTH_END?'🌏 EARTH ROAD':wx<MOON_START?'☁️ CLOUD HIGHWAY':'🌙 MOON MILE';stageEl.textContent=stage;
    distanceEl.textContent=Math.floor(Math.max(0,player.x-90)/10);starsEl.textContent=stars;progressEl.style.width=`${Math.max(0,Math.min(100,(player.x/WORLD_END)*100))}%`;
  }
  function nearestSurface(){let best=null;const cx=player.x+player.w*.48;for(const s of groundSpans){if(cx>=s.x-2&&cx<=s.x+s.w+3&&player.y+player.h<=s.y+14&&player.y+player.h>=s.y-16)best=s.y;}for(const p of platforms){if(cx>=p.x-4&&cx<=p.x+p.w+4&&player.y+player.h<=p.y+13&&player.y+player.h>=p.y-17)best=p.y;}return best;}
  function die(){if(state!=='playing')return;state='over';overlay.classList.remove('hidden');eyebrowEl.textContent='That was a close one!';stickerEl.textContent='💥';titleEl.innerHTML='ROAD<br>BLOCKED!';textEl.textContent='Traffic got you! The Moon is still waiting. Take a breath and give it another go.';button.textContent='TRY AGAIN';footerEl.textContent='Tip: hold jump a little before the cars get close.';}
  function win(){state='win';overlay.classList.remove('hidden');eyebrowEl.textContent='One small car, one giant parking spot';stickerEl.textContent='🌙';titleEl.innerHTML='MOON<br>LANDING!';textEl.textContent=`You made it from Japan to the Moon and found ${stars} star${stars===1?'':'s'} along the way. Legendary driving!`;button.textContent='DRIVE AGAIN';footerEl.textContent='You are officially out of this world.';}
  function update(dt){if(state!=='playing')return;frame+=dt;const speed=4.4;player.vx=(keys.right?speed:0)-(keys.left?speed:0);if(player.vx)player.face=player.vx>0?1:-1;
    if((jumpQueued||keys.jump)&&player.onGround){player.vy=-12.3;player.onGround=false;}jumpQueued=false;
    player.x=Math.max(0,Math.min(WORLD_END-90,player.x+player.vx));player.vy+=.56;player.vy=Math.min(player.vy,14);player.y+=player.vy;
    if(player.vy>=0){const surface=nearestSurface();if(surface!==null){player.y=surface-player.h;player.vy=0;player.onGround=true;}else player.onGround=false;}else player.onGround=false;
    // enemies patrol slowly and get slightly livelier deeper into the trip
    enemies.forEach((e,i)=>{e.phase+=dt*(.03+(i/15)*.01);e.x=e.home+Math.sin(e.phase)*e.range;});
    // fatal collisions with traffic and road hazards
    for(const e of enemies){const ey=(platformYAt(e.x+e.w/2)??0)-e.h;if(player.x+player.w-8>e.x+7&&player.x+9<e.x+e.w-7&&player.y+player.h-5>ey+5&&player.y+8<ey+e.h-3){die();return;}}
    for(const o of obstacles){const base=platformYAt(o.x+15);if(base===null)continue;const ow=o.type==='rock'?42:38,oh=o.type==='rock'?30:o.type==='sign'?68:38,oy=base-oh;if(player.x+player.w-9>o.x+4&&player.x+9<o.x+ow-4&&player.y+player.h-4>oy+5&&player.y+8<base){die();return;}}
    starItems.forEach((s,i)=>{if(collected.has(i))return;const dx=player.x+player.w/2-s.x,dy=player.y+player.h/2-s.y;if(dx*dx+dy*dy<32*32){collected.add(i);stars++;}});
    if(player.y>H+90)die();if(player.x>WORLD_END-150)win();
    const target=Math.max(0,Math.min(WORLD_END-W,player.x-W*.36));camera+=(target-camera)*Math.min(1,.12*dt);
  }
  function loop(now){const dt=Math.min(2.2,(now-lastTime)/16.67||1);lastTime=now;update(dt);render();requestAnimationFrame(loop);}
  function start(){player.x=90;player.y=398;player.vx=0;player.vy=0;player.onGround=false;camera=0;stars=0;collected.clear();enemies.forEach(e=>e.phase=Math.random()*6.28);state='playing';overlay.classList.add('hidden');keys.left=keys.right=keys.jump=false;}
  button.addEventListener('click',()=>{if(state==='paused')resume();else start();});
  window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowleft','arrowright','arrowup',' ','w','a','d'].includes(k))e.preventDefault();if(k==='arrowleft'||k==='a')keys.left=true;if(k==='arrowright'||k==='d')keys.right=true;if(k===' '||k==='arrowup'||k==='w'){keys.jump=true;jumpQueued=true;}if(k==='p'&&state==='playing'){state='paused';overlay.classList.remove('hidden');eyebrowEl.textContent='Take a breather';stickerEl.textContent='⏸️';titleEl.innerHTML='PIT<br>STOP';textEl.textContent='Your journey is paused. Ready when you are.';button.textContent='BACK TO THE ROAD';footerEl.textContent='Press P again or click the button to resume.';}else if(k==='p'&&state==='paused')resume();});
  window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='arrowleft'||k==='a')keys.left=false;if(k==='arrowright'||k==='d')keys.right=false;if(k===' '||k==='arrowup'||k==='w')keys.jump=false;});
  function resume(){state='playing';overlay.classList.add('hidden');}
  document.querySelectorAll('.touch-btn').forEach(el=>{const key=el.dataset.key;const down=e=>{e.preventDefault();if(key==='jump'){keys.jump=true;jumpQueued=true;}else keys[key]=true;};const up=e=>{e.preventDefault();if(key==='jump')keys.jump=false;else keys[key]=false;};el.addEventListener('pointerdown',down);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',up);});
  requestAnimationFrame(loop);
})();
