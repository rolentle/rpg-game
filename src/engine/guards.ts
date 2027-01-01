// Guards: building them, what they are doing, and their routines, talk and flight.
import { LOW, QUIVER } from '../data/config';
import { HAUNT, NAME, ONAME, POST, ROUTINE } from '../data/guards';
import { D4, K, aloft, at, door, far, high, me, node, overhead, shut, step, un, under, wall, where } from './geometry';
import { open } from './hazards';
import { say, tell } from './log';
import { reach, walk } from './movement';
import { hash } from './random';
import { clear, hearing, known, phase } from './senses';
import type { State, Unit } from './types';

export function guard(id,k,hp,route):Unit{return{id,k,hp,up:k==='archer'?1:0,x:route[0][0],y:route[0][1],face:route[0][2],route,i:0,st:'calm',goal:null,lost:0,cry:0}}
// What a guard is up to, as anyone watching could tell
export function intent(S,u){const o=u.atk?.obj;
  if(o)return['hack','Hacking at '+(S.objs[K(...(o as [number,number]))]?'the '+ONAME[S.objs[K(...(o as [number,number]))].t]:'whatever is in his way')];if(u.atk)return u.k==='archer'?['shoot','Bow drawn, arrow pointed at you']:['attack','Sword raised, closing on you'];
  if(u.flee)return['flee',u.st==='alert'?'Backing away from you, looking for a way out':'Running, calling out names'];if(u.cry)return['shout','Drawing breath to shout'];
  if(u.st==='alert')return u.lost?['hunt','Moving fast, checking every corner']:u.k==='archer'?['hunt',(u.arrows??QUIVER)>0?'Arrow on the string, shifting for an angle':'Empty quiver, eyes fixed on you']:['hunt','Running at you'];
  if(u.st==='search')return u.job==='fire'?['hack','Running at the fire, beating at it']:u.job==='door'?['look','Walking to the door']:u.job==='light'?['look','Walking toward the dead light']:u.lost<0?['look','Standing over a body, turning this way and that']:u.hold||u.k==='archer'?['look','Standing still, staring at one spot']:['look','Walking slowly, eyes on one spot'];
  if(u.doubt)return['look',u.doubt>1?'Frowning, trying to place your face':'Looking you up and down'];if(u.talk)return['talk','Deep in talk with the man beside him'];if(u.poison)return['','Holding his throat, coughing'];if(u.news&&u.st==='calm')return['flee','Hurrying off with bad news'];
  return['',u.wary>1?'Hand on his sword, checking every shadow':u.mood==='uneasy'?'Walking his rounds, checking over his shoulder':'Walking his rounds']}
export const DIRS=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx>0?'on your right':'on your left':dy>0?'below you':'above you',who0=(S,e)=>{const p=me(S);return(e.k==='lord'?'the warlord':e.k==='archer'?'an archer':'the swordsman')+' '+DIRS(e.x-p.x,e.y-p.y)};
// A frightened man runs for the nearest friend and tells him everything
export function flee(S,u,g){const friends=S.units.filter(v=>v!==u&&v.k!=='you'&&v.mood!=='afraid'&&v.k!=='archer'),bare={...S,units:[]},to=reach(bare,u,60);
  const f=friends.filter(v=>where(S,v)in to).sort((a,b)=>to[where(S,a)]-to[where(S,b)])[0];
  const warn=()=>{if(f.st!=='alert'){f.hold=0;f.st=u.st==='alert'?'alert':'search';f.goal=[...u.goal];f.lost=0}u.mood='uneasy';u.moodT=0;u.flee=0;tell(S,u,NAME[u.k]+' gasps out a warning to a friend.','You hear urgent voices.')};
  if(f&&to[where(S,f)]<=2){warn();return false}
  const want=f?reach(bare,f,60):{},away=reach(bare,{...g,k:'sword'},14),opts=reach(S,u,3,true),trail=(reach as any).prev;let best=null;
  for(const k in opts){const v=(want[k]??40)*2-Math.min(away[k]??14,14)*(f?1:3);if(!best||v<best.v)best={v,k}}
  const ox=u.x,oy=u.y;walk(S,trail,best.k);[u.x,u.y,u.up]=un(best.k);if(u.x!==ox||u.y!==oy)u.face=[u.x-ox,u.y-oy];u.flee=1;if(f&&(want[best.k]??9)<=2)warn();return true}
// Every guard alive anywhere. Nobody is ever added to this number.
export const roster=S=>S.units.length-1;
export const perch=(S,u,x,y)=>aloft(S,u)?high(S,x,y)&&!overhead(S,x,y):!at(S,x,y)&&(!wall(x,y)&&!high(S,x,y)&&!shut(S,x,y)&&!S.objs[K(x,y)]);
// Where he is going next. His rounds vary: now and then he lingers or skips a stop.
export function patrol(S,u){const luck=hash([S.seed,S.turn,'beat',u.id]);let aimAt=null;
  if(u.id===30||u.id===31){const L=S.units.find(v=>v.id===30),t=(L?.wary||u.wary||0)>1?0:phase(S);if(u.part!==t){u.part=t;u.i=3;u.route=ROUTINE[t][u.id-30]}}
  // Men who know there is a killer about keep together
  // Whoever found the murder goes to warn another post. Stop him on the way and nobody hears of it.
  const news=u.news&&S.units.filter(v=>v.k==='sword'&&v.st==='calm'&&!(v.wary>1)&&POST(v.id)!==POST(u.id)&&!aloft(S,v)&&under(v.y)===under(u.y)).sort((a,b)=>far(a.x,a.y,u.x,u.y)-far(b.x,b.y,u.x,u.y))[0];if(news)aimAt=[news.x,news.y,[0,1]];else if(u.news)u.news=0;
  const mate=!news&&u.wary>1&&u.k==='sword'&&u.id!==31&&S.units.find(v=>v.k==='sword'&&v.id<u.id&&v.st==='calm'&&POST(v.id)===POST(u.id)&&!aloft(S,v));
  if(mate){if(far(mate.x,mate.y,u.x,u.y)<2.1){u.face=[-mate.face[0],-mate.face[1]];return brand(S,u)}aimAt=[mate.x,mate.y,mate.face]}
  let i=(u.i+1)%u.route.length;if(!aimAt&&u.k==='sword'&&u.id!==31){const here=u.x===u.route[u.i][0]&&u.y===u.route[u.i][1];if(here&&luck<.2){u.face=[-u.face[1],u.face[0]];return brand(S,u)}if(here&&luck>.85)i=(i+1)%u.route.length}
  const[x,y,f]=aimAt||u.route[i],was=where(S,u);
  if(was!==node(x,y,u.k==='archer'&&aloft(S,u))){if(u.k==='archer'){const a=u.x+Math.sign(x-u.x);if(perch(S,u,a,u.y)&&!S.fire[K(a,u.y)])u.x=a}
    else{const boss=u.id===30||u.id===31,way=boss?{...S,units:S.units.filter(v=>v.k==='you'||v.st!=='calm'||v.id===30)}:S; // men step aside for the warlord
      const from=reach({...S,units:[]},{x,y,k:'sword'},99);let b=null;for(const[k,n]of Object.entries(reach(way,u,3,true))){const s=(from[k]??99)*10+n;if(!b||s<b.s)b={s,k}}
      const trail=(reach as any).prev;const inWay=boss&&S.units.find(v=>v!==u&&where(S,v)===b.k);walk(S,trail,b.k);[u.x,u.y,u.up]=un(b.k);if(inWay)[inWay.x,inWay.y]=open(S,u.x,u.y);
      for(let k=b.k;k!==undefined;k=trail[k]){const[a,c]=un(k);if(door(a,c)&&S.doors[k]===true&&!S.units.some(v=>v.x===a&&v.y===c)&&!S.objs[k]&&!S.bodies.some(q=>q.x===a&&q.y===c))S.doors[k]=false}}}
  const there=u.x===x&&u.y===y&&(u.k==='archer'||!aloft(S,u));if(!aimAt&&(there||where(S,u)===was))u.i=i;u.face=there?f:[x-u.x||f[0],y-u.y];brand(S,u);
  if(there&&u.k==='lord')for(const[a,c]of D4){const o=S.objs[K(x+a,y+c)];if(o?.t==='wine'&&!o.dry){tell(S,u,'The warlord pours himself a cup of wine and drinks it.');if(o.bad){u.poison=3;o.bad=0;o.dry=1}}}}
// A worried man takes a brand from any flame he passes
export function brand(S:State,u){if(!(u.wary>1)||u.torch||u.k!=='sword'||aloft(S,u))return;if(Object.entries(S.objs).some(([k,o])=>{const[x,y]=un(k);return LOW[o.t]&&!o.out&&far(x,y,u.x,u.y)<1.6&&step(S,u.x,u.y,0,x,y)===0})){u.torch=true;tell(S,u,NAME[u.k]+' takes a burning brand to carry with him.')}}
export function gossip(S,u,v){const L=[],t=(phase(S)+1)%4,lord=S.units.find(w=>w.k==='lord'),gone=[1,2,3,4,11,12,13,14,21,22,24,31,32].find(id=>POST(id)===POST(u.id)&&!S.units.some(w=>w.id===id));
  if(u.wise!==undefined)L.push(['wise','"One of them is wearing our colors. Look at faces."']);
  if(u.wary>1)L.push(['wary','"Nobody walks alone tonight. Stay where I can see you."']);
  if(gone!==undefined)L.push(['gone'+gone,'"He should have been back by now. I do not like it."']);
  if(lord&&!(lord.wary>1))L.push(['next'+t,['"He will be back in the hall by nightfall, same as always."','"He inspects the guardhouse at dawn. Get your boots clean."','"Once the sun is up he walks down to the road gate himself."','"He goes back to the hall at dusk, for his wine."'][t]]);
  const o=S.units.filter(w=>w!==u&&w!==v&&w.k==='sword');if(o.length){const w=o[Math.floor(hash([S.seed,S.turn,'about',u.id])*o.length)];L.push(['man'+w.id,{brave:'"There is one '+HAUNT[POST(w.id)]+' who would fight a bear."',nervous:'"There is one '+HAUNT[POST(w.id)]+' who screams at his own shadow."',lazy:'"There is one '+HAUNT[POST(w.id)]+' who would not get up for an earthquake."',loyal:'"There is one '+HAUNT[POST(w.id)]+' who never leaves a man behind."'}[w.temper]])}
  if(S.objs['14,1']&&lord)L.push(['wine','"Nobody else touches the wine in the hall. That jug is his."']);
  if(S.hung)L.push(['chain','"That winch in the hall is rusted through. I would not stand under the chandelier."']);
  if(S.objs['12,8'])L.push(['bar','"The great door stays barred. If somebody knocks, we go and look."']);
  if(S.objs['1,26'])L.push(['river','"One good knock and that sluice gate would let the whole river in."']);L.push(['cold','"Cold tonight." "It is always cold."']);
  return L.sort((a,b)=>(S.told[a[0]]||0)-(S.told[b[0]]||0))[0]}
export function chatter(S){const free=S.units.filter(u=>u.k==='sword'&&u.st==='calm'&&!u.cry&&!u.talk&&(u.news||S.turn-(u.chat??-9)>7||S.units.some(w=>w.news&&w.st==='calm'&&far(w.x,w.y,u.x,u.y)<2.3)));
  for(const u of free)if(!u.talk){const v=free.find(v=>v!==u&&!v.talk&&aloft(S,u)===aloft(S,v)&&far(u.x,u.y,v.x,v.y)<2.3&&clear(S,u.x,u.y,v.x,v.y));if(!v||!(u.news||v.news)&&hash([S.seed,S.turn,'talk',u.id])>.6)continue;
    for(const[a,b]of[[u,v],[v,u]]){a.talk=2;a.chat=S.turn;a.face=[b.x-a.x,b.y-a.y]}
    const who=(u.wary||0)>=(v.wary||0)?u:v,g=gossip(S,who,who===u?v:u);S.told[g[0]]=(S.told[g[0]]||0)+1;
    const w=Math.max(u.wary||0,v.wary||0,g[0].startsWith('gone')?1:0);u.wary=v.wary=w;u.news=v.news=0;const x=u.wise??v.wise,ears=hearing(S,u.x,u.y,4);for(const z of S.units)if(z.k!=='you'&&K(z.x,z.y)in ears){z.wary=Math.max(z.wary||0,w);if(x!==undefined)z.wise=x}
    const p=me(S),near=K(u.x,u.y)in hearing(S,p.x,p.y,7);say(S,near?'You overhear: '+g[1]:known(S,u)?'Two guards stop to talk, too far off to hear.':'\u0001'+POST(u.id)+' talk: '+g[1])}}
