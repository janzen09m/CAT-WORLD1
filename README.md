# 🐱 Cat World

Telegram-Mini-App + Bot, komplett auf **Cloudflare Workers + D1**. Ein einziger Worker liefert die Spieloberfläche, die API und den Bot-Webhook.

**Live:** https://catworld.janzen09m.workers.dev

## Spielprinzip
- **Jede Katze ist einzigartig.** Sie besteht aus 7 Genen (Fell, Muster, Musterfarbe, Augen, Accessoire, Aura, Wangen). Jede Kombination gibt es nur einmal. Aus den Genen ergibt sich der Katzenwert und daraus die Seltenheit (Gewöhnlich → Mythisch). Dokument dazu: `tools/rarity.js` erzeugt „Was macht eine krasse Katze aus?“.
- Teamkatzen verdienen Coins (auch offline, max. 8 Std. Speicher); satte, glückliche Katzen verdienen mehr. Verdiente Coins gehen nie verloren, auch nicht beim Team-Wechsel.
- Pflege: Füttern (15 Coins), Spielen (15 Min. Abklingzeit).
- 4 Truhen mit Glücksgarantie (Episch+ nach 10, Legendär+ nach 30), Level-Ups mit Sternensplittern (bis Lv 10).
- **Handel:** Markt (5 % Gebühr), 1:1-Tausch mit Coin-Ausgleich, Sammler-Profile, Weltrang jeder Katze.
- Expeditionen, Tagesbonus, Glücksrad, Tagesaufgaben, Minispiele, Bestenliste, Einladungen (`/start ref_ID`), Erinnerung per Cron.
- Im Profil erklärt das ❓ das ganze Spiel.
- **Admin** (Telegram-ID `8979248747`, per `ADMIN_ID` änderbar): Statistiken, Spielerliste mit Suche, Sperren, Einzelnachricht, Rundnachricht an alle.
- Alle Regeln laufen serverseitig (initData-Prüfung per HMAC, atomare SQL-Updates).

## Einrichtung
1. Bot bei [@BotFather](https://t.me/BotFather) anlegen (`/newbot`) und Token kopieren.
2. Cloudflare → Workers → **catworld** → Settings → *Variables and Secrets* → Secret **`BOT_TOKEN`** hinzufügen (oder `wrangler secret put BOT_TOKEN`).
3. Einmalig `https://catworld.janzen09m.workers.dev/setup` öffnen: setzt Webhook, Menü-Button „Cat World spielen“, Befehle und Beschreibung.
4. Im Bot `/start` senden – fertig.

Die D1-Tabellen werden beim ersten Aufruf automatisch angelegt.

## Entwicklung
```
bun install
bun run test          # Spiellogik-Tests (D1-Mock)
bun run dev         # lokaler Server auf :8787 (?dev=1 umgeht Telegram-Login)
bun run deploy      # bauen + wrangler deploy
```

## Struktur
- `src/shared.js` Spieldaten & Formeln (Client + Server)
- `src/cat.js` SVG-Katzen & Truhen
- `src/worker.js` API, Bot, Cron, Admin
- `tools/sim.js` Truhen-Simulation, `tools/rarity.js` Seltenheits-Dokument
- `vercel.json` leitet alte Vercel-Adresse auf den Worker um
- `src/client.js`, `src/style.css` Mini-App
- `build.js` bündelt alles nach `dist/`
