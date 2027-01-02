// src/components/QuantityInput.tsx
// A cart quantity box that lets the buyer clear it and type a new number. The typed text is kept
// as a draft; the cart only changes once the draft is a whole number from 1 to MAX_QUANTITY, and
// leaving the box with nothing usable in it puts the current quantity back.
import type React from "react";
import { useState } from "react";
import { MAX_QUANTITY, parseQuantityInput } from "../lib/cart";

interface QuantityInputProps {
  quantity: number;
  label: string;
  onChange: (quantity: number) => void;
}

const QuantityInput: React.FC<QuantityInputProps> = ({ quantity, label, onChange }) => {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <input
      type="number"
      inputMode="numeric"
      min="1"
      max={MAX_QUANTITY}
      step="1"
      aria-label={label}
      value={draft ?? String(quantity)}
      onChange={(e) => {
        const raw = e.target.value;
        const parsed = parseQuantityInput(raw);
        if (parsed === null) {
          setDraft(raw);
          return;
        }
        // Over the cap: show the capped number rather than what was typed.
        setDraft(String(parsed));
        if (parsed !== quantity) onChange(parsed);
      }}
      onBlur={() => {
        setDraft(null);
      }}
      className="w-16 p-2 border rounded-sm bg-gray-700 text-lightText"
    />
  );
};

export default QuantityInput;
