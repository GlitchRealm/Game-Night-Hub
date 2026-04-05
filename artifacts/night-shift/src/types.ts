export interface DialogueChoice {
  text: string;
  flag: string;
  response: string;
}

export interface DialogueNode {
  id: string;
  line: string;
  monologue?: string;
  orderTrigger?: boolean;
  choices: DialogueChoice[];
  // Legacy compat
  greeting?: string;
  mid?: string;
  goodbye?: string;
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
  impatient: boolean;
  doneness: "light" | "medium" | "well";
  dialogueArc: DialogueNode[];
}

export type NPCState = "waiting" | "ordering" | "dialogue" | "cooking" | "eating" | "leaving" | "gone";

export interface ActiveNPC {
  npc: NPC;
  state: NPCState;
  dialogueStep: number;
  responded: boolean;
}

export interface NightLogEntry {
  night: number;
  npcName: string;
  impression: string;
  flagsTriggered: string[];
}

export interface GameState {
  currentNight: number;
  storyFlags: Record<string, boolean>;
  tips: number;
  recapLog: string[];
  memoryBook: NightLogEntry[];
  attentionScores: Record<string, number>;
  lastCloseScore: number;
}

export type GamePhase =
  | "intro"
  | "playing"
  | "dialogue"
  | "cooking"
  | "receipt"
  | "cleanup"
  | "end_of_night"
  | "memory_book";

export type MinigameType = "coffee" | "grill" | "eggs" | "pancakes" | "pie";
