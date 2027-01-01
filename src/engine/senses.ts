// Sound, sight and light: what can be heard or seen, and what the player remembers.
import { LOW } from '../data/config';
import { LINK, MAP } from '../data/map';
import { K, aloft, beneath, bush, door, far, high, me, node, out, shut, under, wall, where } from './geometry';
import type { State } from './types';

// How far sound has to travel from a tile. Walls stop it, so it goes round by the doorways, and a shut door costs it two tiles.
export function hearing(S,x,y,n,block?){const d={[K(x,y)]:0},q=[[x,y]];
  while(q.length){const[a,b]=q.shift(),c=d[K(a,b)];
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){if(!i&&!j)continue;const X=a+i,Y=b+j;if(wall(X,Y)||K(X,Y)===block||(i&&j&&(wall(X,b)||wall(a,Y)||door(X,Y)||door(a,b))))continue;const e=c+(i&&j?1.42:1)+(shut(S,X,Y)?2:0),k=K(X,Y);if(e<=n+.01&&!(d[k]<=e)){d[k]=e;q.push([X,Y])}}
    const l=LINK[K(a,b)];if(l&&c+2<=n&&!(d[l]<=c+2)){d[l]=c+2;q.push(l.split(',').map(Number))}}
  return d}
export const ripple=(S,h,c)=>({c,k:Object.keys(h)});
// What you can see. If a guard could see you, you can see him.
export function canSee(S,x,y,up?){const p=me(S),A=aloft(S,p),above=up||A;if(p.x===x&&p.y===y)return!!up===A;if(under(p.y)!==under(y)||(up&&beneath(S,p))||(A&&!up&&high(S,x,y))||(far(x,y,p.x,p.y)>1.5&&(S.steam[K(x,y)]||S.steam[K(p.x,p.y)])))return false;
  return clear(S,p.x,p.y,x,y,above)||clear(S,x,y,p.x,p.y,above)}
export const known=(S,u)=>u.k==='you'||canSee(S,u.x,u.y,aloft(S,u));
// Remember where guards were last seen, or heard walking about nearby
export function remember(S,before?){const p=me(S),ears=before?hearing(S,p.x,p.y,5):{};
  for(const u of S.units){if(u===p)continue;if(known(S,u))S.memo[u.id]={k:u.k,x:u.x,y:u.y,up:aloft(S,u)?1:0,t:S.turn};else if(before&&before[u.id]&&before[u.id]!==where(S,u)&&K(u.x,u.y)in ears)S.memo[u.id]={k:u.k,x:u.x,y:u.y,up:aloft(S,u)?1:0,t:S.turn,heard:1}}
  for(const id in S.memo){const m=S.memo[id],u=S.units.find(u=>u.id==id);if(!u||(!known(S,u)&&canSee(S,m.x,m.y,m.up)))delete S.memo[id]}}
// When the line runs exactly between two tiles, either one blocks it. That keeps sight the same in every direction.
export function clear(S,ax,ay,bx,by,above?){const dx=bx-ax,dy=by-ay,n=Math.max(Math.abs(dx),Math.abs(dy)),both=v=>{const f=Math.floor(v);return Math.abs(v-f-.5)<1e-6?[f,f+1]:[Math.round(v)]};
  for(let i=1;i<n;i++)for(const a of both(ax+dx*i/n))for(const b of both(ay+dy*i/n)){const o=S.objs[K(a,b)];if(wall(a,b)||shut(S,a,b)||S.steam[K(a,b)]||(o&&!LOW[o.t]&&!(above&&o.t==='beam')&&!(above==='lob'&&o.t==='table')))return false}return true}
// Light only matters outside. Every source is [x, y, radius].
export function lights(S:State){const L=S.hung?[[12,4,S.cfg.light]]:[];for(const[k,o]of Object.entries(S.objs))if(LOW[o.t]&&!o.out)L.push([...k.split(',').map(Number),S.cfg.light]);
  for(const k in S.fire)L.push([...k.split(',').map(Number),2]);for(const u of S.units)if(u.torch||u.carry?.t==='torch'&&!u.carry.out)L.push([u.x,u.y,Math.max(1,S.cfg.light-1)]);return L}
export const clock=S=>(S.turn-1)/S.cfg.phase+S.cfg.start,phase=S=>Math.floor(clock(S)+1e-9)%4;
export const dark=(S,x,y)=>under(y)?S.cfg.night:out(x,y)?[S.cfg.night,S.cfg.night+1,99,S.cfg.night+1][phase(S)]:S.cfg.night+[0,1,2,1][phase(S)]; // indoors, daylight only creeps in; // how far guards see into unlit ground
export const lit=(S,x,y,up?)=>high(S,x,y)&&!up?lights(S).some(([a,b])=>far(a,b,x,y)<1.6):out(x,y)&&phase(S)===2||lights(S).some(([a,b,n])=>far(a,b,x,y)<=n+.01&&clear(S,a,b,x,y));
export function sees(S,u,x,y,up?){const above=aloft(S,u);if(high(S,x,y)&&!up&&above||up&&beneath(S,u))return false;const shade=!up&&high(S,x,y);
  const dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy);if(!d||d>(u.k==='archer'?S.cfg.asight:S.cfg.sight)+(out(x,y)&&phase(S)===2?2:0)+.01)return false; // daylight carries two tiles further
  if(d>1.5&&(bush(S,x,y)||S.steam[K(x,y)]||S.steam[K(u.x,u.y)]))return false;
  if(u.st!=='alert'){const c=(dx*u.face[0]+dy*u.face[1])/d/(Math.hypot(...u.face)||1);if(Math.acos(Math.max(-1,Math.min(1,c)))*360/Math.PI>S.cfg.cone+(u.mood==='uneasy'||u.wary>1?40:0)+.01)return false}
  return clear(S,u.x,u.y,x,y,up||above)&&(d<=(shade?S.cfg.night:dark(S,x,y))+.01||lit(S,x,y,up))}
export function watched(S,u){const t=[],n=11;for(let y=Math.max(1,u.y-n);y<Math.min(MAP.length-1,u.y+n);y++)for(let x=Math.max(1,u.x-n);x<Math.min(16,u.x+n);x++)if(!wall(x,y)){if(sees(S,u,x,y))t.push(K(x,y));if(high(S,x,y)&&sees(S,u,x,y,1))t.push(node(x,y,1))}return t}
