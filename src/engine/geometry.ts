// The grid: walls, doors, levels, who is where, and how to step and touch.
import { MAP } from '../data/map';

export const out=(x,y)=>y>8&&y<18, under=y=>y>19, useMap=()=>{};
export const area=(x,y)=>under(y)?'The river sluice':y>8?'The yard':y===8?'A doorway':x<8?'The guardhouse':x>8?'The great hall':'A doorway';
// What the ground is made of decides how it takes fire: [turns it burns, chance per turn to catch from a neighbor]
export const mat=(x,y)=>{const c=MAP[y]?.[x];return c==='='||c==='s'?'wood':c==='~'?'silt':c==='m'?'mud':c==='v'?'stone':under(y)||y<9&&x<8?'wood':y<9?x===12?'cloth':'stone':'grass'};
export const kindAt=(x,y)=>under(y)?1:y>8?2:x<8?0:3;
export const bush=(S,x,y)=>MAP[y]?.[x]==='b'&&!S.burnt?.[x+','+y];
export const channel=(x,y)=>MAP[y]?.[x]==='~',wet=(S,x,y)=>!!S.flow&&channel(x,y);
export const K=(x,y)=>x+','+y, D4=[[1,0],[-1,0],[0,1],[0,-1]], clone=o=>JSON.parse(JSON.stringify(o));
export const wall=(x,y)=>(MAP[y]?.[x]??'#')==='#', door=(x,y)=>MAP[y]?.[x]==='D', gate=(x,y)=>MAP[y]?.[x]==='G';
export const shut=(S,x,y)=>door(x,y)&&!S.doors[K(x,y)]; // doors: true is open, 'gone' is broken or burnt
export const high=(S,x,y)=>MAP[y]?.[x]==='='&&!S.fallen[y];
// Two levels: the ground, and ledges on posts. A unit with up set is on the ledge; stairs are the only walkable link.
export const stairs=(x,y)=>MAP[y]?.[x]==='s', aloft=(S,u)=>!!u.up&&high(S,u.x,u.y), beneath=(S,u)=>high(S,u.x,u.y)&&!aloft(S,u);
export const at=(S,x,y,up?)=>S.units.find(u=>u.x===x&&u.y===y&&aloft(S,u)===!!up), overhead=(S,x,y)=>at(S,x,y,1);
export const node=(x,y,up)=>K(x,y)+(up?',up':''), un=(k):[number,number,number]=>{const[x,y,l]=String(k).split(',');return[+x,+y,l?1:0]};
export const where=(S,u)=>node(u.x,u.y,aloft(S,u)), pos=(S,u)=>aloft(S,u)?[u.x,u.y,1]:[u.x,u.y];
// The level you arrive on when stepping to (a,b), or null if you cannot
export function step(S,x,y,up,a,b){if(wall(a,b))return null;if(up)return high(S,a,b)?1:stairs(a,b)&&b===y?0:null;
  if(b===y&&stairs(x,y)&&high(S,a,b))return 1;if(b===y&&stairs(a,b)&&high(S,x,y))return null;return 0}
// Ledges back onto an outer wall. This is the way their open edge faces: 1 down the map, -1 up it.
export const edge=(x,y)=>wall(x,y-1)?1:-1;
// Can someone at a reach someone at b with a blade? Only on the same level, or between a ledge and the top of its stairs.
export function touch(S,ax,ay,au,bx,by,bu){if(Math.abs(ax-bx)+Math.abs(ay-by)!==1)return false;if(!!au===!!bu)return step(S,ax,ay,au,bx,by)===(au?1:0);return ay===by&&(au?stairs(bx,by):stairs(ax,ay))}
export const me=S=>S.units.find(u=>u.k==='you');
export const far=(a,b,x,y)=>Math.hypot(a-x,b-y);
