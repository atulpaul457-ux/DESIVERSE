import * as THREE from 'three';
import './style.css';

const app = document.querySelector('#app');
app.innerHTML = `
  <div id="game">
    <canvas id="world"></canvas>
    <header class="topbar"><div class="brand">DESI<span>VERSE</span></div><div class="tag">APNA SHEHAR · APNI KAHANI</div><div class="stats"><span>✦ <b id="rep">0</b> REP</span><span>₹ <b id="cash">120</b></span></div></header>
    <section class="mission"><small>YOUR NEXT MOVE</small><strong id="mission-title">Explore Naya Nagar</strong><p id="mission-copy">Walk around and meet the people of your town.</p></section>
    <div class="location" id="location">NAYA NAGAR · MAIN ROAD</div>
    <div class="prompt" id="prompt">Explore the town</div>
    <div class="controls" aria-label="Movement controls">
      <div class="dpad"><button data-move="forward">▲</button><div><button data-move="left">◀</button><button data-move="back">▼</button><button data-move="right">▶</button></div></div>
      <button id="interact" class="interact">INTERACT <kbd>E</kbd></button>
    </div>
    <div class="help">WASD / ARROWS · E TO INTERACT · DRAG TO LOOK</div>
    <div class="toast" id="toast"></div>
    <div class="modal hidden" id="modal"><div class="panel"><button class="close" id="close">✕</button><small id="modal-kicker">NAYA NAGAR</small><h2 id="modal-title">Welcome</h2><p id="modal-text"></p><div id="modal-actions"></div></div></div>
  </div>`;

const canvas = document.querySelector('#world');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#a9d6e9');
scene.fog = new THREE.Fog('#a9d6e9', 35, 115);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, .1, 250);
const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
scene.add(new THREE.HemisphereLight(0xe8f6ff, 0x63704b, 2.1));
const sun = new THREE.DirectionalLight(0xfff0d5, 2.6);
sun.position.set(-24, 42, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);

const mat = (color, roughness=.9) => new THREE.MeshStandardMaterial({color, roughness});
const groundMat=mat('#8eaa70'), roadMat=mat('#4b5660'), cream=mat('#e9d9b8'), blue=mat('#4d7795'), peach=mat('#c98262');
function box(x,y,z,sx,sy,sz,material,shadow=true){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m;}
const ground=new THREE.Mesh(new THREE.PlaneGeometry(180,180),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.08;ground.receiveShadow=true;scene.add(ground);
box(0,.01,0,13,.12,120,roadMat,false); box(0,.015,0,120,.12,13,roadMat,false);
for(let i=-52;i<=52;i+=8){box(i,.09,0,.18,.025,.5,mat('#e6d7a5'),false);box(0,.09,i,.5,.025,.18,mat('#e6d7a5'),false);}
function building(x,z,w,d,h,color,label){box(x,h/2,z,w,h,d,mat(color));box(x,h+.25,z,w+.35,.5,d+.35,mat('#8a5540'));for(let wx=-w/2+1;wx<w/2-.2;wx+=2.2){box(x+wx,h*.58,z-d/2-.035,.9,1.1,.08,mat('#8fc3d6'));box(x+wx,h*.58,z+d/2+.035,.9,1.1,.08,mat('#8fc3d6'));}box(x,h+1.1,z-d/2-.1,w*.75,.65,.15,mat('#f3e7c9'));labelSprite(label,x,h+1.1,z-d/2-.2);}
function labelSprite(text,x,y,z){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#172536';ctx.fillRect(0,0,512,128);ctx.fillStyle='#fff';ctx.font='bold 48px Arial';ctx.textAlign='center';ctx.fillText(text,256,82);const tex=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true}));s.position.set(x,y,z);s.scale.set(5,1.25,1);scene.add(s);}
building(-14,-14,10,8,7,'#d8b98c','PANCHAYAT BHAWAN');
building(15,-14,10,8,8,'#d6a17e','BAZAAR');
building(-15,15,9,8,6,'#b7c8a0','SCHOOL');
building(15,15,10,8,9,'#c2b5a0','CITY HOSPITAL');
building(-31,0,8,9,6,'#d8c4a0','TEA CORNER');
building(31,0,9,9,7,'#b5c5d3','BUS STAND');
for(let i=0;i<18;i++){const x=(i%6-2.5)*15,z=(Math.floor(i/6)-1)*23;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,2.2,7),mat('#79563b'));trunk.position.set(x,1.1,z);scene.add(trunk);const crown=new THREE.Mesh(new THREE.SphereGeometry(1.45,9,8),mat(i%2?'#477d55':'#5b8c58'));crown.position.set(x,3,z);crown.castShadow=true;scene.add(crown);}
const player=new THREE.Group();scene.add(player);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.9,5,10),mat('#e1a36e'));body.position.y=1.05;body.castShadow=true;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),mat('#9c6245'));head.position.y=1.95;player.add(head);
const shirt=new THREE.Mesh(new THREE.BoxGeometry(.85,.75,.48),mat('#276b75'));shirt.position.y=1.12;player.add(shirt);
player.position.set(0,0,4);
const people=[];
function person(x,z,color,name,kind){const g=new THREE.Group();const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.38,.65,4,8),mat(color));torso.position.y=.85;g.add(torso);const h=new THREE.Mesh(new THREE.SphereGeometry(.27,12,10),mat('#a66f50'));h.position.y=1.55;g.add(h);g.position.set(x,0,z);scene.add(g);people.push({g,name,kind,base:new THREE.Vector3(x,0,z)});}
person(-9,-8,'#a45e4a','Ravi','resident');person(10,-7,'#4c658a','Sana','resident');person(-9,12,'#8d6b42','Masterji','school');person(11,11,'#668b65','Nurse','hospital');person(-27,5,'#d1a14d','Chhotu','tea');person(28,5,'#855f93','Aman','bus');
const sites=[
 {x:-14,z:-14,r:7,title:'Panchayat Bhawan',desc:'The town is preparing for its first fictional council election. Help residents, build trust and share a positive plan for Naya Nagar.',action:'campaign'},
 {x:-31,z:0,r:7,title:'Chai Corner',desc:'A tiny tea stall with big dreams. Serve a customer and earn a few town tokens.',action:'tea'},
 {x:-15,z:15,r:7,title:'Naya Nagar School',desc:'Masterji needs help welcoming new students. Education earns community respect.',action:'school'},
 {x:15,z:15,r:7,title:'City Hospital',desc:'The clinic is organizing a health awareness day. Help spread the word.',action:'health'},
 {x:15,z:-14,r:7,title:'Main Bazaar',desc:'Meet shopkeepers, browse local goods and learn how the town economy works.',action:'market'},
 {x:31,z:0,r:7,title:'Bus Stand',desc:'Aman is planning a town tour. Take a quick scenic driving challenge soon!',action:'tour'}
];
let rep=0,cash=120,completed=new Set(),near=null,move={forward:false,back:false,left:false,right:false},yaw=0,cameraDrag=false,lastX=0,toastTimer;
const $=id=>document.getElementById(id);
function notify(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2600);}
function stats(){$('rep').textContent=rep;$('cash').textContent=cash;}
function showModal(site){$('modal-kicker').textContent='NAYA NAGAR · COMMUNITY LIFE';$('modal-title').textContent=site.title;$('modal-text').textContent=site.desc;const actions=$('modal-actions');actions.innerHTML='';const done=completed.has(site.action);const b=document.createElement('button');b.className='primary';b.textContent=done?'VISIT AGAIN':'START ACTIVITY';b.onclick=()=>{if(!done){completed.add(site.action);rep+=site.action==='campaign'?30:15;cash+=site.action==='tea'?35:site.action==='market'?10:5;stats();updateMission();notify(site.action==='campaign'?'Your town council campaign has begun! +30 REP':'Activity complete! Community trust increased.');}else notify('You have already completed this town activity.');$('modal').classList.add('hidden');};actions.appendChild(b);const c=document.createElement('button');c.className='secondary';c.textContent='NOT NOW';c.onclick=()=>$('modal').classList.add('hidden');actions.appendChild(c);$('modal').classList.remove('hidden');}
function updateMission(){const remaining=sites.filter(s=>!completed.has(s.action));$('mission-title').textContent=remaining.length?remaining[0].title+' activity':'Town explorer';$('mission-copy').textContent=remaining.length?'Visit the location and press INTERACT to help your community.':'You have helped every corner of Naya Nagar. Keep exploring!';}
function interact(){if(near)showModal(near);else notify('Move closer to a person or town building to interact.');}
$('interact').onclick=interact;$('close').onclick=()=>$('modal').classList.add('hidden');
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='w'||k==='arrowup')move.forward=true;if(k==='s'||k==='arrowdown')move.back=true;if(k==='a'||k==='arrowleft')move.left=true;if(k==='d'||k==='arrowright')move.right=true;if(k==='e')interact();});
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='w'||k==='arrowup')move.forward=false;if(k==='s'||k==='arrowdown')move.back=false;if(k==='a'||k==='arrowleft')move.left=false;if(k==='d'||k==='arrowright')move.right=false;});
document.querySelectorAll('[data-move]').forEach(b=>{const k=b.dataset.move;const start=e=>{e.preventDefault();move[k]=true;};const end=e=>{e.preventDefault();move[k]=false;};b.addEventListener('pointerdown',start);b.addEventListener('pointerup',end);b.addEventListener('pointerleave',end);b.addEventListener('pointercancel',end);});
canvas.addEventListener('pointerdown',e=>{cameraDrag=true;lastX=e.clientX;});window.addEventListener('pointerup',()=>cameraDrag=false);window.addEventListener('pointermove',e=>{if(cameraDrag&&e.pointerType==='mouse'){yaw-=(e.clientX-lastX)*.006;lastX=e.clientX;}});
const clock=new THREE.Clock(),forward=new THREE.Vector3(),right=new THREE.Vector3(),desired=new THREE.Vector3();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);const speed=move.forward||move.back||move.left||move.right?7:0;forward.set(-Math.sin(yaw),0,-Math.cos(yaw));right.set(Math.cos(yaw),0,-Math.sin(yaw));desired.set(0,0,0);if(move.forward)desired.add(forward);if(move.back)desired.sub(forward);if(move.right)desired.add(right);if(move.left)desired.sub(right);if(desired.lengthSq()) {desired.normalize();player.position.addScaledVector(desired,speed*dt);player.rotation.y=Math.atan2(desired.x,desired.z);}player.position.x=THREE.MathUtils.clamp(player.position.x,-52,52);player.position.z=THREE.MathUtils.clamp(player.position.z,-52,52);body.position.y=1.05+(speed?Math.abs(Math.sin(performance.now()*.012))*.08:0);
const target=new THREE.Vector3(player.position.x+Math.sin(yaw)*10,7+player.position.y,player.position.z+Math.cos(yaw)*10);camera.position.lerp(target,1-Math.pow(.001,dt));camera.lookAt(player.position.x,1.3,player.position.z);
near=null;let best=Infinity;for(const s of sites){const d=Math.hypot(player.position.x-s.x,player.position.z-s.z);if(d<s.r&&d<best){best=d;near=s;}}for(const p of people){p.g.position.y=Math.sin(performance.now()*.001+p.base.x)*.025;}
$('prompt').textContent=near?'PRESS INTERACT · '+near.title:'Explore Naya Nagar';$('prompt').classList.toggle('active',!!near);
const zone=player.position.z<-7?'OLD TOWN':player.position.z>7?'NEW TOWN':'MAIN ROAD';$('location').textContent='NAYA NAGAR · '+zone;
renderer.render(scene,camera);}
updateMission();stats();animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
