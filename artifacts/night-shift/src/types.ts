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

export interface IdleActivityState {
  plantWaterLevel: number;        // 0-4, drains each 2 nights
  plantFlowered: boolean;
  inventoryCoffee: number;
  inventoryPie: number;
  inventoryEggs: number;
  inventoryNapkins: number;
  radioLoreHeard: string[];       // station IDs heard
  bookPage: number;               // current page across nights
  bookAnnotations: Record<number, string>; // page -> annotation
  crosswordProgress: Record<string, string>; // night_clueId -> answer
  doodleData: Record<number, string>; // night -> base64 dataURL
}

export interface GameState {
  currentNight: number;
  storyFlags: Record<string, boolean>;
  tips: number;
  recapLog: string[];
  memoryBook: NightLogEntry[];
  attentionScores: Record<string, number>;
  lastCloseScore: number;
  idle: IdleActivityState;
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

export type IdleActivity =
  | "radio"
  | "crossword"
  | "doodle"
  | "plant"
  | "restock"
  | "book"
  | "window"
  | "till"
  | null;

export type MinigameType = "coffee" | "grill" | null;
