// Walking: the tiles a unit can reach, doors on the way, and how loud it is.
import { LINK } from '../data/map';
import { pace } from './carrying';
import { D4, K, at, gate, mat, me, node, shut, step, un, where } from './geometry';
import { slow } from './hazards';

export function reach(S,u,n,avoid?){const o=where(S,u),seen={[o]:0},q=[o],prev={};
  const go=(k,a,b,l,c)=>{const t=node(a,b,l);if(c>n||seen[t]<=c||(!l&&S.objs[K(a,b)])||at(S,a,b,l)||(gate(a,b)&&u.k!=='you')||(avoid&&S.fire[K(a,b)]))return;seen[t]=c;prev[t]=k;q.push(t)};
  while(q.length){const k=q.shift(),[x,y,up]=un(k),d=seen[k];if(d>=n)continue;
    for(const[dx,dy]of D4){const a=x+dx,b=y+dy,l=step(S,x,y,up,a,b);if(l!==null)go(k,a,b,l,d+(slow(S,a,b,l)||shut(S,a,b)?2:1))}
    if(!up&&LINK[k]){const[a,b]=un(LINK[k]);go(k,a,b,0,d+1)}}
  (reach as any).prev=prev;return seen}
// Walking through a shut door opens it
export function walk(S,prev,k){while(k!==undefined){const[x,y]=un(k);if(shut(S,x,y))S.doors[K(x,y)]=true;k=prev[k]}}
export const wade=(S,k)=>{const p=me(S),[x,y,up]=un(k);return pace(S)<2&&slow(S,x,y,up)&&Math.abs(x-p.x)+Math.abs(y-p.y)===1};
// Hurrying over a hard floor is heard three tiles off. Single steps are silent, and so is soft ground. In uniform, footsteps mean nothing.
export const loud=(S,k)=>{const p=me(S),[x,y,up]=un(k);return!p.garb&&(up||['wood','stone'].includes(mat(x,y)))&&(reach(S,p,2)[k]??0)>1};
