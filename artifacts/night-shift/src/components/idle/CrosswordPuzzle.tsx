import { useState } from "react";

interface CrosswordPuzzleProps {
  night: number;
  progress: Record<string, string>;
  storyFlags: Record<string, boolean>;
  onAnswer: (clueId: string, answer: string) => void;
  onClose: () => void;
}

// Each night's puzzle — 7x7 grid, clues rotate
const PUZZLES: Record<number, {
  clues: { id: string; dir: "across" | "down"; num: number; row: number; col: number; len: number; answer: string; clue: string }[];
}> = {
  1: {
    clues: [
      { id: "1a", dir: "across", num: 1, row: 0, col: 0, len: 5, answer: "BLACK", clue: "1A: What Ray takes his coffee" },
      { id: "2d", dir: "down",   num: 2, row: 0, col: 3, len: 4, answer: "CROW", clue: "2D: Mara's 3am spirit animal (4)" },
      { id: "3a", dir: "across", num: 3, row: 2, col: 1, len: 4, answer: "LATE", clue: "3A: What the hour always is here (4)" },
      { id: "4d", dir: "down",   num: 4, row: 1, col: 0, len: 5, answer: "BLIND", clue: "4D: What Ray pretends he isn't (5)" },
      { id: "5a", dir: "across", num: 5, row: 4, col: 0, len: 3, answer: "PIE", clue: "5A: Mara always orders this (3)" },
      { id: "6d", dir: "down",   num: 6, row: 3, col: 4, len: 4, answer: "RAIN", clue: "6D: Window condition every night (4)" },
      { id: "7a", dir: "across", num: 7, row: 6, col: 1, len: 6, answer: "LETTER", clue: "7A: What Jamie is really writing (6)" },
    ],
  },
  2: {
    clues: [
      { id: "1a", dir: "across", num: 1, row: 0, col: 0, len: 4, answer: "COAT", clue: "1A: Bev's armor (4)" },
      { id: "2d", dir: "down",   num: 2, row: 0, col: 2, len: 5, answer: "ATONE", clue: "2D: What Ray is quietly doing (5)" },
      { id: "3a", dir: "across", num: 3, row: 2, col: 0, len: 5, answer: "SHIFT", clue: "3A: Mara has been covering one (5)" },
      { id: "4d", dir: "down",   num: 4, row: 1, col: 5, len: 6, answer: "ABSENT", clue: "4D: Ray's son for eight months (6)" },
      { id: "5a", dir: "across", num: 5, row: 4, col: 1, len: 5, answer: "BOOTH", clue: "5A: Bev always requests a corner one (5)" },
      { id: "6a", dir: "across", num: 6, row: 6, col: 0, len: 7, answer: "PANCAKE", clue: "6A: Recipe left in the drawer (7)" },
    ],
  },
};

function getPuzzle(night: number) {
  const key = (((night - 1) % Object.keys(PUZZLES).length) + 1);
  return PUZZLES[key] ?? PUZZLES[1];
}

function buildGrid(clues: NonNullable<ReturnType<typeof getPuzzle>>["clues"]) {
  const grid: Record<string, { letter: string; nums: number[] }> = {};
  for (const clue of clues) {
    for (let i = 0; i < clue.len; i++) {
      const r = clue.dir === "across" ? clue.row : clue.row + i;
      const c = clue.dir === "across" ? clue.col + i : clue.col;
      const key = `${r},${c}`;
      if (!grid[key]) grid[key] = { letter: clue.answer[i], nums: [] };
      if (i === 0) grid[key].nums.push(clue.num);
    }
  }
  return grid;
}

export function CrosswordPuzzle({ night, progress, storyFlags, onAnswer, onClose }: CrosswordPuzzleProps) {
  const puzzle = getPuzzle(night);
  const grid = buildGrid(puzzle.clues);
  const [selected, setSelected] = useState<string | null>(null);
  const [inputVal, setInputVal] = useState("");
  const [solved, setSolved] = useState<Record<string, boolean>>({});

  const progressKey = (id: string) => `${night}_${id}`;
  const isSolved = (clue: typeof puzzle.clues[0]) => solved[clue.id] || !!progress[progressKey(clue.id)];

  function handleSubmit(clue: typeof puzzle.clues[0]) {
    const clean = inputVal.toUpperCase().trim();
    if (clean === clue.answer) {
      onAnswer(progressKey(clue.id), clue.answer);
      setSolved((s) => ({ ...s, [clue.id]: true }));
    }
    setSelected(null);
    setInputVal("");
  }

  const selectedClue = puzzle.clues.find((c) => c.id === selected);

  // Color cells
  function getCellClass(r: number, c: number) {
    const key = `${r},${c}`;
    if (!grid[key]) return "cw-black";
    const inSelected = selectedClue
      ? (selectedClue.dir === "across"
        ? r === selectedClue.row && c >= selectedClue.col && c < selectedClue.col + selectedClue.len
        : c === selectedClue.col && r >= selectedClue.row && r < selectedClue.row + selectedClue.len)
      : false;
    const solved = puzzle.clues.some((cl) =>
      isSolved(cl) &&
      (cl.dir === "across"
        ? r === cl.row && c >= cl.col && c < cl.col + cl.len
        : c === cl.col && r >= cl.row && r < cl.row + cl.len)
    );
    return `cw-cell ${inSelected ? "cw-selected" : ""} ${solved ? "cw-solved" : ""}`;
  }

  return (
    <div className="idle-overlay">
      <div className="idle-panel crossword-panel">
        <div className="idle-title">📰 Crossword</div>
        <div className="crossword-layout">
          {/* Grid */}
          <div className="cw-grid">
            {Array.from({ length: 7 }).map((_, r) => (
              <div key={r} className="cw-row">
                {Array.from({ length: 7 }).map((_, c) => {
                  const cellKey = `${r},${c}`;
                  const cell = grid[cellKey];
                  const cls = getCellClass(r, c);
                  const clueHere = puzzle.clues.find((cl) => cl.row === r && cl.col === c);
                  return (
                    <div
                      key={c}
                      className={cls}
                      onClick={() => {
                        if (!cell) return;
                        const clickableClue = puzzle.clues.find(
                          (cl) =>
                            (cl.dir === "across" && cl.row === r && c >= cl.col && c < cl.col + cl.len) ||
                            (cl.dir === "down" && cl.col === c && r >= cl.row && r < cl.row + cl.len)
                        );
                        if (clickableClue) {
                          setSelected(clickableClue.id);
                          setInputVal("");
                        }
                      }}
                    >
                      {clueHere && <span className="cw-num">{clueHere.num}</span>}
                      {cell && isSolved(puzzle.clues.find((cl) =>
                        (cl.dir === "across" && cl.row === r && c >= cl.col && c < cl.col + cl.len)) ?? puzzle.clues[0])
                        ? <span className="cw-letter">{cell.letter}</span>
                        : null}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Clues */}
          <div className="cw-clues">
            {puzzle.clues.map((clue) => (
              <div
                key={clue.id}
                className={`cw-clue-item ${selected === clue.id ? "cw-clue-active" : ""} ${isSolved(clue) ? "cw-clue-done" : ""}`}
                onClick={() => { setSelected(clue.id); setInputVal(""); }}
              >
                {isSolved(clue) ? "✓ " : ""}{clue.clue}
              </div>
            ))}
          </div>
        </div>

        {selected && selectedClue && !isSolved(selectedClue) && (
          <div className="cw-input-row">
            <input
              className="cw-input"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit(selectedClue)}
              placeholder={`${selectedClue.len} letters`}
              maxLength={selectedClue.len}
              autoFocus
            />
            <button className="cw-submit" onClick={() => handleSubmit(selectedClue)}>→</button>
          </div>
        )}

        <button className="idle-close" onClick={onClose}>Fold it up</button>
      </div>
    </div>
  );
}
