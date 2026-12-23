// /* games.js — Hidden Bonding Arcade (3D). Needs index.html's gameRecv hook. Loads three.js from cdnjs. */
// (()=>{
// const TAG='@@G',g$=id=>document.getElementById(id),GAMES={};
// let R,scene,cam,rc,clock,raf,cur=null,P=null,T=0,A=[],Q=[],ro,TH,cid;

// /* ---------- styles + shell ---------- */
// const st=document.createElement('style');
// st.textContent=`#gm{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;background:radial-gradient(120% 80% at 50% 0,#18465e,#071019 70%);color:#e8f0f3;font-family:Figtree,system-ui,sans-serif;padding-top:env(safe-area-inset-top)}
// #gm[hidden],#ginv[hidden],#gmenu[hidden],#gmsg[hidden]{display:none!important}
// #gtop{display:flex;align-items:center;gap:8px;padding:10px 12px;background:rgba(0,0,0,.4);backdrop-filter:blur(8px);border-bottom:1px solid rgba(255,255,255,.08)}
// #gtitle{flex:1;font-weight:700;font-size:1.05rem;letter-spacing:.2px}
// .gb{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:#fff;border-radius:12px;padding:9px 14px;font:600 .95rem Figtree,system-ui,sans-serif;cursor:pointer}
// .gb.main{background:linear-gradient(135deg,#e9a93a,#f2c46a);border-color:#e9a93a;color:#2a1a00}
// .gb:disabled{opacity:.45;cursor:default}
// #gst{flex:1;position:relative;min-height:0;overflow:hidden;touch-action:none}
// #gst canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
// #gmenu{position:absolute;inset:0;overflow:auto;padding:18px;display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;align-content:start;max-width:760px;margin:auto}
// .gc{display:flex;flex-direction:column;gap:6px;padding:16px;border-radius:18px;background:linear-gradient(160deg,rgba(255,255,255,.12),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.14);box-shadow:0 10px 30px rgba(0,0,0,.35)}
// .gc i{font-style:normal;font-size:2.4rem;line-height:1}
// .gc small{color:#9fb6c3;margin-bottom:6px}
// #gmsg{white-space:pre-line;position:absolute;top:10px;left:50%;transform:translateX(-50%);max-width:94%;background:rgba(0,0,0,.55);backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.15);padding:8px 16px;border-radius:20px;text-align:center;font-weight:600;font-size:.95rem;pointer-events:none}
// #ghud{position:absolute;left:0;right:0;bottom:0;padding:12px 12px max(14px,env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
// #gpop{position:absolute;left:0;right:0;top:30%;text-align:center;font-size:clamp(2.2rem,12vw,5rem);font-weight:800;text-shadow:0 4px 28px #000;pointer-events:none;opacity:0}
// @keyframes gp{0%{transform:scale(.3);opacity:0}25%{transform:scale(1.12);opacity:1}75%{opacity:1}100%{transform:scale(1);opacity:0}}
// #ginv{position:fixed;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:40;display:flex;gap:10px;align-items:center;background:#12212b;color:#e8f0f3;border:1px solid #4cc2ad;border-radius:16px;padding:10px 14px;box-shadow:0 10px 30px rgba(0,0,0,.5);max-width:94%;font-size:.95rem}`;
// document.head.append(st);
// const root=document.createElement('div');root.id='gm';root.hidden=true;
// root.innerHTML='<div id="gtop"><button id="gback" class="gb" hidden>←</button><b id="gtitle">Game Arcade</b><button id="gx" class="gb" aria-label="Close">✕</button></div><div id="gst"><div id="gmenu"></div><div id="gmsg" hidden></div><div id="gpop"></div><div id="ghud"></div></div>';
// document.body.append(root);
// const inv=document.createElement('div');inv.id='ginv';inv.hidden=true;document.body.append(inv);
// const gbtn=document.createElement('button');gbtn.className='tool';gbtn.textContent='🎮';gbtn.title='Play games';gbtn.setAttribute('aria-label','Play games');
// g$('clip').after(gbtn);

// /* ---------- helpers ---------- */
// const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.5,metalness:.1},o||{}));
// const eo=u=>1-(1-u)**3,tw=(d,f,k)=>A.push({t:0,d,f,k});
// const say=t=>{const e=g$('gmsg');e.hidden=!t;e.textContent=t||''};
// const btns=l=>{const h=g$('ghud');h.textContent='';l.filter(Boolean).forEach(([n,f])=>{const b=document.createElement('button');b.className='gb main';b.textContent=n;b.onclick=f;h.append(b)})};
// const pop=(t,c)=>{const e=g$('gpop');e.textContent=t;e.style.color=c||'#fff';e.style.animation='none';void e.offsetWidth;e.style.animation='gp 1.4s ease forwards'};
// const tx=(o,to)=>call('send',S.code,S.id,to||P.to,TAG+JSON.stringify(o),null).catch(()=>say('⚠ Connection problem'));
// const look=(t,dir,w,h)=>{const d=Math.max(h,w/cam.aspect)/.75,v=new THREE.Vector3(...dir).normalize().multiplyScalar(d);cam.position.set(t[0]+v.x,t[1]+v.y,t[2]+v.z);cam.lookAt(t[0],t[1],t[2])};
// const pick=(e,o)=>{const r=R.domElement.getBoundingClientRect();rc.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-((e.clientY-r.top)/r.height)*2+1},cam);return rc.intersectObjects(o,false)[0]};
// const three=()=>window.THREE?Promise.resolve():TH||(TH=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';s.onload=ok;s.onerror=()=>{TH=null;no(new Error('3D engine could not load. Check your internet.'))};document.head.append(s)}));

// /* ---------- renderer ---------- */
// function size(){if(!R)return;const s=g$('gst'),w=s.clientWidth||1,h=s.clientHeight||1;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();cur&&cur.fit&&cur.fit()}
// function loop(){raf=requestAnimationFrame(loop);const dt=Math.min(.05,clock.getDelta());T+=dt;
//   const a=A;A=[];a.forEach(x=>{x.t+=dt;const u=Math.min(1,x.d?x.t/x.d:1);x.f(u);if(u<1)A.push(x);else x.k&&x.k()});
//   cur&&cur.tick&&cur.tick(dt);R.render(scene,cam)}
// function initR(){
//   R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio||1,2));g$('gst').prepend(R.domElement);
//   scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(45,1,.1,300);rc=new THREE.Raycaster();clock=new THREE.Clock();
//   scene.add(new THREE.HemisphereLight(0xffffff,0x334455,.95));
//   const d=new THREE.DirectionalLight(0xffffff,.85);d.position.set(6,12,8);scene.add(d);
//   ro=new ResizeObserver(size);ro.observe(g$('gst'));size();
//   R.domElement.onpointerdown=e=>{cur&&cur.click&&cur.click(e)};loop();
// }
// function stop(){cancelAnimationFrame(raf);ro&&ro.disconnect();if(R){R.dispose();R.domElement.remove();R=null}cur=null;A=[];Q.length=0;say('');btns([]);g$('gpop').textContent=''}

// /* ---------- menu, lobby, invites ---------- */
// const LIST=[['ttt','⭕','3D Tic-Tac-Toe','Glowing board, quick duel'],['war','🚢','Warship Battle','Hunt the enemy fleet'],['cri','🏏','Cricket','One bowls, one bats. Live'],['snl','🐍','Snakes & Ladders','Roll, climb, slide'],['rev','⚫','Reversi','Flip discs, own the board'],['lud','🎲','Ludo','Race your pieces home'],['pen','⚽','Penalty Shootout','Aim, shoot, dive'],['chk','🏁','Checkers','Jump and crown kings'],['c4','🔴','Connect Four','Drop discs, link four']];
// const friend=()=>{const k=S&&S.sel;return k&&k.indexOf('g:')!==0?userOf(k)||null:null};
// let pickU=null;
// function invite(id,u,ov){P={mode:'pvp',to:u.id,name:u.name,host:true,want:id,ov};g$('gmenu').hidden=true;g$('gback').hidden=false;say('Invite sent to '+u.name+'. Waiting for them to accept…');btns([['Cancel',back]]);tx({t:'inv',g:id,ov})}
// function chooseOv(u){g$('gmenu').hidden=true;g$('gback').hidden=false;say('How many overs each?');btns([1,2,3,5].map(n=>[n+(n>1?' overs':' over'),()=>invite('cri',u,n)]).concat([['← Back',menu]]))}
// function menu(){stop();P=null;g$('gtitle').textContent='Game Arcade';g$('gback').hidden=true;
//   const m=g$('gmenu');m.hidden=false;m.textContent='';const f=friend(),u=f||(pickU&&users.find(x=>x.id==pickU.id))||null;
//   const bar=document.createElement('div');bar.style.cssText='grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;align-items:center';
//   const t=document.createElement('b');t.textContent=u?'Playing with '+u.name:users.length?'Choose who to play with:':'Nobody else is in this room yet';bar.append(t);
//   if(!f)users.forEach(x=>{const b=document.createElement('button');b.className='gb'+(u&&u.id==x.id?' main':'');b.textContent=x.name;b.onclick=()=>{pickU=x;menu()};bar.append(b)});
//   m.append(bar);
//   LIST.forEach(([id,ic,nm,ds])=>{const c=document.createElement('div');c.className='gc';c.innerHTML='<i>'+ic+'</i><b>'+nm+'</b><small>'+ds+'</small>';
//     const b=document.createElement('button');b.className='gb main';b.textContent='▶ Play';b.disabled=!u;b.onclick=()=>id=='cri'?chooseOv(u):invite(id,u);c.append(b);m.append(c)});}
// const back=()=>{if(P&&P.mode=='pvp')tx({t:'x'});menu()};
// async function launch(id,p){
//   P=p;cid=id;g$('gmenu').hidden=true;g$('gback').hidden=false;g$('gtitle').textContent=LIST.find(x=>x[0]==id)[2];say('Loading 3D…');btns([]);
//   try{await three()}catch(e){say(e.message);btns([['Back',back]]);return}
//   if(R){cancelAnimationFrame(raf);ro&&ro.disconnect();R.dispose();R.domElement.remove();R=null}
//   initR();say('');cur=GAMES[id]();size();
//   if(p.mode=='pvp'&&!p.host&&!p.acked){p.acked=1;tx({t:'acc'})}
//   Q.splice(0).forEach(o=>cur.recv&&cur.recv(o));
// }
// function banner(from,id,ov){const g=LIST.find(x=>x[0]==id);if(!g)return;inv.hidden=false;inv.textContent='';
//   const s=document.createElement('span');s.textContent=g[1]+' '+from+' wants to play '+g[2]+(ov?' ('+ov+' over'+(ov>1?'s':'')+')':'');
//   const y=document.createElement('button');y.className='gb main';y.textContent='Play';
//   y.onclick=()=>{inv.hidden=true;const u=users.find(x=>x.name==from);if(!u)return;root.hidden=false;launch(id,{mode:'pvp',to:u.id,name:from,host:false,ov})};
//   const n=document.createElement('button');n.className='gb';n.textContent='No';n.onclick=()=>{inv.hidden=true;const u=users.find(x=>x.name==from);u&&tx({t:'no'},u.id)};
//   inv.append(s,y,n);try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}clearTimeout(banner.t);banner.t=setTimeout(()=>inv.hidden=true,60000)}
// window.gameRecv=m=>{
//   if(m.to!=='me'||Math.abs(Date.now()-m.t)>120000)return;
//   let o;try{o=JSON.parse(String(m.text).slice(TAG.length))}catch(e){return}
//   if(o.t=='inv')return banner(m.fromName,o.g,o.ov);
//   if(!P||P.mode!='pvp'||P.name!==m.fromName)return;
//   if(o.t=='no'){if(P.want&&!cur){say(P.name+' declined the invite');btns([['Back to arcade',menu]])}return}
//   if(o.t=='acc'){if(P.want&&!cur)launch(P.want,P);return}
//   if(o.t=='x'){say('👋 '+P.name+' left the game');btns([['Back to arcade',menu]]);return}
//   if(cur&&o.g==cid)cur.recv&&cur.recv(o);else Q.push(o)};
// gbtn.onclick=()=>{root.hidden=false;if(R){clock.getDelta();loop()}else if(!P)menu()};
// g$('gx').onclick=()=>{root.hidden=true;cancelAnimationFrame(raf)};
// g$('gback').onclick=back;
// const hb=document.createElement('button');hb.textContent='🎮 Play';hb.title='Play a game with this person';hb.onclick=gbtn.onclick;g$('voice').before(hb);

// /* ---------- 3D TIC-TAC-TOE ---------- */
// const L3=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
// const win3=b=>{for(const l of L3)if(b[l[0]]&&b[l[0]]==b[l[1]]&&b[l[0]]==b[l[2]])return l;return 0};
// const neg3=(b,p)=>{if(win3(b))return -1;if(!b.includes(''))return 0;let m=-9;b.forEach((v,i)=>{if(v)return;b[i]=p;m=Math.max(m,-neg3(b,p=='X'?'O':'X'));b[i]=''});return m};
// const best3=(b,p)=>{let bs=-9,bm=0;b.forEach((v,i)=>{if(v)return;b[i]=p;const s=-neg3(b,p=='X'?'O':'X');b[i]='';if(s>bs){bs=s;bm=i}});return bm};
// GAMES.ttt=()=>{
//   scene.background=new THREE.Color(0x0b1e2b);
//   const grp=new THREE.Group();scene.add(grp);
//   const base=new THREE.Mesh(new THREE.BoxGeometry(4.5,.4,4.5),M(0x17695f,{metalness:.4,roughness:.3}));base.position.y=-.4;grp.add(base);
//   const cells=[];for(let i=0;i<9;i++){const c=new THREE.Mesh(new THREE.BoxGeometry(1.2,.16,1.2),M(0x1d3340,{roughness:.35,metalness:.3}));c.position.set((i%3-1)*1.35,-.12,(Math.floor(i/3)-1)*1.35);c.userData.i=i;grp.add(c);cells.push(c)}
//   let b,turn,over,res,round=-1,pcs=[],wl;
//   const my=()=>P.mode=='cpu'?'X':(P.host==(round%2==0)?'X':'O'),oth=p=>p=='X'?'O':'X';
//   const mk=p=>{if(p=='O'){const m=new THREE.Mesh(new THREE.TorusGeometry(.38,.14,16,32),M(0x4cc2ad,{emissive:0x0a3a33}));m.rotation.x=Math.PI/2;m.position.y=.14;return m}
//     const m=new THREE.Group();[1,-1].forEach(s=>{const a=new THREE.Mesh(new THREE.BoxGeometry(1,.28,.28),M(0xe9a93a,{emissive:0x553300}));a.rotation.y=s*Math.PI/4;a.position.y=.14;m.add(a)});return m};
//   const status=()=>say(over?res:turn==my()?'Your turn · you are '+my():(P.mode=='cpu'?'Computer is thinking…':P.name+'’s turn'));
//   const end=()=>btns([['🔁 Play again',()=>{reset();P.mode=='pvp'&&tx({g:'ttt',t:'rs'})}]]);
//   function put(i,p){b[i]=p;const w=new THREE.Group();w.add(mk(p));w.position.set(cells[i].position.x,3,cells[i].position.z);grp.add(w);pcs[i]=w;tw(.5,u=>w.position.y=3*(1-eo(u)));
//     const l=win3(b);
//     if(l){over=1;wl=l;const m=b[l[0]]==my();res=m?'🎉 You win!':(P.mode=='cpu'?'Computer wins':P.name+' wins');pop(m?'VICTORY':'DEFEAT',m?'#e9a93a':'#ff6b6b');status();end()}
//     else if(!b.includes('')){over=1;res='Draw game';pop('DRAW');status();end()}
//     else{turn=oth(p);status();if(P.mode=='cpu'&&turn!=my())setTimeout(()=>{if(cur!==api||over)return;const e=b.map((v,k)=>v?-1:k).filter(k=>k>=0);put(Math.random()<.2?e[Math.floor(Math.random()*e.length)]:best3(b,turn),turn)},700)}}
//   function reset(){pcs.forEach(p=>grp.remove(p));pcs=[];b=Array(9).fill('');turn='X';over=0;wl=0;round++;btns([]);status()}
//   const api={
//     fit(){look([0,0,0],[0,1.35,1],5,5.2)},
//     tick(){grp.rotation.y=Math.sin(T*.5)*.07;if(wl)wl.forEach(i=>{const s=1+.14*Math.sin(T*8);pcs[i]&&pcs[i].scale.set(s,s,s)})},
//     click(e){const h=pick(e,cells);if(!h||over||turn!=my())return;const i=h.object.userData.i;if(b[i])return;put(i,turn);P.mode=='pvp'&&tx({g:'ttt',t:'m',i})},
//     recv(o){if(o.t=='m'&&!over&&turn!=my()&&!b[o.i])put(o.i,turn);else if(o.t=='rs')reset()}};
//   reset();return api};

// /* ---------- WARSHIP BATTLE ---------- */
// GAMES.war=()=>{
//   const N=10,SZ=[5,4,3,3,2];
//   scene.background=new THREE.Color(0x061622);scene.fog=new THREE.Fog(0x061622,20,48);
//   const sea=new THREE.Mesh(new THREE.PlaneGeometry(44,44,44,44),M(0x0d6a9a,{roughness:.2,metalness:.3,flatShading:true}));sea.rotation.x=-Math.PI/2;sea.position.y=-.3;scene.add(sea);
//   const pa=sea.geometry.attributes.position,EN=new THREE.Group(),ME=new THREE.Group();scene.add(EN,ME);
//   [EN,ME].forEach(g=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(N,N),new THREE.MeshBasicMaterial({color:0x4cc2ad,transparent:true,opacity:.2}));p.rotation.x=-Math.PI/2;g.add(p);g.userData.plane=p;const gr=new THREE.GridHelper(N,N,0x7be0cc,0x2a8f95);gr.position.y=.02;g.add(gr)});
//   let view,mine,ef,onMine,onEn,efSh,turn,over,started,eLeft,cq,round=-1;
//   const fleet=()=>{const gr=Array(100).fill(-1),sh=[];SZ.forEach((s,id)=>{for(;;){const h=Math.random()<.5,x=Math.floor(Math.random()*(h?N-s+1:N)),y=Math.floor(Math.random()*(h?N:N-s+1)),c=[];for(let k=0;k<s;k++)c.push((h?y:y+k)*N+(h?x+k:x));if(c.every(i=>gr[i]<0)){c.forEach(i=>gr[i]=id);sh.push({c,h,hit:0});break}}});return{gr,sh}};
//   const take=(f,sh,i)=>{const id=f.gr[i];sh[i]=id>=0?2:1;if(id<0)return{h:0};const s=f.sh[id];s.hit++;const k=s.hit==s.c.length;return{h:1,s:k?s.c:0,o:k&&f.sh.every(x=>x.hit==x.c.length)?1:0}};
//   const shipMesh=(c,h)=>{const n=c.length,g=new THREE.Group();
//     const hull=new THREE.Mesh(new THREE.BoxGeometry(n-.2,.34,.62),M(0x8a9aa6,{metalness:.5,roughness:.35}));hull.position.y=.05;
//     const bow=new THREE.Mesh(new THREE.ConeGeometry(.31,.45,4),M(0x8a9aa6,{metalness:.5}));bow.rotation.z=-Math.PI/2;bow.rotation.x=Math.PI/4;bow.position.set((n-.2)/2+.2,.05,0);
//     const deck=new THREE.Mesh(new THREE.BoxGeometry(n*.38,.3,.4),M(0xd5dde2));deck.position.set(-n*.1,.3,0);
//     const gun=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.55,8),M(0x2b3238));gun.rotation.z=Math.PI/2;gun.position.set(n*.28,.32,0);
//     g.add(hull,bow,deck,gun);const a=c[0],z=c[n-1];
//     g.position.set(((a%N)+(z%N))/2-4.5,.15,(Math.floor(a/N)+Math.floor(z/N))/2-4.5);g.rotation.y=h?0:Math.PI/2;g.userData.t=1;return g};
//   const mark=(g,i,hit)=>{const m=hit?new THREE.Mesh(new THREE.SphereGeometry(.32,16,12),M(0xff4a2b,{emissive:0xff3300,emissiveIntensity:.9})):new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.06,20),M(0xdfeaf0,{emissive:0x335566}));
//     m.position.set(i%N-4.5,hit?.4:.05,Math.floor(i/N)-4.5);m.userData.t=1;m.scale.setScalar(.01);g.add(m);tw(.45,u=>m.scale.setScalar(Math.max(.01,eo(u)*(1+.3*Math.sin(u*Math.PI)))))};
//   const drawMine=()=>{ME.children.filter(c=>c.userData.s).forEach(c=>ME.remove(c));mine.sh.forEach(s=>{const m=shipMesh(s.c,s.h);m.userData.s=1;ME.add(m)})};
//   function ui(){EN.visible=view=='en';ME.visible=view=='me';
//     say(over||((view=='en'?(turn?'🎯 Your turn: tap enemy waters to fire':(P.mode=='cpu'?'Enemy is aiming…':P.name+' is aiming…')):'Your fleet')+'  ·  Enemy ships: '+eLeft));
//     btns([view=='en'?['🚢 My fleet',()=>{view='me';ui()}]:['🎯 Enemy waters',()=>{view='en';ui()}],view=='me'&&!started&&!over?['🔀 Shuffle',()=>{mine=fleet();drawMine()}]:0,over?['🔁 Rematch',()=>{init();P.mode=='pvp'&&tx({g:'war',t:'rs'})}]:0])}
//   function init(){round++;[EN,ME].forEach(g=>g.children.filter(c=>c.userData.t).forEach(c=>g.remove(c)));
//     mine=fleet();onMine=Array(100).fill(0);onEn=Array(100).fill(0);efSh=[];ef=P.mode=='cpu'?fleet():null;eLeft=5;cq=[];over=0;started=0;view='en';
//     turn=P.mode=='cpu'||P.host==(round%2==0);drawMine();ui()}
//   function got(i,r){onEn[i]=r.h?2:1;mark(EN,i,r.h);if(r.s){eLeft--;EN.add(shipMesh(r.s,r.s[1]-r.s[0]==1))}
//     if(r.o){over='🏆 Victory! Enemy fleet destroyed';pop('VICTORY','#e9a93a')}
//     else{turn=false;pop(r.s?'SUNK!':r.h?'HIT!':'MISS',r.h?'#ff6a3d':'#cfe8f2');if(P.mode=='cpu')setTimeout(cpuShot,1000)}ui()}
//   function hitMe(i){const r=take(mine,onMine,i);started=1;mark(ME,i,r.h);
//     if(r.o){over='💥 Defeat: your fleet was sunk';pop('DEFEAT','#ff6b6b')}else{turn=true;pop(r.s?'SHIP LOST':r.h?'YOU’RE HIT':'ENEMY MISSED',r.h?'#ff6b6b':'#9fd6c8')}ui();return r}
//   function cpuShot(){if(cur!==api||over)return;let i;
//     while(cq.length){const c=cq.pop();if(!onMine[c]){i=c;break}}
//     if(i==null){let o=[];for(let k=0;k<100;k++)if(!onMine[k]&&((k%N)+Math.floor(k/N))%2==0)o.push(k);if(!o.length)for(let k=0;k<100;k++)if(!onMine[k])o.push(k);i=o[Math.floor(Math.random()*o.length)]}
//     const r=hitMe(i);if(r.s)cq=[];else if(r.h)[i-1,i+1,i-N,i+N].forEach(n=>{if(n>=0&&n<100&&!onMine[n]&&(Math.abs(n-i)==N||Math.floor(n/N)==Math.floor(i/N)))cq.push(n)})}
//   const api={
//     fit(){look([0,0,.5],[0,1.6,1.1],11,12)},
//     tick(){for(let i=0;i<pa.count;i++)pa.setZ(i,Math.sin(pa.getX(i)*.6+T*1.3)*.1+Math.cos(pa.getY(i)*.5+T)*.09);pa.needsUpdate=true},
//     click(e){if(view!='en'||!turn||over)return;const h=pick(e,[EN.userData.plane]);if(!h)return;
//       const c=Math.floor(h.point.x+5),r=Math.floor(h.point.z+5);if(c<0||c>9||r<0||r>9)return;const i=r*N+c;if(onEn[i])return;started=1;turn=false;
//       if(P.mode=='cpu')got(i,take(ef,efSh,i));else{tx({g:'war',t:'f',i});ui()}},
//     recv(o){if(o.t=='f'&&!over){const r=hitMe(o.i);tx({g:'war',t:'r',i:o.i,h:r.h,s:r.s,o:r.o})}else if(o.t=='r'&&!over)got(o.i,o);else if(o.t=='rs')init()}};
//   init();return api};

// /* ---------- CRICKET: live bowler vs batter ---------- */
// GAMES.cri=()=>{
//   scene.background=new THREE.Color(0x6fb8f0);scene.fog=new THREE.Fog(0x9bd0f5,45,125);
//   const add=(...m)=>scene.add(...m);
//   const gnd=new THREE.Mesh(new THREE.CircleGeometry(70,64),M(0x2e8b46,{roughness:.9,metalness:0}));gnd.rotation.x=-Math.PI/2;add(gnd);
//   const rope=new THREE.Mesh(new THREE.RingGeometry(41,41.5,96),new THREE.MeshBasicMaterial({color:0xffffff,side:2}));rope.rotation.x=-Math.PI/2;rope.position.y=.03;add(rope);
//   const pit=new THREE.Mesh(new THREE.BoxGeometry(3.2,.05,24),M(0xcaa468,{roughness:.9}));pit.position.y=.03;add(pit);
//   [7.2,-7.2].forEach(z=>{const l=new THREE.Mesh(new THREE.BoxGeometry(3.2,.01,.06),new THREE.MeshBasicMaterial({color:0xffffff}));l.position.set(0,.07,z);add(l)});
//   const stumps=z=>{const g=new THREE.Group();[-.12,0,.12].forEach(x=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.75,8),M(0xf5e6c8));s.position.set(x,.375,0);g.add(s)});[-.06,.06].forEach(x=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.12,.025,.03),M(0xe9a93a));b.position.set(x,.76,0);g.add(b)});g.position.z=z;add(g);return g};
//   const sb=stumps(8.8);stumps(-8.8);
//   const stand=new THREE.Mesh(new THREE.CylinderGeometry(60,48,10,48,1,true),M(0x2a3340));stand.material.side=2;stand.position.y=4;add(stand);
//   for(let k=0;k<4;k++){const a=k*Math.PI/2+.8,x=Math.cos(a)*52,z=Math.sin(a)*52;const p=new THREE.Mesh(new THREE.CylinderGeometry(.5,.8,26,8),M(0x889099));p.position.set(x,13,z);const l=new THREE.Mesh(new THREE.BoxGeometry(7,3,.8),new THREE.MeshBasicMaterial({color:0xfff6c8}));l.position.set(x,27,z);l.lookAt(0,10,0);add(p,l)}
//   const n=900,pos=new Float32Array(n*3),col=new Float32Array(n*3);
//   for(let i=0;i<n;i++){const a=Math.random()*6.283,r=48+Math.random()*9;pos.set([Math.cos(a)*r,1+(r-48)*.6+Math.random(),Math.sin(a)*r],i*3);new THREE.Color().setHSL(Math.random(),.7,.55).toArray(col,i*3)}
//   const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.BufferAttribute(pos,3));cg.setAttribute('color',new THREE.BufferAttribute(col,3));add(new THREE.Points(cg,new THREE.PointsMaterial({size:1.4,vertexColors:true})));
//   const person=(c,x,z)=>{const g=new THREE.Group(),b=new THREE.Mesh(new THREE.CylinderGeometry(.22,.26,1,12),M(c));b.position.y=.95;const h=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10),M(0xe8bf98));h.position.y=1.65;g.add(b,h);g.position.set(x,0,z);add(g);return g};
//   const bw=person(0xffffff,0,-14);person(0x1e5fd8,-.9,8.6);
//   const bat0=new THREE.Group(),blade=new THREE.Mesh(new THREE.BoxGeometry(.13,.85,.05),M(0xe2c48a));blade.position.y=-.45;bat0.add(blade);bat0.position.set(-.45,.95,8.0);bat0.rotation.order='YXZ';bat0.rotation.x=.5;add(bat0);
//   const bl=new THREE.Mesh(new THREE.SphereGeometry(.11,16,12),M(0xc4232b,{roughness:.4}));add(bl);
//   const ring=new THREE.Mesh(new THREE.TorusGeometry(.3,.05,8,28),new THREE.MeshBasicMaterial({color:0xffd34d}));ring.rotation.x=Math.PI/2;ring.visible=false;add(ring);
//   const BZ0=-9.8,BZ=7.4,tg=new THREE.Vector3(0,1,-4),def=new THREE.Vector3(0,1,-4);
//   const ov=P.ov||2,maxB=ov*6,wkMax=ov<=2?2:3;
//   let inn,score,wk,balls,s1,ph,t,dur,line,bf,swung,pend,bT,fl,hint='',qb,round=-1;
//   const bat=()=>P.host==((inn==1)==(round%2==0));
//   const sc=()=>say((bat()?'🏏 You are batting':'🎯 You are bowling')+'  ·  '+score+'/'+wk+'  ·  Over '+Math.floor(balls/6)+'.'+balls%6+' of '+ov+(inn==2?'  ·  Target '+(s1+1):'')+'\n'+hint);
//   const ballAt=s=>{const z=BZ0+(BZ-BZ0)*s,hb=.3+.8*(1-bf);let y;
//     if(s<bf)y=.12+1.9*(1-(s/bf)**2);else if(s<=1)y=.12+hb*Math.sin((s-bf)/(1-bf)*Math.PI/2);else y=.12+hb-(s-1)*7;
//     bl.position.set(line*s,Math.max(.1,y),z)};
//   function deliver(x,z){line=Math.max(-1.2,Math.min(1.2,x));bf=Math.max(.45,Math.min(.93,(z-BZ0)/(BZ-BZ0)));dur=2.05-.85*bf;swung=false;pend=null;ph='run';bT=0;hint=bat()?'Tap to swing when the ball reaches the bat · tap left/right to aim':'Ball is on its way…';sc()}
//   function launch(r,a){ph='fly';fl={u:0,a,r,x0:bl.position.x,z0:bl.position.z,d:r==6?46:r==4?43:r==-1?15:r==2?22:11,pk:r==6?16:9}}
//   function after(){if(cur!==api)return;sc();const over=balls>=maxB||wk>=wkMax;
//     if(inn==1){if(over)return brk()}else if(over||score>s1)return fin();next()}
//   function endBall(r){ph='out';if(r==-1){wk++;pop('CAUGHT!','#ff6b6b')}else{score+=r;pop(r==6?'SIX!':r==4?'FOUR!':r+(r>1?' RUNS':' RUN'),r>=4?'#e9a93a':'#fff')}setTimeout(after,1200)}
//   function wicket(m){ph='out';wk++;pop(m,'#ff6b6b');tw(.5,u=>sb.rotation.x=1.3*u);setTimeout(after,1300)}
//   function res(r,a){if(ph!='bowl'&&ph!='run')return;balls++;
//     if(r==-2){ballAt(1.09);wicket('BOWLED!')}
//     else if(r==0){ph='out';pop('DOT BALL');setTimeout(after,1100)}
//     else{if(!bat())ballAt(1);launch(r,a)}}
//   function decide(r,a){res(r,a);tx({g:'cri',t:'r',r,a})}
//   function next(){sb.rotation.x=0;ring.visible=false;qb&&!bat()&&(qb=null);
//     ph=bat()?'wait':'aim';hint=bat()?'Bowler is getting ready…':'Tap the pitch where the ball should land (line & length)';sc();
//     if(bat()&&qb){const q=qb;qb=null;deliver(q.x,q.z)}}
//   function brk(){ph='break';s1=score;pop('INNINGS BREAK','#fff');say('Innings 1: '+s1+'/'+wk+'\nRoles swap. Target '+(s1+1));
//     setTimeout(()=>{if(cur!==api)return;inn=2;score=0;wk=0;balls=0;qb=null;next()},3400)}
//   function fin(){ph='end';const b1=P.host==(round%2==0),mine=b1?s1:score,th=b1?score:s1,w=mine>th,tie=mine==th;
//     say('You '+mine+'  vs  '+P.name+' '+th);pop(tie?'TIE':w?'YOU WIN':'YOU LOSE',tie?'#fff':w?'#e9a93a':'#ff6b6b');
//     btns([['🔁 Play again',()=>{reset();tx({g:'cri',t:'rs'})}]])}
//   function reset(){round++;inn=1;score=0;wk=0;balls=0;s1=0;qb=null;ph='idle';sb.rotation.x=0;btns([]);ring.visible=false;say('Get ready… '+ov+' over'+(ov>1?'s':'')+' each');setTimeout(()=>{if(cur===api)next()},1800)}
//   const api={
//     fit(){cam.fov=cam.aspect<1?66:46;cam.updateProjectionMatrix();cam.position.set(0,2.5,cam.aspect<1?14.8:13.4);cam.lookAt(tg)},
//     click(e){
//       if(ph=='aim'){const h=pick(e,[pit]);if(!h)return;const x=h.point.x,z=Math.max(-4,Math.min(6.4,h.point.z));deliver(x,z);ring.position.set(line*bf,.07,BZ0+(BZ-BZ0)*bf);ring.visible=true;tx({g:'cri',t:'b',x:line,z});return}
//       if(ph!='bowl'||!bat()||swung)return;swung=true;const rr=R.domElement.getBoundingClientRect(),a=((e.clientX-rr.left)/rr.width-.5)*2.2,q=Math.abs(t-dur)+Math.abs(line)*.06;
//       let r=0;if(q<.05)r=6;else if(q<.1)r=4;else if(q<.17)r=2;else if(q<.28)r=Math.random()<.3?-1:1;
//       pend=r?{r,a}:null;tw(.6,u=>bat0.rotation.y=-2.6*(u<.35?u/.35:1-(u-.35)/.65))},
//     recv(o){
//       if(o.t=='b'){if(bat()){if(ph=='wait')deliver(o.x,o.z);else qb=o}}
//       else if(o.t=='r'){if(!bat())res(o.r,o.a)}
//       else if(o.t=='rs')reset()},
//     tick(dt){
//       if(ph=='run'){bT+=dt;bw.position.z=-14+4.2*Math.min(1,bT/.9);bw.position.y=Math.abs(Math.sin(bT*14))*.1;bl.position.set(0,1.7,bw.position.z);if(bT>.9){ph='bowl';t=0}}
//       else if(ph=='bowl'){t+=dt;
//         if(bat()){ballAt(t/dur);
//           if(pend&&t>=dur){const p=pend;pend=null;decide(p.r,p.a)}
//           else if(!pend&&t>dur*1.09)decide(swung&&Math.random()>=.4?0:-2,0)}
//         else ballAt(Math.min(1,t/dur))}
//       else if(ph=='fly'){fl.u+=dt/(fl.r==6||fl.r==-1?1.5:1.1);const u=Math.min(1,fl.u),air=fl.r==6||fl.r==-1,p=air?u:1-(1-u)**2;
//         bl.position.set(fl.x0+Math.sin(fl.a)*fl.d*p,air?.9+fl.pk*4*u*(1-u):.12+(fl.r==4?.5:.3)*Math.abs(Math.sin(u*10))*(1-u),fl.z0-Math.cos(fl.a)*fl.d*p);
//         if(fl.u>=1)endBall(fl.r)}
//       tg.lerp(ph=='fly'?bl.position:def,Math.min(1,dt*3));cam.lookAt(tg)}};
//   reset();return api};

// /* ---------- SNAKES & LADDERS ---------- */
// GAMES.snl=()=>{
//   scene.background=new THREE.Color(0x0e2233);
//   const LAD={4:14,9:31,20:38,28:84,40:59,51:67,63:81,71:91},SNK={17:7,54:34,62:19,64:60,87:24,93:73,95:75,99:78};
//   const cell=n=>{const i=n-1,r=Math.floor(i/10);return[r%2?9-i%10:i%10,r]},xz=n=>{const[c,r]=cell(n);return[c-4.5,4.5-r]},px=n=>{const[c,r]=cell(n);return[c*100+50,(9-r)*100+50]};
//   const cv=document.createElement('canvas');cv.width=cv.height=1000;const x=cv.getContext('2d');
//   for(let k=1;k<=100;k++){const[c,r]=cell(k);x.fillStyle=k==100?'#ffd36b':(c+r)%2?'#f6e2a8':'#8fd8c8';x.fillRect(c*100,(9-r)*100,100,100);x.strokeStyle='rgba(20,60,70,.25)';x.lineWidth=2;x.strokeRect(c*100,(9-r)*100,100,100);x.fillStyle='#34505a';x.font='700 24px Figtree,Arial,sans-serif';x.fillText(k,c*100+8,(9-r)*100+28)}
//   x.lineCap='round';
//   Object.entries(LAD).forEach(([a,b])=>{const p=px(+a),q=px(+b),dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy),nx=-dy/L*15,ny=dx/L*15;
//     x.strokeStyle='#6b3f16';x.lineWidth=9;[1,-1].forEach(s=>{x.beginPath();x.moveTo(p[0]+nx*s,p[1]+ny*s);x.lineTo(q[0]+nx*s,q[1]+ny*s);x.stroke()});
//     x.strokeStyle='#c28a47';x.lineWidth=6;for(let d=26;d<L-14;d+=32){const u=d/L;x.beginPath();x.moveTo(p[0]+dx*u+nx,p[1]+dy*u+ny);x.lineTo(p[0]+dx*u-nx,p[1]+dy*u-ny);x.stroke()}});
//   Object.entries(SNK).forEach(([a,b],k)=>{const p=px(+a),q=px(+b),dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,pts=[];
//     for(let i=0;i<=40;i++){const u=i/40,w=Math.sin(u*Math.PI*3+k)*26*Math.sin(u*Math.PI*.9+.15);pts.push([p[0]+dx*u+nx*w,p[1]+dy*u+ny*w])}
//     const path=(w,c)=>{x.lineWidth=w;x.strokeStyle=c;x.beginPath();pts.forEach((s,i)=>i?x.lineTo(s[0],s[1]):x.moveTo(s[0],s[1]));x.stroke()};
//     const cl=[['#1f6b2e','#6fe07a'],['#7a1d2b','#f06a80'],['#4b2a8a','#b48cf0'],['#8a5a0e','#f5c54e']][k%4];
//     path(24,'rgba(0,0,0,.35)');path(18,cl[0]);path(9,cl[1]);
//     x.fillStyle=cl[0];x.beginPath();x.arc(p[0],p[1],19,0,7);x.fill();x.fillStyle='#fff';[-8,8].forEach(o=>{x.beginPath();x.arc(p[0]+nx*o+(dx/L)*-5,p[1]+ny*o+(dy/L)*-5,5,0,7);x.fill()});
//     x.fillStyle='#111';[-8,8].forEach(o=>{x.beginPath();x.arc(p[0]+nx*o+(dx/L)*-5,p[1]+ny*o+(dy/L)*-5,2.4,0,7);x.fill()});
//     x.strokeStyle='#e0243a';x.lineWidth=3;x.beginPath();x.moveTo(p[0]-(dx/L)*17,p[1]-(dy/L)*17);x.lineTo(p[0]-(dx/L)*30,p[1]-(dy/L)*30);x.stroke()});
//   const tex=new THREE.CanvasTexture(cv);tex.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
//   const frame=new THREE.Mesh(new THREE.BoxGeometry(10.8,.4,10.8),M(0x7a4a22,{roughness:.55}));frame.position.y=-.2;scene.add(frame);
//   const top=new THREE.Mesh(new THREE.PlaneGeometry(10,10),new THREE.MeshStandardMaterial({map:tex,roughness:.6,metalness:0}));top.rotation.x=-Math.PI/2;top.position.y=.005;scene.add(top);
//   const pawn=c=>{const g=new THREE.Group(),m=M(c,{roughness:.25,metalness:.25}),b=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,.18,20),m);b.position.y=.09;const k=new THREE.Mesh(new THREE.ConeGeometry(.2,.55,20),m);k.position.y=.45;const h=new THREE.Mesh(new THREE.SphereGeometry(.17,20,16),m);h.position.y=.8;g.add(b,k,h);scene.add(g);return g};
//   const pw=[pawn(0xe9a93a),pawn(0x2fb3a0)],NMC=['gold','teal'];
//   const at=(p,n)=>{if(!n)return new THREE.Vector3(-4+p*1.1,.02,5.9);const[a,b]=xz(n);return new THREE.Vector3(a+(p?.2:-.2),.02,b)};
//   const pip=v=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fbfbf7';g.fillRect(0,0,128,128);g.strokeStyle='#d8d4c8';g.lineWidth=6;g.strokeRect(3,3,122,122);g.fillStyle='#1a2630';
//     ({1:[[.5,.5]],2:[[.27,.27],[.73,.73]],3:[[.27,.27],[.5,.5],[.73,.73]],4:[[.27,.27],[.73,.27],[.27,.73],[.73,.73]],5:[[.27,.27],[.73,.27],[.5,.5],[.27,.73],[.73,.73]],6:[[.27,.25],[.73,.25],[.27,.5],[.73,.5],[.27,.75],[.73,.75]]})[v].forEach(([a,b])=>{g.beginPath();g.arc(a*128,b*128,12,0,7);g.fill()});
//     return new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:.35})};
//   const dice=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),[3,4,1,6,2,5].map(pip));dice.position.set(2.8,.5,6.5);scene.add(dice);
//   const TR={1:[0,0,0],6:[Math.PI,0,0],3:[0,0,Math.PI/2],4:[0,0,-Math.PI/2],2:[-Math.PI/2,0,0],5:[Math.PI/2,0,0]};
//   const tp=(d,f)=>new Promise(k=>tw(d,f,k));
//   let posn,turn,busy,over,res,round=-1;
//   const me=()=>P.host?0:1;
//   function status(){say(over?res:(turn==me()?'🎲 Your turn':P.name+'’s turn')+'\nYou ('+NMC[me()]+') '+posn[me()]+'  ·  '+P.name+' '+posn[1-me()]);
//     btns(!over&&!busy&&turn==me()?[['🎲 Roll dice',roll]]:over?[['🔁 Play again',()=>{reset();tx({g:'snl',t:'rs'})}]]:[])}
//   async function move(p,v){busy=1;btns([]);
//     const tgt=TR[v];const s=[Math.PI*2*(2+Math.floor(Math.random()*2)),Math.PI*2*2,Math.PI*2*3];
//     await tp(1,u=>{const k=1-eo(u);dice.rotation.set(tgt[0]+k*s[0],tgt[1]+k*s[1],tgt[2]+k*s[2]);dice.position.y=.5+Math.sin(u*Math.PI)*1.8});
//     let n=posn[p],tn=n+v;
//     if(tn>100){pop('Need exact roll','#fff')}
//     else{for(let k=n+1;k<=tn;k++){const a=pw[p].position.clone(),b=at(p,k);await tp(.22,u=>{pw[p].position.lerpVectors(a,b,u);pw[p].position.y=.02+Math.sin(u*Math.PI)*.4})}
//       n=tn;const j=LAD[n]||SNK[n];
//       if(j){pop(LAD[n]?'LADDER!':'SNAKE!',LAD[n]?'#e9a93a':'#ff6b6b');await tp(.4,()=>{});const a=pw[p].position.clone(),b=at(p,j);await tp(.9,u=>{pw[p].position.lerpVectors(a,b,eo(u));pw[p].position.y=.02+Math.sin(u*Math.PI)*.7});n=j}
//       posn[p]=n}
//     if(cur!==api)return;
//     if(posn[p]==100){over=1;const m=p==me();res=m?'🎉 You reached 100!':P.name+' reached 100';pop(m?'VICTORY':'DEFEAT',m?'#e9a93a':'#ff6b6b')}
//     else if(v!=6)turn=1-p;
//     busy=0;status()}
//   function roll(){if(busy||over||turn!=me())return;const v=1+Math.floor(Math.random()*6);tx({g:'snl',t:'d',v});move(turn,v)}
//   const go=v=>{if(cur!==api)return;if(busy)setTimeout(()=>go(v),400);else if(!over)move(turn,v)};
//   function reset(){round++;posn=[0,0];turn=round%2;busy=0;over=0;res='';pw.forEach((m,i)=>m.position.copy(at(i,0)));dice.rotation.set(0,0,0);dice.position.y=.5;status()}
//   const api={
//     fit(){look([0,0,.9],[0,1.7,1],11.6,13.6)},
//     tick(){dice.rotation.y+=0},
//     click(e){const h=pick(e,[dice]);h&&roll()},
//     recv(o){if(o.t=='d'){if(turn!=me())go(o.v)}else if(o.t=='rs')reset()}};
//   reset();return api};

// /* ---------- REVERSI ---------- */
// const RD=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
// const rflips=(bb,i,p)=>{if(bb[i])return[];const x0=i%8,y0=Math.floor(i/8),o=[];for(const[dx,dy]of RD){const l=[];let x=x0+dx,y=y0+dy;while(x>=0&&x<8&&y>=0&&y<8&&bb[x+8*y]==3-p){l.push(x+8*y);x+=dx;y+=dy}if(l.length&&x>=0&&x<8&&y>=0&&y<8&&bb[x+8*y]==p)o.push(...l)}return o};
// GAMES.rev=()=>{
//   scene.background=new THREE.Color(0x0a1a14);
//   const base=new THREE.Mesh(new THREE.BoxGeometry(9.4,.5,9.4),M(0x4a2e18,{roughness:.6}));base.position.y=-.27;scene.add(base);
//   const felt=new THREE.Mesh(new THREE.BoxGeometry(8.4,.08,8.4),M(0x146b3a,{roughness:.95,metalness:0}));felt.position.y=-.02;scene.add(felt);
//   const gr=new THREE.GridHelper(8,8,0x0a3a1f,0x0a3a1f);gr.position.y=.03;scene.add(gr);
//   const plane=new THREE.Mesh(new THREE.PlaneGeometry(8,8),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));plane.rotation.x=-Math.PI/2;plane.position.y=.06;scene.add(plane);
//   const dg=new THREE.CylinderGeometry(.42,.42,.16,40),mats=[M(0x888888),M(0x151515,{roughness:.25}),M(0xf2f2f2,{roughness:.25})];
//   const hg=new THREE.TorusGeometry(.2,.04,8,24),hm=new THREE.MeshBasicMaterial({color:0xffd34d});
//   let b,ds,hs=[],turn,over,res,round=-1;
//   const my=()=>P.host==(round%2==0)?1:2;
//   const legal=p=>{const o=[];for(let i=0;i<64;i++)if(rflips(b,i,p).length)o.push(i);return o};
//   const xy=i=>[i%8-3.5,Math.floor(i/8)-3.5];
//   const cnt=()=>[b.filter(v=>v==1).length,b.filter(v=>v==2).length];
//   function disc(i,p,drop){const m=new THREE.Mesh(dg,mats),[a,c]=xy(i);m.position.set(a,.1,c);m.rotation.x=p==1?0:Math.PI;scene.add(m);ds[i]=m;if(drop)tw(.4,u=>m.position.y=.1+(1-eo(u))*2.5)}
//   function flip(i,p){const m=ds[i],s=m.rotation.x,e=p==1?0:Math.PI;tw(.5,u=>{m.rotation.x=s+(e-s)*eo(u);m.position.y=.1+Math.sin(u*Math.PI)*.9})}
//   function hints(){hs.forEach(h=>scene.remove(h));hs=[];if(over||turn!=my())return;legal(turn).forEach(i=>{const h=new THREE.Mesh(hg,hm),[a,c]=xy(i);h.rotation.x=Math.PI/2;h.position.set(a,.1,c);scene.add(h);hs.push(h)})}
//   function status(){const[n1,n2]=cnt();say(over?res+'\n⚫ '+n1+'  ⚪ '+n2:'⚫ '+n1+'  ⚪ '+n2+'\n'+(turn==my()?'Your turn · you are '+(my()==1?'⚫':'⚪'):P.name+'’s turn'));hints()}
//   function play(i,p){const f=rflips(b,i,p);b[i]=p;disc(i,p,1);f.forEach((j,k)=>{b[j]=p;setTimeout(()=>cur===api&&flip(j,p),300+k*90)});
//     const nx=3-p;
//     if(legal(nx).length)turn=nx;
//     else if(legal(p).length){turn=p;pop('PASS','#fff')}
//     else{over=1;const[n1,n2]=cnt(),mine=my()==1?n1:n2,th=my()==1?n2:n1;res=mine>th?'🎉 You win!':mine<th?P.name+' wins':'Draw game';pop(mine>th?'VICTORY':mine<th?'DEFEAT':'DRAW',mine>th?'#e9a93a':mine<th?'#ff6b6b':'#fff');btns([['🔁 Play again',()=>{reset();tx({g:'rev',t:'rs'})}]])}
//     status()}
//   function reset(){(ds||[]).forEach(d=>d&&scene.remove(d));ds=[];b=Array(64).fill(0);[[27,2],[28,1],[35,1],[36,2]].forEach(([i,p])=>{b[i]=p;disc(i,p)});turn=1;over=0;round++;btns([]);status()}
//   const api={
//     fit(){look([0,0,0],[0,1.5,.9],9.8,9.8)},
//     tick(){hs.forEach(h=>{const s=1+.2*Math.sin(T*5);h.scale.set(s,s,s)})},
//     click(e){if(over||turn!=my())return;const h=pick(e,[plane]);if(!h)return;const c=Math.floor(h.point.x+4),r=Math.floor(h.point.z+4);if(c<0||c>7||r<0||r>7)return;const i=r*8+c;if(!rflips(b,i,turn).length)return;play(i,turn);tx({g:'rev',t:'m',i})},
//     recv(o){if(o.t=='m'&&!over&&turn!=my()&&rflips(b,o.i,turn).length)play(o.i,turn);else if(o.t=='rs')reset()}};
//   reset();return api};

// /* ---------- shared dice kit ---------- */
// const DTR={1:[0,0,0],6:[Math.PI,0,0],3:[0,0,Math.PI/2],4:[0,0,-Math.PI/2],2:[-Math.PI/2,0,0],5:[Math.PI/2,0,0]};
// const pipMat=v=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fbfbf7';g.fillRect(0,0,128,128);g.strokeStyle='#d8d4c8';g.lineWidth=6;g.strokeRect(3,3,122,122);g.fillStyle='#1a2630';
//   ({1:[[.5,.5]],2:[[.27,.27],[.73,.73]],3:[[.27,.27],[.5,.5],[.73,.73]],4:[[.27,.27],[.73,.27],[.27,.73],[.73,.73]],5:[[.27,.27],[.73,.27],[.5,.5],[.27,.73],[.73,.73]],6:[[.27,.25],[.73,.25],[.27,.5],[.73,.5],[.27,.75],[.73,.75]]})[v].forEach(([a,b])=>{g.beginPath();g.arc(a*128,b*128,12,0,7);g.fill()});
//   return new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:.35})};
// const mkDice=()=>new THREE.Mesh(new THREE.BoxGeometry(1,1,1),[3,4,1,6,2,5].map(pipMat));
// const tp=(d,f)=>new Promise(k=>tw(d,f,k)),wait=ms=>new Promise(k=>setTimeout(k,ms));
// const rollTo=(d,v,y0)=>{const g=DTR[v],s=[Math.PI*4,Math.PI*4,Math.PI*6];return tp(1,u=>{const k=1-eo(u);d.rotation.set(g[0]+k*s[0],g[1]+k*s[1],g[2]+k*s[2]);d.position.y=y0+Math.sin(u*Math.PI)*1.8})};

// /* ---------- LUDO ---------- */
// GAMES.lud=()=>{
//   scene.background=new THREE.Color(0x10202c);
//   const trk=[],A1=(c,r)=>trk.push([c,r]);
//   for(let c=0;c<=5;c++)A1(c,6);for(let r=5;r>=0;r--)A1(6,r);A1(7,0);A1(8,0);for(let r=1;r<=5;r++)A1(8,r);for(let c=9;c<=14;c++)A1(c,6);A1(14,7);A1(14,8);for(let c=13;c>=9;c--)A1(c,8);for(let r=9;r<=14;r++)A1(8,r);A1(7,14);A1(6,14);for(let r=13;r>=9;r--)A1(6,r);for(let c=5;c>=0;c--)A1(c,8);A1(0,7);
//   const ST=[1,27],HC=[[1,2,3,4,5].map(c=>[c,7]),[13,12,11,10,9].map(c=>[c,7])],SAFE=new Set([1,9,14,22,27,35,40,48]);
//   const CL={r:'#e0443a',g:'#2fa84f',y:'#f0b429',b:'#2a6fe0'},PC=[0xe0443a,0xf0b429];
//   const cs=64,cv=document.createElement('canvas');cv.width=cv.height=960;const x=cv.getContext('2d');
//   x.fillStyle='#f6f2e6';x.fillRect(0,0,960,960);
//   const yard=(ox,oy,c)=>{x.fillStyle=c;x.fillRect(ox*cs,oy*cs,6*cs,6*cs);x.fillStyle='#fff';x.fillRect((ox+1)*cs,(oy+1)*cs,4*cs,4*cs);x.fillStyle=c;[[1.5,1.5],[4.5,1.5],[1.5,4.5],[4.5,4.5]].forEach(([a,b])=>{x.beginPath();x.arc((ox+a)*cs,(oy+b)*cs,.55*cs,0,7);x.fill()})};
//   yard(0,0,CL.r);yard(9,0,CL.g);yard(0,9,CL.b);yard(9,9,CL.y);
//   const sq=(c,r,f)=>{x.fillStyle=f;x.fillRect(c*cs,r*cs,cs,cs);x.strokeStyle='#7b8590';x.lineWidth=2;x.strokeRect(c*cs,r*cs,cs,cs)};
//   trk.forEach(([c,r])=>sq(c,r,'#fff'));
//   [[1,CL.r],[14,CL.g],[27,CL.y],[40,CL.b]].forEach(([i,f])=>sq(trk[i][0],trk[i][1],f));
//   for(let i=1;i<=5;i++){sq(i,7,CL.r);sq(7,i,CL.g);sq(14-i,7,CL.y);sq(7,14-i,CL.b)}
//   const tri=(p,f)=>{x.fillStyle=f;x.beginPath();x.moveTo(p[0][0]*cs,p[0][1]*cs);p.slice(1).forEach(q=>x.lineTo(q[0]*cs,q[1]*cs));x.fill()};
//   tri([[6,6],[6,9],[7.5,7.5]],CL.r);tri([[6,6],[9,6],[7.5,7.5]],CL.g);tri([[9,6],[9,9],[7.5,7.5]],CL.y);tri([[6,9],[9,9],[7.5,7.5]],CL.b);
//   x.textAlign='center';x.textBaseline='middle';x.font='700 40px Arial';
//   SAFE.forEach(i=>{const[c,r]=trk[i];x.fillStyle=[1,14,27,40].includes(i)?'rgba(255,255,255,.95)':'rgba(30,40,50,.45)';x.fillText('★',(c+.5)*cs,(r+.5)*cs+2)});
//   const tex=new THREE.CanvasTexture(cv);tex.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
//   const frame=new THREE.Mesh(new THREE.BoxGeometry(16,.4,16),M(0x5a3318,{roughness:.55}));frame.position.y=-.2;scene.add(frame);
//   const top=new THREE.Mesh(new THREE.PlaneGeometry(15,15),new THREE.MeshStandardMaterial({map:tex,roughness:.6,metalness:0}));top.rotation.x=-Math.PI/2;top.position.y=.005;scene.add(top);
//   const mkPawn=c=>{const g=new THREE.Group(),m=M(c,{roughness:.25,metalness:.25}),b=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,.18,20),m);b.position.y=.09;const k=new THREE.Mesh(new THREE.ConeGeometry(.2,.55,20),m);k.position.y=.45;const h=new THREE.Mesh(new THREE.SphereGeometry(.17,20,16),m);h.position.y=.8;g.add(b,k,h);return g};
//   const tk=[[-1,-1,-1,-1],[-1,-1,-1,-1]],pw=[[],[]],hb=[],rg=[[],[]];
//   [0,1].forEach(p=>{for(let k=0;k<4;k++){const g=mkPawn(PC[p]);scene.add(g);pw[p].push(g);
//     const h=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,1.2,10),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));h.position.y=.6;h.userData={p,k};g.add(h);hb.push(h);
//     const r=new THREE.Mesh(new THREE.TorusGeometry(.42,.06,8,24),new THREE.MeshBasicMaterial({color:0xffffff}));r.rotation.x=Math.PI/2;r.position.y=.03;r.visible=false;g.add(r);rg[p].push(r)}});
//   const wp=(p,k)=>{const s=tk[p][k];let ux,uz,ox=0,oz=0;
//     if(s<0){const o=p?9:0;ux=o+(k%2?4.5:1.5);uz=o+(k>1?4.5:1.5)}
//     else if(s<=50){const[c,r]=trk[(ST[p]+s)%52];ux=c+.5;uz=r+.5;ox=(k-1.5)*.1;oz=p?.12:-.12}
//     else if(s<56){const[c,r]=HC[p][s-51];ux=c+.5;uz=r+.5;ox=(k-1.5)*.1;oz=p?.12:-.12}
//     else{ux=7.5+(p?.5:-.5);uz=7.5+(k-1.5)*.22}
//     return new THREE.Vector3(ux-7.5+ox,.02,uz-7.5+oz)};
//   const place=()=>[0,1].forEach(p=>tk[p].forEach((_,k)=>pw[p][k].position.copy(wp(p,k))));
//   const dice=mkDice();dice.position.set(0,.5,9.4);scene.add(dice);
//   let turn,ph,rolled,busy,over,res,round=-1,inbox=[],pickable=[];
//   const me=()=>P.host?0:1,fin=p=>tk[p].filter(s=>s==56).length;
//   const movesOf=(p,v)=>{const seen={},o=[];tk[p].forEach((s,k)=>{const ok=s<0?v==6:s+v<=56;if(ok&&!seen[s]){seen[s]=1;o.push(k)}});return o};
//   const light=l=>{rg.forEach(a=>a.forEach(r=>r.visible=false));l.forEach(k=>tk[turn].forEach((s,j)=>{if(s==tk[turn][k])rg[turn][j].visible=true}))};
//   function status(){say(over?res:(turn==me()?(ph=='pick'?'👆 Tap a glowing piece':'🎲 Your turn'):P.name+'’s turn')+'\nYou '+fin(me())+'/4 home  ·  '+P.name+' '+fin(1-me())+'/4 home');
//     btns(over?[['🔁 Play again',()=>{reset();tx({g:'lud',t:'rs'})}]]:(!busy&&ph=='roll'&&turn==me()?[['🎲 Roll dice',roll]]:[]))}
//   function pump(){if(busy||!inbox.length)return;const o=inbox[0];
//     if(o.t=='rs'){inbox.shift();return reset()}
//     if(o.t=='d'&&ph=='roll'&&turn!=me()){inbox.shift();return doRoll(o.v)}
//     if(o.t=='m'&&ph=='pick'&&turn!=me()){inbox.shift();return apply(turn,o.k,rolled)}}
//   function endTurn(extra){if(!extra)turn=1-turn;ph='roll';busy=0;light([]);status();pump()}
//   async function doRoll(v){busy=1;ph='roll2';status();await rollTo(dice,v,.5);if(cur!==api)return;rolled=v;const mv=movesOf(turn,v);
//     if(!mv.length){pop('No move','#fff');await wait(900);if(cur!==api)return;return endTurn(v==6)}
//     if(mv.length==1){await wait(500);if(cur!==api)return;return apply(turn,mv[0],v)}
//     ph='pick';pickable=mv;busy=0;if(turn==me())light(mv);status();pump()}
//   async function apply(p,k,v){busy=1;light([]);const s=tk[p][k];
//     const hop=async()=>{const a=pw[p][k].position.clone(),b=wp(p,k);await tp(.2,u=>{pw[p][k].position.lerpVectors(a,b,u);pw[p][k].position.y=.02+Math.sin(u*Math.PI)*.45})};
//     if(s<0){tk[p][k]=0;await hop()}else for(let i=1;i<=v;i++){tk[p][k]=s+i;await hop()}
//     if(cur!==api)return;const ns=tk[p][k];let cap=0;
//     if(ns<=50&&!SAFE.has((ST[p]+ns)%52)){const idx=(ST[p]+ns)%52;for(let j=0;j<4;j++){const os=tk[1-p][j];if(os>=0&&os<=50&&(ST[1-p]+os)%52==idx){tk[1-p][j]=-1;cap=1;const a=pw[1-p][j].position.clone(),b=wp(1-p,j);tp(.7,u=>{pw[1-p][j].position.lerpVectors(a,b,eo(u));pw[1-p][j].position.y=.02+Math.sin(u*Math.PI)*1.2})}}}
//     if(cap){pop('CAPTURED!','#ff6b6b');await wait(800);if(cur!==api)return}
//     if(fin(p)==4){over=1;busy=0;const m=p==me();res=m?'🎉 All your pieces are home!':P.name+' wins';pop(m?'VICTORY':'DEFEAT',m?'#e9a93a':'#ff6b6b');status();return}
//     endTurn(v==6||cap||ns==56)}
//   function roll(){if(busy||over||ph!='roll'||turn!=me())return;const v=1+Math.floor(Math.random()*6);tx({g:'lud',t:'d',v});doRoll(v)}
//   function reset(){round++;tk.forEach(a=>a.fill(-1));place();turn=round%2;ph='roll';busy=0;over=0;inbox=[];light([]);dice.rotation.set(0,0,0);dice.position.y=.5;status();pump()}
//   const api={
//     fit(){look([0,0,1.3],[0,1.8,1.1],17.5,19.5)},
//     click(e){if(busy||over||turn!=me())return;
//       if(ph=='roll'){pick(e,[dice])&&roll();return}
//       if(ph!='pick')return;const h=pick(e,hb.filter(m=>m.userData.p==turn&&pickable.some(q=>tk[turn][q]==tk[turn][m.userData.k])));if(!h)return;
//       const kk=pickable.find(q=>tk[turn][q]==tk[turn][h.object.userData.k]);tx({g:'lud',t:'m',k:kk});apply(turn,kk,rolled)},
//     recv(o){inbox.push(o);pump()}};
//   reset();return api};

// /* ---------- PENALTY SHOOTOUT ---------- */
// GAMES.pen=()=>{
//   scene.background=new THREE.Color(0x0a1230);scene.fog=new THREE.Fog(0x0a1230,35,100);
//   const sc=document.createElement('canvas');sc.width=64;sc.height=512;const g2=sc.getContext('2d');for(let i=0;i<8;i++){g2.fillStyle=i%2?'#2c9547':'#36ab53';g2.fillRect(0,i*64,64,64)}
//   const pitch=new THREE.Mesh(new THREE.PlaneGeometry(70,70),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(sc),roughness:.95}));pitch.rotation.x=-Math.PI/2;scene.add(pitch);
//   const wl=(w,d,x,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,.02,d),new THREE.MeshBasicMaterial({color:0xffffff}));m.position.set(x,.02,z);scene.add(m)};
//   wl(40,.14,0,-11);wl(.14,5.5,-9.16,-8.25);wl(.14,5.5,9.16,-8.25);wl(18.3,.14,0,-5.5);wl(.5,.5,0,0);
//   const wm=M(0xffffff,{roughness:.3,metalness:.4}),post=x=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,2.44,12),wm);m.position.set(x,1.22,-11);scene.add(m)};post(-3.66);post(3.66);
//   const bar=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,7.4,12),wm);bar.rotation.z=Math.PI/2;bar.position.set(0,2.44,-11);scene.add(bar);
//   const nc=document.createElement('canvas');nc.width=nc.height=32;const n2=nc.getContext('2d');n2.strokeStyle='rgba(255,255,255,.75)';n2.lineWidth=2;n2.strokeRect(0,0,32,32);
//   const nt=new THREE.CanvasTexture(nc);nt.wrapS=nt.wrapT=THREE.RepeatWrapping;nt.repeat.set(24,8);
//   const nm=new THREE.MeshBasicMaterial({map:nt,transparent:true,side:2,depthWrite:false});
//   const net=(w,h,px,py,pz,rx,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),nm);m.position.set(px,py,pz);m.rotation.set(rx,ry,0);scene.add(m)};
//   net(7.32,2.44,0,1.22,-12.2,0,0);net(1.2,2.44,-3.66,1.22,-11.6,0,Math.PI/2);net(1.2,2.44,3.66,1.22,-11.6,0,Math.PI/2);net(7.32,1.2,0,2.44,-11.6,Math.PI/2,0);
//   const ad=new THREE.Mesh(new THREE.BoxGeometry(44,1.1,.3),new THREE.MeshBasicMaterial({color:0x1b6fe0}));ad.position.set(0,.55,-17);scene.add(ad);
//   const stand=new THREE.Mesh(new THREE.BoxGeometry(90,16,3),M(0x151c2e));stand.position.set(0,8,-27);scene.add(stand);
//   const n=1100,ps=new Float32Array(n*3),cl=new Float32Array(n*3);for(let i=0;i<n;i++){ps.set([(Math.random()-.5)*84,2+Math.random()*13,-25.3],i*3);new THREE.Color().setHSL(Math.random(),.65,.55).toArray(cl,i*3)}
//   const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.BufferAttribute(ps,3));cg.setAttribute('color',new THREE.BufferAttribute(cl,3));scene.add(new THREE.Points(cg,new THREE.PointsMaterial({size:1.1,vertexColors:true})));
//   [-30,30].forEach(px=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.5,.8,24,8),M(0x778));p.position.set(px,12,-20);const l=new THREE.Mesh(new THREE.BoxGeometry(8,3,.8),new THREE.MeshBasicMaterial({color:0xfff6c8}));l.position.set(px,25,-20);l.lookAt(0,5,0);scene.add(p,l)});
//   const kp=new THREE.Group(),jers=M(0x22d070),skin=M(0xe8bf98),dk=M(0x1a2230);
//   const part=(g,w,h,d,x,y,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,0);g.add(o)};
//   part(kp,.55,.8,.3,0,1.2,jers);part(kp,.7,.14,.14,0,1.45,jers);part(kp,.18,.8,.2,-.14,.4,dk);part(kp,.18,.8,.2,.14,.4,dk);
//   const hd=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10),skin);hd.position.y=1.78;kp.add(hd);kp.position.set(0,0,-10.85);scene.add(kp);
//   const ball=new THREE.Mesh(new THREE.SphereGeometry(.13,20,16),M(0xffffff,{roughness:.35}));scene.add(ball);
//   const gp=new THREE.Mesh(new THREE.PlaneGeometry(12,6),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));gp.position.set(0,2,-10.9);scene.add(gp);
//   const zones=[];for(let r=0;r<2;r++)for(let c=0;c<3;c++){const z=new THREE.Mesh(new THREE.PlaneGeometry(2.38,1.18),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.12,depthWrite:false}));z.position.set((c-1)*2.44,.61+r*1.22,-10.95);z.visible=false;scene.add(z);zones.push(z)}
//   const ret=new THREE.Mesh(new THREE.TorusGeometry(.22,.04,8,24),new THREE.MeshBasicMaterial({color:0xffd34d}));ret.position.z=-10.8;ret.visible=false;scene.add(ret);
//   let n_,rs0,rs1,ph,sel,chs,over,res,round=-1;
//   const team=i=>i%2,myT=()=>P.host==(round%2==0)?0:1,kickerMe=()=>team(n_)==myT(),sum=a=>a.reduce((s,v)=>s+v,0);
//   const dots=a=>a.map(v=>v?'⚽':'❌').join(' ')||'–';
//   function status(){const m=myT(),mine=m?rs1:rs0,th=m?rs0:rs1;
//     say((over?res:ph=='choose'?(kickerMe()?'🎯 You shoot: tap a spot in the goal':'🧤 You keep: tap where to dive'):'Waiting…')+'\nYou '+sum(mine)+' – '+sum(th)+' '+P.name+'\n'+dots(mine)+'    '+dots(th))}
//   function begin(){ph='choose';sel=null;ret.visible=false;zones.forEach(z=>{z.visible=!kickerMe();z.material.opacity=.12;z.material.color.set(0xffffff)});
//     ball.position.set(0,.13,0);kp.position.set(0,0,-10.85);kp.rotation.z=0;btns([]);status()}
//   function confirm(){if(!sel||ph!='choose')return;const c=chs[n_]=chs[n_]||{};ph='wait';btns([]);
//     if(kickerMe()){c.k={x:sel.x,y:sel.y,rn:Math.random()};tx({g:'pen',t:'k',n:n_,x:sel.x,y:sel.y,rn:c.k.rn})}
//     else{c.s=sel;tx({g:'pen',t:'s',n:n_,c:sel[0],r:sel[1]})}
//     status();try_()}
//   function try_(){const c=chs[n_];if(ph=='wait'&&c&&c.k&&c.s){ph='run';shoot(c)}}
//   function outcome(k,s){if(Math.abs(k.x)>1||k.y>1||k.y<.03)return'miss';const col=k.x<-.333?0:k.x>.333?2:1,row=k.y>.5?1:0;
//     if(s[0]==col&&s[1]==row)return k.rn<.1?'goal':'save';if((s[0]==col||s[1]==row)&&k.rn>.82)return'save';return'goal'}
//   async function shoot(c){const k=c.k,s=c.s,out=outcome(k,s);zones.forEach(z=>z.visible=false);ret.visible=false;
//     const gx=k.x*3.66,gy=Math.max(.15,k.y*2.44),kx=(s[0]-1)*2.44;
//     wait(160).then(()=>tp(.5,u=>{kp.position.x=kx*eo(u);kp.position.y=s[1]?.7*Math.sin(u*Math.PI/2):0;kp.rotation.z=-(s[0]-1)*1.25*eo(u)}));
//     await tp(.75,u=>ball.position.set(gx*u,.13+(gy-.13)*u+Math.sin(u*Math.PI)*.4,-10.9*u));
//     if(cur!==api)return;
//     if(out=='goal'){pop('GOAL!','#e9a93a');await tp(.35,u=>ball.position.set(gx+(gx*.1)*u,gy*(1-u)+.15*u,-10.9-1.2*u))}
//     else if(out=='save'){pop('SAVED!','#7be0cc');const d=(k.x>=0?1:-1)*2.6;await tp(.5,u=>ball.position.set(gx+d*u,Math.max(.13,gy*(1-u)+Math.sin(u*Math.PI)*.8),-10.9+3*u))}
//     else{pop('MISS!','#ff6b6b');await tp(.45,u=>ball.position.set(gx*(1+.3*u),gy+u*1.2,-10.9-5*u))}
//     await wait(1300);if(cur!==api)return;
//     (team(n_)?rs1:rs0).push(out=='goal'?1:0);n_++;
//     const t0=Math.ceil(n_/2),t1=Math.floor(n_/2),s0=sum(rs0),s1=sum(rs1);
//     let end=false;if(n_<=10){if(s0>s1+(5-t1)||s1>s0+(5-t0))end=true}else if(n_%2==0&&s0!=s1)end=true;
//     if(!end){begin();try_();return}
//     over=1;const w=s0>s1?0:1,m=w==myT();res=m?'🎉 You win the shootout!':P.name+' wins the shootout';pop(m?'VICTORY':'DEFEAT',m?'#e9a93a':'#ff6b6b');ph='end';status();
//     btns([['🔁 Play again',()=>{reset();tx({g:'pen',t:'rs'})}]])}
//   function reset(){round++;n_=0;rs0=[];rs1=[];chs={};over=0;res='';begin()}
//   const api={
//     fit(){cam.fov=cam.aspect<.7?70:cam.aspect<1?60:44;cam.updateProjectionMatrix();cam.position.set(0,1.7,3.8);cam.lookAt(0,1.2,-10)},
//     click(e){if(ph!='choose')return;const h=pick(e,[gp]);if(!h)return;const p=h.point;
//       if(kickerMe()){sel={x:Math.max(-1.3,Math.min(1.3,p.x/3.66)),y:Math.max(-.05,Math.min(1.3,p.y/2.44))};ret.position.set(sel.x*3.66,Math.max(.1,sel.y*2.44),-10.8);ret.visible=true;btns([['⚽ Shoot',confirm]])}
//       else{const c=p.x<-1.22?0:p.x>1.22?2:1,r=p.y>1.22?1:0;sel=[c,r];zones.forEach((z,i)=>{const on=i==r*3+c;z.material.opacity=on?.5:.12;z.material.color.set(on?0xffd34d:0xffffff)});btns([['🧤 Dive',confirm]])}},
//     recv(o){if(o.t=='rs'){reset();return}const c=chs[o.n]=chs[o.n]||{};if(o.t=='k')c.k={x:o.x,y:o.y,rn:o.rn};else if(o.t=='s')c.s=[o.c,o.r];try_()}};
//   reset();return api};

// /* ---------- CHECKERS ---------- */
// const own=(v,p)=>v&&((v-1)%2)+1==p;
// const cdirs=v=>v>2?[[1,1],[1,-1],[-1,1],[-1,-1]]:v==1?[[-1,1],[-1,-1]]:[[1,1],[1,-1]];
// function cgen(bb,p,only){const J=[],S=[];for(let i=0;i<64;i++){const v=bb[i];if(!own(v,p)||(only!=null&&only!=i))continue;const r=i>>3,c=i&7;
//   for(const[dr,dc]of cdirs(v)){const r1=r+dr,c1=c+dc;if(r1<0||r1>7||c1<0||c1>7)continue;const j=r1*8+c1;
//     if(!bb[j]){if(only==null)S.push([i,j])}else if(!own(bb[j],p)){const r2=r1+dr,c2=c1+dc;if(r2>=0&&r2<8&&c2>=0&&c2<8&&!bb[r2*8+c2])J.push([i,r2*8+c2,j])}}}
//   return J.length?J:S}
// GAMES.chk=()=>{
//   scene.background=new THREE.Color(0x15110f);
//   const cv=document.createElement('canvas');cv.width=cv.height=512;const x=cv.getContext('2d');for(let r=0;r<8;r++)for(let c=0;c<8;c++){x.fillStyle=(r+c)%2?'#6b3d1e':'#f0d9a8';x.fillRect(c*64,r*64,64,64)}
//   const frame=new THREE.Mesh(new THREE.BoxGeometry(9.2,.5,9.2),M(0x3a2312,{roughness:.5}));frame.position.y=-.25;scene.add(frame);
//   const top=new THREE.Mesh(new THREE.PlaneGeometry(8,8),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(cv),roughness:.5}));top.rotation.x=-Math.PI/2;top.position.y=.005;scene.add(top);
//   const pm=[M(0xd23b3b,{roughness:.3,metalness:.2}),M(0xf2efe6,{roughness:.3})],pg=new THREE.CylinderGeometry(.38,.4,.2,32),gold=M(0xffc83d,{metalness:.6,roughness:.25});
//   const xy=i=>[(i&7)-3.5,(i>>3)-3.5];
//   const mk=v=>{const g=new THREE.Group(),p=own(v,1)?1:2,a=new THREE.Mesh(pg,pm[p-1]);a.position.y=.1;g.add(a);
//     if(v>2){const k=new THREE.Mesh(pg,pm[p-1]);k.position.y=.3;const t=new THREE.Mesh(new THREE.TorusGeometry(.24,.04,8,24),gold);t.rotation.x=Math.PI/2;t.position.y=.42;g.add(k,t)}
//     else{const t=new THREE.Mesh(new THREE.TorusGeometry(.26,.03,8,28),M(p==1?0x8e1f1f:0xcfc8b4));t.rotation.x=Math.PI/2;t.position.y=.21;g.add(t)}return g};
//   let b,ms,turn,sel,chain,over,res,hl=[],round=-1;
//   const my=()=>P.host?1:2,cnt=p=>b.filter(v=>own(v,p)).length;
//   const put=(i)=>{const g=mk(b[i]),[a,c]=xy(i);g.position.set(a,0,c);scene.add(g);ms[i]=g};
//   function hints(){hl.forEach(h=>scene.remove(h));hl=[];if(over||turn!=my())return;const L=cgen(b,turn,chain);
//     const dot=(i,col,r)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.05,24),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.85})),[a,c]=xy(i);m.position.set(a,.04,c);scene.add(m);hl.push(m)};
//     if(sel==null)[...new Set(L.map(m=>m[0]))].forEach(i=>dot(i,0x4cc2ad,.46));else{dot(sel,0xffd34d,.5);L.filter(m=>m[0]==sel).forEach(m=>dot(m[1],0xffd34d,.22))}}
//   function status(){say(over?res:(turn==my()?'Your turn'+(chain!=null?' · keep jumping!':''):P.name+'’s turn')+'\nYou '+cnt(my())+' pieces  ·  '+P.name+' '+cnt(3-my()));hints()}
//   function doMove(m){const p=turn,[f,t,cp]=m,v=b[f],g=ms[f];b[t]=v;b[f]=0;ms[t]=g;ms[f]=null;
//     const[x0,z0]=xy(f),[x1,z1]=xy(t);tw(.35,u=>g.position.set(x0+(x1-x0)*u,Math.sin(u*Math.PI)*.5,z0+(z1-z0)*u));
//     if(cp!=null){const q=ms[cp];b[cp]=0;ms[cp]=null;tw(.4,u=>q.scale.setScalar(Math.max(.01,1-u)));setTimeout(()=>scene.remove(q),450)}
//     let crowned=0;if(v<3&&((p==1&&t>>3==0)||(p==2&&t>>3==7))){b[t]=v+2;crowned=1;setTimeout(()=>{if(cur!==api)return;scene.remove(g);const n=mk(b[t]);n.position.set(x1,0,z1);scene.add(n);ms[t]=n},380)}
//     if(cp!=null&&!crowned&&cgen(b,p,t).some(q=>q.length==3)){chain=t;sel=t}
//     else{chain=null;sel=null;turn=3-p;if(!cgen(b,turn).length){over=1;const w=p==my();res=w?'🎉 You win!':P.name+' wins';pop(w?'VICTORY':'DEFEAT',w?'#e9a93a':'#ff6b6b');btns([['🔁 Play again',()=>{reset();tx({g:'chk',t:'rs'})}]])}}
//     status()}
//   function reset(){(ms||[]).forEach(g=>g&&scene.remove(g));round++;b=Array(64).fill(0);ms=[];for(let i=0;i<64;i++)if(((i>>3)+(i&7))%2){if(i>>3<3)b[i]=2;else if(i>>3>4)b[i]=1}
//     b.forEach((v,i)=>v&&put(i));turn=round%2?2:1;sel=null;chain=null;over=0;btns([]);status()}
//   const api={
//     fit(){look([0,0,0],[0,1.5,my()==1?.95:-.95],9.6,9.6)},
//     tick(){hl.forEach(h=>{h.material.opacity=.6+.3*Math.sin(T*6)})},
//     click(e){if(over||turn!=my())return;const h=pick(e,[top]);if(!h)return;const c=Math.floor(h.point.x+4),r=Math.floor(h.point.z+4);if(c<0||c>7||r<0||r>7)return;const i=r*8+c,L=cgen(b,turn,chain);
//       const mv=L.find(m=>m[0]==sel&&m[1]==i);if(mv){doMove(mv);tx({g:'chk',t:'m',f:mv[0],to:mv[1]});return}
//       if(chain==null&&L.some(m=>m[0]==i)){sel=i;hints()}},
//     recv(o){if(o.t=='rs')reset();else if(o.t=='m'&&!over&&turn!=my()){const mv=cgen(b,turn,chain).find(m=>m[0]==o.f&&m[1]==o.to);mv&&doMove(mv)}}};
//   reset();return api};

// /* ---------- CONNECT FOUR ---------- */
// const drop0=(bb,c,p)=>{for(let r=0;r<6;r++)if(!bb[c+7*r]){bb[c+7*r]=p;return r}return -1};
// const four=(bb,p)=>{for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const q=[];for(let k=0;k<4;k++){const x=c+dx*k,y=r+dy*k;if(x<0||x>6||y<0||y>5||bb[x+7*y]!=p)break;q.push(x+7*y)}if(q.length==4)return q}return 0};
// GAMES.c4=()=>{
//   scene.background=new THREE.Color(0x0b1e2b);
//   const grp=new THREE.Group(),blue=M(0x2a5bd7,{roughness:.3,metalness:.4});scene.add(grp);
//   for(let c=0;c<7;c++)for(let r=0;r<6;r++){const k=new THREE.Mesh(new THREE.TorusGeometry(.47,.11,12,28),blue);k.position.set((c-3)*1.1,r*1.1+.6,0);grp.add(k)}
//   const part=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m||blue);o.position.set(x,y,z);grp.add(o)};
//   part(7.9,6.9,.12,0,3.35,-.35,M(0x16337a));part(.3,7.3,1,-4.1,3.35,0);part(.3,7.3,1,4.1,3.35,0);part(8.5,.4,1.4,0,-.05,0,M(0x102a66));
//   const plane=new THREE.Mesh(new THREE.PlaneGeometry(8,7.4),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));plane.position.set(0,3.35,.4);grp.add(plane);
//   const dg=new THREE.CylinderGeometry(.43,.43,.34,32),gold=M(0xe9a93a,{emissive:0x4a3000,roughness:.3}),red=M(0xe0443a,{emissive:0x400800,roughness:.3});
//   let b,turn,over,res,wl,ds,round=-1;
//   const my=()=>P.mode=='cpu'?1:(P.host==(round%2==0)?1:2);
//   const status=()=>say(over?res:turn==my()?'Your turn · '+(my()==1?'gold':'red')+' discs':(P.mode=='cpu'?'Computer is thinking…':P.name+'’s turn'));
//   const end=()=>btns([['🔁 Play again',()=>{reset();P.mode=='pvp'&&tx({g:'c4',t:'rs'})}]]);
//   function cpuCol(){const o=3-turn,ok=[];for(let c=0;c<7;c++)if(drop0(b.slice(),c,1)>=0)ok.push(c);
//     const tryc=(c,p)=>{const x=b.slice();drop0(x,c,p);return x};
//     for(const c of ok)if(four(tryc(c,turn),turn))return c;
//     for(const c of ok)if(four(tryc(c,o),o))return c;
//     let bs=-1e9,bc=ok[0];ok.forEach(c=>{const x=tryc(c,turn),y=x.slice();let s=[1,2,4,6,4,2,1][c]+Math.random();if(drop0(y,c,o)>=0&&four(y,o))s-=50;if(s>bs){bs=s;bc=c}});return bc}
//   function put(c,p){const r=drop0(b,c,p);if(r<0)return false;
//     const m=new THREE.Mesh(dg,p==1?gold:red);m.rotation.x=Math.PI/2;const ty=r*1.1+.6;m.position.set((c-3)*1.1,8.8,0);grp.add(m);ds[c+7*r]=m;tw(.35+.07*(6-r),u=>m.position.y=ty+(8.8-ty)*(1-u*u));
//     const w=four(b,p);
//     if(w){over=1;wl=w;const mm=p==my();res=mm?'🎉 You win!':(P.mode=='cpu'?'Computer wins':P.name+' wins');pop(mm?'VICTORY':'DEFEAT',mm?'#e9a93a':'#ff6b6b');status();end()}
//     else if(!b.includes(0)){over=1;res='Draw game';pop('DRAW');status();end()}
//     else{turn=3-p;status();if(P.mode=='cpu'&&turn!=my())setTimeout(()=>{if(cur===api&&!over)put(cpuCol(),turn)},800)}
//     return true}
//   function reset(){(ds||[]).forEach(d=>d&&grp.remove(d));ds=[];b=Array(42).fill(0);turn=1;over=0;wl=0;round++;btns([]);status()}
//   const api={
//     fit(){look([0,3.3,0],[0,.3,1],8.8,8)},
//     tick(){if(wl)wl.forEach(i=>{const s=1+.1*Math.sin(T*8);ds[i]&&ds[i].scale.set(s,1,s)})},
//     click(e){if(over||turn!=my())return;const h=pick(e,[plane]);if(!h)return;const c=Math.max(0,Math.min(6,Math.round(h.point.x/1.1+3)));if(put(c,turn)&&P.mode=='pvp')tx({g:'c4',t:'m',c})},
//     recv(o){if(o.t=='m'&&!over&&turn!=my())put(o.c,turn);else if(o.t=='rs')reset()}};
//   reset();return api};
// })();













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
#gmsg{white-space:pre-line;position:absolute;top:10px;left:50%;transform:translateX(-50%);max-width:94%;background:rgba(0,0,0,.55);backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.15);padding:8px 16px;border-radius:20px;text-align:center;font-weight:600;font-size:.95rem;pointer-events:none}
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
const eo=u=>1-(1-u)**3,tw=(d,f,k)=>A.push({t:0,d,f,k});
const say=t=>{const e=g$('gmsg');e.hidden=!t;e.textContent=t||''};
const btns=l=>{const h=g$('ghud');h.textContent='';l.filter(Boolean).forEach(([n,f])=>{const b=document.createElement('button');b.className='gb main';b.textContent=n;b.onclick=f;h.append(b)})};
const pop=(t,c)=>{const e=g$('gpop');e.textContent=t;e.style.color=c||'#fff';e.style.animation='none';void e.offsetWidth;e.style.animation='gp 1.4s ease forwards'};
const tx=(o,to)=>{if(P&&P.mode=='cpu'&&!to)return Promise.resolve();const s=TAG+JSON.stringify(o);
  if(dc&&dc.open&&(!to||to==P.to)&&o.t!='inv'&&o.t!='acc'&&o.t!='no'){try{dc.send(s);return Promise.resolve()}catch(e){}}
  return call('send',S.code,S.id,to||P.to,s,null).catch(()=>say('⚠ Connection problem'))};
const look=(t,dir,w,h)=>{const d=Math.max(h,w/cam.aspect)/.75,v=new THREE.Vector3(...dir).normalize().multiplyScalar(d);cam.position.set(t[0]+v.x,t[1]+v.y,t[2]+v.z);cam.lookAt(t[0],t[1],t[2])};
const pick=(e,o)=>{const r=R.domElement.getBoundingClientRect();rc.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-((e.clientY-r.top)/r.height)*2+1},cam);return rc.intersectObjects(o,false)[0]};
const three=()=>window.THREE?Promise.resolve():TH||(TH=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';s.onload=ok;s.onerror=()=>{TH=null;no(new Error('3D engine could not load. Check your internet.'))};document.head.append(s)}));
/* ---------- fast direct link (PeerJS) ---------- */
let peer=null,dc=null,botT=0;
const rnd1=a=>a[Math.floor(Math.random()*a.length)],d6=()=>1+Math.floor(Math.random()*6);
const playBot=(id,ov)=>{botT=0;launch(id,{mode:'cpu',name:'Bot',host:true,ov})};
const pj=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
function wire(c){
  c.on('open',()=>{dc=c});
  c.on('data',d=>{try{dispatch(JSON.parse(String(d).slice(TAG.length)),P&&P.name)}catch(e){}});
  c.on('close',()=>{if(dc===c)dc=null});
  c.on('error',()=>{if(dc===c)dc=null})}
async function fast(){
  three().catch(()=>{});
  try{await pj();
    if(!peer||peer.destroyed){peer=new Peer('hb-'+S.id);peer.on('connection',wire);peer.on('error',()=>{});peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}})}
  }catch(e){}}
async function link(){
  await fast();if(!peer)return;let n=0;
  const go=()=>{if((dc&&dc.open)||!P||P.mode!='pvp')return;wire(peer.connect('hb-'+P.to,{reliable:true}));if(++n<8)setTimeout(go,1500)};
  if(peer.open)go();else peer.once('open',go)}
/* ---------- renderer ---------- */
function size(){if(!R)return;const s=g$('gst'),w=s.clientWidth||1,h=s.clientHeight||1;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();cur&&cur.fit&&cur.fit()}
function loop(){raf=requestAnimationFrame(loop);const dt=Math.min(.05,clock.getDelta());T+=dt;
  const a=A;A=[];a.forEach(x=>{x.t+=dt;const u=Math.min(1,x.d?x.t/x.d:1);x.f(u);if(u<1)A.push(x);else x.k&&x.k()});
  cur&&cur.tick&&cur.tick(dt);
  if(P&&P.mode=='cpu'&&cur&&cur.bot){botT+=dt;if(botT>.8){botT=0;const o=cur.bot();o&&cur.recv(o)}}R.render(scene,cam)}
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
const LIST=[['ttt','⭕','3D Tic-Tac-Toe','Glowing board, quick duel'],['war','🚢','Warship Battle','Hunt the enemy fleet'],['cri','🏏','Cricket','One bowls, one bats. Live'],['snl','🐍','Snakes & Ladders','Roll, climb, slide'],['rev','⚫','Reversi','Flip discs, own the board'],['lud','🎲','Ludo','Race your pieces home'],['pen','⚽','Penalty Shootout','Aim, shoot, dive'],['chk','🏁','Checkers','Jump and crown kings'],['c4','🔴','Connect Four','Drop discs, link four']];
const friend=()=>{const k=S&&S.sel;return k&&k.indexOf('g:')!==0?userOf(k)||null:null};
let pickU=null;
function invite(id,u,ov){fast();P={mode:'pvp',to:u.id,name:u.name,host:true,want:id,ov};g$('gmenu').hidden=true;g$('gback').hidden=false;say('Invite sent to '+u.name+'. Waiting for them to accept…');btns([['🤖 Play bot instead',()=>{tx({t:'x'});playBot(id,ov)}],['Cancel',back]]);tx({t:'inv',g:id,ov})}
function chooseOv(u){g$('gmenu').hidden=true;g$('gback').hidden=false;say('How many overs each?');btns([1,2,3,5].map(n=>[n+(n>1?' overs':' over'),()=>invite('cri',u,n)]).concat([['← Back',menu]]))}
function menu(){stop();P=null;
                {try{dc&&dc.close()}catch(e){}dc=null}
                g$('gtitle').textContent='Game Arcade';g$('gback').hidden=true;
  const m=g$('gmenu');m.hidden=false;m.textContent='';const f=friend(),u=f||(pickU&&users.find(x=>x.id==pickU.id))||null;
  const bar=document.createElement('div');bar.style.cssText='grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;align-items:center';
  const t=document.createElement('b');t.textContent=u?'Playing with '+u.name:users.length?'Choose who to play with:':'Nobody else is in this room yet';bar.append(t);
  if(!f)users.forEach(x=>{const b=document.createElement('button');b.className='gb'+(u&&u.id==x.id?' main':'');b.textContent=x.name;b.onclick=()=>{pickU=x;menu()};bar.append(b)});
  m.append(bar);
  LIST.forEach(([id,ic,nm,ds])=>{const c=document.createElement('div');c.className='gc';c.innerHTML='<i>'+ic+'</i><b>'+nm+'</b><small>'+ds+'</small>';
    const b=document.createElement('button');b.className='gb main';b.textContent='▶ Play';b.disabled=!u;b.onclick=()=>id=='cri'?chooseOv(u):invite(id,u);const bb=document.createElement('button');bb.className='gb';bb.textContent='🤖 Play bot';bb.onclick=()=>playBot(id,2);c.append(b,bb);m.append(c)});}
const back=()=>{if(P&&P.mode=='pvp')tx({t:'x'});menu()};
async function launch(id,p){
  P=p;cid=id;g$('gmenu').hidden=true;g$('gback').hidden=false;g$('gtitle').textContent=LIST.find(x=>x[0]==id)[2];say('Loading 3D…');btns([]);
  try{await three()}catch(e){say(e.message);btns([['Back',back]]);return}
  if(R){cancelAnimationFrame(raf);ro&&ro.disconnect();R.dispose();R.domElement.remove();R=null}
  initR();say('');cur=GAMES[id]();size();
  if(p.mode=='pvp'&&!p.host&&!p.acked){p.acked=1;tx({t:'acc'})}
  Q.splice(0).forEach(o=>cur.recv&&cur.recv(o));
}
function banner(from,id,ov){fast();const g=LIST.find(x=>x[0]==id);if(!g)return;inv.hidden=false;inv.textContent='';
  const s=document.createElement('span');s.textContent=g[1]+' '+from+' wants to play '+g[2]+(ov?' ('+ov+' over'+(ov>1?'s':'')+')':'');
  const y=document.createElement('button');y.className='gb main';y.textContent='Play';
  y.onclick=()=>{inv.hidden=true;const u=users.find(x=>x.name==from);if(!u)return;root.hidden=false;launch(id,{mode:'pvp',to:u.id,name:from,host:false,ov})};
  const n=document.createElement('button');n.className='gb';n.textContent='No';n.onclick=()=>{inv.hidden=true;const u=users.find(x=>x.name==from);u&&tx({t:'no'},u.id)};
  inv.append(s,y,n);try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}clearTimeout(banner.t);banner.t=setTimeout(()=>inv.hidden=true,60000)}
function dispatch(o,from){
  if(!P||P.mode!='pvp'||P.name!==from)return;
  if(o.t=='no'){if(P.want&&!cur){say(P.name+' declined the invite');btns([['Back to arcade',menu]])}return}
  if(o.t=='acc'){if(P.want&&!cur){launch(P.want,P);link()}return}
  if(o.t=='x'){say('👋 '+P.name+' left the game');btns([['Back to arcade',menu]]);return}
  if(cur&&o.g==cid)cur.recv&&cur.recv(o);else Q.push(o)}
window.gameRecv=m=>{
  if(m.to!=='me'||Math.abs(Date.now()-m.t)>120000)return;
  let o;try{o=JSON.parse(String(m.text).slice(TAG.length))}catch(e){return}
  if(o.t=='inv')return banner(m.fromName,o.g,o.ov);
  dispatch(o,m.fromName)};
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

/* ---------- CRICKET: live bowler vs batter ---------- */
GAMES.cri=()=>{
  scene.background=new THREE.Color(0x6fb8f0);scene.fog=new THREE.Fog(0x9bd0f5,45,125);
  const add=(...m)=>scene.add(...m);
  const gnd=new THREE.Mesh(new THREE.CircleGeometry(70,64),M(0x2e8b46,{roughness:.9,metalness:0}));gnd.rotation.x=-Math.PI/2;add(gnd);
  const rope=new THREE.Mesh(new THREE.RingGeometry(41,41.5,96),new THREE.MeshBasicMaterial({color:0xffffff,side:2}));rope.rotation.x=-Math.PI/2;rope.position.y=.03;add(rope);
  const pit=new THREE.Mesh(new THREE.BoxGeometry(3.2,.05,24),M(0xcaa468,{roughness:.9}));pit.position.y=.03;add(pit);
  [7.2,-7.2].forEach(z=>{const l=new THREE.Mesh(new THREE.BoxGeometry(3.2,.01,.06),new THREE.MeshBasicMaterial({color:0xffffff}));l.position.set(0,.07,z);add(l)});
  const stumps=z=>{const g=new THREE.Group();[-.12,0,.12].forEach(x=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.75,8),M(0xf5e6c8));s.position.set(x,.375,0);g.add(s)});[-.06,.06].forEach(x=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.12,.025,.03),M(0xe9a93a));b.position.set(x,.76,0);g.add(b)});g.position.z=z;add(g);return g};
  const sb=stumps(8.8);stumps(-8.8);
  const stand=new THREE.Mesh(new THREE.CylinderGeometry(60,48,10,48,1,true),M(0x2a3340));stand.material.side=2;stand.position.y=4;add(stand);
  for(let k=0;k<4;k++){const a=k*Math.PI/2+.8,x=Math.cos(a)*52,z=Math.sin(a)*52;const p=new THREE.Mesh(new THREE.CylinderGeometry(.5,.8,26,8),M(0x889099));p.position.set(x,13,z);const l=new THREE.Mesh(new THREE.BoxGeometry(7,3,.8),new THREE.MeshBasicMaterial({color:0xfff6c8}));l.position.set(x,27,z);l.lookAt(0,10,0);add(p,l)}
  const n=900,pos=new Float32Array(n*3),col=new Float32Array(n*3);
  for(let i=0;i<n;i++){const a=Math.random()*6.283,r=48+Math.random()*9;pos.set([Math.cos(a)*r,1+(r-48)*.6+Math.random(),Math.sin(a)*r],i*3);new THREE.Color().setHSL(Math.random(),.7,.55).toArray(col,i*3)}
  const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.BufferAttribute(pos,3));cg.setAttribute('color',new THREE.BufferAttribute(col,3));add(new THREE.Points(cg,new THREE.PointsMaterial({size:1.4,vertexColors:true})));
  const person=(c,x,z)=>{const g=new THREE.Group(),b=new THREE.Mesh(new THREE.CylinderGeometry(.22,.26,1,12),M(c));b.position.y=.95;const h=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10),M(0xe8bf98));h.position.y=1.65;g.add(b,h);g.position.set(x,0,z);add(g);return g};
  const bw=person(0xffffff,0,-14);person(0x1e5fd8,-.9,8.6);
  const bat0=new THREE.Group(),blade=new THREE.Mesh(new THREE.BoxGeometry(.13,.85,.05),M(0xe2c48a));blade.position.y=-.45;bat0.add(blade);bat0.position.set(-.45,.95,8.0);bat0.rotation.order='YXZ';bat0.rotation.x=.5;add(bat0);
  const bl=new THREE.Mesh(new THREE.SphereGeometry(.11,16,12),M(0xc4232b,{roughness:.4}));add(bl);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.3,.05,8,28),new THREE.MeshBasicMaterial({color:0xffd34d}));ring.rotation.x=Math.PI/2;ring.visible=false;add(ring);
  const BZ0=-9.8,BZ=7.4,tg=new THREE.Vector3(0,1,-4),def=new THREE.Vector3(0,1,-4);
  const ov=P.ov||2,maxB=ov*6,wkMax=ov<=2?2:3;
  let inn,score,wk,balls,s1,ph,t,dur,line,bf,swung,pend,bT,fl,hint='',qb,round=-1;
  const bat=()=>P.host==((inn==1)==(round%2==0));
  const sc=()=>say((bat()?'🏏 You are batting':'🎯 You are bowling')+'  ·  '+score+'/'+wk+'  ·  Over '+Math.floor(balls/6)+'.'+balls%6+' of '+ov+(inn==2?'  ·  Target '+(s1+1):'')+'\n'+hint);
  const ballAt=s=>{const z=BZ0+(BZ-BZ0)*s,hb=.3+.8*(1-bf);let y;
    if(s<bf)y=.12+1.9*(1-(s/bf)**2);else if(s<=1)y=.12+hb*Math.sin((s-bf)/(1-bf)*Math.PI/2);else y=.12+hb-(s-1)*7;
    bl.position.set(line*s,Math.max(.1,y),z)};
  function deliver(x,z){line=Math.max(-1.2,Math.min(1.2,x));bf=Math.max(.45,Math.min(.93,(z-BZ0)/(BZ-BZ0)));dur=2.05-.85*bf;swung=false;pend=null;ph='run';bT=0;hint=bat()?'Tap to swing when the ball reaches the bat · tap left/right to aim':'Ball is on its way…';sc()}
  function launch(r,a){ph='fly';fl={u:0,a,r,x0:bl.position.x,z0:bl.position.z,d:r==6?46:r==4?43:r==-1?15:r==2?22:11,pk:r==6?16:9}}
  function after(){if(cur!==api)return;sc();const over=balls>=maxB||wk>=wkMax;
    if(inn==1){if(over)return brk()}else if(over||score>s1)return fin();next()}
  function endBall(r){ph='out';if(r==-1){wk++;pop('CAUGHT!','#ff6b6b')}else{score+=r;pop(r==6?'SIX!':r==4?'FOUR!':r+(r>1?' RUNS':' RUN'),r>=4?'#e9a93a':'#fff')}setTimeout(after,1200)}
  function wicket(m){ph='out';wk++;pop(m,'#ff6b6b');tw(.5,u=>sb.rotation.x=1.3*u);setTimeout(after,1300)}
  function res(r,a){if(ph!='bowl'&&ph!='run')return;balls++;
    if(r==-2){ballAt(1.09);wicket('BOWLED!')}
    else if(r==0){ph='out';pop('DOT BALL');setTimeout(after,1100)}
    else{if(!bat())ballAt(1);launch(r,a)}}
  function decide(r,a){res(r,a);tx({g:'cri',t:'r',r,a})}
  function next(){sb.rotation.x=0;ring.visible=false;qb&&!bat()&&(qb=null);
    ph=bat()?'wait':'aim';hint=bat()?'Bowler is getting ready…':'Tap the pitch where the ball should land (line & length)';sc();
    if(bat()&&qb){const q=qb;qb=null;deliver(q.x,q.z)}}
  function brk(){ph='break';s1=score;pop('INNINGS BREAK','#fff');say('Innings 1: '+s1+'/'+wk+'\nRoles swap. Target '+(s1+1));
    setTimeout(()=>{if(cur!==api)return;inn=2;score=0;wk=0;balls=0;qb=null;next()},3400)}
  function fin(){ph='end';const b1=P.host==(round%2==0),mine=b1?s1:score,th=b1?score:s1,w=mine>th,tie=mine==th;
    say('You '+mine+'  vs  '+P.name+' '+th);pop(tie?'TIE':w?'YOU WIN':'YOU LOSE',tie?'#fff':w?'#e9a93a':'#ff6b6b');
    btns([['🔁 Play again',()=>{reset();tx({g:'cri',t:'rs'})}]])}
  function reset(){round++;inn=1;score=0;wk=0;balls=0;s1=0;qb=null;ph='idle';sb.rotation.x=0;btns([]);ring.visible=false;say('Get ready… '+ov+' over'+(ov>1?'s':'')+' each');setTimeout(()=>{if(cur===api)next()},1800)}
  const api={
    fit(){cam.fov=cam.aspect<1?66:46;cam.updateProjectionMatrix();cam.position.set(0,2.5,cam.aspect<1?14.8:13.4);cam.lookAt(tg)},
    click(e){
      if(ph=='aim'){const h=pick(e,[pit]);if(!h)return;const x=h.point.x,z=Math.max(-4,Math.min(6.4,h.point.z));deliver(x,z);ring.position.set(line*bf,.07,BZ0+(BZ-BZ0)*bf);ring.visible=true;tx({g:'cri',t:'b',x:line,z});return}
      if(ph!='bowl'||!bat()||swung)return;swung=true;const rr=R.domElement.getBoundingClientRect(),a=((e.clientX-rr.left)/rr.width-.5)*2.2,q=Math.abs(t-dur)+Math.abs(line)*.06;
      let r=0;if(q<.05)r=6;else if(q<.1)r=4;else if(q<.17)r=2;else if(q<.28)r=Math.random()<.3?-1:1;
      pend=r?{r,a}:null;tw(.6,u=>bat0.rotation.y=-2.6*(u<.35?u/.35:1-(u-.35)/.65))},
    recv(o){
      if(o.t=='b'){if(bat()){if(ph=='wait')deliver(o.x,o.z);else qb=o}}
      else if(o.t=='r'){if(!bat())res(o.r,o.a)}
      else if(o.t=='rs')reset()},
    bot(){if(bat()){if(ph=='wait'&&!qb)return{t:'b',x:Math.random()*1.8-.9,z:2+Math.random()*4}}
      else if(ph=='bowl'&&t>=dur)return{t:'r',r:rnd1([-2,0,0,1,1,1,2,2,4,4,6,-1]),a:Math.random()*2-1}},
    tick(dt){
      if(ph=='run'){bT+=dt;bw.position.z=-14+4.2*Math.min(1,bT/.9);bw.position.y=Math.abs(Math.sin(bT*14))*.1;bl.position.set(0,1.7,bw.position.z);if(bT>.9){ph='bowl';t=0}}
      else if(ph=='bowl'){t+=dt;
        if(bat()){ballAt(t/dur);
          if(pend&&t>=dur){const p=pend;pend=null;decide(p.r,p.a)}
          else if(!pend&&t>dur*1.09)decide(swung&&Math.random()>=.4?0:-2,0)}
        else ballAt(Math.min(1,t/dur))}
      else if(ph=='fly'){fl.u+=dt/(fl.r==6||fl.r==-1?1.5:1.1);const u=Math.min(1,fl.u),air=fl.r==6||fl.r==-1,p=air?u:1-(1-u)**2;
        bl.position.set(fl.x0+Math.sin(fl.a)*fl.d*p,air?.9+fl.pk*4*u*(1-u):.12+(fl.r==4?.5:.3)*Math.abs(Math.sin(u*10))*(1-u),fl.z0-Math.cos(fl.a)*fl.d*p);
        if(fl.u>=1)endBall(fl.r)}
      tg.lerp(ph=='fly'?bl.position:def,Math.min(1,dt*3));cam.lookAt(tg)}};
  reset();return api};

/* ---------- SNAKES & LADDERS ---------- */
GAMES.snl=()=>{
  scene.background=new THREE.Color(0x0e2233);
  const LAD={4:14,9:31,20:38,28:84,40:59,51:67,63:81,71:91},SNK={17:7,54:34,62:19,64:60,87:24,93:73,95:75,99:78};
  const cell=n=>{const i=n-1,r=Math.floor(i/10);return[r%2?9-i%10:i%10,r]},xz=n=>{const[c,r]=cell(n);return[c-4.5,4.5-r]},px=n=>{const[c,r]=cell(n);return[c*100+50,(9-r)*100+50]};
  const cv=document.createElement('canvas');cv.width=cv.height=1000;const x=cv.getContext('2d');
  for(let k=1;k<=100;k++){const[c,r]=cell(k);x.fillStyle=k==100?'#ffd36b':(c+r)%2?'#f6e2a8':'#8fd8c8';x.fillRect(c*100,(9-r)*100,100,100);x.strokeStyle='rgba(20,60,70,.25)';x.lineWidth=2;x.strokeRect(c*100,(9-r)*100,100,100);x.fillStyle='#34505a';x.font='700 24px Figtree,Arial,sans-serif';x.fillText(k,c*100+8,(9-r)*100+28)}
  x.lineCap='round';
  Object.entries(LAD).forEach(([a,b])=>{const p=px(+a),q=px(+b),dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy),nx=-dy/L*15,ny=dx/L*15;
    x.strokeStyle='#6b3f16';x.lineWidth=9;[1,-1].forEach(s=>{x.beginPath();x.moveTo(p[0]+nx*s,p[1]+ny*s);x.lineTo(q[0]+nx*s,q[1]+ny*s);x.stroke()});
    x.strokeStyle='#c28a47';x.lineWidth=6;for(let d=26;d<L-14;d+=32){const u=d/L;x.beginPath();x.moveTo(p[0]+dx*u+nx,p[1]+dy*u+ny);x.lineTo(p[0]+dx*u-nx,p[1]+dy*u-ny);x.stroke()}});
  Object.entries(SNK).forEach(([a,b],k)=>{const p=px(+a),q=px(+b),dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,pts=[];
    for(let i=0;i<=40;i++){const u=i/40,w=Math.sin(u*Math.PI*3+k)*26*Math.sin(u*Math.PI*.9+.15);pts.push([p[0]+dx*u+nx*w,p[1]+dy*u+ny*w])}
    const path=(w,c)=>{x.lineWidth=w;x.strokeStyle=c;x.beginPath();pts.forEach((s,i)=>i?x.lineTo(s[0],s[1]):x.moveTo(s[0],s[1]));x.stroke()};
    const cl=[['#1f6b2e','#6fe07a'],['#7a1d2b','#f06a80'],['#4b2a8a','#b48cf0'],['#8a5a0e','#f5c54e']][k%4];
    path(24,'rgba(0,0,0,.35)');path(18,cl[0]);path(9,cl[1]);
    x.fillStyle=cl[0];x.beginPath();x.arc(p[0],p[1],19,0,7);x.fill();x.fillStyle='#fff';[-8,8].forEach(o=>{x.beginPath();x.arc(p[0]+nx*o+(dx/L)*-5,p[1]+ny*o+(dy/L)*-5,5,0,7);x.fill()});
    x.fillStyle='#111';[-8,8].forEach(o=>{x.beginPath();x.arc(p[0]+nx*o+(dx/L)*-5,p[1]+ny*o+(dy/L)*-5,2.4,0,7);x.fill()});
    x.strokeStyle='#e0243a';x.lineWidth=3;x.beginPath();x.moveTo(p[0]-(dx/L)*17,p[1]-(dy/L)*17);x.lineTo(p[0]-(dx/L)*30,p[1]-(dy/L)*30);x.stroke()});
  const tex=new THREE.CanvasTexture(cv);tex.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
  const frame=new THREE.Mesh(new THREE.BoxGeometry(10.8,.4,10.8),M(0x7a4a22,{roughness:.55}));frame.position.y=-.2;scene.add(frame);
  const top=new THREE.Mesh(new THREE.PlaneGeometry(10,10),new THREE.MeshStandardMaterial({map:tex,roughness:.6,metalness:0}));top.rotation.x=-Math.PI/2;top.position.y=.005;scene.add(top);
  const pawn=c=>{const g=new THREE.Group(),m=M(c,{roughness:.25,metalness:.25}),b=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,.18,20),m);b.position.y=.09;const k=new THREE.Mesh(new THREE.ConeGeometry(.2,.55,20),m);k.position.y=.45;const h=new THREE.Mesh(new THREE.SphereGeometry(.17,20,16),m);h.position.y=.8;g.add(b,k,h);scene.add(g);return g};
  const pw=[pawn(0xe9a93a),pawn(0x2fb3a0)],NMC=['gold','teal'];
  const at=(p,n)=>{if(!n)return new THREE.Vector3(-4+p*1.1,.02,5.9);const[a,b]=xz(n);return new THREE.Vector3(a+(p?.2:-.2),.02,b)};
  const pip=v=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fbfbf7';g.fillRect(0,0,128,128);g.strokeStyle='#d8d4c8';g.lineWidth=6;g.strokeRect(3,3,122,122);g.fillStyle='#1a2630';
    ({1:[[.5,.5]],2:[[.27,.27],[.73,.73]],3:[[.27,.27],[.5,.5],[.73,.73]],4:[[.27,.27],[.73,.27],[.27,.73],[.73,.73]],5:[[.27,.27],[.73,.27],[.5,.5],[.27,.73],[.73,.73]],6:[[.27,.25],[.73,.25],[.27,.5],[.73,.5],[.27,.75],[.73,.75]]})[v].forEach(([a,b])=>{g.beginPath();g.arc(a*128,b*128,12,0,7);g.fill()});
    return new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:.35})};
  const dice=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),[3,4,1,6,2,5].map(pip));dice.position.set(2.8,.5,6.5);scene.add(dice);
  const TR={1:[0,0,0],6:[Math.PI,0,0],3:[0,0,Math.PI/2],4:[0,0,-Math.PI/2],2:[-Math.PI/2,0,0],5:[Math.PI/2,0,0]};
  const tp=(d,f)=>new Promise(k=>tw(d,f,k));
  let posn,turn,busy,over,res,round=-1;
  const me=()=>P.host?0:1;
  function status(){say(over?res:(turn==me()?'🎲 Your turn':P.name+'’s turn')+'\nYou ('+NMC[me()]+') '+posn[me()]+'  ·  '+P.name+' '+posn[1-me()]);
    btns(!over&&!busy&&turn==me()?[['🎲 Roll dice',roll]]:over?[['🔁 Play again',()=>{reset();tx({g:'snl',t:'rs'})}]]:[])}
  async function move(p,v){busy=1;btns([]);
    const tgt=TR[v];const s=[Math.PI*2*(2+Math.floor(Math.random()*2)),Math.PI*2*2,Math.PI*2*3];
    await tp(1,u=>{const k=1-eo(u);dice.rotation.set(tgt[0]+k*s[0],tgt[1]+k*s[1],tgt[2]+k*s[2]);dice.position.y=.5+Math.sin(u*Math.PI)*1.8});
    let n=posn[p],tn=n+v;
    if(tn>100){pop('Need exact roll','#fff')}
    else{for(let k=n+1;k<=tn;k++){const a=pw[p].position.clone(),b=at(p,k);await tp(.22,u=>{pw[p].position.lerpVectors(a,b,u);pw[p].position.y=.02+Math.sin(u*Math.PI)*.4})}
      n=tn;const j=LAD[n]||SNK[n];
      if(j){pop(LAD[n]?'LADDER!':'SNAKE!',LAD[n]?'#e9a93a':'#ff6b6b');await tp(.4,()=>{});const a=pw[p].position.clone(),b=at(p,j);await tp(.9,u=>{pw[p].position.lerpVectors(a,b,eo(u));pw[p].position.y=.02+Math.sin(u*Math.PI)*.7});n=j}
      posn[p]=n}
    if(cur!==api)return;
    if(posn[p]==100){over=1;const m=p==me();res=m?'🎉 You reached 100!':P.name+' reached 100';pop(m?'VICTORY':'DEFEAT',m?'#e9a93a':'#ff6b6b')}
    else if(v!=6)turn=1-p;
    busy=0;status()}
  function roll(){if(busy||over||turn!=me())return;const v=1+Math.floor(Math.random()*6);tx({g:'snl',t:'d',v});move(turn,v)}
  const go=v=>{if(cur!==api)return;if(busy)setTimeout(()=>go(v),400);else if(!over)move(turn,v)};
  function reset(){round++;posn=[0,0];turn=round%2;busy=0;over=0;res='';pw.forEach((m,i)=>m.position.copy(at(i,0)));dice.rotation.set(0,0,0);dice.position.y=.5;status()}
  const api={
    fit(){look([0,0,.9],[0,1.7,1],11.6,13.6)},
    tick(){dice.rotation.y+=0},
    click(e){const h=pick(e,[dice]);h&&roll()},
    bot(){if(!busy&&!over&&turn!=me())return{t:'d',v:d6()}},
    recv(o){if(o.t=='d'){if(turn!=me())go(o.v)}else if(o.t=='rs')reset()}};
  reset();return api};

/* ---------- REVERSI ---------- */
const RD=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const rflips=(bb,i,p)=>{if(bb[i])return[];const x0=i%8,y0=Math.floor(i/8),o=[];for(const[dx,dy]of RD){const l=[];let x=x0+dx,y=y0+dy;while(x>=0&&x<8&&y>=0&&y<8&&bb[x+8*y]==3-p){l.push(x+8*y);x+=dx;y+=dy}if(l.length&&x>=0&&x<8&&y>=0&&y<8&&bb[x+8*y]==p)o.push(...l)}return o};
GAMES.rev=()=>{
  scene.background=new THREE.Color(0x0a1a14);
  const base=new THREE.Mesh(new THREE.BoxGeometry(9.4,.5,9.4),M(0x4a2e18,{roughness:.6}));base.position.y=-.27;scene.add(base);
  const felt=new THREE.Mesh(new THREE.BoxGeometry(8.4,.08,8.4),M(0x146b3a,{roughness:.95,metalness:0}));felt.position.y=-.02;scene.add(felt);
  const gr=new THREE.GridHelper(8,8,0x0a3a1f,0x0a3a1f);gr.position.y=.03;scene.add(gr);
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(8,8),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));plane.rotation.x=-Math.PI/2;plane.position.y=.06;scene.add(plane);
  const dg=new THREE.CylinderGeometry(.42,.42,.16,40),mats=[M(0x888888),M(0x151515,{roughness:.25}),M(0xf2f2f2,{roughness:.25})];
  const hg=new THREE.TorusGeometry(.2,.04,8,24),hm=new THREE.MeshBasicMaterial({color:0xffd34d});
  let b,ds,hs=[],turn,over,res,round=-1;
  const my=()=>P.host==(round%2==0)?1:2;
  const legal=p=>{const o=[];for(let i=0;i<64;i++)if(rflips(b,i,p).length)o.push(i);return o};
  const xy=i=>[i%8-3.5,Math.floor(i/8)-3.5];
  const cnt=()=>[b.filter(v=>v==1).length,b.filter(v=>v==2).length];
  function disc(i,p,drop){const m=new THREE.Mesh(dg,mats),[a,c]=xy(i);m.position.set(a,.1,c);m.rotation.x=p==1?0:Math.PI;scene.add(m);ds[i]=m;if(drop)tw(.4,u=>m.position.y=.1+(1-eo(u))*2.5)}
  function flip(i,p){const m=ds[i],s=m.rotation.x,e=p==1?0:Math.PI;tw(.5,u=>{m.rotation.x=s+(e-s)*eo(u);m.position.y=.1+Math.sin(u*Math.PI)*.9})}
  function hints(){hs.forEach(h=>scene.remove(h));hs=[];if(over||turn!=my())return;legal(turn).forEach(i=>{const h=new THREE.Mesh(hg,hm),[a,c]=xy(i);h.rotation.x=Math.PI/2;h.position.set(a,.1,c);scene.add(h);hs.push(h)})}
  function status(){const[n1,n2]=cnt();say(over?res+'\n⚫ '+n1+'  ⚪ '+n2:'⚫ '+n1+'  ⚪ '+n2+'\n'+(turn==my()?'Your turn · you are '+(my()==1?'⚫':'⚪'):P.name+'’s turn'));hints()}
  function play(i,p){const f=rflips(b,i,p);b[i]=p;disc(i,p,1);f.forEach((j,k)=>{b[j]=p;setTimeout(()=>cur===api&&flip(j,p),300+k*90)});
    const nx=3-p;
    if(legal(nx).length)turn=nx;
    else if(legal(p).length){turn=p;pop('PASS','#fff')}
    else{over=1;const[n1,n2]=cnt(),mine=my()==1?n1:n2,th=my()==1?n2:n1;res=mine>th?'🎉 You win!':mine<th?P.name+' wins':'Draw game';pop(mine>th?'VICTORY':mine<th?'DEFEAT':'DRAW',mine>th?'#e9a93a':mine<th?'#ff6b6b':'#fff');btns([['🔁 Play again',()=>{reset();tx({g:'rev',t:'rs'})}]])}
    status()}
  function reset(){(ds||[]).forEach(d=>d&&scene.remove(d));ds=[];b=Array(64).fill(0);[[27,2],[28,1],[35,1],[36,2]].forEach(([i,p])=>{b[i]=p;disc(i,p)});turn=1;over=0;round++;btns([]);status()}
  const api={
    fit(){look([0,0,0],[0,1.5,.9],9.8,9.8)},
    tick(){hs.forEach(h=>{const s=1+.2*Math.sin(T*5);h.scale.set(s,s,s)})},
    click(e){if(over||turn!=my())return;const h=pick(e,[plane]);if(!h)return;const c=Math.floor(h.point.x+4),r=Math.floor(h.point.z+4);if(c<0||c>7||r<0||r>7)return;const i=r*8+c;if(!rflips(b,i,turn).length)return;play(i,turn);tx({g:'rev',t:'m',i})},
    bot(){if(over||turn==my())return;const w=i=>{const x=i%8,y=i>>3,ex=x==0||x==7,ey=y==0||y==7;return(ex&&ey?100:ex||ey?8:0)-((x==1||x==6)&&(y==1||y==6)?30:0)+rflips(b,i,turn).length+Math.random()};
      const l=legal(turn).map(i=>[w(i),i]).sort((a,c)=>c[0]-a[0]);if(l.length)return{t:'m',i:l[0][1]}},
    recv(o){if(o.t=='m'&&!over&&turn!=my()&&rflips(b,o.i,turn).length)play(o.i,turn);else if(o.t=='rs')reset()}};
  reset();return api};

/* ---------- shared dice kit ---------- */
const DTR={1:[0,0,0],6:[Math.PI,0,0],3:[0,0,Math.PI/2],4:[0,0,-Math.PI/2],2:[-Math.PI/2,0,0],5:[Math.PI/2,0,0]};
const pipMat=v=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fbfbf7';g.fillRect(0,0,128,128);g.strokeStyle='#d8d4c8';g.lineWidth=6;g.strokeRect(3,3,122,122);g.fillStyle='#1a2630';
  ({1:[[.5,.5]],2:[[.27,.27],[.73,.73]],3:[[.27,.27],[.5,.5],[.73,.73]],4:[[.27,.27],[.73,.27],[.27,.73],[.73,.73]],5:[[.27,.27],[.73,.27],[.5,.5],[.27,.73],[.73,.73]],6:[[.27,.25],[.73,.25],[.27,.5],[.73,.5],[.27,.75],[.73,.75]]})[v].forEach(([a,b])=>{g.beginPath();g.arc(a*128,b*128,12,0,7);g.fill()});
  return new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:.35})};
const mkDice=()=>new THREE.Mesh(new THREE.BoxGeometry(1,1,1),[3,4,1,6,2,5].map(pipMat));
const tp=(d,f)=>new Promise(k=>tw(d,f,k)),wait=ms=>new Promise(k=>setTimeout(k,ms));
const rollTo=(d,v,y0)=>{const g=DTR[v],s=[Math.PI*4,Math.PI*4,Math.PI*6];return tp(1,u=>{const k=1-eo(u);d.rotation.set(g[0]+k*s[0],g[1]+k*s[1],g[2]+k*s[2]);d.position.y=y0+Math.sin(u*Math.PI)*1.8})};

/* ---------- LUDO ---------- */
GAMES.lud=()=>{
  scene.background=new THREE.Color(0x10202c);
  const trk=[],A1=(c,r)=>trk.push([c,r]);
  for(let c=0;c<=5;c++)A1(c,6);for(let r=5;r>=0;r--)A1(6,r);A1(7,0);A1(8,0);for(let r=1;r<=5;r++)A1(8,r);for(let c=9;c<=14;c++)A1(c,6);A1(14,7);A1(14,8);for(let c=13;c>=9;c--)A1(c,8);for(let r=9;r<=14;r++)A1(8,r);A1(7,14);A1(6,14);for(let r=13;r>=9;r--)A1(6,r);for(let c=5;c>=0;c--)A1(c,8);A1(0,7);
  const ST=[1,27],HC=[[1,2,3,4,5].map(c=>[c,7]),[13,12,11,10,9].map(c=>[c,7])],SAFE=new Set([1,9,14,22,27,35,40,48]);
  const CL={r:'#e0443a',g:'#2fa84f',y:'#f0b429',b:'#2a6fe0'},PC=[0xe0443a,0xf0b429];
  const cs=64,cv=document.createElement('canvas');cv.width=cv.height=960;const x=cv.getContext('2d');
  x.fillStyle='#f6f2e6';x.fillRect(0,0,960,960);
  const yard=(ox,oy,c)=>{x.fillStyle=c;x.fillRect(ox*cs,oy*cs,6*cs,6*cs);x.fillStyle='#fff';x.fillRect((ox+1)*cs,(oy+1)*cs,4*cs,4*cs);x.fillStyle=c;[[1.5,1.5],[4.5,1.5],[1.5,4.5],[4.5,4.5]].forEach(([a,b])=>{x.beginPath();x.arc((ox+a)*cs,(oy+b)*cs,.55*cs,0,7);x.fill()})};
  yard(0,0,CL.r);yard(9,0,CL.g);yard(0,9,CL.b);yard(9,9,CL.y);
  const sq=(c,r,f)=>{x.fillStyle=f;x.fillRect(c*cs,r*cs,cs,cs);x.strokeStyle='#7b8590';x.lineWidth=2;x.strokeRect(c*cs,r*cs,cs,cs)};
  trk.forEach(([c,r])=>sq(c,r,'#fff'));
  [[1,CL.r],[14,CL.g],[27,CL.y],[40,CL.b]].forEach(([i,f])=>sq(trk[i][0],trk[i][1],f));
  for(let i=1;i<=5;i++){sq(i,7,CL.r);sq(7,i,CL.g);sq(14-i,7,CL.y);sq(7,14-i,CL.b)}
  const tri=(p,f)=>{x.fillStyle=f;x.beginPath();x.moveTo(p[0][0]*cs,p[0][1]*cs);p.slice(1).forEach(q=>x.lineTo(q[0]*cs,q[1]*cs));x.fill()};
  tri([[6,6],[6,9],[7.5,7.5]],CL.r);tri([[6,6],[9,6],[7.5,7.5]],CL.g);tri([[9,6],[9,9],[7.5,7.5]],CL.y);tri([[6,9],[9,9],[7.5,7.5]],CL.b);
  x.textAlign='center';x.textBaseline='middle';x.font='700 40px Arial';
  SAFE.forEach(i=>{const[c,r]=trk[i];x.fillStyle=[1,14,27,40].includes(i)?'rgba(255,255,255,.95)':'rgba(30,40,50,.45)';x.fillText('★',(c+.5)*cs,(r+.5)*cs+2)});
  const tex=new THREE.CanvasTexture(cv);tex.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
  const frame=new THREE.Mesh(new THREE.BoxGeometry(16,.4,16),M(0x5a3318,{roughness:.55}));frame.position.y=-.2;scene.add(frame);
  const top=new THREE.Mesh(new THREE.PlaneGeometry(15,15),new THREE.MeshStandardMaterial({map:tex,roughness:.6,metalness:0}));top.rotation.x=-Math.PI/2;top.position.y=.005;scene.add(top);
  const mkPawn=c=>{const g=new THREE.Group(),m=M(c,{roughness:.25,metalness:.25}),b=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,.18,20),m);b.position.y=.09;const k=new THREE.Mesh(new THREE.ConeGeometry(.2,.55,20),m);k.position.y=.45;const h=new THREE.Mesh(new THREE.SphereGeometry(.17,20,16),m);h.position.y=.8;g.add(b,k,h);return g};
  const tk=[[-1,-1,-1,-1],[-1,-1,-1,-1]],pw=[[],[]],hb=[],rg=[[],[]];
  [0,1].forEach(p=>{for(let k=0;k<4;k++){const g=mkPawn(PC[p]);scene.add(g);pw[p].push(g);
    const h=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,1.2,10),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));h.position.y=.6;h.userData={p,k};g.add(h);hb.push(h);
    const r=new THREE.Mesh(new THREE.TorusGeometry(.42,.06,8,24),new THREE.MeshBasicMaterial({color:0xffffff}));r.rotation.x=Math.PI/2;r.position.y=.03;r.visible=false;g.add(r);rg[p].push(r)}});
  const wp=(p,k)=>{const s=tk[p][k];let ux,uz,ox=0,oz=0;
    if(s<0){const o=p?9:0;ux=o+(k%2?4.5:1.5);uz=o+(k>1?4.5:1.5)}
    else if(s<=50){const[c,r]=trk[(ST[p]+s)%52];ux=c+.5;uz=r+.5;ox=(k-1.5)*.1;oz=p?.12:-.12}
    else if(s<56){const[c,r]=HC[p][s-51];ux=c+.5;uz=r+.5;ox=(k-1.5)*.1;oz=p?.12:-.12}
    else{ux=7.5+(p?.5:-.5);uz=7.5+(k-1.5)*.22}
    return new THREE.Vector3(ux-7.5+ox,.02,uz-7.5+oz)};
  const place=()=>[0,1].forEach(p=>tk[p].forEach((_,k)=>pw[p][k].position.copy(wp(p,k))));
  const dice=mkDice();dice.position.set(0,.5,9.4);scene.add(dice);
  let turn,ph,rolled,busy,over,res,round=-1,inbox=[],pickable=[];
  const me=()=>P.host?0:1,fin=p=>tk[p].filter(s=>s==56).length;
  const movesOf=(p,v)=>{const seen={},o=[];tk[p].forEach((s,k)=>{const ok=s<0?v==6:s+v<=56;if(ok&&!seen[s]){seen[s]=1;o.push(k)}});return o};
  const light=l=>{rg.forEach(a=>a.forEach(r=>r.visible=false));l.forEach(k=>tk[turn].forEach((s,j)=>{if(s==tk[turn][k])rg[turn][j].visible=true}))};
  function status(){say(over?res:(turn==me()?(ph=='pick'?'👆 Tap a glowing piece':'🎲 Your turn'):P.name+'’s turn')+'\nYou '+fin(me())+'/4 home  ·  '+P.name+' '+fin(1-me())+'/4 home');
    btns(over?[['🔁 Play again',()=>{reset();tx({g:'lud',t:'rs'})}]]:(!busy&&ph=='roll'&&turn==me()?[['🎲 Roll dice',roll]]:[]))}
  function pump(){if(busy||!inbox.length)return;const o=inbox[0];
    if(o.t=='rs'){inbox.shift();return reset()}
    if(o.t=='d'&&ph=='roll'&&turn!=me()){inbox.shift();return doRoll(o.v)}
    if(o.t=='m'&&ph=='pick'&&turn!=me()){inbox.shift();return apply(turn,o.k,rolled)}}
  function endTurn(extra){if(!extra)turn=1-turn;ph='roll';busy=0;light([]);status();pump()}
  async function doRoll(v){busy=1;ph='roll2';status();await rollTo(dice,v,.5);if(cur!==api)return;rolled=v;const mv=movesOf(turn,v);
    if(!mv.length){pop('No move','#fff');await wait(900);if(cur!==api)return;return endTurn(v==6)}
    if(mv.length==1){await wait(500);if(cur!==api)return;return apply(turn,mv[0],v)}
    ph='pick';pickable=mv;busy=0;if(turn==me())light(mv);status();pump()}
  async function apply(p,k,v){busy=1;light([]);const s=tk[p][k];
    const hop=async()=>{const a=pw[p][k].position.clone(),b=wp(p,k);await tp(.2,u=>{pw[p][k].position.lerpVectors(a,b,u);pw[p][k].position.y=.02+Math.sin(u*Math.PI)*.45})};
    if(s<0){tk[p][k]=0;await hop()}else for(let i=1;i<=v;i++){tk[p][k]=s+i;await hop()}
    if(cur!==api)return;const ns=tk[p][k];let cap=0;
    if(ns<=50&&!SAFE.has((ST[p]+ns)%52)){const idx=(ST[p]+ns)%52;for(let j=0;j<4;j++){const os=tk[1-p][j];if(os>=0&&os<=50&&(ST[1-p]+os)%52==idx){tk[1-p][j]=-1;cap=1;const a=pw[1-p][j].position.clone(),b=wp(1-p,j);tp(.7,u=>{pw[1-p][j].position.lerpVectors(a,b,eo(u));pw[1-p][j].position.y=.02+Math.sin(u*Math.PI)*1.2})}}}
    if(cap){pop('CAPTURED!','#ff6b6b');await wait(800);if(cur!==api)return}
    if(fin(p)==4){over=1;busy=0;const m=p==me();res=m?'🎉 All your pieces are home!':P.name+' wins';pop(m?'VICTORY':'DEFEAT',m?'#e9a93a':'#ff6b6b');status();return}
    endTurn(v==6||cap||ns==56)}
  function roll(){if(busy||over||ph!='roll'||turn!=me())return;const v=1+Math.floor(Math.random()*6);tx({g:'lud',t:'d',v});doRoll(v)}
  function reset(){round++;tk.forEach(a=>a.fill(-1));place();turn=round%2;ph='roll';busy=0;over=0;inbox=[];light([]);dice.rotation.set(0,0,0);dice.position.y=.5;status();pump()}
  const api={
    fit(){look([0,0,1.3],[0,1.8,1.1],17.5,19.5)},
    click(e){if(busy||over||turn!=me())return;
      if(ph=='roll'){pick(e,[dice])&&roll();return}
      if(ph!='pick')return;const h=pick(e,hb.filter(m=>m.userData.p==turn&&pickable.some(q=>tk[turn][q]==tk[turn][m.userData.k])));if(!h)return;
      const kk=pickable.find(q=>tk[turn][q]==tk[turn][h.object.userData.k]);tx({g:'lud',t:'m',k:kk});apply(turn,kk,rolled)},
    bot(){if(busy||over||turn==me()||inbox.length)return;if(ph=='roll')return{t:'d',v:d6()};if(ph!='pick')return;
      const val=k=>{const s=tk[turn][k],n=s<0?0:s+rolled,i=(ST[turn]+n)%52;let v=n+(s<0?60:0)+(n==56?100:0);
        if(n<=50&&!SAFE.has(i)&&tk[1-turn].some(o=>o>=0&&o<=50&&(ST[1-turn]+o)%52==i))v+=200;return v};
      return{t:'m',k:pickable.slice().sort((a,b)=>val(b)-val(a))[0]}},
    recv(o){inbox.push(o);pump()}};
  reset();return api};

/* ---------- PENALTY SHOOTOUT ---------- */
GAMES.pen=()=>{
  scene.background=new THREE.Color(0x0a1230);scene.fog=new THREE.Fog(0x0a1230,35,100);
  const sc=document.createElement('canvas');sc.width=64;sc.height=512;const g2=sc.getContext('2d');for(let i=0;i<8;i++){g2.fillStyle=i%2?'#2c9547':'#36ab53';g2.fillRect(0,i*64,64,64)}
  const pitch=new THREE.Mesh(new THREE.PlaneGeometry(70,70),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(sc),roughness:.95}));pitch.rotation.x=-Math.PI/2;scene.add(pitch);
  const wl=(w,d,x,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,.02,d),new THREE.MeshBasicMaterial({color:0xffffff}));m.position.set(x,.02,z);scene.add(m)};
  wl(40,.14,0,-11);wl(.14,5.5,-9.16,-8.25);wl(.14,5.5,9.16,-8.25);wl(18.3,.14,0,-5.5);wl(.5,.5,0,0);
  const wm=M(0xffffff,{roughness:.3,metalness:.4}),post=x=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,2.44,12),wm);m.position.set(x,1.22,-11);scene.add(m)};post(-3.66);post(3.66);
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,7.4,12),wm);bar.rotation.z=Math.PI/2;bar.position.set(0,2.44,-11);scene.add(bar);
  const nc=document.createElement('canvas');nc.width=nc.height=32;const n2=nc.getContext('2d');n2.strokeStyle='rgba(255,255,255,.75)';n2.lineWidth=2;n2.strokeRect(0,0,32,32);
  const nt=new THREE.CanvasTexture(nc);nt.wrapS=nt.wrapT=THREE.RepeatWrapping;nt.repeat.set(24,8);
  const nm=new THREE.MeshBasicMaterial({map:nt,transparent:true,side:2,depthWrite:false});
  const net=(w,h,px,py,pz,rx,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),nm);m.position.set(px,py,pz);m.rotation.set(rx,ry,0);scene.add(m)};
  net(7.32,2.44,0,1.22,-12.2,0,0);net(1.2,2.44,-3.66,1.22,-11.6,0,Math.PI/2);net(1.2,2.44,3.66,1.22,-11.6,0,Math.PI/2);net(7.32,1.2,0,2.44,-11.6,Math.PI/2,0);
  const ad=new THREE.Mesh(new THREE.BoxGeometry(44,1.1,.3),new THREE.MeshBasicMaterial({color:0x1b6fe0}));ad.position.set(0,.55,-17);scene.add(ad);
  const stand=new THREE.Mesh(new THREE.BoxGeometry(90,16,3),M(0x151c2e));stand.position.set(0,8,-27);scene.add(stand);
  const n=1100,ps=new Float32Array(n*3),cl=new Float32Array(n*3);for(let i=0;i<n;i++){ps.set([(Math.random()-.5)*84,2+Math.random()*13,-25.3],i*3);new THREE.Color().setHSL(Math.random(),.65,.55).toArray(cl,i*3)}
  const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.BufferAttribute(ps,3));cg.setAttribute('color',new THREE.BufferAttribute(cl,3));scene.add(new THREE.Points(cg,new THREE.PointsMaterial({size:1.1,vertexColors:true})));
  [-30,30].forEach(px=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.5,.8,24,8),M(0x778));p.position.set(px,12,-20);const l=new THREE.Mesh(new THREE.BoxGeometry(8,3,.8),new THREE.MeshBasicMaterial({color:0xfff6c8}));l.position.set(px,25,-20);l.lookAt(0,5,0);scene.add(p,l)});
  const kp=new THREE.Group(),jers=M(0x22d070),skin=M(0xe8bf98),dk=M(0x1a2230);
  const part=(g,w,h,d,x,y,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,0);g.add(o)};
  part(kp,.55,.8,.3,0,1.2,jers);part(kp,.7,.14,.14,0,1.45,jers);part(kp,.18,.8,.2,-.14,.4,dk);part(kp,.18,.8,.2,.14,.4,dk);
  const hd=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10),skin);hd.position.y=1.78;kp.add(hd);kp.position.set(0,0,-10.85);scene.add(kp);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.13,20,16),M(0xffffff,{roughness:.35}));scene.add(ball);
  const gp=new THREE.Mesh(new THREE.PlaneGeometry(12,6),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));gp.position.set(0,2,-10.9);scene.add(gp);
  const zones=[];for(let r=0;r<2;r++)for(let c=0;c<3;c++){const z=new THREE.Mesh(new THREE.PlaneGeometry(2.38,1.18),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.12,depthWrite:false}));z.position.set((c-1)*2.44,.61+r*1.22,-10.95);z.visible=false;scene.add(z);zones.push(z)}
  const ret=new THREE.Mesh(new THREE.TorusGeometry(.22,.04,8,24),new THREE.MeshBasicMaterial({color:0xffd34d}));ret.position.z=-10.8;ret.visible=false;scene.add(ret);
  let n_,rs0,rs1,ph,sel,chs,over,res,round=-1;
  const team=i=>i%2,myT=()=>P.host==(round%2==0)?0:1,kickerMe=()=>team(n_)==myT(),sum=a=>a.reduce((s,v)=>s+v,0);
  const dots=a=>a.map(v=>v?'⚽':'❌').join(' ')||'–';
  function status(){const m=myT(),mine=m?rs1:rs0,th=m?rs0:rs1;
    say((over?res:ph=='choose'?(kickerMe()?'🎯 You shoot: tap a spot in the goal':'🧤 You keep: tap where to dive'):'Waiting…')+'\nYou '+sum(mine)+' – '+sum(th)+' '+P.name+'\n'+dots(mine)+'    '+dots(th))}
  function begin(){ph='choose';sel=null;ret.visible=false;zones.forEach(z=>{z.visible=!kickerMe();z.material.opacity=.12;z.material.color.set(0xffffff)});
    ball.position.set(0,.13,0);kp.position.set(0,0,-10.85);kp.rotation.z=0;btns([]);status()}
  function confirm(){if(!sel||ph!='choose')return;const c=chs[n_]=chs[n_]||{};ph='wait';btns([]);
    if(kickerMe()){c.k={x:sel.x,y:sel.y,rn:Math.random()};tx({g:'pen',t:'k',n:n_,x:sel.x,y:sel.y,rn:c.k.rn})}
    else{c.s=sel;tx({g:'pen',t:'s',n:n_,c:sel[0],r:sel[1]})}
    status();try_()}
  function try_(){const c=chs[n_];if(ph=='wait'&&c&&c.k&&c.s){ph='run';shoot(c)}}
  function outcome(k,s){if(Math.abs(k.x)>1||k.y>1||k.y<.03)return'miss';const col=k.x<-.333?0:k.x>.333?2:1,row=k.y>.5?1:0;
    if(s[0]==col&&s[1]==row)return k.rn<.1?'goal':'save';if((s[0]==col||s[1]==row)&&k.rn>.82)return'save';return'goal'}
  async function shoot(c){const k=c.k,s=c.s,out=outcome(k,s);zones.forEach(z=>z.visible=false);ret.visible=false;
    const gx=k.x*3.66,gy=Math.max(.15,k.y*2.44),kx=(s[0]-1)*2.44;
    wait(160).then(()=>tp(.5,u=>{kp.position.x=kx*eo(u);kp.position.y=s[1]?.7*Math.sin(u*Math.PI/2):0;kp.rotation.z=-(s[0]-1)*1.25*eo(u)}));
    await tp(.75,u=>ball.position.set(gx*u,.13+(gy-.13)*u+Math.sin(u*Math.PI)*.4,-10.9*u));
    if(cur!==api)return;
    if(out=='goal'){pop('GOAL!','#e9a93a');await tp(.35,u=>ball.position.set(gx+(gx*.1)*u,gy*(1-u)+.15*u,-10.9-1.2*u))}
    else if(out=='save'){pop('SAVED!','#7be0cc');const d=(k.x>=0?1:-1)*2.6;await tp(.5,u=>ball.position.set(gx+d*u,Math.max(.13,gy*(1-u)+Math.sin(u*Math.PI)*.8),-10.9+3*u))}
    else{pop('MISS!','#ff6b6b');await tp(.45,u=>ball.position.set(gx*(1+.3*u),gy+u*1.2,-10.9-5*u))}
    await wait(1300);if(cur!==api)return;
    (team(n_)?rs1:rs0).push(out=='goal'?1:0);n_++;
    const t0=Math.ceil(n_/2),t1=Math.floor(n_/2),s0=sum(rs0),s1=sum(rs1);
    let end=false;if(n_<=10){if(s0>s1+(5-t1)||s1>s0+(5-t0))end=true}else if(n_%2==0&&s0!=s1)end=true;
    if(!end){begin();try_();return}
    over=1;const w=s0>s1?0:1,m=w==myT();res=m?'🎉 You win the shootout!':P.name+' wins the shootout';pop(m?'VICTORY':'DEFEAT',m?'#e9a93a':'#ff6b6b');ph='end';status();
    btns([['🔁 Play again',()=>{reset();tx({g:'pen',t:'rs'})}]])}
  function reset(){round++;n_=0;rs0=[];rs1=[];chs={};over=0;res='';begin()}
  const api={
    fit(){cam.fov=cam.aspect<.7?70:cam.aspect<1?60:44;cam.updateProjectionMatrix();cam.position.set(0,1.7,3.8);cam.lookAt(0,1.2,-10)},
    click(e){if(ph!='choose')return;const h=pick(e,[gp]);if(!h)return;const p=h.point;
      if(kickerMe()){sel={x:Math.max(-1.3,Math.min(1.3,p.x/3.66)),y:Math.max(-.05,Math.min(1.3,p.y/2.44))};ret.position.set(sel.x*3.66,Math.max(.1,sel.y*2.44),-10.8);ret.visible=true;btns([['⚽ Shoot',confirm]])}
      else{const c=p.x<-1.22?0:p.x>1.22?2:1,r=p.y>1.22?1:0;sel=[c,r];zones.forEach((z,i)=>{const on=i==r*3+c;z.material.opacity=on?.5:.12;z.material.color.set(on?0xffd34d:0xffffff)});btns([['🧤 Dive',confirm]])}},
    bot(){if(ph!='choose'&&ph!='wait')return;const c=chs[n_]||{};
      if(kickerMe()){if(!c.s)return{t:'s',n:n_,c:rnd1([0,1,2]),r:rnd1([0,1])}}
      else if(!c.k)return{t:'k',n:n_,x:Math.random()*2-1,y:.1+Math.random()*.85,rn:Math.random()}},
    recv(o){if(o.t=='rs'){reset();return}const c=chs[o.n]=chs[o.n]||{};if(o.t=='k')c.k={x:o.x,y:o.y,rn:o.rn};else if(o.t=='s')c.s=[o.c,o.r];try_()}};
  reset();return api};

/* ---------- CHECKERS ---------- */
const own=(v,p)=>v&&((v-1)%2)+1==p;
const cdirs=v=>v>2?[[1,1],[1,-1],[-1,1],[-1,-1]]:v==1?[[-1,1],[-1,-1]]:[[1,1],[1,-1]];
function cgen(bb,p,only){const J=[],S=[];for(let i=0;i<64;i++){const v=bb[i];if(!own(v,p)||(only!=null&&only!=i))continue;const r=i>>3,c=i&7;
  for(const[dr,dc]of cdirs(v)){const r1=r+dr,c1=c+dc;if(r1<0||r1>7||c1<0||c1>7)continue;const j=r1*8+c1;
    if(!bb[j]){if(only==null)S.push([i,j])}else if(!own(bb[j],p)){const r2=r1+dr,c2=c1+dc;if(r2>=0&&r2<8&&c2>=0&&c2<8&&!bb[r2*8+c2])J.push([i,r2*8+c2,j])}}}
  return J.length?J:S}
GAMES.chk=()=>{
  scene.background=new THREE.Color(0x15110f);
  const cv=document.createElement('canvas');cv.width=cv.height=512;const x=cv.getContext('2d');for(let r=0;r<8;r++)for(let c=0;c<8;c++){x.fillStyle=(r+c)%2?'#6b3d1e':'#f0d9a8';x.fillRect(c*64,r*64,64,64)}
  const frame=new THREE.Mesh(new THREE.BoxGeometry(9.2,.5,9.2),M(0x3a2312,{roughness:.5}));frame.position.y=-.25;scene.add(frame);
  const top=new THREE.Mesh(new THREE.PlaneGeometry(8,8),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(cv),roughness:.5}));top.rotation.x=-Math.PI/2;top.position.y=.005;scene.add(top);
  const pm=[M(0xd23b3b,{roughness:.3,metalness:.2}),M(0xf2efe6,{roughness:.3})],pg=new THREE.CylinderGeometry(.38,.4,.2,32),gold=M(0xffc83d,{metalness:.6,roughness:.25});
  const xy=i=>[(i&7)-3.5,(i>>3)-3.5];
  const mk=v=>{const g=new THREE.Group(),p=own(v,1)?1:2,a=new THREE.Mesh(pg,pm[p-1]);a.position.y=.1;g.add(a);
    if(v>2){const k=new THREE.Mesh(pg,pm[p-1]);k.position.y=.3;const t=new THREE.Mesh(new THREE.TorusGeometry(.24,.04,8,24),gold);t.rotation.x=Math.PI/2;t.position.y=.42;g.add(k,t)}
    else{const t=new THREE.Mesh(new THREE.TorusGeometry(.26,.03,8,28),M(p==1?0x8e1f1f:0xcfc8b4));t.rotation.x=Math.PI/2;t.position.y=.21;g.add(t)}return g};
  let b,ms,turn,sel,chain,over,res,hl=[],round=-1;
  const my=()=>P.host?1:2,cnt=p=>b.filter(v=>own(v,p)).length;
  const put=(i)=>{const g=mk(b[i]),[a,c]=xy(i);g.position.set(a,0,c);scene.add(g);ms[i]=g};
  function hints(){hl.forEach(h=>scene.remove(h));hl=[];if(over||turn!=my())return;const L=cgen(b,turn,chain);
    const dot=(i,col,r)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.05,24),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.85})),[a,c]=xy(i);m.position.set(a,.04,c);scene.add(m);hl.push(m)};
    if(sel==null)[...new Set(L.map(m=>m[0]))].forEach(i=>dot(i,0x4cc2ad,.46));else{dot(sel,0xffd34d,.5);L.filter(m=>m[0]==sel).forEach(m=>dot(m[1],0xffd34d,.22))}}
  function status(){say(over?res:(turn==my()?'Your turn'+(chain!=null?' · keep jumping!':''):P.name+'’s turn')+'\nYou '+cnt(my())+' pieces  ·  '+P.name+' '+cnt(3-my()));hints()}
  function doMove(m){const p=turn,[f,t,cp]=m,v=b[f],g=ms[f];b[t]=v;b[f]=0;ms[t]=g;ms[f]=null;
    const[x0,z0]=xy(f),[x1,z1]=xy(t);tw(.35,u=>g.position.set(x0+(x1-x0)*u,Math.sin(u*Math.PI)*.5,z0+(z1-z0)*u));
    if(cp!=null){const q=ms[cp];b[cp]=0;ms[cp]=null;tw(.4,u=>q.scale.setScalar(Math.max(.01,1-u)));setTimeout(()=>scene.remove(q),450)}
    let crowned=0;if(v<3&&((p==1&&t>>3==0)||(p==2&&t>>3==7))){b[t]=v+2;crowned=1;setTimeout(()=>{if(cur!==api)return;scene.remove(g);const n=mk(b[t]);n.position.set(x1,0,z1);scene.add(n);ms[t]=n},380)}
    if(cp!=null&&!crowned&&cgen(b,p,t).some(q=>q.length==3)){chain=t;sel=t}
    else{chain=null;sel=null;turn=3-p;if(!cgen(b,turn).length){over=1;const w=p==my();res=w?'🎉 You win!':P.name+' wins';pop(w?'VICTORY':'DEFEAT',w?'#e9a93a':'#ff6b6b');btns([['🔁 Play again',()=>{reset();tx({g:'chk',t:'rs'})}]])}}
    status()}
  function reset(){(ms||[]).forEach(g=>g&&scene.remove(g));round++;b=Array(64).fill(0);ms=[];for(let i=0;i<64;i++)if(((i>>3)+(i&7))%2){if(i>>3<3)b[i]=2;else if(i>>3>4)b[i]=1}
    b.forEach((v,i)=>v&&put(i));turn=round%2?2:1;sel=null;chain=null;over=0;btns([]);status()}
  const api={
    fit(){look([0,0,0],[0,1.5,my()==1?.95:-.95],9.6,9.6)},
    tick(){hl.forEach(h=>{h.material.opacity=.6+.3*Math.sin(T*6)})},
    click(e){if(over||turn!=my())return;const h=pick(e,[top]);if(!h)return;const c=Math.floor(h.point.x+4),r=Math.floor(h.point.z+4);if(c<0||c>7||r<0||r>7)return;const i=r*8+c,L=cgen(b,turn,chain);
      const mv=L.find(m=>m[0]==sel&&m[1]==i);if(mv){doMove(mv);tx({g:'chk',t:'m',f:mv[0],to:mv[1]});return}
      if(chain==null&&L.some(m=>m[0]==i)){sel=i;hints()}},
    bot(){if(over||turn==my())return;const L=cgen(b,turn,chain);if(!L.length)return;
      const safe=L.filter(m=>{const x=b.slice();x[m[1]]=x[m[0]];x[m[0]]=0;if(m[2]!=null)x[m[2]]=0;return!cgen(x,3-turn).some(q=>q[2]==m[1])});
      const m=rnd1(safe.length?safe:L);return{t:'m',f:m[0],to:m[1]}},
    recv(o){if(o.t=='rs')reset();else if(o.t=='m'&&!over&&turn!=my()){const mv=cgen(b,turn,chain).find(m=>m[0]==o.f&&m[1]==o.to);mv&&doMove(mv)}}};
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


  /* ---------- AIR HOCKEY: live duel over the direct link. Paste into games.js just above the last })(); ---------- */
LIST.push(['air','🏒','Air Hockey','Live and fast, first to 7']);
GAMES.air=()=>{
  scene.background=new THREE.Color(0x070b1c);
  const box=(w,h,d,x,y,z,c,e)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c,{emissive:e||0}));m.position.set(x,y,z);scene.add(m)};
  box(6,.2,10,0,-.1,0,0x10294a);box(6,.02,.08,0,.01,0,0x22e4ff,0x22e4ff);
  [-3.1,3.1].forEach(x=>box(.2,.4,10.4,x,.1,0,0x6d4aff,0x2a1880));
  [-5.1,5.1].forEach(z=>[-2.1,2.1].forEach(x=>box(1.8,.4,.2,x,.1,z,0x6d4aff,0x2a1880)));
  const disc=(r,c)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.22,32),M(c,{emissive:c,emissiveIntensity:.35}));m.position.y=.12;scene.add(m);return m};
  const pads=[disc(.45,0xff3df2),disc(.45,0x4dff88)],puck=disc(.3,0xffe93d);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshBasicMaterial({visible:false}));floor.rotation.x=-Math.PI/2;scene.add(floor);
  const me=P.host?0:1,side=me?-1:1,aim={x:0,z:4*side},old=[{x:0,z:4},{x:0,z:-4}];
  let s=[0,0],vx=0,vz=0,hold=1,seen=-9,sent=0,text='';
  const tell=t=>{if(t!==text)say(text=t)};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const serve=to=>{puck.position.set(0,.12,0);vx=(Math.random()-.5)*4;vz=5*to;hold=1};
  const won=()=>Math.max(...s)>=7;
  function score(n){const mine=n[me]>s[me];s=n;pop(won()?(mine?'VICTORY':'DEFEAT'):(mine?'GOAL!':'THEY SCORE'),mine?'#e9a93a':'#ff6b6b');
    if(won())btns([['🔁 Play again',()=>{if(me)tx({g:'air',t:'rs'});else reset()}]])}
  function reset(){s=[0,0];btns([]);serve(1)}
  function move(e){const h=pick(e,[floor]);if(!h)return;aim.x=clamp(h.point.x,-2.55,2.55);aim.z=side*clamp(h.point.z*side,.45,4.55)}
  R.domElement.onpointermove=move;
  function physics(dt){
    const p=puck.position;p.x+=vx*dt;p.z+=vz*dt;
    if(Math.abs(p.x)>2.7){p.x=2.7*Math.sign(p.x);vx*=-.95}
    if(Math.abs(p.z)>4.7){
      if(Math.abs(p.x)<1.2){if(Math.abs(p.z)>5.2){const w=p.z<0?0:1,n=s.slice();n[w]++;score(n);serve(w?-1:1)}}
      else{p.z=4.7*Math.sign(p.z);vz*=-.95}}
    pads.forEach((m,i)=>{const dx=p.x-m.position.x,dz=p.z-m.position.z,d=Math.hypot(dx,dz);if(d>=.75||!d)return;
      const nx=dx/d,nz=dz/d,px=old[i].vx||0,pz=old[i].vz||0,hit=(vx-px)*nx+(vz-pz)*nz;
      p.x=m.position.x+nx*.75;p.z=m.position.z+nz*.75;
      if(hit<0){vx-=1.9*hit*nx;vz-=1.9*hit*nz}});
    const v=Math.hypot(vx,vz);if(v>15){vx*=15/v;vz*=15/v}}
  const api={
    fit(){look([0,0,0],[0,1.7,side],7,11)},
    click:move,
    tick(dt){
      pads[me].position.x=aim.x;pads[me].position.z=aim.z;
      if(P.mode=='cpu'){const b=pads[1].position,p=puck.position,go=p.z<0,behind=p.z<b.z;
        const tx1=go?p.x+(behind?.8:0):p.x*.5,tz=go?(behind?-4.4:p.z):-3.8,step=5.5*dt;
        b.x+=clamp(clamp(tx1,-2.55,2.55)-b.x,-step,step);b.z+=clamp(clamp(tz,-4.55,-.45)-b.z,-step,step)}
      pads.forEach((m,i)=>{const o=old[i];if(dt){o.vx=clamp((m.position.x-o.x)/dt,-12,12);o.vz=clamp((m.position.z-o.z)/dt,-12,12)}o.x=m.position.x;o.z=m.position.z});
      const cpu=P.mode=='cpu',live=cpu||(dc&&dc.open&&T-seen<1);
      tell(!cpu&&!(dc&&dc.open)?'Connecting direct link… this game needs it':!live?'Waiting for '+P.name+'…':'You '+s[me]+'  ·  '+P.name+' '+s[1-me]);
      if(!me&&live&&!won()){if(hold>0)hold-=dt;else for(let i=0;i<4&&hold<=0;i++)physics(dt/4)}
      else if(me&&live&&hold<=0){puck.position.x=clamp(puck.position.x+vx*dt,-2.7,2.7);puck.position.z+=vz*dt}
      if(dc&&dc.open&&T-sent>.03){sent=T;const a=pads[me].position,p=puck.position;
        tx(me?{g:'air',t:'p',x:a.x,z:a.z}:{g:'air',t:'s',x:p.x,z:p.z,vx,vz,h:hold,a:[a.x,a.z],s})}},
    recv(o){
      if(o.t=='rs'){if(!me)reset();return}
      seen=T;
      if(o.t=='p'&&!me){pads[1].position.x=o.x;pads[1].position.z=o.z}
      else if(o.t=='s'&&me){pads[0].position.x=o.a[0];pads[0].position.z=o.a[1];puck.position.set(o.x,.12,o.z);vx=o.vx;vz=o.vz;hold=o.h;
        if(o.s[0]+o.s[1]>s[0]+s[1])score(o.s);else if(o.s[0]+o.s[1]<s[0]+s[1]){s=o.s;btns([])}}}};
  serve(1);return api};


//---new 5 games

/* ---------- 5 turn games (direct or server). Paste into games.js just above the last })(); ---------- */
const boardGame=(id,n,make)=>()=>{
  scene.background=new THREE.Color(0x0b1e2b);
  const cv=document.createElement('canvas');cv.width=cv.height=880;const x=cv.getContext('2d'),tex=new THREE.CanvasTexture(cv),c=880/n;
  const board=new THREE.Mesh(new THREE.PlaneGeometry(10,10),new THREE.MeshBasicMaterial({map:tex}));board.rotation.x=-Math.PI/2;scene.add(board);
  const me=P.host?0:1;let g,turn,busy=1,over=0,round=-1,inbox=[],pickC=0;
  function draw(){x.textAlign='center';x.textBaseline='middle';x.font='700 '+c*.56+'px Figtree,Arial';
    for(let i=0;i<n*n;i++){const X=i%n*c,Y=(i/n|0)*c,[t,bg,fg]=g.face(i);x.fillStyle=bg||'#173447';x.fillRect(X+2,Y+2,c-4,c-4);if(t){x.fillStyle=fg||'#fff';x.fillText(t,X+c/2,Y+c/2+3)}}
    tex.needsUpdate=true}
  function status(){const a=g.s[me],b=g.s[1-me];
    say((over?(a>b?'🎉 You win!':a<b?P.name+' wins':'Draw game'):turn==me?'Your turn':P.name+'’s turn')+(g.quiet?'':'\nYou '+a+'  ·  '+P.name+' '+b)+(g.tip?'\n'+g.tip:''));
    btns(over?[['🔁 Play again',()=>me?tx({g:id,t:'ask'}):fresh()]]:(g.choices||[]).map((l,k)=>[(k==pickC?'✅ ':'')+l,()=>{pickC=k;status()}]))}
  function start(seed){let a=seed;const rnd=m=>(a=a*16807%2147483647)%m;round++;g=make(rnd,n);turn=round%2;busy=0;over=0;draw();status()}
  function fresh(){const seed=1+Math.floor(Math.random()*2e9);tx({g:id,t:'new',seed});start(seed);pump()}
  async function apply(i,k){const keep=g.tap(i,turn,k);if(keep==null)return false;draw();
    if(g.after){busy=1;await wait(900);if(cur!==api)return true;g.after();g.after=null;busy=0}
    if(g.done()){over=1;const d=g.s[me]-g.s[1-me];pop(d>0?'VICTORY':d<0?'DEFEAT':'DRAW',d>0?'#e9a93a':'#ff6b6b')}
    else if(!keep)turn=1-turn;
    draw();status();pump();return true}
  function pump(){const o=inbox[0];if(!o)return;
    if(o.t=='new'){inbox.shift();start(o.seed);return pump()}
    if(busy||over||turn==me)return;inbox.shift();apply(o.i,o.k)}
  const api={
    fit(){look([0,0,0],[0,1,.25],11,13)},
    click(e){if(busy||over||turn!=me)return;const h=pick(e,[board]);if(!h)return;
      const i=Math.min(n-1,(1-h.uv.y)*n|0)*n+Math.min(n-1,h.uv.x*n|0),k=pickC;if(g.tap(i,turn,k,true)==null)return;tx({g:id,t:'m',i,k});apply(i,k)},
    bot(){if(!busy&&!over&&turn!=me&&!inbox.length){const[i,k]=g.ai(turn);return{t:'m',i,k}}},
    recv(o){if(o.t=='ask'){if(!me&&over)fresh();return}inbox.push(o);pump()}};
  say('Setting up…');if(!me)setTimeout(()=>{if(cur===api)fresh()});
  return api};

const COL=['#e9a93a','#2fb3a0'];
const shuffle=(a,rnd)=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const line=(b,n,i,dx,dy,k)=>{const x=i%n+dx*k,y=(i/n|0)+dy*k;return x>=0&&x<n&&y>=0&&y<n?b[x+y*n]:undefined};
const DIRS=[[1,0],[0,1],[1,1],[1,-1]];
const free=(n,ok)=>[...Array(n).keys()].filter(ok);
/* tap(i,player,choice,testOnly) returns null if illegal, true to play again, false to pass the turn */
GAMES.gom=boardGame('gom',11,(rnd,n)=>{const b=Array(n*n).fill(0),s=[0,0];let won=0;return{s,quiet:1,tip:'Make 5 in a row',
  face:i=>[b[i]?'●':'','',COL[b[i]-1]],
  ai(p){let best=0,top=-1;free(n*n,i=>!b[i]).forEach(i=>{let v=Math.random()-Math.hypot(i%n-5,(i/n|0)-5)*.1;
    for(const[dx,dy]of DIRS)for(const q of[p+1,2-p]){let c=0;for(const d of[1,-1])for(let j=1;line(b,n,i,dx*d,dy*d,j)==q;j++)c++;v+=10**Math.min(c,4)*(q==p+1?1.1:1)}
    if(v>top){top=v;best=i}});return[best]},done:()=>won||b.every(v=>v),
  tap(i,p,k,test){if(b[i])return null;if(test)return 0;b[i]=p+1;
    for(const[dx,dy]of DIRS){let c=1;for(const d of[1,-1])for(let j=1;line(b,n,i,dx*d,dy*d,j)==p+1;j++)c++;if(c>=5){won=1;s[p]=1}}return false}}});
GAMES.mem=boardGame('mem',6,rnd=>{const E=[...'🍎🍌🍇🍉🍓🍒🥝🍍🥕🌽🍕🍩🍪🎈🎲🚀⚽🎸'],d=shuffle(E.concat(E),rnd),s=[0,0],got={},known={};let open=[];const g={s,tip:'Find the pairs',
  ai(){const can=free(36,i=>got[i]==null&&!open.includes(i)),mem=can.filter(i=>known[i]);
    let i=open.length?mem.find(j=>d[j]==d[open[0]]):mem.find(j=>mem.some(k=>k!=j&&d[k]==d[j]));
    if(i==null||Math.random()<.25){const u=can.filter(j=>!known[j]);i=rnd1(u.length?u:can)}return[i]},
  face:i=>got[i]!=null?[d[i],COL[got[i]]]:open.includes(i)?[d[i],'#35586e']:['❓'],done:()=>s[0]+s[1]==18,
  tap(i,p,k,test){if(got[i]!=null||open.includes(i))return null;if(test)return 0;open.push(i);known[i]=1;if(open.length<2)return true;
    const[a,b]=open;if(d[a]==d[b]){got[a]=got[b]=p;s[p]++;open=[];return true}g.after=()=>open=[];return false}};return g});
GAMES.min=boardGame('min',8,(rnd,n)=>{const m=shuffle([...Array(64).keys()],rnd).slice(0,15),s=[0,0],seen={};
  const near=i=>m.filter(j=>Math.abs(j%n-i%n)<2&&Math.abs((j/n|0)-(i/n|0))<2).length;return{s,tip:'Find mines. First to 8 wins',
  ai(){const nb=i=>free(64,j=>j!=i&&Math.abs(j%n-i%n)<2&&Math.abs((j/n|0)-(i/n|0))<2),safe=new Set();
    for(const i in seen){if(m.includes(+i))continue;const a=nb(+i),h=a.filter(j=>seen[j]==null),left=near(+i)-a.filter(j=>seen[j]!=null&&m.includes(j)).length;
      if(h.length&&left==h.length)return[h[0]];if(!left)h.forEach(j=>safe.add(j))}
    const h=free(64,j=>seen[j]==null),r=h.filter(j=>!safe.has(j));return[rnd1(r.length?r:h)]},
  face:i=>seen[i]==null?['']:m.includes(i)?['💣',COL[seen[i]]]:[String(near(i)),'#0f2230'],done:()=>s[0]>7||s[1]>7,
  tap(i,p,k,test){if(seen[i]!=null)return null;if(test)return 0;seen[i]=p;if(m.includes(i)){s[p]++;return true}return false}}});
GAMES.dot=boardGame('dot',11,(rnd,n)=>{const b={},s=[0,0];return{s,tip:'Close boxes to score',
  ai(){const L=free(n*n,i=>(i%n+(i/n|0))%2==1&&b[i]==null);
    const boxes=i=>[i-n,i+n,i%n?i-1:-1,i%n<n-1?i+1:-1].filter(j=>j>=0&&j<n*n&&(j%n)%2&&(j/n|0)%2&&b[j]==null);
    const sides=j=>[j-1,j+1,j-n,j+n].filter(e=>b[e]!=null).length;
    const win=L.filter(i=>boxes(i).some(j=>sides(j)==3)),ok=L.filter(i=>boxes(i).every(j=>sides(j)<2));
    return[rnd1(win.length?win:ok.length?ok:L)]},
  face:i=>{const x=i%n,y=i/n|0;if(x%2==0&&y%2==0)return['●','#0b1e2b'];const box=x%2&&y%2;return[box&&b[i]!=null?'★':'',b[i]!=null?COL[b[i]]:box?'#0b1e2b':'#28495e']},done:()=>s[0]+s[1]==25,
  tap(i,p,k,test){if((i%n+(i/n|0))%2==0||b[i]!=null)return null;if(test)return 0;b[i]=p;let made=false;
    for(const j of[i-1,i+1,i-n,i+n]){const x=j%n,y=j/n|0;if(j>0&&j<n*n&&x%2&&y%2&&b[j]==null&&[j-1,j+1,j-n,j+n].every(e=>b[e]!=null)){b[j]=p;s[p]++;made=true}}return made}}});
GAMES.sos=boardGame('sos',6,(rnd,n)=>{const b=Array(n*n).fill(''),own=[],s=[0,0];return{s,choices:['S','O'],tip:'Spell SOS to score',
  ai(){const L=free(n*n,i=>!b[i]);
    for(const i of L)for(let k=0;k<2;k++){b[i]='SO'[k];const hit=DIRS.some(([dx,dy])=>[0,1,2].some(o=>[0,1,2].every(j=>line(b,n,i,dx,dy,j-o)=='SOS'[j])));b[i]='';if(hit)return[i,k]}
    return[rnd1(L),rnd1([0,1])]},
  face:i=>[b[i],own[i]!=null?COL[own[i]]:''],done:()=>b.every(v=>v),
  tap(i,p,k,test){if(b[i])return null;if(test)return 0;b[i]='SO'[k];let made=false;
    for(const[dx,dy]of DIRS)for(let o=0;o<3;o++){const at=j=>line(b,n,i,dx,dy,j-o);if(at(0)=='S'&&at(1)=='O'&&at(2)=='S'){s[p]++;made=true;for(let j=0;j<3;j++)own[i+(j-o)*(dx+dy*n)]=p}}return made}}});

LIST.push(['gom','🎯','Five in a Row','Think ahead, block and attack'],['mem','🧠','Memory Match','Remember every card'],['min','💣','Mine Hunt','Find more mines than them'],['dot','🔲','Dots and Boxes','Set traps, grab boxes'],['sos','🔤','SOS','Spell it, score it']);

  })();
