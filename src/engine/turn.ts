// Planning the guards' moves and playing out the enemy turn.
import { BURN, BURN_FOR, LOW, QUIVER } from '../data/config';
import { NAME } from '../data/guards';
import { check, doubt } from './alarm';
import { carry } from './carrying';
import { arrow, hurt, swing } from './combat';
import { D4, K, aloft, at, bush, channel, clone, far, mat, me, node, overhead, pos, shut, touch, un, wall, wet, where } from './geometry';
import { chatter, flee, patrol, perch } from './guards';
import { hitObj, ignite } from './hazards';
import { say, tell } from './log';
import { reach, walk } from './movement';
import { canSee, hearing, known, phase, remember, ripple, sees } from './senses';
import { mana } from './spells';
import { patience } from './temper';

export function plan(S,walkNow){const p=me(S);
  for(const u of S.units){if(u===p)continue;u.atk=null;u.flee=0;if(u.off<S.turn)u.off=0;
    if(walkNow&&u.mood&&++u.moodT>(u.mood==='afraid'?6:4)&&(u.st==='calm'||u.mood==='afraid')){u.mood=u.mood==='uneasy'?'':'uneasy';u.moodT=0}
    const saw=u.st==='alert'&&sees(S,u,p.x,p.y,aloft(S,p));
    if(saw){u.goal=pos(S,p);u.lost=0}else if(u.st==='search'&&!u.hold&&u.k!=='archer'&&u.mood!=='afraid'&&walkNow&&(u.x!==u.goal[0]||u.y!==u.goal[1])&&(u.trek=(u.trek||0)+1)<8){}
    else if(u.st!=='calm'&&walkNow&&(u.trek=0,++u.lost>patience(u))){u.st='calm';u.cry=0;u.job=0;tell(S,u,NAME[u.k]+' lowers his weapon and turns back.')}
    if(u.st==='calm'){if(walkNow){if(u.talk>1)u.talk--;else if(!u.doubt){u.talk=0;patrol(S,u)}}continue}u.talk=0;
    if(u.st==='alert')u.job=0;
    if(u.job==='fire'){const f=Object.keys(S.fire).map(un).filter(([x,y])=>sees(S,{...u,st:'alert'},x,y)||far(u.x,u.y,x,y)<1.6).sort((a,b)=>far(u.x,u.y,...(a as unknown as [number,number]))-far(u.x,u.y,...(b as unknown as [number,number])))[0];if(f){u.goal=[f[0],f[1]];u.lost=0;u.trek=0}else u.job=0}
    const g={x:u.goal[0],y:u.goal[1],up:u.goal[2]?1:0};
    if(walkNow&&u.mood==='afraid'&&u.k==='sword'&&flee(S,u,g)){if(u.st==='alert'&&touch(S,u.x,u.y,aloft(S,u),p.x,p.y,aloft(S,p)))u.atk={you:1};continue}
    if((u.k==='archer'||(u.hold&&u.st==='search'))&&!saw){if(u.x!==g.x||u.y!==g.y)u.face=[g.x-u.x,g.y-u.y];continue}
    if(u.k==='archer'){const opts=[[u.x,u.y],...(walkNow?[[u.x-1,u.y],[u.x+1,u.y]]:[])].filter(([x,y],i)=>!i||perch(S,u,x,y));
      const good=opts.filter(([x,y])=>{const t=arrow(S,{...u,x,y},p.x,p.y,aloft(S,p)).at(-1);return t&&t[0]===p.x&&t[1]===p.y});
      const safe=good.find(([x,y])=>!S.fire[K(x,y)]);
      const c=safe||(S.fire[K(u.x,u.y)]&&opts.find(([x,y])=>!S.fire[K(x,y)]))||good[0];
      if(c){u.x=c[0];u.y=c[1]}if(good.includes(c)&&(u.arrows??QUIVER)>0)u.atk={you:1};u.face=[p.x-u.x,p.y-u.y];continue}
    const from=reach({...S,units:[]},{...g,k:'sword'},99),r=walkNow?reach(S,u,3,true):{[where(S,u)]:0},trail=(reach as any).prev;
    let best=null;
    for(const[k,n]of Object.entries(r)){const[x,y,l]=un(k),md=Math.abs(x-g.x)+Math.abs(y-g.y),can=saw&&touch(S,x,y,l,g.x,g.y,g.up);
      let s=(can?1:from[k]??50+md)*10+n+(S.fire[K(x,y)]?30:0)+(wet(S,x,y)?25:0);
      if(!best||s<best.s)best={s,x,y,l,can,f:from[k]}}
    const ox=u.x,oy=u.y;if(walkNow)walk(S,trail,node(best.x,best.y,best.l));u.x=best.x;u.y=best.y;u.up=best.l;const dx=g.x-u.x,dy=g.y-u.y;
    if(dx||dy)u.face=[dx,dy];else if(u.x!==ox||u.y!==oy)u.face=[u.x-ox,u.y-oy];else u.face=[-u.face[1],u.face[0]]; // he arrives first, and looks about next turn
    if(walkNow&&u.job&&!u.up)for(const[i,j]of D4){const k=K(u.x+i,u.y+j),o=S.objs[k];
      if(u.job==='door'&&k===u.door){const bar=o?.t==='bars';u.face=[i,j];u.job=0;if(o&&!bar||bar&&j<0)break;if(bar)delete S.objs[k];if(shut(S,u.x+i,u.y+j))S.doors[k]=true;u.goal=u.out;u.lost=0;u.trek=0;tell(S,u,NAME[u.k]+(bar?' lifts the bar and opens the door.':' opens the door.'),bar?'You hear a heavy bar being lifted.':'You hear a door open.');break}
      if(u.job==='fire'&&S.fire[k]){delete S.fire[k];u.face=[i,j];tell(S,u,NAME[u.k]+' beats out the flames.');break}
      if(u.job==='light'&&o&&LOW[o.t]&&o.out&&!S.soak[k]){o.out=false;u.job=0;u.face=[i,j];tell(S,u,NAME[u.k]+' lights the '+o.t+' again.');break}}
    if(best.can||saw&&Object.keys(reach(S,u,2,true)).some(k=>{const[x,y,l]=un(k);return touch(S,x,y,l,p.x,p.y,aloft(S,p))}))u.atk={you:1};
    else if(best.f===undefined&&!best.l){const d=Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];if(S.objs[K(u.x+d[0],u.y+d[1])]&&!wall(u.x+d[0],u.y+d[1]))u.atk={obj:[u.x+d[0],u.y+d[1]]}}}
  if(walkNow){chatter(S);doubt(S)}check(S)}
export function endTurn(S,rnd=Math.random){const frames=[],snap=()=>{frames.push(clone(S));S.hit=[];S.ring=[]};S.hit=[];S.ap=0;S.blatant=0;
  for(const e of S.units.filter(u=>u.atk)){if(S.over)break;if(e.hp<=0||!e.atk)continue;
    swing(S,e);e.atk=null;snap()}
  for(const c of S.units.filter(u=>u.cry)){c.cry=0;if(S.over||!S.cfg.shout)continue;const body=c.st==='search',d=hearing(S,c.x,c.y,S.cfg.shout+(c.temper==='loyal'?3:c.temper==='nervous'?2:0)),h=S.units.filter(u=>u.k!=='you'&&(body?u.st==='calm':u.st!=='alert')&&K(u.x,u.y)in d),near=h.filter(u=>known(S,u)).length;
    if(known(S,c)||K(me(S).x,me(S).y)in d)S.ring=[ripple(S,d,'#ff4d5e')];tell(S,c,NAME[c.k]+' shouts.'+(near?' '+near+(near>1?' guards you can see turn':' guard you can see turns')+(body?' to look.':' on you.'):''),'You hear a shout.');
    for(const u of h){u.talk=0;u.wary=Math.max(u.wary||0,c.wary||0);if(c.wise!==undefined)u.wise=c.wise;u.hold=0;u.st=body?'search':'alert';u.goal=[...c.goal];u.lost=body?-3:0}snap()}
  const F=Object.keys(S.fire);
  if(!S.over&&F.length){for(const k of F){const[x,y]=k.split(',').map(Number),both=[at(S,x,y),overhead(S,x,y)];for(const u of both)if(u)hurt(S,u,1,BURN);if(LOW[S.objs[k]?.t])S.objs[k].out=false;else if(S.objs[k]&&S.objs[k].t!=='brazier')hitObj(S,x,y,0,0);
      for(const[dx,dy]of D4){const a=x+dx,b=y+dy,n=K(a,b),o=S.objs[n];if(S.fire[n]||wall(a,b))continue;if((o&&!LOW[o.t])||shut(S,a,b)||bush(S,a,b)||(!o&&!S.char[n]&&rnd()<(BURN_FOR[mat(a,b)]?.[1]||0)))ignite(S,a,b,false)}
      for(const b of[...S.bodies])if(b.x===x&&b.y===y&&(b.burnt=(b.burnt||0)+1)>1){S.bodies=S.bodies.filter(c=>c!==b);if(canSee(S,x,y,b.top))say(S,'The fire leaves nothing of the body.')}
      if(--S.fire[k]<=0){delete S.fire[k];if(['wood','cloth'].includes(mat(x,y)))S.char[k]=1}}snap()}
  for(const u of S.units.filter(u=>u.poison>0)){if(S.over)break;u.poison--;hurt(S,u,2,['clutches his throat and gags',''],[u.x,u.y]);snap()}
  for(const o of[S.soak,S.steam])for(const k in o)if(--o[k]<=0)delete o[k];
  if(!S.over&&S.flow&&S.units.some(u=>channel(u.x,u.y))){carry(S,2);say(S,'The current pulls everything in the channel along.');snap()}
  if(!S.over){S.turn++;S.ap=3;S.moved=0;S.parry=0;if(S.cls==='wizard')me(S).mana=Math.min(S.cfg.mana,mana(S)+1);S.tries={};
    if(phase(S)!==phase({...S,turn:S.turn-1}))say(S,['Night falls. The dark is yours again.','Dawn breaks. The shadows are thinning.','The sun is up. There is nowhere dark left outside.','Dusk settles and the shadows creep back.'][phase(S)]);
    const before=Object.fromEntries(S.units.map(u=>[u.id,where(S,u)]));
    plan(S,true);remember(S,before);snap()}
  if(S.over)remember(S);if(!frames.length)snap();return frames}
