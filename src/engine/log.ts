// The message log. Lines that start with \u0001 are for the debug log only.
import { K, me } from './geometry';
import { hearing, known } from './senses';

// Only report what you could have noticed. The rest goes in the log marked as hidden, for debugging.
export function tell(S,u,m,heard?){if(known(S,u))say(S,m);else{say(S,'\u0001'+m);if(heard&&K(u.x,u.y)in hearing(S,me(S).x,me(S).y,9))say(S,heard)}}
export const say=(S,m)=>{S.log.push(m);if(m[0]!=='\u0001')S.said=(S.said||0)+1;if(S.log.length>300)S.log.shift()};
