/* games.js — Hidden Bonding Arcade (3D). Needs index.html's gameRecv hook. Loads three.js from cdnjs. */
(()=>{
const TAG='@@G',g$=id=>document.getElementById(id),GAMES={};
let R,scene,cam,rc,clock,raf,cur=null,P=null,T=0,A=[],Q=[],ro,TH,cid;

/* ---------- styles + shell ---------- */
const st=document.createElement('style');
st.textContent=`#gm{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;background:radial-gradient(120% 80% at 50% 0,#18465e,#071019 70%);color:#e8f0f3;font-family:Figtree,system-ui,sans-serif;padding-top:env(safe-area-inset-top)}
#gm[hidden],#ginv[hidden],#gmenu[hidden],#gmsg[hidden]{display:none!important}
#gtop{display:flex;align-items:center;gap:8px;padding:10px 12px;background:rgba(0,0,0,.4);backdrop-filter:blur(8px);border-bottom:1px solid rgba(255,255,255,.08)}
#gtitle{flex:1;font-weight:700;font-size:1.05rem;letter-spacing:.2px}
.gb{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:#fff;border-radius:12px;padding:9px 14px;font:600 .95rem Figtree,system-ui,sans-serif;cursor:pointer}
.gb.main{background:linear-gradient(135deg,#e9a93a,#f2c46a);border-color:#e9a93a;color:#2a1a00}
.gb:disabled{opacity:.45;cursor:default}
#gst{flex:1;position:relative;min-height:0;overflow:hidden;touch-action:none}
#gst canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#gmenu{position:absolute;inset:0;overflow:auto;padding:18px;display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;align-content:start;max-width:760px;margin:auto}
.gc{display:flex;flex-direction:column;gap:6px;padding:16px;border-radius:18px;background:linear-gradient(160deg,rgba(255,255,255,.12),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.14);box-shadow:0 10px 30px rgba(0,0,0,.35)}
.gc i{font-style:normal;font-size:2.4rem;line-height:1}
.gc small{color:#9fb6c3;margin-bottom:6px}
#gmsg{position:absolute;top:10px;left:50%;transform:translateX(-50%);max-width:94%;background:rgba(0,0,0,.55);backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.15);padding:8px 16px;border-radius:20px;text-align:center;font-weight:600;font-size:.95rem;pointer-events:none}
#ghud{position:absolute;left:0;right:0;bottom:0;padding:12px 12px max(14px,env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
#gpop{position:absolute;left:0;right:0;top:30%;text-align:center;font-size:clamp(2.2rem,12vw,5rem);font-weight:800;text-shadow:0 4px 28px #000;pointer-events:none;opacity:0}
@keyframes gp{0%{transform:scale(.3);opacity:0}25%{transform:scale(1.12);opacity:1}75%{opacity:1}100%{transform:scale(1);opacity:0}}
#ginv{position:fixed;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:40;display:flex;gap:10px;align-items:center;background:#12212b;color:#e8f0f3;border:1px solid #4cc2ad;border-radius:16px;padding:10px 14px;box-shadow:0 10px 30px rgba(0,0,0,.5);max-width:94%;font-size:.95rem}`;
document.head.append(st);
const root=document.createElement('div');root.id='gm';root.hidden=true;
root.innerHTML='<div id="gtop"><button id="gback" class="gb" hidden>←</button><b id="gtitle">Game Arcade</b><button id="gx" class="gb" aria-label="Close">✕</button></div><div id="gst"><div id="gmenu"></div><div id="gmsg" hidden></div><div id="gpop"></div><div id="ghud"></div></div>';
document.body.append(root);
const inv=document.createElement('div');inv.id='ginv';inv.hidden=true;document.body.append(inv);
const gbtn=document.createElement('button');gbtn.className='tool';gbtn.textContent='🎮';gbtn.title='Play games';gbtn.setAttribute('aria-label','Play games');
g$('clip').after(gbtn);

/* ---------- helpers ---------- */
const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.5,metalness:.1},o||{}));
const eo=u=>1-(1-u)**3,tw=(d,f)=>A.push({t:0,d,f});
const say=t=>{const e=g$('gmsg');e.hidden=!t;e.textContent=t||''};
const btns=l=>{const h=g$('ghud');h.textContent='';l.filter(Boolean).forEach(([n,f])=>{const b=document.createElement('button');b.className='gb main';b.textContent=n;b.onclick=f;h.append(b)})};
const pop=(t,c)=>{const e=g$('gpop');e.textContent=t;e.style.color=c||'#fff';e.style.animation='none';void e.offsetWidth;e.style.animation='gp 1.4s ease forwards'};
const tx=(o,to)=>call('send',S.code,S.id,to||P.to,TAG+JSON.stringify(o),null).catch(()=>say('⚠ Connection problem'));
const look=(t,dir,w,h)=>{const d=Math.max(h,w/cam.aspect)/.75,v=new THREE.Vector3(...dir).normalize().multiplyScalar(d);cam.position.set(t[0]+v.x,t[1]+v.y,t[2]+v.z);cam.lookAt(t[0],t[1],t[2])};
const pick=(e,o)=>{const r=R.domElement.getBoundingClientRect();rc.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-((e.clientY-r.top)/r.height)*2+1},cam);return rc.intersectObjects(o,false)[0]};
const three=()=>window.THREE?Promise.resolve():TH||(TH=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';s.onload=ok;s.onerror=()=>{TH=null;no(new Error('3D engine could not load. Check your internet.'))};document.head.append(s)}));

/* ---------- renderer ---------- */
function size(){if(!R)return;const s=g$('gst'),w=s.clientWidth||1,h=s.clientHeight||1;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();cur&&cur.fit&&cur.fit()}
function loop(){raf=requestAnimationFrame(loop);const dt=Math.min(.05,clock.getDelta());T+=dt;
  const a=A;A=[];a.forEach(x=>{x.t+=dt;const u=Math.min(1,x.d?x.t/x.d:1);x.f(u);if(u<1)A.push(x)});
  cur&&cur.tick&&cur.tick(dt);R.render(scene,cam)}
function initR(){
  R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio||1,2));g$('gst').prepend(R.domElement);
  scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(45,1,.1,300);rc=new THREE.Raycaster();clock=new THREE.Clock();
  scene.add(new THREE.HemisphereLight(0xffffff,0x334455,.95));
  const d=new THREE.DirectionalLight(0xffffff,.85);d.position.set(6,12,8);scene.add(d);
  ro=new ResizeObserver(size);ro.observe(g$('gst'));size();
  R.domElement.onpointerdown=e=>{cur&&cur.click&&cur.click(e)};loop();
}
function stop(){cancelAnimationFrame(raf);ro&&ro.disconnect();if(R){R.dispose();R.domElement.remove();R=null}cur=null;A=[];Q.length=0;say('');btns([]);g$('gpop').textContent=''}

/* ---------- menu, lobby, invites ---------- */
const LIST=[['ttt','⭕','3D Tic-Tac-Toe','Glowing board, quick duel'],['war','🚢','Warship Battle','Hunt the enemy fleet'],['cri','🏏','Cricket Super Over','6 balls, time your shot'],['c4','🔴','Connect Four','Drop discs, link four']];
const friend=()=>{const k=S&&S.sel;return k&&k.indexOf('g:')!==0?userOf(k)||null:null};
let pickU=null;
function invite(id,u){P={mode:'pvp',to:u.id,name:u.name,host:true,want:id};g$('gmenu').hidden=true;g$('gback').hidden=false;say('Invite sent to '+u.name+'. Waiting for them to accept…');btns([['Cancel',back]]);tx({t:'inv',g:id})}
function menu(){stop();P=null;g$('gtitle').textContent='Game Arcade';g$('gback').hidden=true;
  const m=g$('gmenu');m.hidden=false;m.textContent='';const f=friend(),u=f||(pickU&&users.find(x=>x.id==pickU.id))||null;
  const bar=document.createElement('div');bar.style.cssText='grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;align-items:center';
  const t=document.createElement('b');t.textContent=u?'Playing with '+u.name:users.length?'Choose who to play with:':'Nobody else is in this room yet';bar.append(t);
  if(!f)users.forEach(x=>{const b=document.createElement('button');b.className='gb'+(u&&u.id==x.id?' main':'');b.textContent=x.name;b.onclick=()=>{pickU=x;menu()};bar.append(b)});
  m.append(bar);
  LIST.forEach(([id,ic,nm,ds])=>{const c=document.createElement('div');c.className='gc';c.innerHTML='<i>'+ic+'</i><b>'+nm+'</b><small>'+ds+'</small>';
    const b=document.createElement('button');b.className='gb main';b.textContent='▶ Play';b.disabled=!u;b.onclick=()=>invite(id,u);c.append(b);m.append(c)});}
const back=()=>{if(P&&P.mode=='pvp')tx({t:'x'});menu()};
async function launch(id,p){
  P=p;cid=id;g$('gmenu').hidden=true;g$('gback').hidden=false;g$('gtitle').textContent=LIST.find(x=>x[0]==id)[2];say('Loading 3D…');btns([]);
  try{await three()}catch(e){say(e.message);btns([['Back',back]]);return}
  if(R){cancelAnimationFrame(raf);ro&&ro.disconnect();R.dispose();R.domElement.remove();R=null}
  initR();say('');cur=GAMES[id]();size();
  if(p.mode=='pvp'&&!p.host&&!p.acked){p.acked=1;tx({t:'acc'})}
  Q.splice(0).forEach(o=>cur.recv&&cur.recv(o));
}
function banner(from,id){const g=LIST.find(x=>x[0]==id);if(!g)return;inv.hidden=false;inv.textContent='';
  const s=document.createElement('span');s.textContent=g[1]+' '+from+' wants to play '+g[2];
  const y=document.createElement('button');y.className='gb main';y.textContent='Play';
  y.onclick=()=>{inv.hidden=true;const u=users.find(x=>x.name==from);if(!u)return;root.hidden=false;launch(id,{mode:'pvp',to:u.id,name:from,host:false})};
  const n=document.createElement('button');n.className='gb';n.textContent='No';n.onclick=()=>{inv.hidden=true;const u=users.find(x=>x.name==from);u&&tx({t:'no'},u.id)};
  inv.append(s,y,n);try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}clearTimeout(banner.t);banner.t=setTimeout(()=>inv.hidden=true,60000)}
window.gameRecv=m=>{
  if(m.to!=='me'||Math.abs(Date.now()-m.t)>120000)return;
  let o;try{o=JSON.parse(String(m.text).slice(TAG.length))}catch(e){return}
  if(o.t=='inv')return banner(m.fromName,o.g);
  if(!P||P.mode!='pvp'||P.name!==m.fromName)return;
  if(o.t=='no'){if(P.want&&!cur){say(P.name+' declined the invite');btns([['Back to arcade',menu]])}return}
  if(o.t=='acc'){if(P.want&&!cur)launch(P.want,P);return}
  if(o.t=='x'){say('👋 '+P.name+' left the game');btns([['Back to arcade',menu]]);return}
  if(cur&&o.g==cid)cur.recv&&cur.recv(o);else Q.push(o)};
gbtn.onclick=()=>{root.hidden=false;if(R){clock.getDelta();loop()}else if(!P)menu()};
g$('gx').onclick=()=>{root.hidden=true;cancelAnimationFrame(raf)};
g$('gback').onclick=back;
const hb=document.createElement('button');hb.textContent='🎮 Play';hb.title='Play a game with this person';hb.onclick=gbtn.onclick;g$('voice').before(hb);

/* ---------- 3D TIC-TAC-TOE ---------- */
const L3=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const win3=b=>{for(const l of L3)if(b[l[0]]&&b[l[0]]==b[l[1]]&&b[l[0]]==b[l[2]])return l;return 0};
const neg3=(b,p)=>{if(win3(b))return -1;if(!b.includes(''))return 0;let m=-9;b.forEach((v,i)=>{if(v)return;b[i]=p;m=Math.max(m,-neg3(b,p=='X'?'O':'X'));b[i]=''});return m};
const best3=(b,p)=>{let bs=-9,bm=0;b.forEach((v,i)=>{if(v)return;b[i]=p;const s=-neg3(b,p=='X'?'O':'X');b[i]='';if(s>bs){bs=s;bm=i}});return bm};
GAMES.ttt=()=>{
  scene.background=new THREE.Color(0x0b1e2b);
  const grp=new THREE.Group();scene.add(grp);
  const base=new THREE.Mesh(new THREE.BoxGeometry(4.5,.4,4.5),M(0x17695f,{metalness:.4,roughness:.3}));base.position.y=-.4;grp.add(base);
  const cells=[];for(let i=0;i<9;i++){const c=new THREE.Mesh(new THREE.BoxGeometry(1.2,.16,1.2),M(0x1d3340,{roughness:.35,metalness:.3}));c.position.set((i%3-1)*1.35,-.12,(Math.floor(i/3)-1)*1.35);c.userData.i=i;grp.add(c);cells.push(c)}
  let b,turn,over,res,round=-1,pcs=[],wl;
  const my=()=>P.mode=='cpu'?'X':(P.host==(round%2==0)?'X':'O'),oth=p=>p=='X'?'O':'X';
  const mk=p=>{if(p=='O'){const m=new THREE.Mesh(new THREE.TorusGeometry(.38,.14,16,32),M(0x4cc2ad,{emissive:0x0a3a33}));m.rotation.x=Math.PI/2;m.position.y=.14;return m}
    const m=new THREE.Group();[1,-1].forEach(s=>{const a=new THREE.Mesh(new THREE.BoxGeometry(1,.28,.28),M(0xe9a93a,{emissive:0x553300}));a.rotation.y=s*Math.PI/4;a.position.y=.14;m.add(a)});return m};
  const status=()=>say(over?res:turn==my()?'Your turn · you are '+my():(P.mode=='cpu'?'Computer is thinking…':P.name+'’s turn'));
  const end=()=>btns([['🔁 Play again',()=>{reset();P.mode=='pvp'&&tx({g:'ttt',t:'rs'})}]]);
  function put(i,p){b[i]=p;const w=new THREE.Group();w.add(mk(p));w.position.set(cells[i].position.x,3,cells[i].position.z);grp.add(w);pcs[i]=w;tw(.5,u=>w.position.y=3*(1-eo(u)));
    const l=win3(b);
    if(l){over=1;wl=l;const m=b[l[0]]==my();res=m?'🎉 You win!':(P.mode=='cpu'?'Computer wins':P.name+' wins');pop(m?'VICTORY':'DEFEAT',m?'#e9a93a':'#ff6b6b');status();end()}
    else if(!b.includes('')){over=1;res='Draw game';pop('DRAW');status();end()}
    else{turn=oth(p);status();if(P.mode=='cpu'&&turn!=my())setTimeout(()=>{if(cur!==api||over)return;const e=b.map((v,k)=>v?-1:k).filter(k=>k>=0);put(Math.random()<.2?e[Math.floor(Math.random()*e.length)]:best3(b,turn),turn)},700)}}
  function reset(){pcs.forEach(p=>grp.remove(p));pcs=[];b=Array(9).fill('');turn='X';over=0;wl=0;round++;btns([]);status()}
  const api={
    fit(){look([0,0,0],[0,1.35,1],5,5.2)},
    tick(){grp.rotation.y=Math.sin(T*.5)*.07;if(wl)wl.forEach(i=>{const s=1+.14*Math.sin(T*8);pcs[i]&&pcs[i].scale.set(s,s,s)})},
    click(e){const h=pick(e,cells);if(!h||over||turn!=my())return;const i=h.object.userData.i;if(b[i])return;put(i,turn);P.mode=='pvp'&&tx({g:'ttt',t:'m',i})},
    recv(o){if(o.t=='m'&&!over&&turn!=my()&&!b[o.i])put(o.i,turn);else if(o.t=='rs')reset()}};
  reset();return api};

/* ---------- WARSHIP BATTLE ---------- */
GAMES.war=()=>{
  const N=10,SZ=[5,4,3,3,2];
  scene.background=new THREE.Color(0x061622);scene.fog=new THREE.Fog(0x061622,20,48);
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(44,44,44,44),M(0x0d6a9a,{roughness:.2,metalness:.3,flatShading:true}));sea.rotation.x=-Math.PI/2;sea.position.y=-.3;scene.add(sea);
  const pa=sea.geometry.attributes.position,EN=new THREE.Group(),ME=new THREE.Group();scene.add(EN,ME);
  [EN,ME].forEach(g=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(N,N),new THREE.MeshBasicMaterial({color:0x4cc2ad,transparent:true,opacity:.2}));p.rotation.x=-Math.PI/2;g.add(p);g.userData.plane=p;const gr=new THREE.GridHelper(N,N,0x7be0cc,0x2a8f95);gr.position.y=.02;g.add(gr)});
  let view,mine,ef,onMine,onEn,efSh,turn,over,started,eLeft,cq,round=-1;
  const fleet=()=>{const gr=Array(100).fill(-1),sh=[];SZ.forEach((s,id)=>{for(;;){const h=Math.random()<.5,x=Math.floor(Math.random()*(h?N-s+1:N)),y=Math.floor(Math.random()*(h?N:N-s+1)),c=[];for(let k=0;k<s;k++)c.push((h?y:y+k)*N+(h?x+k:x));if(c.every(i=>gr[i]<0)){c.forEach(i=>gr[i]=id);sh.push({c,h,hit:0});break}}});return{gr,sh}};
  const take=(f,sh,i)=>{const id=f.gr[i];sh[i]=id>=0?2:1;if(id<0)return{h:0};const s=f.sh[id];s.hit++;const k=s.hit==s.c.length;return{h:1,s:k?s.c:0,o:k&&f.sh.every(x=>x.hit==x.c.length)?1:0}};
  const shipMesh=(c,h)=>{const n=c.length,g=new THREE.Group();
    const hull=new THREE.Mesh(new THREE.BoxGeometry(n-.2,.34,.62),M(0x8a9aa6,{metalness:.5,roughness:.35}));hull.position.y=.05;
    const bow=new THREE.Mesh(new THREE.ConeGeometry(.31,.45,4),M(0x8a9aa6,{metalness:.5}));bow.rotation.z=-Math.PI/2;bow.rotation.x=Math.PI/4;bow.position.set((n-.2)/2+.2,.05,0);
    const deck=new THREE.Mesh(new THREE.BoxGeometry(n*.38,.3,.4),M(0xd5dde2));deck.position.set(-n*.1,.3,0);
    const gun=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.55,8),M(0x2b3238));gun.rotation.z=Math.PI/2;gun.position.set(n*.28,.32,0);
    g.add(hull,bow,deck,gun);const a=c[0],z=c[n-1];
    g.position.set(((a%N)+(z%N))/2-4.5,.15,(Math.floor(a/N)+Math.floor(z/N))/2-4.5);g.rotation.y=h?0:Math.PI/2;g.userData.t=1;return g};
  const mark=(g,i,hit)=>{const m=hit?new THREE.Mesh(new THREE.SphereGeometry(.32,16,12),M(0xff4a2b,{emissive:0xff3300,emissiveIntensity:.9})):new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.06,20),M(0xdfeaf0,{emissive:0x335566}));
    m.position.set(i%N-4.5,hit?.4:.05,Math.floor(i/N)-4.5);m.userData.t=1;m.scale.setScalar(.01);g.add(m);tw(.45,u=>m.scale.setScalar(Math.max(.01,eo(u)*(1+.3*Math.sin(u*Math.PI)))))};
  const drawMine=()=>{ME.children.filter(c=>c.userData.s).forEach(c=>ME.remove(c));mine.sh.forEach(s=>{const m=shipMesh(s.c,s.h);m.userData.s=1;ME.add(m)})};
  function ui(){EN.visible=view=='en';ME.visible=view=='me';
    say(over||((view=='en'?(turn?'🎯 Your turn: tap enemy waters to fire':(P.mode=='cpu'?'Enemy is aiming…':P.name+' is aiming…')):'Your fleet')+'  ·  Enemy ships: '+eLeft));
    btns([view=='en'?['🚢 My fleet',()=>{view='me';ui()}]:['🎯 Enemy waters',()=>{view='en';ui()}],view=='me'&&!started&&!over?['🔀 Shuffle',()=>{mine=fleet();drawMine()}]:0,over?['🔁 Rematch',()=>{init();P.mode=='pvp'&&tx({g:'war',t:'rs'})}]:0])}
  function init(){round++;[EN,ME].forEach(g=>g.children.filter(c=>c.userData.t).forEach(c=>g.remove(c)));
    mine=fleet();onMine=Array(100).fill(0);onEn=Array(100).fill(0);efSh=[];ef=P.mode=='cpu'?fleet():null;eLeft=5;cq=[];over=0;started=0;view='en';
    turn=P.mode=='cpu'||P.host==(round%2==0);drawMine();ui()}
  function got(i,r){onEn[i]=r.h?2:1;mark(EN,i,r.h);if(r.s){eLeft--;EN.add(shipMesh(r.s,r.s[1]-r.s[0]==1))}
    if(r.o){over='🏆 Victory! Enemy fleet destroyed';pop('VICTORY','#e9a93a')}
    else{turn=false;pop(r.s?'SUNK!':r.h?'HIT!':'MISS',r.h?'#ff6a3d':'#cfe8f2');if(P.mode=='cpu')setTimeout(cpuShot,1000)}ui()}
  function hitMe(i){const r=take(mine,onMine,i);started=1;mark(ME,i,r.h);
    if(r.o){over='💥 Defeat: your fleet was sunk';pop('DEFEAT','#ff6b6b')}else{turn=true;pop(r.s?'SHIP LOST':r.h?'YOU’RE HIT':'ENEMY MISSED',r.h?'#ff6b6b':'#9fd6c8')}ui();return r}
  function cpuShot(){if(cur!==api||over)return;let i;
    while(cq.length){const c=cq.pop();if(!onMine[c]){i=c;break}}
    if(i==null){let o=[];for(let k=0;k<100;k++)if(!onMine[k]&&((k%N)+Math.floor(k/N))%2==0)o.push(k);if(!o.length)for(let k=0;k<100;k++)if(!onMine[k])o.push(k);i=o[Math.floor(Math.random()*o.length)]}
    const r=hitMe(i);if(r.s)cq=[];else if(r.h)[i-1,i+1,i-N,i+N].forEach(n=>{if(n>=0&&n<100&&!onMine[n]&&(Math.abs(n-i)==N||Math.floor(n/N)==Math.floor(i/N)))cq.push(n)})}
  const api={
    fit(){look([0,0,.5],[0,1.6,1.1],11,12)},
    tick(){for(let i=0;i<pa.count;i++)pa.setZ(i,Math.sin(pa.getX(i)*.6+T*1.3)*.1+Math.cos(pa.getY(i)*.5+T)*.09);pa.needsUpdate=true},
    click(e){if(view!='en'||!turn||over)return;const h=pick(e,[EN.userData.plane]);if(!h)return;
      const c=Math.floor(h.point.x+5),r=Math.floor(h.point.z+5);if(c<0||c>9||r<0||r>9)return;const i=r*N+c;if(onEn[i])return;started=1;turn=false;
      if(P.mode=='cpu')got(i,take(ef,efSh,i));else{tx({g:'war',t:'f',i});ui()}},
    recv(o){if(o.t=='f'&&!over){const r=hitMe(o.i);tx({g:'war',t:'r',i:o.i,h:r.h,s:r.s,o:r.o})}else if(o.t=='r'&&!over)got(o.i,o);else if(o.t=='rs')init()}};
  init();return api};

/* ---------- CRICKET SUPER OVER ---------- */
GAMES.cri=()=>{
  scene.background=new THREE.Color(0x6fb8f0);scene.fog=new THREE.Fog(0x9bd0f5,45,125);
  const add=(...m)=>scene.add(...m);
  const gnd=new THREE.Mesh(new THREE.CircleGeometry(70,64),M(0x2e8b46,{roughness:.9,metalness:0}));gnd.rotation.x=-Math.PI/2;add(gnd);
  const rope=new THREE.Mesh(new THREE.RingGeometry(41,41.5,96),new THREE.MeshBasicMaterial({color:0xffffff,side:2}));rope.rotation.x=-Math.PI/2;rope.position.y=.03;add(rope);
  const pit=new THREE.Mesh(new THREE.BoxGeometry(3.2,.05,24),M(0xcaa468,{roughness:.9}));pit.position.y=.03;add(pit);
  [7.2,-7.2].forEach(z=>{const l=new THREE.Mesh(new THREE.BoxGeometry(3.2,.01,.06),new THREE.MeshBasicMaterial({color:0xffffff}));l.position.set(0,.07,z);add(l)});
  const stumps=z=>{const g=new THREE.Group();[-.12,0,.12].forEach(x=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.75,8),M(0xf5e6c8));s.position.set(x,.375,0);g.add(s)});[-.06,.06].forEach(x=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.12,.025,.03),M(0xe9a93a));b.position.set(x,.76,0);g.add(b)});g.position.z=z;add(g);return g};
  const sb=stumps(8.8);stumps(-8.8);
  const stand=new THREE.Mesh(new THREE.CylinderGeometry(60,48,10,48,1,true),M(0x2a3340,{side:2}));stand.material.side=2;stand.position.y=4;add(stand);
  for(let k=0;k<4;k++){const a=k*Math.PI/2+.8,x=Math.cos(a)*52,z=Math.sin(a)*52;const p=new THREE.Mesh(new THREE.CylinderGeometry(.5,.8,26,8),M(0x889099));p.position.set(x,13,z);const l=new THREE.Mesh(new THREE.BoxGeometry(7,3,.8),new THREE.MeshBasicMaterial({color:0xfff6c8}));l.position.set(x,27,z);l.lookAt(0,10,0);add(p,l)}
  const n=900,pos=new Float32Array(n*3),col=new Float32Array(n*3);
  for(let i=0;i<n;i++){const a=Math.random()*6.283,r=48+Math.random()*9;pos.set([Math.cos(a)*r,1+(r-48)*.6+Math.random(),Math.sin(a)*r],i*3);new THREE.Color().setHSL(Math.random(),.7,.55).toArray(col,i*3)}
  const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.BufferAttribute(pos,3));cg.setAttribute('color',new THREE.BufferAttribute(col,3));add(new THREE.Points(cg,new THREE.PointsMaterial({size:1.4,vertexColors:true})));
  const person=(c,x,z)=>{const g=new THREE.Group(),b=new THREE.Mesh(new THREE.CylinderGeometry(.22,.26,1,12),M(c));b.position.y=.95;const h=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10),M(0xe8bf98));h.position.y=1.65;g.add(b,h);g.position.set(x,0,z);add(g);return g};
  const bw=person(0xffffff,0,-14),bt=person(0x1e5fd8,-.9,8.6);
  const bat=new THREE.Group(),blade=new THREE.Mesh(new THREE.BoxGeometry(.13,.85,.05),M(0xe2c48a));blade.position.y=-.45;bat.add(blade);bat.position.set(-.45,.95,8.0);bat.rotation.order='YXZ';bat.rotation.x=.5;add(bat);
  const bl=new THREE.Mesh(new THREE.SphereGeometry(.11,16,12),M(0xc4232b,{roughness:.4}));add(bl);
  const BZ0=-9.8,BZ=7.4,tg=new THREE.Vector3(0,1,-4),def=new THREE.Vector3(0,1,-4);
  let ball,score,wk,ph,t,dur,line,swung,pend,bT,fl,opp,mineS,tgt,done,round=-1;
  const sc=()=>say('🏏 '+score+'/'+(2-wk)+'  ·  Ball '+Math.min(ball,6)+'/6'+(tgt?'  ·  Beat '+tgt:''));
  const ballAt=s=>{const z=BZ0+(BZ-BZ0)*s,y=s>1?.82-(s-1)*7:s<.6?.12+1.9*(1-(s/.6)**2):.12+.7*Math.sin(Math.min(1,(s-.6)/.4)*Math.PI/2);bl.position.set(line*s,Math.max(.1,y),z)};
  function launch(r,a){ph='fly';fl={u:0,a,r,x0:bl.position.x,z0:bl.position.z,d:r==6?46:r==4?43:r==-1?15:r==2?22:11,pk:r==6?16:9}}
  function endBall(r){ph='out';
    if(r==-1){wk--;pop('CAUGHT!','#ff6b6b')}else if(r>0){score+=r;pop(r==6?'SIX!':r==4?'FOUR!':r+(r>1?' RUNS':' RUN'),r>=4?'#e9a93a':'#fff')}
    sc();setTimeout(next,1200)}
  function wicket(m){ph='out';wk--;pop(m,'#ff6b6b');tw(.5,u=>sb.rotation.x=1.3*u);sc();setTimeout(next,1300)}
  function next(){if(cur!==api)return;if(ball>=6||wk<=0||(P.mode=='cpu'&&score>tgt))return finish();
    ball++;sb.rotation.x=0;line=(Math.random()-.5)*.9;dur=1.45-ball*.06+Math.random()*.15;swung=false;pend=null;ph='run';bT=0;sc()}
  function cmp(){if(mineS==null)return;
    if(opp==null){say('Your score: '+mineS+'. Waiting for '+P.name+' to finish…');return}
    const w=mineS>opp,tie=mineS==opp;say('You '+mineS+'  vs  '+P.name+' '+opp);pop(tie?'TIE':w?'YOU WIN':'YOU LOSE',tie?'#fff':w?'#e9a93a':'#ff6b6b')}
  function finish(){ph='end';done=1;const rb=[['🔁 Play again',()=>{reset();P.mode=='pvp'&&tx({g:'cri',t:'rs'})}]];
    if(P.mode=='cpu'){const w=score>tgt,tie=score==tgt;say('Final '+score+'/'+(2-wk)+'  ·  Target was '+tgt);pop(tie?'TIE':w?'YOU WIN':'YOU LOSE',tie?'#fff':w?'#e9a93a':'#ff6b6b')}
    else{mineS=score;tx({g:'cri',t:'sc',s:score});cmp()}btns(rb)}
  function reset(){round++;score=0;wk=2;ball=0;done=0;mineS=null;opp=null;tgt=P.mode=='cpu'?14+Math.floor(Math.random()*17):0;sb.rotation.x=0;ph='idle';btns([]);
    say('Tap to swing when the ball reaches the bat · tap left/right to aim');setTimeout(next,2200)}
  const api={
    fit(){cam.fov=cam.aspect<1?66:46;cam.updateProjectionMatrix();cam.position.set(0,2.5,cam.aspect<1?14.8:13.4);cam.lookAt(tg)},
    click(e){if(ph!='bowl'||swung)return;swung=true;const rr=R.domElement.getBoundingClientRect(),a=((e.clientX-rr.left)/rr.width-.5)*2.2,q=Math.abs(t-dur);
      let r=0;if(q<.05)r=6;else if(q<.1)r=4;else if(q<.17)r=2;else if(q<.28)r=Math.random()<.3?-1:1;
      pend=r?{r,a}:null;tw(.6,u=>bat.rotation.y=-2.6*(u<.35?u/.35:1-(u-.35)/.65))},
    recv(o){if(o.t=='sc'){opp=o.s;done&&cmp()}else if(o.t=='rs')reset()},
    tick(dt){
      if(ph=='run'){bT+=dt;bw.position.z=-14+4.2*Math.min(1,bT/.9);bw.position.y=Math.abs(Math.sin(bT*14))*.1;bl.position.set(0,1.7,bw.position.z);if(bT>.9){ph='bowl';t=0}}
      else if(ph=='bowl'){t+=dt;ballAt(t/dur);
        if(pend&&t>=dur){launch(pend.r,pend.a);pend=null}
        else if(!pend&&t>dur*1.09){if(!swung||Math.random()<.4)wicket('BOWLED!');else{ph='out';pop('DOT BALL');setTimeout(next,900)}}}
      else if(ph=='fly'){fl.u+=dt/(fl.r==6||fl.r==-1?1.5:1.1);const u=Math.min(1,fl.u),air=fl.r==6||fl.r==-1,p=air?u:1-(1-u)**2;
        bl.position.set(fl.x0+Math.sin(fl.a)*fl.d*p,air?.9+fl.pk*4*u*(1-u):.12+(fl.r==4?.5:.3)*Math.abs(Math.sin(u*10))*(1-u),fl.z0-Math.cos(fl.a)*fl.d*p);
        if(fl.u>=1)endBall(fl.r)}
      tg.lerp(ph=='fly'?bl.position:def,Math.min(1,dt*3));cam.lookAt(tg)}};
  reset();return api};

/* ---------- CONNECT FOUR ---------- */
const drop0=(bb,c,p)=>{for(let r=0;r<6;r++)if(!bb[c+7*r]){bb[c+7*r]=p;return r}return -1};
const four=(bb,p)=>{for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const q=[];for(let k=0;k<4;k++){const x=c+dx*k,y=r+dy*k;if(x<0||x>6||y<0||y>5||bb[x+7*y]!=p)break;q.push(x+7*y)}if(q.length==4)return q}return 0};
GAMES.c4=()=>{
  scene.background=new THREE.Color(0x0b1e2b);
  const grp=new THREE.Group(),blue=M(0x2a5bd7,{roughness:.3,metalness:.4});scene.add(grp);
  for(let c=0;c<7;c++)for(let r=0;r<6;r++){const k=new THREE.Mesh(new THREE.TorusGeometry(.47,.11,12,28),blue);k.position.set((c-3)*1.1,r*1.1+.6,0);grp.add(k)}
  const part=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m||blue);o.position.set(x,y,z);grp.add(o)};
  part(7.9,6.9,.12,0,3.35,-.35,M(0x16337a));part(.3,7.3,1,-4.1,3.35,0);part(.3,7.3,1,4.1,3.35,0);part(8.5,.4,1.4,0,-.05,0,M(0x102a66));
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(8,7.4),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));plane.position.set(0,3.35,.4);grp.add(plane);
  const dg=new THREE.CylinderGeometry(.43,.43,.34,32),gold=M(0xe9a93a,{emissive:0x4a3000,roughness:.3}),red=M(0xe0443a,{emissive:0x400800,roughness:.3});
  let b,turn,over,res,wl,ds,round=-1;
  const my=()=>P.mode=='cpu'?1:(P.host==(round%2==0)?1:2);
  const status=()=>say(over?res:turn==my()?'Your turn · '+(my()==1?'gold':'red')+' discs':(P.mode=='cpu'?'Computer is thinking…':P.name+'’s turn'));
  const end=()=>btns([['🔁 Play again',()=>{reset();P.mode=='pvp'&&tx({g:'c4',t:'rs'})}]]);
  function cpuCol(){const o=3-turn,ok=[];for(let c=0;c<7;c++)if(drop0(b.slice(),c,1)>=0)ok.push(c);
    const tryc=(c,p)=>{const x=b.slice();drop0(x,c,p);return x};
    for(const c of ok)if(four(tryc(c,turn),turn))return c;
    for(const c of ok)if(four(tryc(c,o),o))return c;
    let bs=-1e9,bc=ok[0];ok.forEach(c=>{const x=tryc(c,turn),y=x.slice();let s=[1,2,4,6,4,2,1][c]+Math.random();if(drop0(y,c,o)>=0&&four(y,o))s-=50;if(s>bs){bs=s;bc=c}});return bc}
  function put(c,p){const r=drop0(b,c,p);if(r<0)return false;
    const m=new THREE.Mesh(dg,p==1?gold:red);m.rotation.x=Math.PI/2;const ty=r*1.1+.6;m.position.set((c-3)*1.1,8.8,0);grp.add(m);ds[c+7*r]=m;tw(.35+.07*(6-r),u=>m.position.y=ty+(8.8-ty)*(1-u*u));
    const w=four(b,p);
    if(w){over=1;wl=w;const mm=p==my();res=mm?'🎉 You win!':(P.mode=='cpu'?'Computer wins':P.name+' wins');pop(mm?'VICTORY':'DEFEAT',mm?'#e9a93a':'#ff6b6b');status();end()}
    else if(!b.includes(0)){over=1;res='Draw game';pop('DRAW');status();end()}
    else{turn=3-p;status();if(P.mode=='cpu'&&turn!=my())setTimeout(()=>{if(cur===api&&!over)put(cpuCol(),turn)},800)}
    return true}
  function reset(){(ds||[]).forEach(d=>d&&grp.remove(d));ds=[];b=Array(42).fill(0);turn=1;over=0;wl=0;round++;btns([]);status()}
  const api={
    fit(){look([0,3.3,0],[0,.3,1],8.8,8)},
    tick(){if(wl)wl.forEach(i=>{const s=1+.1*Math.sin(T*8);ds[i]&&ds[i].scale.set(s,1,s)})},
    click(e){if(over||turn!=my())return;const h=pick(e,[plane]);if(!h)return;const c=Math.max(0,Math.min(6,Math.round(h.point.x/1.1+3)));if(put(c,turn)&&P.mode=='pvp')tx({g:'c4',t:'m',c})},
    recv(o){if(o.t=='m'&&!over&&turn!=my())put(o.c,turn);else if(o.t=='rs')reset()}};
  reset();return api};
})();
