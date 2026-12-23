// Dag 10 · Flödestester: vi testar som en användare, hela vägen. Inga detaljer om hur koden är uppbyggd.
// UPPGIFT (eftermiddagen): skriv testerna själva. Börja med it.todo-raderna nedan, ett i taget.
// Hjälp: renderApp("/") startar appen på en adress. mockaFetchOk(prylar) låtsas-hämtar. userEvent.setup() klickar och skriver.
// Titta på src/App.test.tsx och src/pages/*.test.tsx för exempel. Facit har färdiga flöden i src/flode.test.tsx.
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { mockaFetchOk } from "./test/hjalp";
import { prylar } from "./data/prylar";
import { renderApp } from "./test/renderApp";
import { screen } from "@testing-library/react";

describe("Flöde: låna en pryl från början till slut", () => {
  it.todo("sök fram Borrmaskin, öppna detaljsidan, låna, ändra till 3 dagar, skicka förfrågan och se kvittot", async () => {
    const user = userEvent.setup();
    mockaFetchOk(prylar);
    renderApp("/");

    // Vänta på article-korten
    await screen.findAllByRole("article");

    // Sök fram borrmaskin
    await user.type(screen.getByLabelText("Sök"), "borr");
    expect(screen.getByText(`Visar 1 av ${prylar.length} prylar`)).toBeInTheDocument();

    // Öppna detaljsidan för borrmaskin
    await user.click(screen.getByRole("link", {name: "Borrmaskin" }));

  });
  it.todo("efter kvittot är Mina lån tom");
});

describe("Flöde: lägg ut en egen pryl och låna den", () => {
  it.todo("tomt formulär ger fel, rätt formulär ger tack och prylen syns på startsidan");
});

describe("Flöde: något går fel", () => {
  it.todo("felmeddelande vid 500 och Försök igen laddar prylarna");
  it.todo("okänd adress ger Sidan finns inte med länk hem");
});

describe("Flöde: favoriter och filter", () => {
  it.todo("favorit, Bara lediga (6 av 8) och Rensa filter (8 av 8)");
});
