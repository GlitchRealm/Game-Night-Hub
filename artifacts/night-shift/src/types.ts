export interface DialogueChoice {
  text: string;
  flag: string;
  response: string;
}

export interface DialogueNode {
  greeting?: string;
  mid?: string;
  goodbye?: string;
  choices: DialogueChoice[];
}

export interface NPC {
  id: string;
  name: string;
  color: string;
  hatColor: string;
  backstory: string;
  alwaysOrders: string;
  orderItem: string;
  arrivalTime: number;
  dialogueArc: DialogueNode[];
}

export type NPCState = "waiting" | "ordering" | "dialogue" | "cooking" | "eating" | "leaving" | "gone";

export interface ActiveNPC {
  npc: NPC;
  state: NPCState;
  dialogueStep: number;
  responded: boolean;
}

export interface GameState {
  currentNight: number;
  storyFlags: Record<string, boolean>;
  tips: number;
  recapLog: string[];
}

export type GamePhase =
  | "intro"
  | "playing"
  | "dialogue"
  | "cooking"
  | "end_of_night";
