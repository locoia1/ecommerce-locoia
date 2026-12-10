# Locoia Roasters — Specialty Coffee E-Commerce

Progetto di sviluppo web per la realizzazione di un e-commerce di nicchia dedicato alla torrefazione artigianale e alla vendita di caffè specialty, accessori per l'estrazione e box degustazione.

## Presentazione del Brand
**Locoia Roasters** nasce con l'obiettivo di portare l'esperienza della torrefazione artigianale direttamente a casa dei clienti. Il catalogo offre miscele selezionate e monorigini (con possibilità di scegliere il tipo di macinatura in base al metodo di estrazione), accessori professionali e kit degustazione pensati sia per i neofiti che per gli appassionati.

## Stack Tecnologico
Il progetto è sviluppato interamente senza l'ausilio di framework esterni, seguendo le specifiche tecniche richieste:
* **HTML5:** Struttura semantica delle pagine.
* **CSS3:** Layout responsive basato su CSS Grid (catalogo) e Flexbox (header, modali, carrello laterale).
* **JavaScript (ES6+):** Caricamento dinamico dei prodotti tramite JSON, filtri e ricerca in tempo reale, gestione modali, logica del carrello con persistenza tramite `localStorage` e validazione del form di checkout.

## Istruzioni per l'avvio in locale
1. Clonare il repository sul proprio computer:
   ```bash
   git clone https://github.com/locoia1/ecommerce-locoia.git
   ```
2. Avviare un server locale nella cartella `locoia`, perché il catalogo viene caricato con `fetch` e non funziona aprendo `index.html` con doppio clic:
   * **Visual Studio Code:** estensione *Live Server*, poi tasto destro su `locoia/index.html` → *Open with Live Server*;
   * **Python:**
     ```bash
     python -m http.server 8000 --directory locoia
     ```
     e aprire http://localhost:8000 nel browser.

## Test
Con il server locale avviato, aprire `test.html` (per esempio http://localhost:8000/test.html): la pagina controlla in automatico i calcoli del carrello, lo sconto iscritti, la spedizione gratuita, il limite di quantità e il controllo dei prodotti, e mostra quanti test sono superati.
