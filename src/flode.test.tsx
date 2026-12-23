// Dag 10 · Flödestester: vi testar som en användare, hela vägen. Inga detaljer om hur koden är uppbyggd.
// UPPGIFT (eftermiddagen): skriv testerna själva. Börja med it.todo-raderna nedan, ett i taget.
// Hjälp: renderApp("/") startar appen på en adress. mockaFetchOk(prylar) låtsas-hämtar. userEvent.setup() klickar och skriver.
// Titta på src/App.test.tsx och src/pages/*.test.tsx för exempel. Facit har färdiga flöden i src/flode.test.tsx.
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { mockaFetchFel, mockaFetchOk } from "./test/hjalp";
import { prylar } from "./data/prylar";
import { renderApp } from "./test/renderApp";
import { getByRole, screen, within } from "@testing-library/react";
import { formatPris } from "./utils/format";

describe("Flöde: låna en pryl från början till slut", () => {
  it("sök fram Borrmaskin, öppna detaljsidan, låna, ändra till 3 dagar, skicka förfrågan och se kvittot", async () => {
    const user = userEvent.setup();
    mockaFetchOk(prylar);
    renderApp("/");

    // Vänta på article-korten
    await screen.findAllByRole("article");

    // Sök fram borrmaskin
    await user.type(screen.getByLabelText("Sök"), "borr");
    expect(screen.getByText(`Visar 1 av ${prylar.length} prylar`)).toBeInTheDocument();

    // Öppna detaljsidan för borrmaskin
    await user.click(screen.getByRole("link", { name: "Borrmaskin" }));
    expect(screen.getByRole("heading", { level: 2, name: "Borrmaskin" })).toBeInTheDocument();

    // Låna på detaljsidan
    const lanaKnapp = screen.getByRole("button", { name: "Låna" });
    await user.click(lanaKnapp);
    expect(lanaKnapp).toBeDisabled();

    // Tillbaka till startsidan
    await user.click(screen.getByRole("link", { name: "← Tillbaka till alla prylar" }));
    expect(screen.getByLabelText("Sök")).toBeInTheDocument();

    // Ändra lånet till 3 dagar
    const plusKnapp = screen.getByRole("button", { name: "Fler dagar: Borrmaskin" });
    const rad = plusKnapp.closest("li");
    if (!rad) throw new Error("Hittade ingen li-rad för Borrmaskin");

    expect(within(rad).getByText("1 dag")).toBeInTheDocument();
    await user.click(plusKnapp);
    await user.click(plusKnapp);
    expect(within(rad).getByText("3 dagar")).toBeInTheDocument();

    // Skicka förfrågan
    await user.click(screen.getByRole("button", { name: "Skicka förfrågan" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Tack! Dina grannar får din förfrågan.");

    // Se kvittot
    const borrmaskin = prylar.find((p) => p.namn === "Borrmaskin");
    if (!borrmaskin) throw new Error("Hittar inte Borrmaskin i mockdatan för prylar");

    expect(screen.getByText(`Borrmaskin: 3 dagar, ${formatPris(borrmaskin.prisPerDag * 3)}`)).toBeInTheDocument();
    expect(screen.getByText(`Totalt: ${formatPris(borrmaskin.prisPerDag * 3)}`)).toBeInTheDocument();

  });
  it("efter kvittot är Mina lån tom", async () => {
    const user = userEvent.setup();
    mockaFetchOk(prylar);
    renderApp("/");

    // Låna en borrmaskin från startsidan
    const kort = (await screen.findByRole("link", { name: "Borrmaskin" })).closest("article");
    await user.click(within(kort as HTMLElement).getByRole("button", { name: "Låna" }));

    const minaLanRubrik = screen.getByRole("heading", { name: "Mina lån" });
    const minaLanKort = minaLanRubrik.closest("section");
    if (!minaLanKort) throw new Error("Hittade inget section-kort för Mina Lån");

    expect(within(minaLanKort).getByText("Borrmaskin")).toBeInTheDocument();

    // Skicka förfrågan
    await user.click(screen.getByRole("button", { name: "Skicka förfrågan" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Tack! Dina grannar får din förfrågan.");

    // Tillbaka till startsidan och kontrollera att Mina lån är tom
    await user.click(screen.getByRole("link", { name: "Låna något mer" }));
    await screen.findAllByRole("article");

    const minaLanRubrikEfter = screen.getByRole("heading", { name: "Mina lån" });
    const minaLanKortEfter = minaLanRubrikEfter.closest("section");
    if (!minaLanKortEfter) throw new Error("Hittade inget section-kort för Mina lån");

    expect(within(minaLanKortEfter).getByText("Du har inte lånat något än.")).toBeInTheDocument();
    expect(within(minaLanKortEfter).queryByRole("listitem")).not.toBeInTheDocument();
    expect(within(minaLanKortEfter).queryByText("Borrmaskin")).not.toBeInTheDocument();

  });
});

describe("Flöde: lägg ut en egen pryl och låna den", () => {
  it("tomt formulär ger fel, rätt formulär ger tack och prylen syns på startsidan", async () => {
    const user = userEvent.setup();
    mockaFetchOk(prylar);
    renderApp("/");

    // Vänta på article-korten
    await screen.findAllByRole("article");

    // Gå till formuläret för att lägga ut en pryl
    await user.click(screen.getByRole("link", { name: /lägg ut/i }));
    const formular = screen.getByRole("form", { name: "Lägg ut en pryl" });

    // Tomt formulär ger fel
    await user.click(within(formular).getByRole("button", { name: "Lägg ut prylen" }));
    expect(await within(formular).findByRole("alert")).toHaveTextContent(/rätta \d+ fel innan du skickar\./i);
    expect(screen.getByLabelText("Namn på prylen")).toHaveAttribute("aria-invalid", "true");

    // Fyll i alla fält och skicka
    await user.type(screen.getByLabelText("Namn på prylen"), "Hammare");
    await user.selectOptions(screen.getByLabelText("Kategori"), "Verktyg");
    await user.type(screen.getByLabelText("Pris per dag (kr)"), "75");
    await user.type(screen.getByLabelText("Ditt namn"), "Onur");

    await user.click(within(formular).getByRole("button", { name: "Lägg ut prylen" }));
    expect(await within(formular).findByRole("status")).toHaveTextContent("Tack! Hammare är utlagd.");
    expect(within(formular).queryByRole("alert")).not.toBeInTheDocument();

    // Gå till startsidan, verifiera att prylen syns och låna den
    await user.click(screen.getByRole("link", { name: "Start" }));

    const nyPrylLank = await screen.findByRole("link", { name: "Hammare" });
    const nyPrylKort = nyPrylLank.closest("article");
    if (!nyPrylKort) throw new Error("Hittade inget kort för Hammare");

    await user.click(within(nyPrylKort).getByRole("button", { name: "Låna" }));

    const minaLanRubrik = screen.getByRole("heading", { name: "Mina lån" });
    const minaLanKort = minaLanRubrik.closest("section");
    if (!minaLanKort) throw new Error("Hittade inget kort för Mina lån");

    expect(within(minaLanKort).getByText("Hammare")).toBeInTheDocument();

  });
});

describe("Flöde: något går fel", () => {
  it("felmeddelande vid 500 och Försök igen laddar prylarna", async () => {
    const user = userEvent.setup();
    mockaFetchFel(500);
    renderApp("/");

    // Kolla att felmeddelandet visas
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Kunde inte hämta prylar (500)");

    // Byt mockdata så nästa fetch lyckas
    mockaFetchOk(prylar);
    await user.click(within(alert).getByRole("button", { name: "Försök igen" }));

    expect(await screen.findAllByRole("article")).toHaveLength(prylar.length);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

  });
  it("okänd adress ger Sidan finns inte med länk hem", async () => {
    const user = userEvent.setup();
    mockaFetchOk(prylar);
    renderApp("/finns-inte");

    expect(await screen.findByRole("heading", { name: "Sidan finns inte" })).toBeInTheDocument();
    expect(screen.getByText("Den här adressen leder ingenstans.")).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Gå till startsidan" }));

    expect(await screen.findAllByRole("article")).toHaveLength(prylar.length);
    expect(screen.getByLabelText("Sök")).toBeInTheDocument();

  });
});

describe("Flöde: favoriter och filter", () => {
  it("favorit, Bara lediga (6 av 8) och Rensa filter (8 av 8)", async () => {
    const user = userEvent.setup();
    mockaFetchOk(prylar);
    renderApp("/");

    // Alla 8 prylar visas
    const kort = await screen.findAllByRole("article");
    expect(kort).toHaveLength(prylar.length);

    // Markera Borrmaskin som favorit
    const borrmaskinKort = (await screen.findByRole("link", { name: "Borrmaskin" })).closest("article");
    if (!borrmaskinKort) throw new Error("Hittade inte kortet för Borrmaskin");

    const favoritKnapp = within(borrmaskinKort).getByRole("button", { name: "Favorit: Borrmaskin" });
    expect(favoritKnapp).toHaveAttribute("aria-pressed", "false");

    await user.click(favoritKnapp);
    expect(favoritKnapp).toHaveAttribute("aria-pressed", "true");

    // Aktivera filter "Bara lediga"
    const filter = screen.getByRole("form", { name: "Filtrera prylar" });
    const checkbox = within(filter).getByRole("checkbox", { name: "Bara lediga" });

    expect(checkbox).not.toBeChecked();
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(screen.getAllByRole("article")).toHaveLength(6);
    expect(screen.getByText(/6 av 8/i)).toBeInTheDocument();

    // Rensa filter
    await user.click(within(filter).getByRole("button", { name: "Rensa filter" }));
    expect(checkbox).not.toBeChecked();
    expect(screen.getAllByRole("article")).toHaveLength(prylar.length);
    expect(screen.getByText(/8 av 8/i)).toBeInTheDocument();

  });
});
