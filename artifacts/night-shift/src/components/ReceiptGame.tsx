import { useState, useEffect, useRef } from "react";

interface ReceiptItem {
  label: string;
  price: number;
  wrong?: boolean;
}

interface ReceiptGameProps {
  npcName: string;
  orderItem: string;
  onCorrect: () => void;
  onWrong: () => void;
}

function generateReceipt(orderItem: string): { items: ReceiptItem[], hasError: boolean, correctTotal: number } {
  const baseItems: ReceiptItem[] = [];

  // Base order
  const orders: Record<string, { label: string; price: number }> = {
    coffee: { label: "Black Coffee", price: 2.50 },
    pie:    { label: "Slice of Pie", price: 3.75 },
    eggs:   { label: "Toast & Eggs", price: 3.00 },
    pancakes: { label: "Pancakes", price: 4.25 },
  };
  const main = orders[orderItem] ?? { label: "Special", price: 3.50 };
  baseItems.push(main);

  // Add 2-3 extras
  const extras = [
    { label: "Coffee Refill", price: 0.75 },
    { label: "Side of Toast", price: 1.00 },
    { label: "OJ", price: 2.25 },
    { label: "Napkins (extra)", price: 0.00 },
  ];
  const chosen = extras.slice(0, 2 + Math.floor(Math.random() * 2));
  baseItems.push(...chosen);

  const realTotal = baseItems.reduce((s, i) => s + i.price, 0);

  // 60% chance of error
  const hasError = Math.random() < 0.6;
  let items = [...baseItems];

  if (hasError) {
    // Pick a random non-zero item and inflate it
    const errorIdx = items.findIndex((i) => i.price > 0 && Math.random() > 0.3);
    if (errorIdx >= 0) {
      items = items.map((item, i) => {
        if (i === errorIdx) {
          return { ...item, price: item.price + 1.25, wrong: true };
        }
        return item;
      });
    }
  }

  return { items, hasError, correctTotal: realTotal };
}

export function ReceiptGame({ npcName, orderItem, onCorrect, onWrong }: ReceiptGameProps) {
  const [receipt] = useState(() => generateReceipt(orderItem));
  const [timeLeft, setTimeLeft] = useState(15);
  const [selected, setSelected] = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [result, setResult] = useState("");
  const timerRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          // Time's up — treat as wrong
          setResult("Time's up!");
          setTimeout(onWrong, 900);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [onWrong]);

  function handleLineClick(idx: number) {
    if (confirmed) return;
    setSelected(selected === idx ? null : idx);
  }

  function handleConfirm() {
    if (confirmed) return;
    clearInterval(timerRef.current);
    setConfirmed(true);

    const wrongItem = receipt.items.findIndex((i) => i.wrong);
    const correct = receipt.hasError ? selected === wrongItem : selected === null;

    if (correct) {
      setResult(receipt.hasError ? "Good catch!" : "All correct!");
      setTimeout(onCorrect, 1000);
    } else {
      setResult(receipt.hasError ? "Missed it." : "That was right.");
      setTimeout(onWrong, 1000);
    }
  }

  const displayTotal = receipt.items.reduce((s, i) => s + i.price, 0);

  return (
    <div className="cooking-overlay">
      <div className="cooking-box receipt-box">
        <div className="cooking-title">Check the receipt</div>
        <div className="cooking-subtitle">for {npcName} — {timeLeft}s left</div>

        <div className="receipt-paper">
          <div className="receipt-header">LUCKY'S DINER</div>
          <div className="receipt-rule" />
          {receipt.items.map((item, i) => (
            <div
              key={i}
              className={`receipt-line ${selected === i ? "selected" : ""} ${confirmed && item.wrong ? "reveal-wrong" : ""}`}
              onClick={() => handleLineClick(i)}
            >
              <span className="receipt-item-label">{item.label}</span>
              <span className="receipt-item-price">${item.price.toFixed(2)}</span>
            </div>
          ))}
          <div className="receipt-rule" />
          <div className="receipt-line receipt-total">
            <span>TOTAL</span>
            <span>${displayTotal.toFixed(2)}</span>
          </div>
        </div>

        {result ? (
          <div className={`cooking-result ${result.includes("catch") || result.includes("correct") ? "result-good" : "result-ok"}`}>
            {result}
          </div>
        ) : (
          <div className="receipt-actions">
            <div className="receipt-hint">
              {selected !== null ? "Click confirm to flag this line" : "Click a line to flag it"}
            </div>
            <button className="cook-action-btn" onClick={handleConfirm}>
              {selected !== null ? "FLAG LINE" : "ALL CORRECT"} [ENTER]
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
