// Fire, water, steam, falling things and breakable objects.
import { BURN, BURN_FOR, LOW } from '../data/config';
import { ONAME } from '../data/guards';
import { MAP } from '../data/map';
import { douse, noise } from './alarm';
import { carry } from './carrying';
import { hurt } from './combat';
import { D4, K, at, bush, channel, door, edge, gate, mat, out, overhead, shut, step, under, wall, wet } from './geometry';
import { say, tell } from './log';

export function ignite(S,x,y,harm,fuel?){if(wall(x,y)||gate(x,y)||wet(S,x,y)||S.soak[K(x,y)])return;const b=BURN_FOR[mat(x,y)],k0=K(x,y),feed=fuel||bush(S,x,y)||door(x,y)||S.objs[k0]&&!LOW[S.objs[k0].t]||S.bodies.some(b=>b.x===x&&b.y===y);if((!b||S.char[k0])&&!feed)return;if(door(x,y))S.doors[K(x,y)]='gone';S.fire[k0]=b&&!S.char[k0]?Math.max(b[0],feed?2:0):2;if(bush(S,x,y))(S.burnt??={})[K(x,y)]=1;if(harm)for(const u of[at(S,x,y),overhead(S,x,y)])if(u)hurt(S,u,1,BURN)}
export function tip(S,x,y,dx,dy){const cold=S.objs[K(x,y)]?.out;delete S.objs[K(x,y)];if(cold)return say(S,'The cold brazier clatters over.');say(S,'The brazier tips over and spills fire.');for(let i=0;i<3;i++){const a=x+dx*i,b=y+dy*i;if(wall(a,b))break;ignite(S,a,b,true,i<2)}}
export function collapse(S,px,py){if(S.fallen[py])return;const spots=new Set<string>();[...MAP[py]].forEach((c,x)=>{if(c==='='){spots.add(K(x,py));spots.add(K(x,py+edge(x,py)))}});
  S.fallen[py]=1;say(S,'The post snaps and the '+(out(px,py)?'wall walk':'gallery')+' comes down!');noise(S,px,py,14);
  for(const k of spots){const[x,y]=k.split(',').map(Number);S.rubble[k]=1;S.hit.push(k);if(S.objs[k]&&S.objs[k].t!=='brazier')delete S.objs[k];for(const b of S.bodies)if(b.x===x&&b.y===y)b.top=false;for(const u of S.units.filter(u=>u.x===x&&u.y===y))hurt(S,u,2,['is crushed','are crushed'],[px,py])}
  S.stones=S.stones.map(([a,b,l])=>b===py?[a,b]:l?[a,b,l]:[a,b]);for(const u of S.units)if(u.up&&u.y===py){u.up=0;if(S.units.some(v=>v!==u&&v.x===u.x&&v.y===u.y))[u.x,u.y]=open(S,u.x,u.y)}}
export function chandelier(S){S.hung=false;say(S,'The chain runs loose and the chandelier crashes down!');noise(S,12,4,14);
  for(let y=3;y<6;y++)for(let x=11;x<14;x++){const k=K(x,y);S.hit.push(k);S.rubble[k]=1;delete S.objs[k];const u=at(S,x,y);if(u)hurt(S,u,3,['is crushed','are crushed'],[9,1])}
  for(let y=3;y<6;y++)ignite(S,12,y,true,true);ignite(S,11,4,true,true);ignite(S,13,4,true,true)}
// Nearest open tile, for anyone coming through a door
export function open(S,x,y){const q=[[x,y]],seen={};while(q.length){const[a,b]=q.shift(),k=K(a,b);if(seen[k])continue;seen[k]=1;if(wall(a,b)||gate(a,b)||shut(S,a,b))continue;if(!S.objs[k]&&!at(S,a,b))return[a,b];for(const[c,d]of D4)q.push([a+c,b+d])}return[x,y]}
export function flood(S){S.flow=true;say(S,'The gate bursts and the river roars through!');noise(S,1,26,14);
  for(const k of Object.keys(S.fire))if(channel(...(k.split(',').map(Number) as [number,number])))delete S.fire[k];
  for(const u of S.units.filter(u=>channel(u.x,u.y)))hurt(S,u,1,['is swept away','are swept away'],[1,26]);carry(S,9)}
export function hitObj(S,x,y,dx,dy){const k=K(x,y),o=S.objs[k];if(!o)return;S.hit.push(k);
  if(o.t==='brazier')return tip(S,x,y,dx,dy);
  if(o.t==='torch'){if(!o.out){say(S,'The torch goes out.');douse(S,x,y,'out')}else{delete S.objs[k];say(S,'The torch post falls over.')}return}
  if(--o.hp<=0){delete S.objs[k];o.t==='beam'?collapse(S,x,y):o.t==='gate'?flood(S):o.t==='winch'?chandelier(S):o.t==='bars'?(S.doors[k]='gone',say(S,'The great door bursts open.')):say(S,'The '+ONAME[o.t]+' breaks apart.')}else say(S,'The '+ONAME[o.t]+' cracks.')}
export const slick=(S,x,y)=>!!S.soak[K(x,y)]&&['wood','stone'].includes(mat(x,y));
// Slow ground counts as two tiles: brush, mud, river or riverbed, wreckage, or a body in the way. Same for everyone.
export const slow=(S,x,y,up?)=>S.bodies.some(b=>b.x===x&&b.y===y&&!!b.top===!!up)||!up&&(bush(S,x,y)||MAP[y]?.[x]==='m'||channel(x,y)||!!S.rubble[K(x,y)]||(out(x,y)&&!!S.soak[K(x,y)]));
export const blast=(x,y)=>[-1,0,1].flatMap(j=>[-1,0,1].map(i=>[x+i,y+j])).filter(([a,b])=>!wall(a,b)&&!gate(a,b)&&(under(b)===under(y)));
// A wall or a shut door shelters whoever is behind it
export const spread=(S,x,y)=>blast(x,y).filter(([a,b])=>(a===x&&b===y)||((a===x||b===y)?true:!(wall(a,y)&&wall(x,b))));
// Put out whatever burns here and leave the ground soaked
export function quench(S,x,y){const k=K(x,y),o=S.objs[k];if(wall(x,y))return;if(S.fire[k]){delete S.fire[k];S.steam[k]=3}if(o&&LOW[o.t]&&!o.out){if(o.t==='torch')douse(S,x,y,'out');else{douse(S,x,y,'out');S.steam[k]=2}say(S,'The '+o.t+' hisses out.')}
  for(const u of[at(S,x,y),overhead(S,x,y)])if(u&&(u.torch||u.carry?.t==='torch'&&!u.carry.out)){if(u.torch)u.torch=false;else u.carry.out=true;tell(S,u,u.k==='you'?'Your torch goes out.':'His torch goes out.')}
  if(!wet(S,x,y))S.soak[k]=7}
// Push something loose along the floor until it meets an obstacle. It can go over the edge of a ledge.
export function slide(S,o,dx,dy,n){let l=o.top?1:0;for(let i=0;i<n;i++){const a=o.x+dx,b=o.y+dy;let t=step(S,o.x,o.y,l,a,b);if(wall(a,b)||gate(a,b)||shut(S,a,b))break;if(t===null){if(!l)break;t=0}if(!t&&S.objs[K(a,b)])break;o.x=a;o.y=b;l=t}o.top=!!l}
