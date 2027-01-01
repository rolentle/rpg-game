// Loose shapes for the game state and its units. Only what every unit has is spelled out; the rest is `any`
// for now, because the prototype adds fields to units and state as play goes on. Tighten these as the
// data moves into files (HANDOFF task 4).
export interface Unit {
  id: number;
  k: string; // 'you' | 'sword' | 'archer' | 'lord'
  x: number;
  y: number;
  hp: number;
  up?: number;
  face?: any;
  [field: string]: any;
}

export interface State {
  units: Unit[];
  objs: Record<string, any>;
  [field: string]: any;
}
