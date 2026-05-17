import { memo } from "react";
import { gameModes } from "@/src/data/game-modes";
import type { GameMode } from "@/src/types/game-mode";

interface ModeSwitcherProps {
  currentMode: GameMode;
  onChange: (mode: GameMode) => void;
}

export const ModeSwitcher = memo(function ModeSwitcher({ currentMode, onChange }: ModeSwitcherProps) {
  return (
    <div className="mode-switcher floating-panel">
      {gameModes.map((mode) => (
        <button
          key={mode.id}
          type="button"
          className={mode.id === currentMode ? "mode-switch-chip active" : "mode-switch-chip"}
          onClick={() => onChange(mode.id)}
        >
          <strong>{mode.shortTitle}</strong>
          <span>{mode.actionHint}</span>
        </button>
      ))}
    </div>
  );
});
