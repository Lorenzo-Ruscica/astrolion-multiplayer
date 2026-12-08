# 🪐 ASTROLION — Supernova Party (Edizione Italiana Multiplayer)

Versione web multiplayer in **pixel art spaziale**, interamente in **italiano**, ispirata a **Puffer Party** di *Krillion*.

## Come Avviare Subito
1. **Doppio clic su `index.html`** (funziona subito senza server o installazioni), **oppure**
2. **Doppio clic su `avvia_gioco.bat`** per servirlo su `http://localhost:8085`.
3. Per pubblicarlo online per chiunque (PC e smartphone), basta caricare questa cartella così com'è su **Vercel**, **Netlify** o **GitHub Pages** (100% statico, zero backend da configurare).

## Caratteristiche Incluse
- **Solo Multiplayer Live:**
  - **Partita Rapida (Orbita Pubblica):** matchmaking automatico con radar stanze + riempimento smart con Bot Spaziali italiani.
  - **Duello Classificato 1v1 (Rating Elo):** sistema competitivo Elo con gradi cosmici da *Recluta Spaziale* fino ad *Ammiraglio Quasar*.
  - **Stanze Private a 4 Lettere & Custom:** genera un codice a 4 lettere (es. `NOVA`) o un link diretto `?room=XXXX`, gioca online tra PC/telefoni diversi (via WebSocket TLS MQTT) o tra schede dello stesso browser (`BroadcastChannel`).
- **Meccaniche Fedeli a Puffer Party & Krillion:**
  - **Miccia Nascosta Condivisa** (`10–30s` predefinita) che non si azzera passando il turno.
  - **Regola di Sicurezza degli 8 Secondi:** se ricevi il Nucleo Supernova con meno di 8 secondi residui, il timer risale automaticamente a 8 secondi.
  - **Blocco Ripetizioni & Sinonimi + Fuzzy Autocorrect Italiano:** database pre-compilato offline con oltre **40 categorie** e migliaia di risposte e sinonimi italiani, tollerante agli errori di battitura.
  - **6 Gradi di Rarità Cosmica (Anni Luce):** *Polvere Cosmica (10)*, *Troppo Furbo (15)*, *Meteora (30)*, *Cometa Rara (60)*, *Nebulosa Oscura (85)* e **UNO SU UN QUASAR! (100)**.
  - **Hangar Pixel-Art & Audio Chiptune 8-bit:** 12 compagni spaziali sbloccabili con i *Frammenti Stellari ✦*, digitazione live visibile, modalità spettatore con emote e scheda risultato condivisibile senza spoiler.
