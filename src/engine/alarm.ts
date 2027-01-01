// How guards notice, doubt, are lured by noise and pass the word.
import { NAME, POST } from '../data/guards';
import { held } from './carrying';
import { K, aloft, beneath, far, me, pos, un } from './geometry';
import { say, tell } from './log';
import { hearing, known, lit, sees } from './senses';
import { learn, react } from './temper';

export const shrugs=(S,u)=>{if(u.temper!=='lazy'||u.shrug||u.st!=='calm')return false;u.shrug=1;tell(S,u,NAME[u.k]+' glances up, then goes back to what he was doing.');learn(S,u);return true};
export function douse(S,x,y,how?){const o=S.objs[K(x,y)],saw=S.units.filter(u=>u.k!=='you'&&u.st==='calm'&&sees(S,u,x,y));if(how==='out')o.out=true;else delete S.objs[K(x,y)];
  for(const u of saw){u.st='search';u.goal=[x,y];u.lost=0;u.face=[x-u.x,y-u.y];tell(S,u,NAME[u.k]+' turns toward the dead light.');u.job='light'}}
export function wake(S,u){const p=me(S);if(p.garb)u.wise=p.garb.id;u.talk=0;u.wary=Math.max(1,u.wary||0);u.hold=0;u.st='alert';u.goal=pos(S,p);if(p.x!==u.x||p.y!==u.y)u.face=[p.x-u.x,p.y-u.y];u.lost=0;react(S,u,'spot');u.cry=u.mood==='angry'&&u.temper!=='loyal'&&u.k!=='lord'?0:1;S.seen=1}
// A uniform fools anyone who has no reason to doubt it. Wise men know that particular uniform is stolen.
export const fooled=(S,u)=>{const p=me(S);return!!p.garb&&u.st!=='alert'&&u.wise!==p.garb.id&&!S.blatant&&held(S)!=='body'};
// How close you can get before he starts looking at your face
export const reachOfDoubt=(S,u)=>{const p=me(S);return(u.k==='lord'?4:POST(u.id)===POST(p.garb.id)?3.2:1.6)+(u.st==='search'||u.wary>1?1:0)-(lit(S,p.x,p.y,aloft(S,p))?0:1)};
export function doubt(S){const p=me(S);for(const u of S.units){if(u===p)continue;const d=far(u.x,u.y,p.x,p.y);
  if(!p.garb||!fooled(S,u)||!sees(S,u,p.x,p.y,aloft(S,p))||d>Math.max(1,reachOfDoubt(S,u))+.01){u.doubt=Math.max(0,(u.doubt||0)-1);continue}
  u.doubt=(u.doubt||0)+(d<1.6&&POST(u.id)===POST(p.garb.id)?2:1);u.face=[p.x-u.x,p.y-u.y];if(u.doubt>2){u.doubt=0;wake(S,u);say(S,NAME[u.k]+' shouts: "That is not one of ours!"')}else tell(S,u,NAME[u.k]+(u.doubt>1?' frowns and steps closer to see your face.':' looks you up and down.'))}}
export function check(S){if(S.over)return;const p=me(S);for(const u of S.units)if(u!==p&&sees(S,u,p.x,p.y,aloft(S,p))&&!fooled(S,u)){if(u.st!=='alert'){wake(S,u);say(S,NAME[u.k]+' looks right at you and cries out!')}else u.goal=pos(S,p)}
  // Fire they did not expect. Who fights it, who shouts and who runs depends on the man.
  const F=Object.keys(S.fire);if(F.length)for(const u of S.units){if(u===p||u.st==='alert'||u.job==='fire'||u.cry||(u.fireT&&S.turn-u.fireT<4))continue;const k=F.find(k=>{const[x,y]=un(k);return sees(S,u,x,y)||far(u.x,u.y,x,y)<1.6&&!beneath(S,u)});if(!k)continue;
    const[x,y]=un(k);u.fireT=S.turn;u.hold=0;u.st='search';u.goal=[x,y];u.lost=0;u.trek=0;if(u.x!==x||u.y!==y)u.face=[x-u.x,y-u.y];tell(S,u,NAME[u.k]+' turns and points at the fire!');react(S,u,'fire');
    if(u.k==='archer'||u.temper==='lazy'){u.hold=1;u.cry=1}else if(u.temper==='nervous')u.cry=1;else{u.job='fire';if(u.temper==='loyal')u.cry=1}}
  // Guards react to a body only when they can actually see it. Shadows and bushes hide one just as they hide you.
  for(const b of S.bodies)if(!b.found)for(const u of S.units){if(u===p||!(sees(S,u,b.x,b.y,b.top)||(u.x===b.x&&u.y===b.y&&!!b.top===aloft(S,u))))continue;b.found=1;if(u.k==='sword'&&(b.bare||!b.acc))u.news=1;if(b.bare)u.wise=b.id;if(!b.acc||b.bare)u.wary=Math.min(3,(u.wary||0)+(u.wary?1:2));if(u.st==='alert')break;
    u.hold=0;u.st='search';u.goal=b.top?[b.x,b.y,1]:[b.x,b.y];u.lost=b.acc&&!b.bare?1:-3;u.cry=1;u.talk=0;if(u.x!==b.x||u.y!==b.y)u.face=[b.x-u.x,b.y-u.y];tell(S,u,NAME[u.k]+(b.bare?' stops dead. The man on the ground has been stripped of his uniform.':b.acc?' finds a body and shakes his head. "What a way to go."':' stops dead at a body.'));react(S,u,'body');break}}
// A lure: the nearest swordsman walks over, everyone else who hears it only turns to look.
export function lure(S,x,y,n,up,from?){const d=hearing(S,...((from||[x,y]) as [number,number]),n),D=u=>d[K(u.x,u.y)],h=S.units.filter(u=>u.k!=='you'&&u.st!=='alert'&&!u.cry&&D(u)!==undefined&&!shrugs(S,u));
  const go=h.filter(u=>u.k==='sword').sort((a,b)=>D(a)-D(b))[0]||h.find(u=>u.k==='lord');
  for(const u of h){react(S,u,'noise');u.st='search';u.goal=up?[x,y,1]:[x,y];u.lost=0;u.hold=u!==go;if(u.x!==x||u.y!==y)u.face=[x-u.x,y-u.y]}
  const seen=h.filter(u=>known(S,u));if(!seen.length)say(S,'Nobody you can see reacts.');
  if(go)tell(S,go,NAME[go.k]+' comes to look.'+(seen.length>1?' '+(seen.length-1)+' more look that way.':''));else if(seen.length)say(S,'The archer looks toward the sound.');
  if(go){go.lures=(go.lures||0)+1;if(go.lures%3===0){go.cry=1;tell(S,go,'He stops, frowns, and draws breath to shout.')}}}
// Only people on the other side care about a knock. To anyone behind you it is an ordinary sound.
export function knock(S,x,y){const p=me(S),k=K(x,y),fx=2*x-p.x,fy=2*y-p.y,near=hearing(S,fx,fy,9,k),D=u=>near[K(u.x,u.y)],free=S.units.filter(u=>u.k!=='you'&&u.st!=='alert'&&!u.cry&&!aloft(S,u));
  const go=free.filter(u=>u.k==='sword'&&D(u)!==undefined).sort((a,b)=>D(a)-D(b))[0]||free.find(u=>u.k==='lord'&&D(u)!==undefined);
  for(const u of S.units)if(u!==go&&u.k!=='you'&&u.st==='calm'&&K(u.x,u.y)in near){u.st='search';u.goal=[x,y];u.hold=1;u.lost=0;if(u.x!==x||u.y!==y)u.face=[x-u.x,y-u.y]}
  if(!go)return say(S,'No answer.');
  Object.assign(go,{st:'search',job:'door',door:k,out:[p.x,p.y],goal:[fx,fy],hold:0,lost:0,trek:0});say(S,'You hear someone coming to the door.')}
export function noise(S,x,y,n){const d=hearing(S,x,y,n);for(const u of S.units)if(u.k!=='you'&&u.st==='calm'&&K(u.x,u.y)in d&&!shrugs(S,u)){u.hold=0;u.st='search';u.goal=[x,y];u.lost=0;if(u.x!==x||u.y!==y)u.face=[x-u.x,y-u.y];tell(S,u,NAME[u.k]+' turns his head.');react(S,u,'noise')}}
export const awe=(S,x,y)=>{for(const u of S.units)if(u.k!=='you'&&u.hp>0&&(sees(S,{...u,st:'alert'},x,y)||far(u.x,u.y,x,y)<1.6))react(S,u,'magic')};
