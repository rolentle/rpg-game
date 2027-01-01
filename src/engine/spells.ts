// The wizard's spells.
import { LOW } from '../data/config';
import { NAME } from '../data/guards';
import { awe, noise } from './alarm';
import { caught, hurt, shove } from './combat';
import { D4, K, aloft, at, door, far, gate, high, me, node, pos, shut, step, wall, wet } from './geometry';
import { hitObj, ignite, quench, slide, spread } from './hazards';
import { say, tell } from './log';
import { chance } from './random';
import { canSee } from './senses';

// ---------- magic. cost is [actions, mana, range]
export const SPELL={fireball:[2,3,6],drench:[1,2,5],wave:[1,2,3]}, mana=S=>me(S).mana??S.cfg.mana;
export function path(S,dx,dy){const p=me(S),t=[];let x=p.x,y=p.y,l:any=aloft(S,p);for(let i=0;i<SPELL.wave[2];i++){const a=x+dx,b=y+dy,n=step(S,x,y,l,a,b);if(n===null||gate(a,b)||(S.objs[K(a,b)]?.t==='bars'))break;t.push([a,b,n]);x=a;y=b;l=n}return t}
export function spellTargets(S,m){const p=me(S),[a,c,n]=SPELL[m];if(S.cls!=='wizard'||S.ap<a||mana(S)<c||p.carry)return[];
  if(m==='wave')return D4.flatMap(([dx,dy])=>path(S,dx,dy)).map(([x,y,l])=>node(x,y,l));
  const t=[];for(let y=p.y-n;y<=p.y+n;y++)for(let x=p.x-n;x<=p.x+n;x++){if(wall(x,y)||gate(x,y)||(x===p.x&&y===p.y)||far(x,y,p.x,p.y)>n+.01)continue;if(canSee(S,x,y))t.push(K(x,y));if(high(S,x,y)&&canSee(S,x,y,1))t.push(node(x,y,1))}return t}
export function cast(S,m,x,y,up){const p=me(S),[a,c]=SPELL[m];S.ap-=a-1;p.mana=mana(S)-c;
  if(m==='fireball'){const zone=spread(S,x,y),lv=!!up;say(S,'A ball of fire bursts'+(door(x,y)?' against the door.':'.'));S.ring=[{c:'#ff7b2e',k:zone.map(([a,b])=>K(a,b))}];
    const who=S.units.filter(u=>aloft(S,u)===lv&&zone.some(([a,b])=>a===u.x&&b===u.y));
    noise(S,x,y,9);
    for(const u of who){if(u===p)hurt(S,u,2,['','are caught in your own fire']);else if(chance(S,caught(S,u),'fireball '+u.id))hurt(S,u,2,['is caught in the blast',''],[x,y]);else{tell(S,u,NAME[u.k]+' throws himself clear of the blast.');if(u.st==='calm'){u.st='search';u.goal=[x,y];u.lost=0;u.hold=0}}if(S.over)return}
    for(const[a,b]of zone){const k=K(a,b);if(wet(S,a,b)||S.soak[k]){S.steam[k]=4;delete S.soak[k];continue}if(S.objs[k]){if(LOW[S.objs[k].t])S.objs[k].out=false;else hitObj(S,a,b,0,0)}ignite(S,a,b,false)}
    if(zone.some(([a,b])=>S.steam[K(a,b)]))say(S,'Steam boils up where it meets the water.');awe(S,x,y);return}
  if(m==='drench'){say(S,'Water crashes down out of nowhere.');S.ring=[{c:'#4fb3e8',k:spread(S,x,y).map(([a,b])=>K(a,b))}];for(const[a,b]of spread(S,x,y))quench(S,a,b);noise(S,x,y,S.cfg.hear);awe(S,x,y);return}
  const dx=Math.sign(x-p.x),dy=Math.sign(y-p.y),line0=path(S,dx,dy);say(S,'A wave rolls away from you.');S.ring=[{c:'#4fb3e8',k:line0.map(([a,b])=>K(a,b))}];
  for(const[a,b]of line0)if(shut(S,a,b)){S.doors[K(a,b)]=true;say(S,'The water slams the door open.')}
  const loose=[...S.bodies.filter(o=>line0.some(([a,b,l])=>a===o.x&&b===o.y&&!!l===!!o.top))],rocks=S.stones.filter(([x,y,l])=>line0.some(([a,b,m])=>a===x&&b===y&&!!m===!!l));
  for(const[a,b]of line0)quench(S,a,b);
  for(const[a,b,l]of[...line0].reverse()){const u=at(S,a,b,l),o=!l&&!u&&S.objs[K(a,b)];if(u){if(chance(S,caught(S,u),'wave '+u.id)){const was=u.st;shove(S,a,b,dx,dy,l);if(u.hp>0&&was!=='alert'&&u.st!=='alert'){u.hold=0;u.st='search';u.goal=pos(S,p);u.lost=0;u.face=[-dx,-dy]}}else tell(S,u,NAME[u.k]+' keeps his feet.')}else if(o&&o.t==='table')shove(S,a,b,dx,dy,l);if(S.over)return}
  for(const o of loose){slide(S,o,dx,dy,3);o.found=0}for(const q of rocks){const o={x:q[0],y:q[1],top:q[2]};slide(S,o,dx,dy,3);q.length=0;q.push(...(o.top?[o.x,o.y,1]:[o.x,o.y]))}
  noise(S,p.x,p.y,S.cfg.hear);awe(S,...(line0[0] as [number,number]))}
