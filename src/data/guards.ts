// Who stands where, what they are called and how each temperament reacts.
import { E, N, W, Z } from './config';

export const NAME={you:'You',sword:'A swordsman',lord:'The warlord',archer:'The archer'}, ONAME={torch:'torch',bars:'bar across the door',winch:'winch',wine:'wine table',gate:'sluice gate',beam:'corner post',table:'table',plank:'timber wall',brazier:'brazier'};
// Where the warlord is at night, dawn, day and dusk, and where his bodyguard stands
export const ROUTINE=[[[[12,3,Z],[13,1,E],[12,5,Z],[12,3,N]],[[13,6,Z],[11,6,Z],[11,6,W],[13,6,E]]],
 [[[6,3,W],[5,3,Z],[3,5,E],[5,3,Z]],[[7,4,Z],[7,5,W],[6,4,W],[7,4,Z]]],
 [[[7,10,Z],[8,14,Z],[8,15,Z],[8,14,E]],[[7,11,Z],[9,14,W],[9,15,N],[9,14,Z]]],
 [[[12,5,N],[13,1,E],[12,3,Z],[13,1,E]],[[11,5,Z],[11,2,E],[11,3,Z],[13,6,N]]]];
export const POST=id=>id<10?'guardhouse':id<20?'sluice':id<30?'yard':'hall';
// ---------- temperament and mood. Temperament never changes and you learn it by watching. Mood is on his face.
export const REACT={brave:{fire:'uneasy',magic:'uneasy',noise:'',body:'angry',hurt:'angry',fall:'angry',spot:'angry'},nervous:{fire:'afraid',magic:'afraid',noise:'uneasy',body:'afraid',hurt:'afraid',fall:'afraid',spot:'uneasy'},lazy:{fire:'uneasy',magic:'afraid',noise:'',body:'uneasy',hurt:'afraid',fall:'uneasy',spot:'uneasy'},loyal:{fire:'uneasy',magic:'uneasy',noise:'uneasy',body:'angry',hurt:'uneasy',fall:'angry',spot:'uneasy'}};
// Calm men who meet stop to talk, and what one knows the other then knows. Listen, and so do you.
export const HAUNT={guardhouse:'in the guardhouse',sluice:'down by the river',yard:'out in the yard',hall:'in the great hall'};
