# Expenxe

Web app per segnare le spese di lavoro dal telefono e generare a fine mese la nota spese compilata sul proprio modello.

- App: **https://emanuelegoratti.github.io/expenxe/** (da aprire in Safari sull'iPhone)
- Guida: [Expenxe installarla sull'iPhone.pdf](Expenxe%20installarla%20sull'iPhone.pdf) · English: [Expenxe install it on your iPhone.pdf](Expenxe%20install%20it%20on%20your%20iPhone.pdf)

> **English:** web app for iPhone that fills in the "Travel and Living Expenses" report. Record each
> expense with a photo during the month; at month end it creates the Invoice and Receipt files and the
> numbered documents. Data stays on the phone. Install from Safari (≡ → Share → Add to Home Screen) and
> follow the English guide above.

## Pubblicazione (GitHub Pages, gratis)

1. Crea un repository su GitHub, ad esempio `expenxe`.
2. Carica tutti i file di questa cartella nella radice del repository.
3. Settings → Pages → Source: "Deploy from a branch", branch `main`, cartella `/ (root)`.
4. Dopo un minuto l'app è su `https://<tuo-utente>.github.io/expenxe/`.

Il repository può essere pubblico: contiene solo il codice. Spese, foto e modello restano nel telefono.

## Installazione su iPhone

1. Apri l'indirizzo in **Safari** (non in un'altra app).
2. ≡ a sinistra dell'indirizzo (in basso, iOS 26; con la barra compatta è ⋯) → Condividi → "Aggiungi alla schermata Home", con "Apri come app web" attiva.
3. Apri sempre l'app dall'icona: i dati sono legati a quella installazione.

## Primo avvio

Impostazioni (⚙︎): scrivi nome e cognome (obbligatori: finché mancano l'app non registra spese), poi carica il file nota spese di un mese qualsiasi. Le righe dei giorni vengono svuotate ogni volta che generi il file.

Per avere il file sull'iPhone: invialo a te stesso per mail (es. Outlook), apri l'allegato → Condividi → Salva su File (sull'iPhone o in iCloud Drive / OneDrive), poi in Expenxe Carica modello e sceglilo da File.

Chi presenta solo il file Receipt attiva "Solo scontrini (Receipt), niente Invoice": le nuove spese sono sempre scontrini e il pulsante Fattura si spegne. Lo storico non cambia: le spese già salvate restano come sono, anche quando si modificano.

## Ogni mese

- Durante il mese: **+ Spesa** → foto o PDF del documento (la lettura automatica compila i campi) → controlla → Salva.
- Per cambiare mese: frecce ‹ ›, oppure tocca il nome del mese e scegli dall'elenco dei 12 mesi.
- A fine mese: **Nota spese** → "Genera Invoice e Receipt" e i documenti (.zip o .pdf) → invia i file.
- Documenti di carta: **Elenco numerato** → scrivi il numero sullo scontrino e spunta la riga. Se poi aggiungi una spesa precedente e i numeri cambiano, la riga si toglie la spunta e dice "scritto #4, ora è #5".
- "Cancella mese" elimina definitivamente spese e allegati del mese: usalo solo dopo il backup.

La guida completa (iOS 26) è in `Expenxe installarla sull'iPhone.pdf`, in inglese in `Expenxe install it on your iPhone.pdf`. Gli screenshot si rifanno con `tools/screenshots` (vedi l'intestazione di `shoot.mjs`).

Più spese nella stessa cella (es. due taxi lo stesso giorno) vanno come formula, `=18+30`, nell'ordine dei numeri in colonna F: chi controlla vede i singoli importi.

Le versioni del modello non hanno tutte le stesse colonne (es. senza "Drinks, food to office" Office supply è in T e Swiss VAT in U): l'app mette ogni voce nella colonna la cui intestazione (riga 5) la descrive, preferendo le colonne visibili. Le voci che nel modello caricato non hanno una colonna visibile non vengono proposte (es. nel modello senza "Car wash, small parts" manca "Auto: lavaggio, ricambi").

Valute: EUR, CHF, CNY, USD e altre; la conversione in euro la fa il modello con la sua tabella cambi.

## Aggiornare l'app

Dopo aver modificato i file, cambia `VERSION` in `sw.js` (es. `expenxe-46`) e `APP_VERSION` in `index.html`, così i telefoni scaricano la nuova versione.
