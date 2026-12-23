# STEG. – Headless WooCommerce

[Besök skobutiken](https://headless-woocommerce-store.vercel.app/)

STEG. är en skobutik med en egen frontend byggd i React och Vite. Butiken använder WooCommerce Store API för att hämta produkter, hantera varukorgen och skicka ordrar till WooCommerce. Betalningen i kassan sker via Stripe.

## Administration

I WordPress admin hanterar du produkter, priser, lagersaldon, rabattkoder och ordrar via tillägget WooCommerce. När du ändrar en produkt hämtar butiken den uppdaterade informationen via WooCommerce API.

## Testa rabattkoden

1. Lägg ett par skor i varukorgen.
2. Öppna varukorgen och skriv `Vinter2026` i fältet Discount code.
3. Klicka på Apply för att få 10 % rabatt. Rabatten visas i varukorgen och följer med till kassan.

## Projektstruktur

| `client/src/App.jsx` | Definierar butikens sidvägar med React Router. |
| `client/src/pages/` | Startsida, produktlista, produktsida, varukorg, kassa och orderbekräftelse. |
| `client/src/components/` | Återanvändbara komponenter för sidhuvud, sidfot och laddningsindikator. |
| `client/src/context/` | Delar varukorgen mellan sidorna och hanterar API-anrop för varukorg, rabattkoder och kassa. |
| `client/src/utils/` | Hjälpfunktion för att formatera priser. |
| `client/vercel.json` | Hanterar sidvägar och vidarebefordrar API-anrop till WordPress. |
| `docker-compose.yml` | Konfigurerar WordPress, MySQL och phpMyAdmin för lokal utveckling. |

React-appen körs på Vercel. WordPress och MySQL körs i Docker på en Ubuntu-server hos Oracle Cloud.
