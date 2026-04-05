import { GameState } from "../types";

interface MemoryBookProps {
  gameState: GameState;
  onClose: () => void;
}

// Generate a first-person impression line from flags
function getImpression(npcId: string, flags: Record<string, boolean>): string {
  if (npcId === "ray") {
    if (flags["ray_caredfor"]) return "He seemed lighter tonight. Something's shifting.";
    if (flags["ray_son_asked"]) return "He mentioned his son for the first time. Eight months of silence.";
    if (flags["ray_tired_noticed"]) return "He's counting something. He didn't say what.";
    return "Same stool. Same coffee. He's a regular now.";
  }
  if (npcId === "mara") {
    if (flags["mara_heard"]) return "She needed someone to listen, not fix things. I tried.";
    if (flags["mara_colleague_asked"]) return "She talked about her colleague more carefully than she needed to.";
    if (flags["mara_returning"]) return "She'll be back. The pie helps, but that's not really why.";
    return "Twelve hours on her feet. She still said thank you.";
  }
  if (npcId === "jamie") {
    if (flags["jamie_letter_deduced"]) return "I think they're writing to someone they might lose.";
    if (flags["jamie_advice_taken"]) return "Something landed. I saw it in their face.";
    if (flags["jamie_dad_sick"]) return "They said it out loud tonight. Maybe for the first time.";
    return "College kid. Carrying something heavy, covering it with cheap food.";
  }
  if (npcId === "bev") {
    if (flags["bev_left_behind"]) return "Eleven years. She's still working something out.";
    if (flags["bev_belonging"]) return "She said 'I used to' — I don't know what she meant yet.";
    if (flags["bev_recipe_hint"]) return "She went quiet when I mentioned the recipe. Just for a second.";
    return "Strange one. Asks about things she already seems to know.";
  }
  return "Came in. Had something. Left a little lighter.";
}

const NPC_COLORS: Record<string, string> = {
  ray: "#c0392b",
  mara: "#2980b9",
  jamie: "#27ae60",
  bev: "#8e44ad",
};

export function MemoryBook({ gameState, onClose }: MemoryBookProps) {
  const { memoryBook, storyFlags, attentionScores } = gameState;

  // Group entries by NPC
  const byNpc: Record<string, typeof memoryBook> = {};
  for (const entry of memoryBook) {
    const key = entry.npcName;
    if (!byNpc[key]) byNpc[key] = [];
    byNpc[key].push(entry);
  }

  return (
    <div className="memory-book-overlay">
      <div className="memory-book">
        <div className="mb-header">
          <div className="mb-title">Memory Book</div>
          <div className="mb-subtitle">Night {gameState.currentNight - 1} · Lucky's Diner</div>
        </div>

        {memoryBook.length === 0 ? (
          <div className="mb-empty">Nobody's been in yet. Give it time.</div>
        ) : (
          <div className="mb-entries">
            {Object.entries(byNpc).map(([name, entries]) => {
              const npcId = entries[0]?.npcName.toLowerCase();
              const color = NPC_COLORS[npcId] ?? "#888";
              const lastEntry = entries[entries.length - 1];
              const impression = getImpression(npcId, storyFlags);

              return (
                <div key={name} className="mb-npc-card" style={{ borderLeftColor: color }}>
                  <div className="mb-npc-name" style={{ color }}>{name}</div>
                  <div className="mb-nights">
                    {entries.map((e, i) => (
                      <span key={i} className="mb-night-dot" title={`Night ${e.night}`} style={{ background: color }} />
                    ))}
                    <span className="mb-night-count">{entries.length} night{entries.length > 1 ? "s" : ""}</span>
                  </div>
                  <div className="mb-impression">"{impression}"</div>
                  {lastEntry.flagsTriggered.length > 0 && (
                    <div className="mb-flags">
                      {lastEntry.flagsTriggered.slice(0, 3).map((f, i) => (
                        <span key={i} className="mb-flag">{f.replace(/_/g, " ")}</span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <button className="mb-close" onClick={onClose}>
          Close Book →
        </button>
      </div>
    </div>
  );
}
