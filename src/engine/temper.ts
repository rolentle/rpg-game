// Temperament: how each kind of guard reacts, and what the player can learn by watching.
import { NAME, REACT } from '../data/guards';
import { say, tell } from './log';
import { known } from './senses';

export const NATURE={brave:'the brave sort. He gets angry, not scared',nervous:'the nervous sort. He scares easily',lazy:'lazy. He does as little as he can',loyal:'loyal. He calls for his friends and stands by them'},patience=u=>(u.mood==='angry'?4:2)+(u.temper==='lazy'?-1:u.temper==='nervous'?1:0);
export function learn(S,u){if(u.learned||!known(S,u))return;u.learned=1;if(u.k!=='lord')say(S,'\u0001'+u.id+' is '+NATURE[u.temper]+'.')}
export function react(S,u,ev){const m=REACT[u.temper][ev],rank={'':0,uneasy:1,angry:2,afraid:2};if(ev!=='noise')learn(S,u);if(!m||rank[m]<rank[u.mood]||m===u.mood)return;u.mood=m;u.moodT=0;tell(S,u,NAME[u.k]+({uneasy:' glances about and grips his weapon.',angry:' goes red and bares his teeth.',afraid:' goes pale and starts to shake.'}[m]))}
