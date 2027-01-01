// Randomness from the seed and the state, never from the clock or Math.random.
import { say } from './log';

// ---------- luck. A roll depends only on the situation, so undoing and repeating an action gives the same result.
export function hash(t){let h=2166136261;for(const c of String(t)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>16;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return(h>>>0)/4294967296}
export function chance(S,o,key){const n=S.tries[key]=(S.tries[key]||0)+1,x=hash([S.seed,S.turn,key,n].join('|'));say(S,'\u0001'+key+': needed under '+Math.round(o.p*100)+', rolled '+Math.round(x*100)+(o.why.length?' ('+o.why.join(', ')+')':''));return x<o.p}
export const fix=(p,why)=>({p:Math.max(.05,Math.min(.97,p)),why});
