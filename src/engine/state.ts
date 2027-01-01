// A new game.
import { CFG, E, N, W, Z } from '../data/config';
import { ROUTINE } from '../data/guards';
import { me } from './geometry';
import { guard } from './guards';
import { hash } from './random';
import { remember } from './senses';
import type { State } from './types';

export function fresh(cfg=CFG,seed=Math.floor(Math.random()*1e9),cls='rogue'):State{
  const S={v:11,vial:1,told:{},blatant:0,char:{},cls,soak:{},steam:{},seed,tries:{},moved:0,parry:0,cfg:{...cfg},doors:{},fallen:{},memo:{},flow:false,burnt:{},hung:true,bodies:[],stones:[],seen:0,ring:[],turn:1,ap:3,fire:{},rubble:{},killed:0,over:'',hit:[],
  log:['The warlord is in the great hall. Its front door is barred from inside, but it is not the only way in.'],
  objs:{'3,1':{t:'beam',hp:2},'7,1':{t:'beam',hp:2},'4,4':{t:'brazier',hp:1},'6,5':{t:'table',hp:2},'2,6':{t:'table',hp:2},'1,3':{t:'plank',hp:2},'2,3':{t:'plank',hp:2},
    '9,1':{t:'winch',hp:1},'10,4':{t:'table',hp:2},'14,4':{t:'table',hp:2},'14,1':{t:'wine',hp:1},'12,8':{t:'bars',hp:3},
    '10,17':{t:'beam',hp:2},'15,17':{t:'beam',hp:2},'10,10':{t:'brazier',hp:1},'5,13':{t:'table',hp:2},'12,14':{t:'table',hp:2},'4,9':{t:'torch',hp:1},'3,14':{t:'torch',hp:1},'15,12':{t:'torch',hp:1},
    '1,26':{t:'gate',hp:2},'1,28':{t:'plank',hp:2},'2,28':{t:'plank',hp:2},'6,25':{t:'table',hp:2},'4,28':{t:'table',hp:2},'5,24':{t:'brazier',hp:1},'7,7':{t:'torch',hp:1},'9,7':{t:'torch',hp:1},'15,7':{t:'torch',hp:1},'1,23':{t:'torch',hp:1},'7,29':{t:'torch',hp:1}},
  units:[{id:0,k:'you',x:8,y:17,hp:6},
    guard(1,'sword',3,[[5,4,E],[5,4,E],[5,4,Z],[5,4,W]]),guard(2,'sword',3,[[6,6,W],[4,6,W],[4,5,N],[6,6,E]]),guard(3,'sword',3,[[7,3,W],[7,4,Z],[7,4,W],[7,3,Z]]),guard(4,'archer',2,[[6,1,N],[7,1,Z],[6,1,N],[5,1,Z]]),
    guard(30,'lord',5,ROUTINE[0][0]),guard(31,'sword',3,ROUTINE[0][1]),guard(32,'sword',3,[[15,2,W],[15,3,W],[15,4,Z],[15,3,W]]),
    guard(21,'sword',3,[[7,10,Z],[6,12,W],[2,12,Z],[3,11,E]]),guard(22,'sword',3,[[13,11,W],[13,14,Z],[9,15,W],[9,11,N]]),guard(24,'archer',2,[[13,17,Z],[14,17,N],[13,17,Z],[12,17,N]]),
    guard(11,'sword',3,[[6,28,E],[6,28,Z],[5,29,W],[6,28,N]]),guard(12,'sword',3,[[7,27,W],[5,26,W],[3,27,W],[5,27,E]]),guard(13,'sword',3,[[6,23,Z],[6,23,W],[6,23,Z],[6,23,E]]),guard(14,'archer',2,[[3,24,Z],[4,24,Z],[3,24,Z],[2,24,Z]])]};
  if(cls==='wizard')Object.assign(me(S),{hp:4,max:4,arrows:0,wiz:1});S.units.find(u=>u.id===21).torch=true;for(const u of S.units)if(u.k!=='you'){u.mood='';u.moodT=0;u.temper=u.k==='lord'?'brave':['brave','nervous','lazy','loyal'][Math.floor(hash(seed+'temper'+u.id)*4)]}remember(S);return S}
