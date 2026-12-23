// Dag 10 · Kvittosida: visar det som skickades. Utan kvitto (t.ex. direkt via adressen) visar vi ett vänligt besked.
// UPPGIFT:
//   const { kvitto } = useLan();
//   kvitto === null → <Card rubrik="Ingen förfrågan"><p>Du har ingen skickad förfrågan att visa.</p><Link to="/">Till startsidan</Link></Card>
//   annars <Card rubrik="Förfrågan skickad"> med:
//     <p role="status">Tack! Dina grannar får din förfrågan.</p>
//     en <ul> där varje rad är <li key={pryl.id}>{pryl.namn}: {dagar} dagar, {formatPris(pryl.prisPerDag * dagar)}</li>
//     <p><strong>Totalt: {formatPris(kvitto.summa)}</strong></p>

import { useLan } from "../context/LanContext";
import Card from "../components/Card";
import { Link } from "react-router";
import { formatPris } from "../utils/format";
  
export default function Kvitto() {
  const { kvitto } = useLan();
  if (kvitto === null) {
    return <Card rubrik="Ingen förfrågan"><p>Du har ingen skickad förfrågan att visa.</p><Link to="/">Till startsidan</Link></Card>;
  }
  return (
    <Card rubrik="Förfrågan skickad">
      <p role="status">Tack! Dina grannar får din förfrågan.</p>
      <ul>
        {kvitto.rader.map(({ pryl, dagar }) => (
          <li key={pryl.id}>
            {pryl.namn}: {dagar} {dagar === 1 ? "dag" : "dagar"}, {formatPris(pryl.prisPerDag * dagar)}
          </li>
        ))}
      </ul>
      <p><strong>Totalt: {formatPris(kvitto.summa)}</strong></p>
      <Link to="/">Låna något mer</Link>
    </Card>
  )
}
