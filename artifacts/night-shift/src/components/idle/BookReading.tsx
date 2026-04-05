import { useState } from "react";

interface BookReadingProps {
  page: number;
  annotations: Record<number, string>;
  onAnnotate: (page: number, note: string) => void;
  onPageTurn: (page: number) => void;
  onClose: () => void;
}

const PAGES = [
  {
    title: "Chapter One: The All-Night Kind",
    text: `The diner had been open since before Harlan could remember. The sign in the window never fully turned off — you could see the faint red glow from three blocks away, even when the place was locked. He used to think that meant someone was always home. Now he wasn't so sure it meant anything at all.`,
  },
  {
    title: "Chapter One, continued",
    text: `A man came in every Thursday at two in the morning. Ordered coffee, black. Left a dollar fifty more than the bill called for, every time. Harlan never asked his name. Some customers were information. Some were just the weight of the stool for an hour, and that was enough.`,
  },
  {
    title: "Chapter Two: What People Leave",
    text: `There are things people forget in a diner that they didn't mean to leave. Not umbrellas or gloves. He meant the other kind — the things said too loud to a stranger, or not said at all. The diner held those. They settled into the walls like grease.`,
  },
  {
    title: "Chapter Two, continued",
    text: `She'd been coming in for three weeks before she said anything worth hearing. Then one night she looked up from her coffee and said, "I sold something once that I shouldn't have. I keep coming back to see if it misses me." Harlan didn't answer. He refilled her cup. She seemed to find that sufficient.`,
  },
  {
    title: "Chapter Three: The Letter",
    text: `The kid in the corner was writing something. Always. He could tell the difference between homework and letters — homework had the energy of obligation. Letters had the energy of someone trying not to run out of time. He didn't ask. He brought extra toast. Some nights that's the whole job.`,
  },
  {
    title: "Chapter Three, continued",
    text: `In the end, Harlan decided, diners were places people came to be almost-honest. Not quite. Not all the way. But closer than most places allowed. The fluorescence helped. Hard to be fully guarded under a light that doesn't flatter anyone.`,
  },
];

export function BookReading({ page, annotations, onAnnotate, onPageTurn, onClose }: BookReadingProps) {
  const [annotating, setAnnotating] = useState(false);
  const [annotationText, setAnnotationText] = useState(annotations[page] ?? "");
  const currentPage = PAGES[page] ?? PAGES[PAGES.length - 1];
  const isLast = page >= PAGES.length - 1;

  function handleAnnotationSave() {
    if (annotationText.trim()) {
      onAnnotate(page, annotationText.trim());
    }
    setAnnotating(false);
  }

  function handleTurnPage() {
    if (!isLast) {
      onPageTurn(page + 1);
      setAnnotationText(annotations[page + 1] ?? "");
      setAnnotating(false);
    }
  }

  return (
    <div className="idle-overlay">
      <div className="idle-panel book-panel">
        <div className="idle-title">📖 Paperback</div>
        <div className="book-wrapper">
          <div className="book-page">
            <div className="book-page-title">{currentPage.title}</div>
            <div className="book-page-text">{currentPage.text}</div>
            {annotations[page] && !annotating && (
              <div className="book-annotation">
                <span className="annotation-mark">✎</span>
                <em>{annotations[page]}</em>
              </div>
            )}
          </div>

          {annotating ? (
            <div className="book-annotate-row">
              <input
                className="annotation-input"
                value={annotationText}
                onChange={(e) => setAnnotationText(e.target.value)}
                placeholder="your note..."
                maxLength={60}
                autoFocus
                onKeyDown={(e) => e.key === "Enter" && handleAnnotationSave()}
              />
              <button className="annotation-save" onClick={handleAnnotationSave}>save</button>
            </div>
          ) : (
            <button className="annotation-btn" onClick={() => setAnnotating(true)}>
              {annotations[page] ? "Edit note" : "+ Write in the margin"}
            </button>
          )}
        </div>

        <div className="book-nav">
          <span className="book-page-num">p.{page + 1} of {PAGES.length}</span>
          <button
            className="idle-action-btn"
            onClick={handleTurnPage}
            disabled={isLast}
          >
            {isLast ? "End of what's here." : "Turn page →"}
          </button>
        </div>

        <button className="idle-close" onClick={onClose}>Bookmark it</button>
      </div>
    </div>
  );
}
