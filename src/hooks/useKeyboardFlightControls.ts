"use client";

import { useEffect, useState } from "react";

export interface KeyboardFlightState {
  left: boolean;
  right: boolean;
  up: boolean;
}

export function useKeyboardFlightControls(enabled: boolean) {
  const idleState: KeyboardFlightState = {
    left: false,
    right: false,
    up: false,
  };
  const [state, setState] = useState<KeyboardFlightState>({
    left: false,
    right: false,
    up: false,
  });
  const [boostTrigger, setBoostTrigger] = useState(0);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();

      if (key === "a") {
        setState((current) => ({ ...current, left: true }));
      }
      if (key === "d") {
        setState((current) => ({ ...current, right: true }));
      }
      if (key === "w") {
        setState((current) => ({ ...current, up: true }));
      }
      if (event.code === "Space") {
        event.preventDefault();
        setBoostTrigger((current) => current + 1);
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();

      if (key === "a") {
        setState((current) => ({ ...current, left: false }));
      }
      if (key === "d") {
        setState((current) => ({ ...current, right: false }));
      }
      if (key === "w") {
        setState((current) => ({ ...current, up: false }));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [enabled]);

  return {
    state: enabled ? state : idleState,
    boostTrigger,
  };
}
