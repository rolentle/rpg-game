// The page: state, drawing, input and the menus. Everything the player sees and touches.
import { CFG, D4, K, LINK, LOW, MAP, NATURE, POST, SPELL, TIMES, act, aloft, area, arrows, at, beneath, bowReach, bush, canSee, caught, channel, clock, clone, door, drop, edge, effort, endTurn, far, fooled, fresh, gate, hearing, held, high, impact, intent, kindAt, known, lights, lit, loud, mana, mat, me, menace, node, odds, out, pace, path, phase, plan, raise, roster, sees, side, slow, spellTargets, spread, stairs, stones, targets, un, under, wade, wall, watched, weigh, wet, where, whistle } from '../engine/index';
import { BEARING, ICON, MOOD, crack, flame, lying, obj, person } from './sprites';

export const $=(i:string):any=>document.getElementById(i),T=100;
export let cfg={...CFG},S=fresh(cfg,undefined,'rogue'),undo=[],sel=null,soon=new Set(),view={x:0,y:0},busy=false,told=0;
plan(S,false);
export const face=u=>{const[k]=intent(S,u);return k?`<g transform="translate(52 -26) scale(.5)"><circle cx="50" cy="50" r="46" fill="#fbeedd" stroke="#2a121e" stroke-width="7"/><path d="${ICON[k]}" fill="none" stroke="${k==='attack'||k==='shoot'?'#b3122a':'#2a121e'}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>`:''};
export const word=p=>p>=.9?'almost certain':p>=.75?'very likely':p>=.6?'likely':p>=.42?'about even':p>=.22?'unlikely':'a long shot';
export const mark=u=>u.st==='calm'?'':`<circle cx="18" cy="20" r="15" fill="${u.st==='alert'?'#ff4d5e':'#ffd45e'}" stroke="#2a121e" stroke-width="3"/><text x="18" y="29" text-anchor="middle" font-size="26" font-weight="700" fill="#2a121e" font-family="Alegreya Sans,sans-serif">${u.st==='alert'?'!':'?'}</text>`;
export const look=u=>u.k==='you'?'':`<path transform="translate(50 52) rotate(${Math.atan2(u.face[1],u.face[0])*180/Math.PI})" d="M38-17l19 17-19 17z" fill="#cfa2ff" stroke="#2a121e" stroke-width="3"/>`;
export const ring=(x,y,n)=>`<circle pointer-events="none" cx="${x*T+50}" cy="${y*T+50}" r="${n*T}" fill="none" stroke="#35c4b5" stroke-width="6" stroke-dasharray="22 14"/>`;
export const all=()=>$('omni').checked,shown=u=>all()||known(S,u),HALF=5;
export const g=(x,y,s)=>`<g transform="translate(${x*T} ${y*T})">${s}</g>`;
export const RISE=.6,lift=u=>aloft(S,u)?RISE:stairs(u.x,u.y)?RISE/2:0;
export function draw(){
 const late=[],put=([x,y,l],v)=>l?late.push([y+.26,g(x,y-RISE,v)]):h+=g(x,y,v);
 const px=me(S).x,py=me(S).y,low0=under(py),cx=px+view.x,cy=py+view.y,X0=Math.floor(cx)-HALF-3,X1=Math.ceil(cx)+HALF+3,Y0=Math.max(low0?20:0,Math.floor(cy)-HALF-3),Y1=Math.min(low0?30:18,Math.ceil(cy)+HALF+3);
 const there=(x,y)=>x>=X0&&x<=X1&&y>=Y0&&y<=Y1&&MAP[y]?.[x]!==undefined,tiles=[];for(let y=Y0;y<=Y1;y++)for(let x=Math.max(0,X0);x<=Math.min(16,X1);x++)if(there(x,y))tiles.push([x,y]);
 $('board').setAttribute('viewBox',`${(cx-HALF)*T} ${(cy-HALF)*T} ${(HALF*2+1)*T} ${(HALF*2+1)*T}`);
 const eye={},open1=(x,y)=>!wall(x,y)&&(eye[K(x,y)]??=all()||canSee(S,x,y)||(high(S,x,y)&&canSee(S,x,y,1))),lit1=(x,y)=>lit(S,x,y),foes=S.units.filter(u=>u.k!=='you'&&shown(u)&&under(u.y)===low0),crowd=[me(S),...foes];
 let h='<defs><filter id="grey"><feColorMatrix type="saturate" values=".15"/></filter><radialGradient id="glow"><stop stop-color="#ffcf70" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf70" stop-opacity="0"/></radialGradient></defs>';
 if(!low0)h+='<rect x="-900" y="-900" width="3500" height="3700" fill="#1b2a2c"/><path d="M800 1890h101q20 300-30 500t10 500H760q30-300 10-500t30-500z" fill="#3b3534"/>'+[[2,20],[5,22],[11,20],[14,21],[12,23],[4,19.6],[-2,5],[-3,12],[18,4],[19,11],[18,16]].map(([x,y])=>g(x,y,'<circle cx="30" cy="62" r="30" fill="#15211f"/><circle cx="70" cy="62" r="30" fill="#111b1a"/><circle cx="50" cy="38" r="32" fill="#203230"/>')).join('');
 for(const[x,y]of tiles){const c=MAP[y][x],kd=kindAt(x,y);
  if(c==='#')h+=g(x,y,`<rect width="101" height="101" fill="#6d5f6c"/><path d="M0 48h100M${y%2?30:60} 0v48M${y%2?70:20} 50v50" stroke="#51444f" stroke-width="5"/><path d="M0 3h100" stroke="#897a87" stroke-width="5"/>`);
  else if(c==='G')h+=g(x,y,'<rect width="101" height="101" fill="#51444f"/><path d="M10 100V30q40-44 80 0v70z" fill="#f3d9a4"/><path d="M50 8v92M10 60h80" stroke="#b98550" stroke-width="5"/><text x="50" y="90" text-anchor="middle" font-size="22" font-weight="700" fill="#2a1410" font-family="Alegreya Sans,sans-serif">Road</text>');
  else if(c==='D'){const side=!wall(x-1,y),st=S.doors[K(x,y)];h+=g(x,y,`<rect width="101" height="101" fill="#4a3d48"/><path d="${side?'M0 0h101v14H0zM0 87h101v14H0z':'M0 0h14v101H0zM87 0h14v101H87z'}" fill="#8f8390"/>`+(st==='gone'?'<path d="M16 84l22-12 6 8-22 12zM60 78l24 8-4 8-24-8zM30 24l10-8 6 6-10 8z" fill="#7a4a2b"/>':st?`<rect ${side?'x="4" y="10" width="76" height="15"':'x="12" y="8" width="15" height="78"'} rx="3" fill="#a86b42" stroke="#3f2113" stroke-width="4"/>`:side?'<rect x="34" y="10" width="34" height="81" fill="#a86b42" stroke="#3f2113" stroke-width="5"/><path d="M51 12v77" stroke="#6b3d22" stroke-width="4"/><circle cx="51" cy="74" r="5" fill="#f2b632"/>':'<rect x="10" y="28" width="81" height="46" fill="#a86b42" stroke="#3f2113" stroke-width="5"/><path d="M30 30v42M50 30v42M70 30v42" stroke="#6b3d22" stroke-width="4"/><circle cx="80" cy="52" r="5" fill="#f2b632"/>'))}
  else{h+=g(x,y,kd===2?`<rect width="101" height="101" fill="${(x+y)%2?'#66714f':'#5f6a4a'}"/><path d="M${20+x*37%50} ${30+y*23%50}l5-12 5 12M${15+y*31%60} ${75-x*13%30}l4-10 4 10" fill="none" stroke="#83905f" stroke-width="4"/>`
    :kd===3?`<rect width="101" height="101" fill="${x===12?'#a33a4a':(x+y)%2?'#a89a97':'#9c8e8c'}"/>${x===12?'<path d="M6 0v101M94 0v101" stroke="#e0a94a" stroke-width="5"/>':'<path d="M0 0h100M0 0v100" stroke="#7f7274" stroke-width="4"/>'}`
    :`<rect width="101" height="101" fill="${(x+y)%2?'#c4915f':'#b98554'}"/><path d="M0 33h100M0 67h100" stroke="#9c6b40" stroke-width="3"/>`);
   if(c==='b')h+=g(x,y,S.burnt?.[K(x,y)]?'<path d="M30 84l8-30M50 86V50M70 84l-8-28" stroke="#2a1a14" stroke-width="7"/>':'<circle cx="32" cy="62" r="28" fill="#2c5a35"/><circle cx="68" cy="62" r="28" fill="#24492c"/><circle cx="50" cy="40" r="30" fill="#3a7043"/><path d="M36 34q8-10 18-6M60 54q10-6 18 2M22 58q6-8 14-4" fill="none" stroke="#5d9a5c" stroke-width="5"/>');
   if(c==='v')h+=g(x,y,`<rect x="8" y="8" width="84" height="84" rx="4" fill="#140b18"/>`+[0,1,2,3].map(i=>`<rect x="${14+(low0?3-i:i)*4}" y="${14+i*19}" width="${72-(low0?3-i:i)*8}" height="14" fill="${['#8f8390','#74687a','#594e5e','#403644'][low0?3-i:i]}"/>`).join('')+`<path d="${low0?'M50 24l18 22H32zM42 46h16v26H42z':'M50 78L32 56h36zM42 30h16v26H42z'}" fill="#ffe9a8" stroke="#2a121e" stroke-width="4"/>`);
   if(S.char[K(x,y)])h+=g(x,y,'<rect width="101" height="101" fill="#1a1114" fill-opacity=".72"/><path d="M12 20l20 14M60 12l8 26M26 66l28-8M70 62l16 20" stroke="#4a3a36" stroke-width="5"/>');
   if(S.soak[K(x,y)])h+=g(x,y,'<path d="M6 30Q26 4 60 12t34 34q4 36-24 44T14 80Q0 56 6 30" fill="#4fb3e8" fill-opacity=".5"/><path d="M22 38q14-12 30-6M50 72q16 4 26-10" fill="none" stroke="#d5f0fb" stroke-width="5" stroke-linecap="round"/>');
   if(c==='m')h+=g(x,y,'<path d="M4 20Q30 2 60 10t38 22q6 34-8 56-34 14-66 6T4 62z" fill="#5a402c"/><path d="M18 34q14-8 28 0M52 52q16-8 32 0M20 70q14-8 28 0" fill="none" stroke="#3d2a1c" stroke-width="6" stroke-linecap="round"/><ellipse cx="68" cy="28" rx="15" ry="6" fill="#8a7562"/><ellipse cx="62" cy="78" rx="12" ry="5" fill="#8a7562"/>');
   if(c==='~')h+=g(x,y,S.flow?`<rect width="101" height="101" fill="#2579a8"/><path d="M0 ${y%2?22:34}q25-16 50 0t50 0M0 ${y%2?74:84}q25-16 50 0t50 0" fill="none" stroke="#7cc4e4" stroke-width="5"/><path d="M36 40l20 14-20 14M54 40l20 14-20 14" fill="none" stroke="#d5f0fb" stroke-width="6"/>`:`<rect width="101" height="101" fill="#77624f"/><path d="M0 ${y===26?4:97}h101" stroke="#4d403f" stroke-width="9"/><path d="M0 50h100M${y%2?30:65} 0v101" stroke="#6b5d58" stroke-width="3"/>${x===7?'<path d="M96 0v101" stroke="#2c3942" stroke-width="10" stroke-dasharray="14 8"/>':''}`);
   if(S.rubble[K(x,y)])h+=g(x,y,'<path d="M8 80l30-50 14 8-28 48zM50 84l8-40 34 22-6 12-20-10-4 18z" fill="#6f4024"/><path d="M20 24l24-8 4 10-24 8z" fill="#8f5735"/>');
   if(high(S,x,y))h+=g(x,y,'<rect width="101" height="101" fill="#160b1a" fill-opacity=".6"/>');
   if(c==='s')h+=g(x,y,[0,1,2,3].map(i=>{const n=15*(i+1);return`<rect x="${i*25}" y="${-n}" width="26" height="100" fill="${i%2?'#a86b42':'#b67849'}"/><rect x="${i*25}" y="${100-n}" width="26" height="${n}" fill="#5f341d"/><path d="M${i*25+1} ${-n}v100" stroke="#3f2113" stroke-width="4"/><path d="M${i*25} ${100-n}h26" stroke="#d49a68" stroke-width="4"/>`}).join(''))}}
 const ledges=tiles.filter(([x,y])=>high(S,x,y));ledges.forEach(([x,y])=>{if(edge(x,y)===1&&x%2)h+=g(x,y-1,'<path d="M30 40V16q20-18 40 0v24z" fill="#897a87"/><path d="M46 40V8h8v32zM38 20h24v7H38z" fill="#0d1233"/>')});
 const shadeOf=(x,y)=>under(y)?['#0b1030',.6]:y>8?[['#0b1030','#5a3358','#000','#3d1f45'][phase(S)],[.62,.4,0,.45][phase(S)]]:['#12102c',[.58,.48,.36,.48][phase(S)]];for(const[x,y]of tiles)if(wall(x,y)||gate(x,y)?!D4.some(([a,b])=>MAP[y+b]?.[x+a]&&!wall(x+a,y+b)&&!gate(x+a,y+b)&&lit1(x+a,y+b)):!lit1(x,y)&&!high(S,x,y)){const[c,o]=shadeOf(x,y);if(o)h+=g(x,y,`<rect width="101" height="101" fill="${c}" fill-opacity="${o}"/>`)}
 for(const[x,y,n]of lights(S))if(there(x,y)&&(open1(x,y)||out(x,y)||y<9))h+=`<circle cx="${x*T+50}" cy="${y*T+40}" r="${n*T}" fill="url(#glow)" opacity="${out(x,y)?[1,.6,.12,.6][phase(S)]:.8}" pointer-events="none"/>`;
 if(S.hung&&!low0)h+='<rect x="1106" y="306" width="288" height="288" rx="12" fill="none" stroke="#2a121e" stroke-width="6" stroke-dasharray="24 16"/>';
 let risk=false,seen=new Set();
 const meK=where(S,me(S)),aim=sel===meK&&!busy&&!S.over,[sx,sy,su]=sel?un(sel):[];soon=new Set();
 if(aim)for(const t of S.cls==='wizard'?spellTargets({...S,ap:3,units:S.units.map(u=>u.k==='you'?{...u,mana:99,carry:null}:u)},'fireball').map(un):bowReach(S))put(t,'<rect width="101" height="101" fill="#35c4b5" fill-opacity=".4"/>');
 // You only work out what a man can see by studying him: tap him
 if(!S.over&&!aim){for(const k of new Set(foes.filter(u=>$('cones').checked||all()||sel===where(S,u)).flatMap(u=>watched(S,u))))put(un(k),'<rect width="100" height="100" fill="#b06bff" fill-opacity=".42"/>');
  if(!busy&&all()){const n=clone(S);n.turn++;plan(n,true);n.bodies.forEach((b,i)=>{if(b.found&&S.bodies[i]&&!S.bodies[i].found&&canSee(S,b.x,b.y,b.top))seen.add(i)});for(const k of new Set(n.units.filter(u=>foes.some(v=>v.id===u.id&&v.st!=='alert')).flatMap(u=>watched(n,{...u,st:'calm'}))))if(k===where(S,me(S)))risk=true;else soon.add(k),put(un(k),'<circle cx="50" cy="50" r="9" fill="#3a1c2a" stroke="#e3c8ff" stroke-width="3"/>')}}
 const wash=(keys,c)=>{for(const k of keys){const[x,y]=un(k);if(there(x,y))h+=g(x,y,`<rect width="101" height="101" fill="${c}" fill-opacity=".3"/>`)}};if(!S.over&&!busy)for(const u of foes)if($('rings').checked||u.cry)wash(Object.keys(hearing(S,u.x,u.y,S.cfg.shout)),'#ff4d5e');
 for(const o of S.ring)wash(o.k,o.c);
 if(all()&&!S.over&&!busy)for(const u of foes)if(u.st==='search'&&!u.hold&&u.k!=='archer')h+=`<path d="M${u.x*T+50} ${u.y*T+50}L${u.goal[0]*T+50} ${u.goal[1]*T+50}" stroke="#cfa2ff" stroke-width="7" stroke-dasharray="4 16" stroke-linecap="round"/><circle cx="${u.goal[0]*T+50}" cy="${u.goal[1]*T+50}" r="30" fill="none" stroke="#cfa2ff" stroke-width="6"/>`;
 if(aim)h+=ring(me(S).x,me(S).y,(S.cls==='wizard'?SPELL.fireball[2]:S.cfg.bow)+.5);if(aim)wash(Object.keys(hearing(S,px,py,S.cfg.whistle)),'#fbeedd');
 const shot=sel&&!aim&&!busy&&!S.over&&options(sel).find(o=>o.m==='shoot');
 if(shot){const p=me(S),bad=shot.off&&shot.why;h+=ring(p.x,p.y,S.cfg.bow+.5);late.push([98,`<path d="M${p.x*T+50} ${(p.y-lift(p))*T+50}L${sx*T+50} ${(sy-(su?RISE:0))*T+50}" stroke="${bad?'#ff4d5e':'#35c4b5'}" stroke-width="8" stroke-dasharray="3 15" stroke-linecap="round"/>`])}
 const tg=busy?[]:targets(S,'move');
 const items=[...late,...S.stones.filter(([x,y])=>there(x,y)&&open1(x,y)).map(([x,y,l])=>[y+(l?.265:-.3),g(x,y-(l?RISE:0),'<ellipse cx="52" cy="80" rx="17" ry="6" fill="#2a121e" opacity=".5"/><path d="M36 78q-2-16 14-18 18 0 18 18z" fill="#b9b2bd"/><path d="M52 60q16 2 16 18H56z" fill="#8a8290"/>')]),...S.bodies.map((b,i)=>!there(b.x,b.y)||!(all()||canSee(S,b.x,b.y,b.top))?[-9,'']:[b.y+(b.top?.26:-.2),g(b.x,b.y-(b.top?RISE:0),`<g opacity="${bush(S,b.x,b.y)?.45:1}">${lying(b.k,b.bare)}</g>`+(seen.has(i)?mark({st:'search'}).replace('?','!'):''))]),...Object.entries(S.objs).filter(([k])=>there(...(un(k) as unknown as [number,number]))).map(([k,o])=>{const[x,y]=k.split(',').map(Number);return[y,g(x,y,obj[o.t](o)+(o.hp<2&&!LOW[o.t]&&o.t!=='winch'&&!(LOW[o.t])?crack:''))]}),...Object.keys(S.fire).filter(k=>there(...(un(k) as unknown as [number,number]))).map(k=>{const[x,y]=k.split(',').map(Number);return[y+.1,g(x,y,flame)]}),...crowd.map(u=>[u.y+(aloft(S,u)?.27:high(S,u.x,u.y)?.35:.2),g(u.x,u.y-lift(u),look(u)+person(u)+(u.carry?u.carry.t==='torch'?`<g transform="translate(-18 6) scale(.8)">${obj.torch(u.carry)}</g>`:u.carry.t==='table'?`<g transform="translate(6 -22) scale(.88)">${obj.table(u.carry)}</g>`:`<g transform="translate(8 4) rotate(-12 50 50) scale(.8)">${lying(u.carry.k,u.carry.bare)}</g>`:'')+(u.k==='you'?(risk?mark({st:'search'}).replace('?','!'):''):$('plans').checked?face(u):mark(u)))])].sort((a,b)=>a[0]-b[0]);
 // Ledges are drawn over the ground beneath. They turn to glass when someone is under one, or when you are close enough to step under.
 let ghosts='';for(const id in S.memo){const m=S.memo[id],u=S.units.find(u=>u.id==(id as any));if(!u||shown(u)||!there(m.x,m.y))continue;const old=Math.max(.35,.75-(S.turn-m.t)*.08);ghosts+=g(m.x,m.y-(m.up?RISE:0),`<g opacity="${old}">`+(m.heard?'<circle cx="50" cy="54" r="16" fill="#fbeedd"/><circle cx="50" cy="54" r="30" fill="none" stroke="#fbeedd" stroke-width="6"/><circle cx="50" cy="54" r="44" fill="none" stroke="#fbeedd" stroke-width="4"/>':`<g filter="url(#grey)">${person({...u,hp:0,torch:0})}</g>`)+'</g><text x="50" y="30" text-anchor="middle" font-size="34" font-weight="700" fill="#fbeedd" stroke="#2a121e" stroke-width="8" paint-order="stroke" font-family="Alegreya Sans,sans-serif">?</text>')}
 if(ledges.length){const pl=me(S),glass=aim||sel&&high(S,sx,sy)&&!su||crowd.some(u=>beneath(S,u)||!aloft(S,u)&&high(S,u.x,u.y+1)&&edge(u.x,u.y+1)<0)||!aloft(S,pl)&&!stairs(pl.x,pl.y)&&ledges.some(([x,y])=>far(x,y,pl.x,pl.y)<2.3);
  ledges.forEach(([x,y])=>{const night=lit(S,x,y,1)?0:out(x,y)?[.5,.3,0,.3][phase(S)]:.45;
   items.push([y+.25,g(x,y-RISE,`<g opacity="${glass?.22:1}"><rect width="101" height="101" fill="#8f4f3b"/><path d="M0 33h100M0 67h100" stroke="#743c2c" stroke-width="4"/><rect width="101" height="9" fill="#3f2113"/>${night?`<rect width="101" height="101" fill="#0b1030" fill-opacity="${night}"/>`:''}</g>`)]);
   if(edge(x,y)<0){const rail='<path d="M12 -22v26M50 -22v26M88 -22v26" stroke="#c98f62" stroke-width="5"/><path d="M0 -20h101" stroke="#e0a878" stroke-width="7"/>',head=S.objs[K(x,y)]?.t==='beam'?'<rect x="34" y="4" width="32" height="20" fill="#d49a68"/><path d="M34 24h32M50 4v20" stroke="#5f341d" stroke-width="4"/>':'';
    items.push([y+.255,g(x,y-RISE,`<g opacity="${glass?.6:1}">${rail}${head}</g>`)]);
    items.push([y+.3,g(x,y,`<g opacity="${glass?.35:1}"><rect y="46" width="101" height="55" fill="#7d6f7c"/><path d="M4 46V28h38v18zM58 46V28h38v18z" fill="#8f8390"/><path d="M0 72h101M30 46v26M74 72v28" stroke="#51444f" stroke-width="4"/><path d="M4 29h38M58 29h38" stroke="#b5a8b6" stroke-width="4"/></g>`)]);return}
   items.push([y+.3,g(x,y-RISE,`<g opacity="${glass?.6:1}"><path d="M12 68v30M50 68v30M88 68v30" stroke="#c98f62" stroke-width="5"/><path d="M0 68h101" stroke="#e0a878" stroke-width="7"/><rect y="94" width="101" height="15" fill="#5f341d"/><path d="M0 95h101" stroke="#b67849" stroke-width="4"/></g>`)])})}
 items.sort((a,b)=>a[0]-b[0]);
 h+=items.map(i=>i[1]).join('');
 // Anything you cannot see right now is dimmed
 for(const[x,y]of tiles)if(!(wall(x,y)?[-1,0,1].some(a=>[-1,0,1].some(b=>open1(x+a,y+b))):open1(x,y)))h+=g(x,y,'<rect width="101" height="101" fill="#140b18" fill-opacity=".58" pointer-events="none"/>');
 h+=ghosts;
 for(const k in S.steam){const[x,y]=un(k);if(there(x,y))h+=g(x,y,`<g fill="#eef3f5" fill-opacity="${S.steam[k]>1?.82:.5}" pointer-events="none"><circle cx="28" cy="62" r="32"/><circle cx="72" cy="62" r="32"/><circle cx="50" cy="32" r="34"/></g>`)}
 if(S.hung&&!low0&&open1(12,4))h+='<g opacity=".8" pointer-events="none"><circle cx="1250" cy="450" r="108" fill="none" stroke="#4a3a22" stroke-width="14"/><circle cx="1250" cy="450" r="108" fill="none" stroke="#f2b632" stroke-width="6"/>'+[0,1,2,3,4,5].map(i=>`<circle cx="${1250+108*Math.cos(i*Math.PI/3)}" cy="${450+108*Math.sin(i*Math.PI/3)}" r="13" fill="#ffd45e" stroke="#ff7b2e" stroke-width="5"/>`).join('')+'</g>';
 for(const k of S.hit)h+=g(un(k)[0],un(k)[1]-(un(k)[2]?RISE:0),'<path d="M50 4l12 26 28-12-14 28 22 14-28 6 2 28-22-18-22 18 2-28-28-6 22-14L10 18l28 12z" fill="#fff3c4" opacity=".75"/>');
 // Where you can walk, who would parry you, what is selected, then an invisible button on every tile
 const spotY=(x,y,up)=>y-(up?RISE:stairs(x,y)?RISE/2:0),box=(k,a)=>{const[x,y,up]=un(k),low=!up&&high(S,x,y);return g(x,spotY(x,y,up),`<rect x="8" y="${low?50:8}" width="84" height="${low?42:up?76:84}" rx="10" ${a}/>`)};
 for(const k of tg)h+=box(k,'fill="#35c4b5" fill-opacity=".28" stroke="#0b6b63" stroke-width="4"');
 if(!busy&&!S.over&&me(S).carry)for(const k of targets(S,'throw'))h+=box(k,'fill="none" stroke="#ffd45e" stroke-width="5" stroke-dasharray="14 12"');
 if(sel&&!aim&&!busy&&!S.over&&targets(S,'fireball').includes(sel))for(const[a,b]of spread(S,sx,sy))h+=box(node(a,b,su&&high(S,a,b)),'fill="#ff7b2e" fill-opacity=".16" stroke="#ff7b2e" stroke-width="5" stroke-dasharray="10 10" pointer-events="none"');
 if(sel&&!busy)h+=box(sel,'fill="none" stroke="#fbeedd" stroke-width="7"');
 if(!S.over&&!busy){const cells=[...tiles.filter(([x,y])=>!wall(x,y)).map(a=>K(...(a as [number,number]))),...ledges.map(([x,y])=>node(x,y,1))];
  h+=cells.map(k=>{const[x,y,up]=un(k),low=!up&&high(S,x,y),useful=tg.includes(k)||who(x,y,up)||(!up&&S.objs[k]);
   return g(x,spotY(x,y,up),`<rect class="go" data-k="${k}" role="button" tabindex="${useful?0:-1}" aria-label="${about(k).replace(/"/g,'')}" y="${low?46:0}" width="100" height="${low?54:100}" fill="#000" fill-opacity="0"/>`)}).join('')}
 $('board').innerHTML=h;
 const list=busy||S.over?[]:options(sel||meK);$('name').textContent=area(px,py);$('home').hidden=!(view.x||view.y);
 $('goal').textContent=S.killed?'Goal: get back to the road.':'Goal: kill the warlord, then leave by the road. He is in the great hall at night.';
 {const c=clock(S)%4,left=Math.round(S.cfg.phase-(S.turn-1)%S.cfg.phase);$('sun').style.left=c*25+'%';$('time').textContent=TIMES[phase(S)]+'. '+TIMES[(phase(S)+1)%4]+' in '+left+(left===1?' turn.':' turns.')}
 $('gu').textContent=[S.moved?'moving':'',S.parry?'guard up':''].filter(Boolean).join(', ')||'none';$('why').textContent=list.filter(o=>o.why0).map(o=>o.why0).join('\n');$('lw').hidden=false;$('li').textContent=aloft(S,me(S))?'up on the ledge'+(lit(S,me(S).x,me(S).y,1)?', in the light':', in the dark'):beneath(S,me(S))?(lit(S,me(S).x,me(S).y)?'under the ledge, lit by a flame':'in shadow under the ledge'):bush(S,me(S).x,me(S).y)?'hidden in a bush':out(px,py)&&phase(S)===2?'in daylight':lit(S,me(S).x,me(S).y)?'in the light':out(px,py)&&phase(S)?'in half-light':'in the dark';
 $('hp').textContent=me(S).hp+' of '+(me(S).max||6);$('mw').hidden=S.cls!=='wizard';$('aw').hidden=S.cls==='wizard';$('mn').textContent=mana(S)+' of '+S.cfg.mana;for(const c of['rogue','wizard']){$(c).setAttribute('aria-pressed',S.cls===c);$(c).disabled=busy}$('ap').textContent=S.ap;$('tn').textContent=S.turn;$('dr').textContent=me(S).garb?POST(me(S).garb.id)+' guard':'yourself';$('gl').textContent=roster(S)+' of 14';{const a=foes.filter(u=>u.st==='alert').length;$('al').textContent=foes.length+(a?', '+a+' after you':'')}
 for(const k in CFG){$(k==='whistle'?'whistle-r':k).value=S.cfg[k];$(k+'-v').textContent=k==='start'?TIMES[S.cfg[k]]:S.cfg[k]+(k==='cone'?'°':k==='phase'?' turns':k==='quiver'||k==='mana'?'':S.cfg[k]===1?' tile':' tiles')}

 $('st').textContent=stones(S);$('ar').textContent=arrows(S);
 $('acts').replaceChildren(...list.filter(o=>!o.hide).map(o=>{const b=document.createElement('button'),n=document.createElement('small');b.id='do-'+o.m;b.textContent=o.name;n.textContent=o.note||'';if(o.note)b.append(n);b.disabled=!!o.off;if(o.main)b.className='main';b.onclick=()=>run(o);return b}));
 $('end').disabled=busy||!!S.over;$('undo').disabled=busy||!undo.length;$('new').disabled=busy;
 $('tip').textContent=S.over?S.over==='lost'?'You fell on turn '+S.turn+'. Undo your last action or restart.':S.killed?'The warlord is dead and you got away, in '+S.turn+' turns'+'. '+verdict():'You walked away. The warlord still lives. Undo to go back.':busy?'The guards act.':sel&&sel!==meK?about(sel)+(list.some(o=>!o.off)?'':S.ap<1?' You are out of actions.':me(S).carry?' Your hands are full.':' Nothing you can do to it from here.'):wet(S,me(S).x,me(S).y)?'The current will drag you two tiles right when the turn ends.':foes.some(u=>u.doubt>1)?'Someone is trying to place your face. Get away from him, or out of the light.':risk?'Stay here and you will be spotted when the turn ends.':aim?'Teal ground is within '+(S.cls==='wizard'?'fireball':'bow')+' range. The pale area is where a whistle would be heard.':me(S).carry?'Carrying a '+held(S)+'. '+(pace(S)<2?'It is heavy, so one tile at a time. ':'')+'Dashed yellow is how far you can throw it.':seen.size?'A guard will find that body when the turn ends.':S.ap<1?'Out of actions. End the turn.':'Tap any tile to see what you can do there. Tap it again to do the highlighted one.';
 const extra=(S.said||0)-told-1,wide=!$('log').hidden;const lines=S.log.filter(t=>all()||t[0]!=='\u0001').map(t=>t[0]==='\u0001'?'(hidden) '+t.slice(1):t);$('lastmsg').textContent=lines.at(-1);$('more').textContent=wide?'Close':extra>0?extra+' more':'Log';$('last').setAttribute('aria-expanded',wide);
 if(wide){$('log').replaceChildren(...lines.map(t=>{const l=document.createElement('li');l.textContent=t;return l}));$('log').scrollTop=$('log').scrollHeight}}
// How it will be remembered
export const verdict=()=>S.lordAcc&&!S.seen&&!S.units.some(u=>u.wary>1)?'They are calling it an accident. Nobody will ever know you were here.':S.lordAcc&&!S.seen?'His death passes for an accident, but they know somebody was in the keep.':!S.seen?'Nobody saw you. They will jump at shadows for years.':me(S).garb?'They are still checking each other\'s faces.':'Everyone knows your face now.';
export const CASE={torch:'Torch. ',bars:'The great door, barred from inside. Three hits break it.',wine:'The warlord\'s wine. Nobody else drinks it.',winch:'Winch. It holds up the chandelier.',gate:'Sluice gate. Two hits let the river in.',beam:'Corner post. Break it and the ledge comes down.',table:'Table. Good cover, and it slides.',plank:'Timber wall. It breaks and it burns.',brazier:'Brazier. Topple it to spill fire.'};
// What is on a tile, in a sentence or two
export const who=(x,y,up)=>{const u=at(S,x,y,up);return u&&shown(u)?u:undefined};
export function about(k){const[x,y,up]=un(k),u=who(x,y,up),o=!up&&S.objs[K(x,y)],t=[];
 if(u&&u.k!=='you'){const max=u.k==='lord'?5:u.k==='sword'?3:2;t.push({sword:'Swordsman',archer:'Archer',lord:'The warlord'}[u.k]+', '+(u.hp>=max?'unhurt':u.hp>1?'bleeding':'barely on his feet')+'.',intent(S,u)[1]+'.',BEARING[u.mood||''],u.st==='alert'?'':me(S).garb&&fooled(S,u)&&sees(S,u,me(S).x,me(S).y,aloft(S,me(S)))?u.doubt?'':'He glances at you and looks away.':'He gives no sign of seeing you.',u.torch?'Carrying a flame.':'',u.off?'Off balance.':'',all()?'(hidden) Mood '+MOOD[u.mood||''][1].toLowerCase()+', health '+u.hp+' of '+max+'.':'',all()&&u.k!=='lord'?'(hidden) He is '+NATURE[u.temper]+'.':'')}
 else if(u)t.push('You.');
 else if(o)t.push(o.t==='torch'?(o.out?'Torch, gone out.':'Torch. Put it out for darkness, or topple it for fire.'):o.t==='brazier'&&o.out?'Brazier, gone cold.':CASE[o.t]);
 else if(gate(x,y))t.push('The road, and out of the keep.');
 else if(door(x,y))t.push(S.doors[K(x,y)]==='gone'?'A broken doorway.':S.doors[K(x,y)]?'An open door.':'A shut door. It blocks sight and muffles sound.');
 else if(LINK[K(x,y)])t.push(under(y)?'Stairs up to '+(x<4?'the yard.':'the great hall.'):'Stairs down to the river sluice.');
 else{t.push(up?'On the ledge.':high(S,x,y)?'Under the ledge, always dark.':stairs(x,y)?'Stairs to the ledge.':bush(S,x,y)?'Bush. It hides you unless a guard is beside it.':MAP[y][x]==='m'?'Mud.':S.rubble[K(x,y)]?'Wreckage.':wet(S,x,y)?'Fast water. It drags you two tiles a turn.':channel(x,y)?'Silty riverbed.':out(x,y)?(phase(S)===2?'Open ground in daylight.':lit(S,x,y)?'Open ground, lit.':'Open ground, in the dark.'):({wood:'Wooden floor',cloth:'Carpet, which burns fast',stone:'Stone floor'}[mat(x,y)]||'Floor')+(lit(S,x,y,up)?', lit.':', in the dark.'));
  if(S.char[K(x,y)])t.push('Charred. It cannot burn again.');
  if(!all()&&!canSee(S,x,y,up))t.push('Out of your sight.');else if(($('cones').checked||all())&&S.units.some(v=>v.k!=='you'&&shown(v)&&sees(S,v,x,y,up)))t.push('Watched now.');else if(soon.has(k))t.push('Watched next turn.')}
 for(const id in S.memo){const m=S.memo[id],v=S.units.find(v=>v.id==(id as any));if(v&&!shown(v)&&m.x===x&&m.y===y&&!!m.up===!!up)t.push(m.heard?'You heard footsteps here'+(S.turn>m.t?' '+(S.turn-m.t)+' turns ago.':'.'):'You last saw '+({sword:'a swordsman',archer:'an archer',lord:'the warlord'}[m.k])+' here'+(S.turn>m.t?', '+(S.turn-m.t)+(S.turn-m.t>1?' turns ago.':' turn ago.'):'.'))}
 if(slow(S,x,y,up)&&!o&&!u)t.push('Slow going.');if(S.soak[K(x,y)])t.push('Soaked. It will not burn.');if(S.steam[K(x,y)])t.push('Thick steam. Nobody can see through it.');if(S.fire[K(x,y)])t.push('On fire.');if(S.bodies.some(b=>b.x===x&&b.y===y&&!!b.top===!!up&&canSee(S,x,y,up)))t.push(S.bodies.some(b=>b.x===x&&b.y===y&&!!b.top===!!up&&b.bare)?'A body lies here, stripped of its uniform.':'A body lies here.');if(S.stones.some(([a,b,l])=>a===x&&b===y&&!!l===!!up))t.push('One of your stones is here.');return t.filter(Boolean).join(' ')}
// What you can do to a tile, best first. The main one also runs on a second tap.
export function options(k){const[x,y,up]=un(k),p=me(S),L=[],can=m=>targets(S,m).includes(k),can0=t=>targets(S,'move').includes(t),add=(m,name,note,x?)=>L.push({m,k,name,note,...x});
 const thing=S.bodies.some(b=>b.x===x&&b.y===y&&!!b.top===!!up)?'body':S.objs[K(x,y)]?.t,lift=()=>{if(can('carry'))add('carry',thing==='torch'?'Take torch':'Lift '+thing,weigh(thing)>2?'heavy':'light')};if(can('wear')){const b=S.bodies.find(b=>!b.bare&&b.k!=='lord'&&b.x===x&&b.y===y&&!!b.top===!!up);add('wear','Wear it','2 actions',{dull:1,why0:'His uniform has the '+POST(b.id)+' badge on it. Wearing it, guards at a distance take you for one of theirs. Men from the '+POST(b.id)+' knew him, so keep further away from them. Hide the body: a stripped corpse gives the trick away.'})}if(thing==='body')lift();
 if(k===where(S,p)){if(LINK[K(x,y)]&&!up&&can0(LINK[K(x,y)]))L.push({m:'move',k:LINK[K(x,y)],name:under(y)?'Go up':'Go down',note:'1 action',main:1});if(held(S)==='body')add('drop','Drop body','free');add('parry','Guard',S.parry?'already up':'blunts one blow',{off:S.ap<1||!!S.parry||!!p.carry});add('whistle','Whistle','carries '+S.cfg.whistle,{off:S.ap<1});return L}
 const u=who(x,y,up),o=!up&&!u&&S.objs[K(x,y)],A=aloft(S,p);
 if(can('door'))add('door',o?'Lift the bar':S.doors[K(x,y)]?'Shut door':'Open door','1 action');
 if(can('knock'))add('knock','Knock','someone will come');
 if(can('poison'))add('poison','Poison','your only vial');
 const est=(m,n)=>{const q=odds(S,m,u);return{q,why0:n+' is '+word(q.p)+': '+q.why.join(', ')+'.'}};
 if(can('strike')){const e=u&&est('strike','Striking');add('strike',o?(o.t==='torch'&&!o.out?'Put out':'Break'):'Strike',u?word(e.q.p):'certain',{dull:u&&e.q.p<.5,why0:u&&e.why0+(S.cls==='wizard'?' Your staff does 1 damage.':u.st!=='alert'?' It does 3 damage, silently.':side(S,u)==='front'?' It does 1 damage.':' It does 2 damage.')})}
 if(can('move'))add('move',gate(x,y)?'Leave the keep':shut(S,x,y)?'Go through':up&&!A?'Climb up':A&&!up&&x===p.x?'Hop down':'Move here',A&&!up&&x===p.x?'loud':wade(S,k)?'2 actions':loud(S,k)?'1 action, heard nearby':'1 action');
 if(can('shove')){const e=u&&est('shove','Shoving');add('shove',o&&LOW[o.t]?'Topple':'Shove',o&&LOW[o.t]&&!o.out?'starts a fire':u?word(e.q.p):'certain',{why0:e?.why0})}
 if(S.cls==='wizard'&&!p.carry){const pay=m=>SPELL[m][0]+(SPELL[m][0]>1?' actions, ':' action, ')+SPELL[m][1]+' mana',zone=spread(S,x,y),hit=S.units.filter(v=>v.k!=='you'&&shown(v)&&aloft(S,v)===!!up&&zone.some(([a,b])=>a===v.x&&b===v.y)),self=aloft(S,p)===!!up&&zone.some(([a,b])=>a===p.x&&b===p.y);
  if(can('fireball'))add('fireball','Fireball',pay('fireball'),{dull:1,why0:(self?'Careful: you are inside the blast. ':'')+'The fireball covers the orange tiles and sets them alight. '+(hit.length?hit.map(v=>({sword:'Catching the swordsman',archer:'Catching the archer',lord:'Catching the warlord'}[v.k])+' is '+word(caught(S,v).p)+' (2 damage)').join('. ')+'.':'Nobody you can see is in it.')});
  else if(canSee(S,x,y,up)&&far(x,y,p.x,p.y)<=SPELL.fireball[2])add('fireball','Fireball',mana(S)<3?'needs 3 mana':'needs 2 actions',{off:1});
  if(can('drench'))add('drench','Drench',pay('drench'),{dull:1,why0:'Drench puts out every flame on 3 by 3 tiles and soaks the ground, so it will not burn'+(out(x,y)?' and turns to mud.':'.')});
  if(can('wave')){const l=path(S,Math.sign(x-p.x),Math.sign(y-p.y)).map(([a,b,n])=>who(a,b,n)).filter(Boolean);add('wave','Wave',pay('wave'),{dull:1,why0:'The wave throws back everyone in a line of three tiles.'+(l.length?' Moving '+(l.length>1?'them':'him')+' is '+l.map(v=>word(caught(S,v).p)).join(', ')+'.':'')})}}
 if(can('shoot')){const e=u&&est('shoot','Shooting');add('shoot','Shoot',u?word(e.q.p):'2 actions, '+arrows(S)+' left',{why0:u&&e.why0+' It costs two actions and one of your '+arrows(S)+' arrows.'})}
 else if(u&&!p.carry&&S.cls!=='wizard'){const gone=far(x,y,p.x,p.y)>S.cfg.bow+.01,why=gone||arrows(S)>0&&S.ap>1;add('shoot','Shoot',gone?'out of range':arrows(S)<1?'no arrows':S.ap<2?'needs 2 actions':'no clear line',{off:1,why})}
 if(thing!=='body')lift();if(can('place'))add('place','Put '+held(S)+' here','1 action');
 if(can('throw')){const it=held(S)||'stone',n=impact(S,it,up);const e=u&&it!=='stone'&&!(A&&!up)?est('throw','Throwing the '+it):null;add('throw','Throw '+it,it==='stone'?stones(S)+' left':u?n+' damage, '+(e?word(e.q.p):'certain'):effort(it)+(effort(it)>1?' actions':' action'),{why0:e?.why0})}
 else if(p.carry&&u)add('throw','Throw '+held(S),S.ap<effort(held(S))?'needs '+effort(held(S))+' actions':'out of reach',{off:1});
 if(u&&u.atk&&!u.atk.obj){const q=menace(S,u);L.push({m:'note',off:1,hide:1,why0:'If he attacks, hitting you is '+word(q.p)+(q.why.length?': '+q.why.join(', '):'')+'.'})}
 const m=L.find(o=>!o.off&&!o.dull&&!['throw','shoot','place'].includes(o.m)&&!(o.m==='carry'&&o.name!=='Lift body'));if(m)m.main=1;return L} // ammo is never spent by a double tap
export function run(o){if(busy||S.over||o.off)return;told=S.said||0;undo.push(clone(S));if(o.m==='whistle')whistle(S);else if(o.m==='parry')raise(S);else if(o.m==='drop')drop(S);else act(S,o.m,o.k);
 // Keep a guard or object selected while there is more to do to it
 if(sel){const[x,y,up]=un(sel);if(sel===where(S,me(S))||S.over||!(at(S,x,y,up)||(!up&&S.objs[K(x,y)])))sel=null}
 view={x:0,y:0};draw();S.hit=[];S.ring=[]}
export function pick(e){if(dragged)return;const k=e.target.dataset?.k;if(busy||S.over)return;if(!k){if(sel){sel=null;draw()}return}
 if(k===sel){const o=options(k).find(o=>o.main);if(o)return run(o);sel=null}else sel=k;draw()}
// Drag to look around. A short press is still a tap.
export let grip=null,dragged=false,queued=false;
$('board').addEventListener('pointerdown',e=>{grip={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y,id:e.pointerId};dragged=false});
$('board').addEventListener('pointermove',e=>{if(!grip||e.pointerId!==grip.id||busy)return;const dx=e.clientX-grip.x,dy=e.clientY-grip.y;if(!dragged&&Math.hypot(dx,dy)<9)return;
 if(!dragged){dragged=true;try{$('board').setPointerCapture(e.pointerId)}catch{}}
 const w=$('board').getBoundingClientRect().width/(HALF*2+1),p=me(S),lim=(v,a,b)=>Math.max(a,Math.min(b,v)),lo=under(p.y);view={x:lim(grip.vx-dx/w,-p.x,(lo?8:16)-p.x),y:lim(grip.vy-dy/w,(lo?22:0)-p.y,(lo?30:18)-p.y)};
 if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;draw()})}});
for(const t of['pointerup','pointercancel'])$('board').addEventListener(t,()=>{grip=null;setTimeout(()=>dragged=false,0)});
$('home').onclick=()=>{view={x:0,y:0};draw()};
$('board').addEventListener('click',pick);
// The line above the map opens into the full history
// Kept from the prototype: this shadows the engine's shut(S,x,y) everywhere in the UI, so the "Go through" label in
// options() runs this instead (and hides the log). Renaming it would change behavior. See HANDOFF.md.
export const shut=(..._engineArgs:any[]):any=>{if(!$('log').hidden){$('log').hidden=true;draw()}};
$('last').onclick=()=>{$('log').hidden=!$('log').hidden;draw()};
document.addEventListener('pointerdown',e=>{if(!(e.target as any).closest('#log,#last'))shut()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
$('board').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(e)}});
for(const i of['plans','cones','rings','omni'])$(i).onchange=draw;
export const tune=()=>{S.cfg={...cfg};undo.forEach(u=>u.cfg={...cfg});draw()};
for(const k in CFG)$(k==='whistle'?'whistle-r':k).oninput=e=>{if(busy){e.target.value=cfg[k];return}cfg[k]=+e.target.value;tune()};
$('reset').onclick=()=>{if(busy)return;cfg={...CFG};tune()};
$('undo').onclick=()=>{sel=null;view={x:0,y:0};told=1e9;S=undo.pop();draw()};
export const load=c=>{told=0;view={x:0,y:0};S=fresh(cfg,undefined,typeof c==='string'?c:S.cls);plan(S,false);undo=[];sel=null;draw()};
$('new').onclick=load;
for(const c of['rogue','wizard'])$(c).onclick=()=>load(c);
$('end').onclick=async()=>{busy=true;told=S.said||0;undo=[];sel=null;view={x:0,y:0};const fr=endTurn(S);for(let i=0;i<fr.length;i++){S=fr[i];if(i===fr.length-1)break;draw();await new Promise(r=>setTimeout(r,650))}busy=false;draw();S.hit=[]};
export const hot=(window as any).claude?.hot;
hot?.snapshot?.(()=>busy?{}:{S,undo,sel});
export const start=d=>{if(d?.S?.cfg&&d.S.v===11){S=d.S;cfg={...CFG,...S.cfg};S.cfg={...cfg};undo=(d.undo||[]).map(u=>({...u,cfg:{...cfg}}));sel=d.sel||null}draw()};
hot?.ready?hot.ready(start):start(hot?.data);
draw();
