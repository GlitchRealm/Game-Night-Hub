import { GameState } from "../types";

interface MemoryBookProps {
  gameState: GameState;
  onClose: () => void;
}

function getImpression(npcId: string, flags: Record<string, boolean>): string {
  if (npcId === "ray") {
    if (flags["ray_caredfor"]) return "He seemed lighter tonight. Something's shifting.";
    if (flags["ray_son_asked"]) return "He mentioned his son for the first time. Eight months of silence.";
    if (flags["ray_tired_noticed"]) return "He's counting something. He didn't say what.";
    return "Same stool. Same coffee. He's a regular now.";
  }
  if (npcId === "mara") {
    if (flags["plant_flowered_noticed"]) return "She noticed the plant had flowered. She smiled.";
    if (flags["mara_heard"]) return "She needed someone to listen, not fix things. I tried.";
    if (flags["mara_colleague_asked"]) return "She talked about her colleague more carefully than she needed to.";
    return "Twelve hours on her feet. She still said thank you.";
  }
  if (npcId === "jamie") {
    if (flags["jamie_letter_deduced"]) return "I think they're writing to someone they might lose.";
    if (flags["jamie_advice_taken"]) return "Something landed. I saw it in their face.";
    return "College kid. Carrying something heavy, covering it with cheap food.";
  }
  if (npcId === "bev") {
    if (flags["bev_left_behind"]) return "Eleven years. She's still working something out.";
    if (flags["bev_belonging"]) return "She said 'I used to' — I don't know what she meant yet.";
    return "Strange one. Asks about things she already seems to know.";
  }
  return "Came in. Had something. Left a little lighter.";
}

const NPC_COLORS: Record<string, string> = {
  ray: "#c0392b", mara: "#2980b9", jamie: "#27ae60", bev: "#8e44ad",
};

const RADIO_STATION_LABELS: Record<string, string> = {
  talk_show: "Late-night talk",
  weather: "Weather report",
  foreign: "Radio Exterior",
  country: "Country station",
  diner_lore: "★ Lucky's FM",
};

export function MemoryBook({ gameState, onClose }: MemoryBookProps) {
  const { memoryBook, storyFlags, attentionScores, idle } = gameState;

  const byNpc: Record<string, typeof memoryBook> = {};
  for (const entry of memoryBook) {
    const key = entry.npcName;
    if (!byNpc[key]) byNpc[key] = [];
    byNpc[key].push(entry);
  }

  const radioLore = idle?.radioLoreHeard ?? [];
  const doodles = idle?.doodleData ?? {};
  const annotations = idle?.bookAnnotations ?? {};
  const hasAnnotations = Object.keys(annotations).length > 0;
  const hasDoodles = Object.keys(doodles).length > 0;
  const hasRadioLore = radioLore.filter((id) => !id.startsWith("static")).length > 0;

  return (
    <div className="memory-book-overlay">
      <div className="memory-book">
        <div className="mb-header">
          <div className="mb-title">Memory Book</div>
          <div className="mb-subtitle">Night {gameState.currentNight - 1} · Lucky's Diner</div>
        </div>

        {/* NPC cards */}
        {memoryBook.length === 0 ? (
          <div className="mb-empty">Nobody's been in yet. Give it time.</div>
        ) : (
          <div className="mb-entries">
            {Object.entries(byNpc).map(([name, entries]) => {
              const npcId = name.toLowerCase();
              const color = NPC_COLORS[npcId] ?? "#888";
              const impression = getImpression(npcId, storyFlags);
              const attention = attentionScores[npcId] ?? 0;

              return (
                <div key={name} className="mb-npc-card" style={{ borderLeftColor: color }}>
                  <div className="mb-npc-name" style={{ color }}>{name}</div>
                  <div className="mb-nights">
                    {entries.map((e, i) => (
                      <span key={i} className="mb-night-dot" title={`Night ${e.night}`} style={{ background: color }} />
                    ))}
                    <span className="mb-night-count">{entries.length} night{entries.length > 1 ? "s" : ""}</span>
                    {/* Attention indicator — reflected as warmth, not a number */}
                    <span className="mb-attention" title="Your connection">
                      {attention >= 8 ? "●●●" : attention >= 5 ? "●●○" : attention >= 2 ? "●○○" : "○○○"}
                    </span>
                  </div>
                  <div className="mb-impression">"{impression}"</div>
                  {entries[entries.length - 1]?.flagsTriggered?.length > 0 && (
                    <div className="mb-flags">
                      {entries[entries.length - 1].flagsTriggered.slice(0, 4).map((f, i) => (
                        <span key={i} className="mb-flag">{f.replace(/_/g, " ")}</span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Radio lore section */}
        {hasRadioLore && (
          <div className="mb-section">
            <div className="mb-section-title">What you heard</div>
            <div className="mb-radio-lore">
              {radioLore
                .filter((id) => !id.startsWith("static"))
                .map((id) => (
                  <div key={id} className="mb-lore-item">
                    <span className="mb-lore-station">{RADIO_STATION_LABELS[id] ?? id}</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Doodles section */}
        {hasDoodles && (
          <div className="mb-section">
            <div className="mb-section-title">Doodles</div>
            <div className="mb-doodles">
              {Object.entries(doodles).map(([night, dataUrl]) => (
                <div key={night} className="mb-doodle-thumb">
                  <img src={dataUrl} alt={`Night ${night} doodle`} className="mb-doodle-img" />
                  <div className="mb-doodle-label">Night {night}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Book annotations */}
        {hasAnnotations && (
          <div className="mb-section">
            <div className="mb-section-title">Margin notes</div>
            {Object.entries(annotations).map(([page, note]) => (
              <div key={page} className="mb-annotation">
                <span className="mb-annotation-page">p.{Number(page) + 1}</span>
                <span className="mb-annotation-text">"{note}"</span>
              </div>
            ))}
          </div>
        )}

        <button className="mb-close" onClick={onClose}>Close Book →</button>
      </div>
    </div>
  );
}
