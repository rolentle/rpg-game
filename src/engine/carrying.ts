// Lifting, carrying, throwing and dropping things by weight.
import { NAME, ONAME } from '../data/guards';
import { check, douse, lure, noise } from './alarm';
import { hurt, odds, stones } from './combat';
import { K, aloft, at, bush, channel, me, overhead, pos, wall, wet } from './geometry';
import { hitObj, ignite, open } from './hazards';
import { say } from './log';
import { chance } from './random';
import { hearing, lit, ripple } from './senses';
import type { State } from './types';

export function toss(S,x,y,up){const p=me(S),u=up?overhead(S,x,y):at(S,x,y),o=up?null:S.objs[K(x,y)];p.stones=stones(S)-1;S.ring=[ripple(S,hearing(S,x,y,S.cfg.toss),'#35c4b5')];
  if(o?.t==='torch'&&!o.out){say(S,'Your stone knocks the torch out.');douse(S,x,y,'out')}else say(S,u?'Your stone hits '+(u.k==='sword'?'a swordsman.':NAME[u.k].toLowerCase()+'.'):'Your stone clatters down.');
  lure(S,x,y,S.cfg.toss,up);
  if(u&&u.st!=='alert'){u.hold=0;u.st='search';u.goal=pos(S,p);u.lost=0;u.face=[p.x-u.x,p.y-u.y];say(S,'He turns to see who threw that.')}
  if(wet(S,x,y))say(S,'The river takes the stone.');else{S.stones.push(up?[x,y,1]:o?open(S,x,y):[x,y])}}
// Anything you can lift has a weight, and weight decides everything else about carrying and throwing it.
export const WEIGHT={stone:1,torch:2,table:3,body:3}, held=S=>{const c=me(S).carry;return c?c.t||'body':null}, weigh=t=>WEIGHT[t]||1;
export const pace=S=>held(S)&&weigh(held(S))>2?1:2, effort=t=>weigh(t)>2?2:1; // tiles per action, actions per throw
export const range=(S,t)=>[0,5,3,2][weigh(t)]+(aloft(S,me(S))&&weigh(t)>1?1:0);
export const impact=(S,t,up)=>weigh(t)<2?0:weigh(t)-1+(aloft(S,me(S))&&!up?1:0); // a drop from a ledge adds one
export function land(S,c,x,y,up){const t=c.t||'body';
  if(t==='body'){S.bodies.push({...c,x,y,top:!!up});return}
  if(t==='torch'&&!c.out){if(wet(S,x,y))say(S,'The torch hisses out in the river.');else{say(S,'The torch bursts into flame where it lands.');ignite(S,x,y,true,true)}return}
  if(t==='table'&&c.hp<2){say(S,'The table smashes to pieces.');return}
  const[a,b]=at(S,x,y)||S.objs[K(x,y)]?open(S,x,y):[x,y];S.objs[K(a,b)]=t==='table'?{t,hp:c.hp-1}:{t,hp:1,out:true}}
export function hurl(S,x,y,up){const p=me(S),c=p.carry,t=held(S),u=at(S,x,y,up),n=impact(S,t,up),high0=aloft(S,p)&&!up;S.ap-=effort(t)-1;delete p.carry;S.ring=[ripple(S,hearing(S,x,y,S.cfg.hear),'#35c4b5')];
  if(u&&!high0&&!chance(S,odds(S,'throw',u),'throw '+u.id))say(S,'He ducks, and the '+t+' goes past him.');
  else if(u){u.off=S.turn;hurt(S,u,n,[high0?'is flattened by a falling '+t:'is hit by a flying '+t,''],u.st==='alert'?undefined:pos(S,p))}
  else{say(S,'The '+t+' lands with a '+(weigh(t)>2?'crash.':'clatter.'));if(!up&&S.objs[K(x,y)])hitObj(S,x,y,Math.sign(x-p.x),0)}
  land(S,c,x,y,up);noise(S,x,y,S.cfg.hear)}
export function drop(S){const p=me(S);if(held(S)!=='body')return;S.hit=[];S.bodies.push({...p.carry,x:p.x,y:p.y,top:aloft(S,p)});delete p.carry;say(S,bush(S,p.x,p.y)?'You hide the body in the bush.':lit(S,p.x,p.y)?'You put the body down in plain view.':'You leave the body in the dark.');check(S)}
export function carry(S:State,n){for(const b of S.bodies)if(channel(b.x,b.y))b.x=Math.min(7,b.x+n);
  const things:any[]=[...S.units.filter(u=>channel(u.x,u.y)).map(u=>({u,x:u.x,y:u.y})),...Object.entries(S.objs).filter(([k,o])=>o.t!=='gate'&&channel(...(k.split(',').map(Number) as [number,number]))).map(([k,o])=>({o,x:+k.split(',')[0],y:+k.split(',')[1]}))].sort((a,b)=>b.x-a.x);
  for(const t of things)for(let i=0;i<n;i++){const a=t.x+1,v=at(S,a,t.y);
    if(wall(a,t.y)){if(t.u)hurt(S,t.u,1,['is battered against the grate','are battered against the grate'],[t.u.x,t.u.y]);break}
    if(v){if(t.o)hurt(S,v,1,['is rammed by the '+ONAME[t.o.t],'are rammed by the '+ONAME[t.o.t]]);break}
    if(S.objs[K(a,t.y)])break;
    if(t.o){delete S.objs[K(t.x,t.y)];S.objs[K(a,t.y)]=t.o}else t.u.x=a;t.x=a}}
