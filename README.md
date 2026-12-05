# 🐱 Cat World

Telegram-Mini-App + Bot, komplett auf **Cloudflare Workers + D1**. Ein einziger Worker liefert die Spieloberfläche, die API und den Bot-Webhook.

**Live:** https://catworld.janzen09m.workers.dev

## Spielprinzip
- 48 Katzen in 6 Seltenheiten (Gewöhnlich → Mythisch), als SVG gezeichnet, mit Mimik, Accessoires und Auren.
- Teamkatzen verdienen Coins (auch offline, max. 8 Std. Speicher); satte, glückliche Katzen verdienen mehr.
- Pflege: Füttern (15 Coins), Spielen (15 Min. Abklingzeit).
- 4 Truhen mit Glücksgarantie (Episch+ nach 10, Legendär+ nach 30). Doppelte Katzen → Sternensplitter → Level-Ups (bis Lv 10).
- Expeditionen (1/4/8 Std.), Tagesbonus (7-Tage-Serie), Glücksrad, Tagesaufgaben, Minispiele (Fischfang, Memory), Bestenliste, Einladungen (`/start ref_ID`), tägliche Erinnerung per Cron.
- Alle Spielregeln laufen serverseitig (initData-Prüfung per HMAC, atomare SQL-Updates gegen Doppelausgaben).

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
- `src/worker.js` API, Bot, Cron
- `src/client.js`, `src/style.css` Mini-App
- `build.js` bündelt alles nach `dist/`
