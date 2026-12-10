# Locoia Roasters — e-commerce

Sito e-commerce di una torrefazione artigianale di specialty coffee, realizzato come progetto scolastico di gruppo.

Il sito è statico (HTML, CSS e JavaScript, senza framework né server): **nessun ordine reale viene elaborato** e nessun dato viene inviato.

## Funzionalità

- **Catalogo** di 10 prodotti in tre categorie (Caffè, Accessori, Box), caricato da un file JSON.
- **Ricerca** per nome, note di degustazione e descrizione.
- **Filtri** per categoria e **ordinamento** per prezzo.
- **Scheda prodotto** con descrizione, note di degustazione e scelta della variante (macinatura o modello).
- **Carrello** laterale salvato nel browser, con quantità modificabili e barra di avanzamento verso la spedizione gratuita.
- **Spedizione** a 4,90 €, gratuita da 50 €.
- **Iscrizione** con nome ed email: gli iscritti ricevono il **10% di sconto sul primo acquisto**.
- **Checkout** con controllo dei campi in tempo reale e numero d'ordine simulato.
- **Animazioni**: sacchetto 3D nella prima schermata, parallasse, contatori, card con effetto tilt. Vengono disattivate se il sistema chiede di ridurre il movimento.
- **Accessibilità**: navigazione da tastiera, etichette per gli screen reader, chiusura delle finestre con Esc.

## Come avviarlo

Il catalogo viene caricato con `fetch`, che non funziona aprendo `index.html` con doppio clic (`file://`). Serve un piccolo server locale nella cartella `locoia`:

- **Visual Studio Code**: estensione *Live Server*, poi tasto destro su `locoia/index.html` → *Open with Live Server*.
- **Python**: dalla cartella del progetto

  ```
  python -m http.server 8000 --directory locoia
  ```

  e aprire http://localhost:8000 nel browser.

## Struttura

```
ecommerce-locoia/
├── README.md
├── .gitignore
└── locoia/
    ├── index.html          pagina unica del sito
    ├── css/style.css       stile, layout e animazioni
    ├── js/app.js           catalogo, carrello, iscrizione, checkout
    └── json/prodotti.json  dati dei prodotti
```

### Aggiungere o modificare un prodotto

Ogni prodotto in `locoia/json/prodotti.json` ha questi campi:

| Campo | Significato |
|---|---|
| `id` | numero univoco |
| `nome` | nome mostrato nel catalogo |
| `categoria` | `Caffè`, `Accessori` o `Box` |
| `prezzo` | prezzo in euro, con il punto per i decimali |
| `immagine` | indirizzo dell'immagine |
| `descrizione` | testo della scheda prodotto |
| `note_degustazione` | note mostrate nella card |
| `tostatura` | `Chiara`, `Media`, `Scura` oppure `N/A` per gli accessori |
| `disponibile` | `false` mostra il prodotto come esaurito |
| `varianti` | elenco delle opzioni selezionabili |

## Limiti noti

- Carrello, iscrizione e stato dello sconto sono salvati nel `localStorage` del browser: cambiando browser o cancellando i dati di navigazione si perdono, e lo sconto di benvenuto torna disponibile.
- Le immagini dei prodotti sono caricate da Unsplash: senza connessione non vengono mostrate.

## Gruppo

- federicomomi-bit
- kevin.zhao
- giovanniridolfo
