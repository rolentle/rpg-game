// Blows, arrows, odds and harm.
import { BURN, QUIVER } from '../data/config';
import { NAME, ONAME } from '../data/guards';
import { LINK } from '../data/map';
import { douse, fooled, noise, wake } from './alarm';
import { K, aloft, at, beneath, bush, far, gate, high, me, overhead, pos, shut, stairs, step, touch, un, wall, where } from './geometry';
import { who0 } from './guards';
import { hitObj, ignite, open, slick, slow, tip } from './hazards';
import { say, tell } from './log';
import { reach, walk } from './movement';
import { chance, fix } from './random';
import { lit, sees } from './senses';
import { react } from './temper';

export const side=(S,u)=>{const p=me(S),dx=p.x-u.x,dy=p.y-u.y,c=(dx*u.face[0]+dy*u.face[1])/(Math.hypot(dx,dy)*Math.hypot(...u.face)||1);return c>.7?'front':c<-.7?'back':'side'};
// Your chances against a person. Objects and falling things never roll.
export function odds(S,m,u){const p=me(S),w=[],at0=side(S,u),aware=u.st==='alert',d=far(u.x,u.y,p.x,p.y);let c;
  if(m==='shoot'||m==='throw'){c=m==='shoot'?.95-.05*Math.max(0,d-2):.85-.1*Math.max(0,d-1);if(d>3)w.push('he is a long way off');if(!aware){c+=.05;w.push('he gives no sign of seeing you')}else{c-=.08;w.push('he is watching you')}
    if(d>2&&!lit(S,u.x,u.y,aloft(S,u))){c-=.2;w.push('he is in the dark')}}
  else if(!aware){c=.97;w.push('he gives no sign of seeing you');if(p.garb&&fooled(S,u)&&at0==='front')w.push('he takes you for a friend');else if(at0==='front'){c-=.12;w.push('he is facing your way')}if(u.mood==='uneasy'){c-=.08;w.push('he keeps glancing about')}}
  else{c=m==='shove'?{front:.6,side:.8,back:.9}[at0]:{front:.35,side:.7,back:.9}[at0];w.push({front:'he is facing you',side:'you are at his side',back:'you are behind him'}[at0])}
  if(S.cls==='wizard'&&(m==='strike'||m==='shove')){c-=.15;w.push('you are no fighter')}
  if(u.off){c+=.25;w.push('he is off balance')}if(slow(S,u.x,u.y,aloft(S,u))&&m!=='shoot'&&m!=='throw'){c+=.07;w.push('he has poor footing')}else if(slick(S,u.x,u.y)&&m!=='shoot'){c+=.1;w.push('the floor is slick under him')}
  if(u.mood==='afraid'){c+=.1;w.push('his hands are shaking')}if(u.mood==='angry'&&m==='strike'&&aware){c+=.08;w.push('he is swinging wildly')}if(u.k==='lord'){c-=.1;w.push('the warlord moves like a veteran')}
  return fix(c,w)}
// A guard's chances against you
export function menace(S,e){const p=me(S),w=[],d=far(e.x,e.y,p.x,p.y);let c=e.k==='archer'?.85-.05*Math.max(0,d-3):.75;
  if(S.moved){c-=Math.min(.3,.07*S.moved);w.push('you are on the move')}if(S.parry&&e.k!=='archer'){c-=.45;w.push('your guard is up')}if(e.k==='archer'&&bush(S,p.x,p.y)){c-=.15;w.push('the bush hides you')}
  if(slow(S,p.x,p.y,aloft(S,p))){c+=.1;w.push('you have poor footing')}else if(slick(S,p.x,p.y)){c+=.08;w.push('the floor is slick under you')}if(e.off){c-=.3;w.push('he is off balance')}if(e.mood==='angry'&&e.k!=='archer'){c+=.1;w.push('he is swinging hard')}if(e.mood==='afraid'){c-=.2;w.push('his hands are shaking')}
  if(e.k==='lord'){c+=.1;w.push('the warlord handles his sword well')}return fix(c,w)}
// Every tile an arrow could reach from here: in range, with nothing in the way
export function bowReach(S){const p=me(S),t=[],n=S.cfg.bow,ok=(x,y,up?)=>arrow(S,p,x,y,up).some(([a,b,l])=>a===x&&b===y&&!!l===!!up);
  for(let y=p.y-n;y<=p.y+n;y++)for(let x=p.x-n;x<=p.x+n;x++){if(wall(x,y)||(x===p.x&&y===p.y)||far(x,y,p.x,p.y)>n+.01)continue;
    if(!(aloft(S,p)&&high(S,x,y))&&ok(x,y))t.push([x,y]);if(high(S,x,y)&&!beneath(S,p)&&ok(x,y,1))t.push([x,y,1])}return t}
export const arrows=S=>me(S).arrows??S.cfg.quiver;
export function loot(S){const p=me(S);if(S.cls==='wizard')return;for(const b of S.bodies)if(b.arrows>0&&!!b.top===aloft(S,p)&&far(b.x,b.y,p.x,p.y)<1.6){p.arrows=arrows(S)+b.arrows;say(S,'You take '+b.arrows+(b.arrows>1?' arrows':' arrow')+' from the fallen archer.');b.arrows=0}}
// Drawing a bow takes two actions. An arrow does two damage to a person, or one hit to an object.
export function shoot(S,x,y,up){const p=me(S),u=up?overhead(S,x,y):at(S,x,y),o=S.objs[K(x,y)],dx=Math.sign(x-p.x),dy=Math.sign(y-p.y);S.ap--;p.arrows=arrows(S)-1;
  if(u){if(chance(S,odds(S,'shoot',u),'shoot '+u.id))return hurt(S,u,2,['is hit by your arrow',''],u.st==='alert'?undefined:pos(S,p));
    say(S,'Your arrow flies wide.');if(u.st!=='alert'){u.hold=0;u.st='search';u.goal=pos(S,p);u.lost=0;u.face=[p.x-u.x,p.y-u.y];react(S,u,'noise');say(S,'He flinches, and turns your way.')}return}
  const quiet=o.t==='torch';hitObj(S,x,y,Math.abs(x-p.x)>=Math.abs(y-p.y)?dx:0,Math.abs(x-p.x)>=Math.abs(y-p.y)?0:dy);if(!quiet)noise(S,x,y,S.cfg.hear)}
export const stones=S=>me(S).stones??3;
export function hurt(S,u,n,why,spot?){
  if(u.hp<=0)return;u.hp-=n;S.hit.push(where(S,u));
  tell(S,u,(u.k==='you'?'You ':NAME[u.k]+' ')+(u.k==='you'?why[1]:why[0])+' (-'+n+')'+(u.hp<=0&&u.k!=='you'?', and goes down.':'.'),'You hear a cry of pain.');
  if(u.hp<=0&&u.k==='lord'){S.killed=1;S.lordAcc=(why===BURN||/crushed|battered|rammed|swept|clutches|falls from/.test(why[0]))?1:0;say(S,'The warlord is dead. Get back to the road.')}
  if(u.hp<=0&&u.torch){u.torch=false;say(S,'His torch falls and sets the ground alight.');ignite(S,u.x,u.y,false,true)}
  if(u.hp<=0){if(u.k==='you'){u.hp=0;S.over='lost'}else{const ledge=aloft(S,u);S.units=S.units.filter(v=>v!==u);for(const v of S.units)if(v.k!=='you'&&v.hp>0&&sees(S,v,u.x,u.y,ledge))react(S,v,'fall');S.bodies.push({id:u.id,acc:(why===BURN||/crushed|battered|rammed|swept|clutches|falls from/.test(why[0]))&&!S.units.some(v=>v.st==='alert'),top:ledge,k:u.k,x:u.x,y:u.y,found:0,arrows:u.k==='archer'?u.arrows??QUIVER:0})}}
  if(u.k!=='you'&&u.hp>0)react(S,u,'hurt');
  if(u.k!=='you'&&u.hp>0&&u.st!=='alert'){const p=me(S),direct=!spot&&why!==BURN;
    if(direct&&(far(u.x,u.y,p.x,p.y)<1.6||sees(S,{...u,st:'alert'},p.x,p.y,aloft(S,p))))wake(S,u);
    else if(spot||u.st==='calm'){u.hold=0;u.st='search';u.goal=spot||pos(S,u);u.lost=0;if(u.goal[0]!==u.x||u.goal[1]!==u.y)u.face=[u.goal[0]-u.x,u.goal[1]-u.y];tell(S,u,NAME[u.k]+' spins round, searching.')}}
}
export function shove(S,x,y,dx,dy,up){const u=at(S,x,y,up),o=u?null:S.objs[K(x,y)];
  if(o){if(o.t==='brazier')return tip(S,x,y,dx,dy);
    if(o.t==='torch'){const a=x+dx,b=y+dy,on=!o.out;say(S,on?'The torch topples and the flame catches.':'The dead torch topples over.');douse(S,x,y);if(on)wall(a,b)||gate(a,b)?ignite(S,x,y,true,true):ignite(S,a,b,true,true);return}
    for(let i=0;i<2;i++){const a=x+dx,b=y+dy,v=at(S,a,b);if(v){hurt(S,v,1,['is hit by the table','are hit by the table']);return}
      if(wall(a,b)||gate(a,b)||shut(S,a,b)||LINK[K(a,b)]||stairs(a,b)||S.objs[K(a,b)])return;delete S.objs[K(x,y)];S.objs[K(a,b)]=o;x=a;y=b;if(slow(S,a,b))return}
    return}
  for(let i=0;i<(slick(S,u.x,u.y)?4:2)&&u.hp>0;i++){const a=u.x+dx,b=u.y+dy,k=K(a,b),L=aloft(S,u),l=step(S,u.x,u.y,L,a,b),v=at(S,a,b,l);
    u.off=S.turn;
    if(gate(a,b)||shut(S,a,b))return hurt(S,u,1,['slams into the door','']);
    if(wall(a,b))return hurt(S,u,1,['slams into the wall','']);
    if(l===null&&L){const w=at(S,a,b);[u.x,u.y]=open(S,a,b);u.up=0;hurt(S,u,2,['falls from the ledge','']);if(w)hurt(S,w,1,['is knocked flat','are knocked flat']);return}
    if(l===null)return hurt(S,u,1,['slams into the stairs','']);
    if(v){hurt(S,u,1,['crashes into a friend','']);hurt(S,v,1,['is knocked hard','']);return}
    if(!l&&S.objs[k]){if(S.objs[k].t==='brazier'){tip(S,a,b,dx,dy);u.x=a;u.y=b;return hurt(S,u,1,BURN)}
      hurt(S,u,1,['slams into the '+ONAME[S.objs[k].t],'']);return hitObj(S,a,b,dx,dy)}
    u.x=a;u.y=b;u.up=l;if(S.fire[k])hurt(S,u,1,BURN);if(slow(S,a,b,l))return}}
export const caught=(S,u)=>{const w=[];let c=.85;if(u.st!=='alert'){c+=.1;w.push('he is not looking for it')}if(u.off){c+=.1;w.push('he is off balance')}if(u.k==='lord'){c-=.15;w.push('the warlord is light on his feet')}if(slow(S,u.x,u.y,aloft(S,u))){c+=.05;w.push('he has poor footing')}return fix(c,w)};
export function arrow(S,u,tx,ty,up){const dx=tx-u.x,dy=ty-u.y,d=Math.max(Math.abs(dx),Math.abs(dy))||1,t=[],A=aloft(S,u),flat=A&&up;
  for(let i=1;i<16;i++){const x=Math.round(u.x+dx*i/d),y=Math.round(u.y+dy*i/d),end=x===tx&&y===ty;if(wall(x,y)||shut(S,x,y))break;t.push(flat||(up&&end)?[x,y,1]:[x,y]);
    if(up&&end||flat&&at(S,x,y,1))break;if(flat||A&&high(S,x,y))continue;const o=S.objs[K(x,y)];if(at(S,x,y)||(o&&!(o.t==='beam'&&(up||A))))break}return t}
// Guards act on intent. A swordsman will follow you up to two tiles to land his blow.
export function swing(S,e){const p=me(S),o=e.atk.obj;if(o){if(S.objs[K(...(o as [number,number]))])hitObj(S,o[0],o[1],Math.sign(o[0]-e.x),Math.sign(o[1]-e.y));return}
  const A=aloft(S,p);if(!sees(S,{...e,st:'alert'},p.x,p.y,A))return tell(S,e,NAME[e.k]+' stops and looks around.');
  if(e.k==='archer'){const z=arrow(S,e,p.x,p.y,A).at(-1);e.face=[p.x-e.x,p.y-e.y];if(!z||z[0]!==p.x||z[1]!==p.y)return tell(S,e,'The archer tracks you, but does not loose.');
    e.arrows=(e.arrows??QUIVER)-1;if(chance(S,menace(S,e),'archer '+e.id))hurt(S,p,1,['','are hit by an arrow from '+who0(S,e)]);else say(S,'An arrow from '+who0(S,e)+' misses you.');if(!e.arrows)tell(S,e,'The archer reaches for another arrow, but his quiver is empty.');return}
  if(!touch(S,e.x,e.y,aloft(S,e),p.x,p.y,A)){const t=reach(S,e,2,true),prev=(reach as any).prev,k=Object.keys(t).filter(k=>{const[x,y,l]=un(k);return touch(S,x,y,l,p.x,p.y,A)}).sort((a,b)=>t[a]-t[b])[0];
    if(!k){e.face=[p.x-e.x,p.y-e.y];return tell(S,e,NAME[e.k]+' swings short of you.')}walk(S,prev,k);[e.x,e.y,e.up]=un(k)}
  const dx=p.x-e.x,dy=p.y-e.y;e.face=[dx,dy];
  if(chance(S,menace(S,e),'attack '+e.id)){S.parry=0;return hurt(S,p,2,['','are cut by '+who0(S,e)])}
  if(S.parry){S.parry=0;e.off=S.turn+1;say(S,'You turn aside the blade of '+who0(S,e)+', and he stumbles.')}else say(S,'You dodge '+who0(S,e)+'.');
  const f=at(S,p.x+dx,p.y+dy,A);if(f&&f.k!=='you')hurt(S,f,1,["is caught by his friend's blade",''],pos(S,f))}
