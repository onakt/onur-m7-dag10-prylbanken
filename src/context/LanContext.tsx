// Steg 3 · Context: dela data med många komponenter utan att skicka props genom varje nivå.
import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { Kvitto, Lan, LanAction } from "../types.ts";
import { lanReducer, totalSumma } from "../utils/lanReducer.ts";
import { useLocalStorage } from "../hooks/useLocalStorage.ts";

// Det som delas: listan och en funktion för att ändra den.
type LanContextVarde = {
  lan: Lan[];
  dispatch: (action: LanAction) => void;
  kvitto: Kvitto | null; // senaste skickade förfrågan, eller null om ingen skickats
  skickaForfragan: () => void; // gör kvitto av listan och tömmer den
};

// null betyder "ingen provider hittades". Det kontrollerar vi i useLan.
const LanContext = createContext<LanContextVarde | null>(null);

// Provider omger de komponenter som ska få tillgång till värdet.
export function LanProvider({ children }: { children: ReactNode }) {
  // Listan sparas i localStorage, så den finns kvar efter omladdning.
  const [lan, setLan] = useLocalStorage<Lan[]>("lan", []);

  // dispatch skickar en handling genom vår reducer från dag 6. prev är alltid senaste listan.
  function dispatch(action: LanAction) {
    setLan((prev) => lanReducer(prev, action));
  }

  // Dag 10 · Kvittot hålls bara i minnet (useState). Laddar man om sidan är det borta, och det är ok här.
  const [kvitto, setKvitto] = useState<Kvitto | null>(null);

  // UPPGIFT: om lan är tom, gör ingenting (return). Annars:
  //   setKvitto({ rader: lan, summa: totalSumma(lan) });  och sedan  dispatch({ typ: "tomma" });
  function skickaForfragan() {
    if (lan.length === 0) return;
    setKvitto({ rader: lan, summa: totalSumma(lan) });
    dispatch({ typ: "tomma" });
  }

  return <LanContext.Provider value={{ lan, dispatch, kvitto, skickaForfragan }}>{children}</LanContext.Provider>;
}

// Egen hook som alla komponenter använder. Den ger ett tydligt fel om man glömt provider.
export function useLan(): LanContextVarde {
  const varde = useContext(LanContext);
  if (varde === null) {
    throw new Error("useLan måste användas inuti en LanProvider");
  }
  return varde;
}
