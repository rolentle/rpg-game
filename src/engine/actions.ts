// What the player can do: the legal targets for each action, and doing it.
import { BURN, LOW } from '../data/config';
import { NAME, POST } from '../data/guards';
import { LINK } from '../data/map';
import { check, knock, lure, noise, wake } from './alarm';
import { WEIGHT, effort, held, hurl, pace, range, toss, weigh } from './carrying';
import { arrow, arrows, hurt, loot, odds, shoot, shove, side, stones } from './combat';
import { D4, K, aloft, at, beneath, door, edge, far, gate, high, me, node, overhead, pos, shut, stairs, step, touch, un, wall } from './geometry';
import { hitObj } from './hazards';
import { say } from './log';
import { loud, reach, wade, walk } from './movement';
import { chance } from './random';
import { clear, hearing, remember, ripple } from './senses';
import { SPELL, cast, spellTargets } from './spells';

export function whistle(S){if(S.over||S.ap<1)return false;S.blatant=0;const p=me(S);S.hit=[];S.ap--;S.ring=[ripple(S,hearing(S,p.x,p.y,S.cfg.whistle),'#35c4b5')];say(S,'You whistle.');lure(S,p.x,p.y,S.cfg.whistle,aloft(S,p));check(S);return true}
export function targets(S,mode){const p=me(S);if(S.over||S.ap<1)return[];
  if(SPELL[mode])return spellTargets(S,mode);
  if(mode==='knock')return aloft(S,p)||p.carry?[]:D4.map(([dx,dy])=>[p.x+dx,p.y+dy]).filter(([x,y])=>shut(S,x,y)).map(a=>K(...(a as [number,number])));
  if(mode==='door')return aloft(S,p)?[]:D4.map(([dx,dy])=>[p.x+dx,p.y+dy]).filter(([x,y])=>{const o=S.objs[K(x,y)];return door(x,y)&&S.doors[K(x,y)]!=='gone'&&!at(S,x,y)&&(!o||o.t==='bars'&&p.y<y)}).map(a=>K(...(a as [number,number])));
  if(mode==='carry')return p.carry?[]:[...new Set([...S.bodies.filter(b=>b.x===p.x&&b.y===p.y?!!b.top===aloft(S,p):touch(S,p.x,p.y,aloft(S,p),b.x,b.y,b.top)).map(b=>node(b.x,b.y,b.top)),
    ...(aloft(S,p)?[]:D4.map(([dx,dy])=>[p.x+dx,p.y+dy]).filter(([x,y])=>WEIGHT[S.objs[K(x,y)]?.t]&&!at(S,x,y)&&step(S,p.x,p.y,0,x,y)===0).map(a=>K(...(a as [number,number]))))])];
  // furniture is set down beside you, bodies at your feet
  if(mode==='place')return !p.carry||held(S)==='body'||aloft(S,p)?[]:D4.map(([dx,dy])=>[p.x+dx,p.y+dy]).filter(([x,y])=>step(S,p.x,p.y,0,x,y)===0&&!gate(x,y)&&!shut(S,x,y)&&!LINK[K(x,y)]&&!S.objs[K(x,y)]&&!at(S,x,y)&&!stairs(x,y)).map(a=>K(...(a as [number,number])));
  if(mode==='wear')return S.ap<2||p.carry?[]:[...new Set(S.bodies.filter(b=>!b.bare&&b.k!=='lord'&&(b.x===p.x&&b.y===p.y?!!b.top===aloft(S,p):touch(S,p.x,p.y,aloft(S,p),b.x,b.y,b.top))).map(b=>node(b.x,b.y,b.top)))];
  if(mode==='poison')return!S.vial||p.carry||aloft(S,p)?[]:D4.map(([a,b])=>K(p.x+a,p.y+b)).filter(k=>S.objs[k]?.t==='wine'&&!S.objs[k].dry);
  if(p.carry&&mode!=='move'&&mode!=='throw')return[];
  if(mode==='shoot'){if(S.cls==='wizard'||S.ap<2||arrows(S)<1)return[];const ok=(x,y,up)=>{if(far(x,y,p.x,p.y)>S.cfg.bow+.01)return false;const z=arrow(S,p,x,y,up).at(-1);return z&&z[0]===x&&z[1]===y};
    return[...S.units.filter(u=>u!==p&&!(aloft(S,u)&&beneath(S,p))&&!(aloft(S,p)&&beneath(S,u))).map(u=>pos(S,u)),...Object.keys(S.objs).filter(k=>!S.objs[k].out).map(k=>k.split(',').map(Number)).filter(([x,y])=>!at(S,x,y)&&!(aloft(S,p)&&high(S,x,y)))].filter(a=>ok(...(a as [number,number,number]))).map(a=>node(...(a as [number,number,number])))}
  if(mode==='throw'){const t=[],it=held(S)||'stone',far0=range(S,it),body=it==='body'||it==='stone';if((!p.carry&&stones(S)<1)||S.ap<effort(it))return t;for(let y=p.y-7;y<=p.y+7;y++)for(let x=p.x-7;x<=p.x+7;x++)if(!wall(x,y)&&!gate(x,y)&&!shut(S,x,y)&&(x!==p.x||y!==p.y)&&far(x,y,p.x,p.y)<=far0+.01&&clear(S,p.x,p.y,x,y,'lob')){if(!(aloft(S,p)&&high(S,x,y)))t.push(K(x,y));if(high(S,x,y)&&!beneath(S,p)&&body&&(weigh(it)<3||aloft(S,p)))t.push(node(x,y,1))}return t}
  if(mode==='move'){const t=Object.entries(reach(S,p,pace(S)<2&&S.ap>1?2:pace(S))).filter(([k,c])=>c&&(c<=pace(S)||wade(S,k))).map(e=>e[0]),f=p.y+edge(p.x,p.y),b=K(p.x,f); // from a ledge you can also hop off the open edge
    if(aloft(S,p)&&!t.includes(b)&&!wall(p.x,f)&&!high(S,p.x,f)&&!S.objs[b]&&!at(S,p.x,f))t.push(b);return t}
  const t=[],A=aloft(S,p);for(const[dx,dy]of D4){const x=p.x+dx,y=p.y+dy,o=S.objs[K(x,y)];
    for(const l of[0,1])if(at(S,x,y,l)&&touch(S,p.x,p.y,A,x,y,l)&&(mode==='strike'||A===!!l||stairs(x,y)||stairs(p.x,p.y)))t.push(node(x,y,l));
    if(o&&!A&&!at(S,x,y)&&step(S,p.x,p.y,0,x,y)===0&&(mode==='strike'||o.t==='table'||LOW[o.t]))t.push(K(x,y))}
  return t}
export function raise(S){if(S.over||S.ap<1||S.parry||me(S).carry)return false;S.hit=[];S.ap--;S.parry=1;say(S,'You raise your guard.');return true}
export function act(S,mode,k){const ok=act1(S,mode,k);if(ok)remember(S);return ok}
export function act1(S,mode,k){if(!targets(S,mode).includes(k))return false;const p=me(S),[x,y,up]=un(k);S.hit=[];S.ap--;S.blatant=SPELL[mode]||['strike','shove','shoot','wear','poison'].includes(mode)||mode==='throw'&&p.carry?1:0;
  if(mode==='wear'){const b=S.bodies.find(b=>!b.bare&&b.k!=='lord'&&b.x===x&&b.y===y&&!!b.top===!!up);S.ap--;b.bare=1;b.found=0;p.garb={id:b.id,k:b.k};for(const u of S.units)u.doubt=0;say(S,'You put on his uniform. It has the badge of the '+POST(b.id)+' men on it.');check(S);return true}
  if(mode==='poison'){S.vial=0;S.objs[k].bad=1;say(S,'You empty your vial into the warlord\'s jug.');check(S);return true}
  if(SPELL[mode]){cast(S,mode,x,y,up);check(S);return true}
  if(mode==='knock'){S.ring=[ripple(S,hearing(S,x,y,9),'#35c4b5')];say(S,'You knock on the door.');knock(S,x,y);check(S);return true}
  if(mode==='door'){const o=S.objs[k];if(o){delete S.objs[k];S.doors[k]=true;say(S,'You lift the bar and open the great door.')}else{S.doors[k]=!S.doors[k];say(S,S.doors[k]?'You ease the door open.':'You pull the door shut.')}check(S);return true}
  if(mode==='move'){const clack=loud(S,k);S.moved+=Math.max(1,Math.abs(x-p.x)+Math.abs(y-p.y)>9?1:Math.abs(x-p.x)+Math.abs(y-p.y));if(wade(S,k))S.ap--;if(!up&&k!==K(p.x,p.y+edge(p.x,p.y))||!aloft(S,p)){reach(S,p,2);walk(S,(reach as any).prev,k)}const hop=aloft(S,p)&&!up&&x===p.x&&y===p.y+edge(p.x,p.y);p.x=x;p.y=y;p.up=up;if(hop){say(S,'You hop down. The landing is loud.');noise(S,x,y,S.cfg.hear)}else if(clack){S.ring=[ripple(S,hearing(S,x,y,3),'#fbeedd')];noise(S,x,y,3)}if(gate(x,y)){S.over=S.killed?'won':'out';return true}const got=S.stones.filter(([a,b,l])=>a===x&&b===y&&!!l===!!up).length;if(got){p.stones=stones(S)+got;S.stones=S.stones.filter(([a,b,l])=>a!==x||b!==y||!!l!==!!up);say(S,'You pick up '+(got>1?got+' stones.':'a stone.'))}loot(S);if(S.fire[K(x,y)])hurt(S,p,1,BURN);check(S);return true}
  if(mode==='shoot'){shoot(S,x,y,up);loot(S);check(S);return true}
  if(mode==='throw'){p.carry?hurl(S,x,y,up):toss(S,x,y,up);check(S);return true}
  if(mode==='place'){const c=p.carry;delete p.carry;S.objs[K(x,y)]=c;say(S,'You set the '+c.t+' down.');check(S);return true}
  if(mode==='carry'&&!up&&WEIGHT[S.objs[k]?.t]&&!S.bodies.some(b=>b.x===x&&b.y===y&&!b.top)){p.carry=S.objs[k];delete S.objs[k];say(S,p.carry.t==='torch'?'You take the torch.'+(p.carry.out?'':' It lights you up.'):'You heave the table onto your shoulders.');check(S);return true}
  if(mode==='carry'){const b=S.bodies.find(b=>b.x===x&&b.y===y&&!!b.top===!!up);S.bodies=S.bodies.filter(c=>c!==b);p.carry=b;say(S,'You lift the body. You can only go one tile at a time.');return true}
  const dx=x-p.x,dy=y-p.y;const u=up?overhead(S,x,y):at(S,x,y),quiet=mode==='strike'&&(u?u.st!=='alert':S.objs[k].t==='torch');
  if(u&&!chance(S,odds(S,mode,u),mode+' '+u.id)){const was=u.st;S.hit=[];say(S,mode==='shove'?NAME[u.k]+' holds his ground.':was!=='alert'?'He turns at the last moment, and your blade misses.':side(S,u)==='front'?NAME[u.k]+' parries.':NAME[u.k]+' slips aside.');if(was!=='alert')wake(S,u);noise(S,x,y,S.cfg.hear);check(S);return true}
  if(mode==='shove')shove(S,x,y,dx,dy,up);
  else if(u)hurt(S,u,S.cls==='wizard'?1:quiet?3:side(S,u)==='front'?1:2,[S.cls==='wizard'?'is cracked with your staff':quiet?'never sees it coming':'is cut','']);else hitObj(S,x,y,dx,dy);
  if(!quiet)noise(S,x,y,S.cfg.hear);loot(S);check(S);return true}
