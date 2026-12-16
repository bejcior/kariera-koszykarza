# Kariera koszykarza – kontekst projektu

Przeglądarkowy symulator kariery koszykarza (16–40 lat), wzorowany na minigrze „Simulador de carrera” z copero.com.ar (wersja piłkarska), przeniesiony na koszykówkę i mocno rozbudowany. Interfejs i wszystkie teksty są po polsku.

## Zasady pracy

### Zanim zaczniesz
- Przy większej zmianie najpierw przedstaw krótki plan (co, w których plikach, jakie ryzyko) i poczekaj na moją akceptację.
- Jeśli polecenie da się zrozumieć na dwa sposoby, zapytaj, zamiast zgadywać.
- Nie zmieniaj balansu ani mechanik (szanse, progi, tempo rozwoju) bez mojej zgody, nawet przy okazji innej zmiany.

### Git
- Jedna zmiana = jeden commit, z krótkim opisem po polsku w trybie „Dodaje…”, „Naprawia…”, „Zmienia…”.
- Większe funkcje rób na osobnej gałęzi i scalaj do main dopiero, gdy testy przechodzą.
- Nie wypychaj na main niczego, co nie przeszło `npm test`.

### Testy
- Po każdej zmianie logiki uruchamiaj `npm test` (400 losowych karier, sprawdza zasady gry).
- Do każdej nowej zasady gry dopisz sprawdzenie w tests/simulation.mjs (tak jak „brak NBA przed draftem” czy „zasada 65 meczów”).
- Nigdy nie usuwaj ani nie osłabiaj testu tylko po to, żeby przeszedł – najpierw ustal, czy błąd jest w kodzie, czy w teście.
- Po zmianach wpływających na balans podaj mi liczby przed i po: medianę szczytowego OVR, odsetek karier w NBA, odsetek wybranych w drafcie, średnią liczbę trofeów.

### Sprawdzanie w przeglądarce
- Po każdej zmianie wyglądu sprawdź grę w przeglądarce na szerokości komputera i telefonu (390 px) i upewnij się, że w konsoli nie ma błędów.
- Rozegraj przynajmniej jedną pełną karierę do podsumowania.

### Kod
- Kod piszemy po angielsku: nazwy plików, zmiennych, funkcji, stałych i komentarze. Po polsku zostają tylko teksty widoczne dla gracza (interfejs gry) oraz opisy commitów.
- Kod ma być przejrzysty i wyglądać ludzko: czytelne nazwy, krótkie funkcje. Komentarze tylko tam, gdzie wyjaśniają „dlaczego” (np. skąd wzór albo próg) – żadnych komentarzy powtarzających to, co widać w kodzie.
- Bez bundlera, frameworków i nowych bibliotek, chyba że wyraźnie o to poproszę. Zwykłe pliki JS ładowane po kolei w index.html.
- Gra ma działać po otwarciu index.html z dysku. Nie ładujemy obrazków z zewnątrz – flagi i trofea są rysowane w SVG w kodzie.
- Nowe treści (kluby, kraje, wydarzenia, nagrody) dodawaj w js/data.js jako dane, a nie jako warunki rozsiane po logice.
- Liczby wpływające na rozgrywkę trzymaj jako nazwane stałe z komentarzem, co oznaczają.
- Zachowaj zgodność zapisu gry: jeśli zmieniasz strukturę stanu S, stare zapisy w localStorage muszą się dalej wczytywać (dodaj numer wersji zapisu i konwersję).
- Dbaj o dostępność: obsługa klawiaturą, widoczny fokus, opisy aria dla elementów bez tekstu, czytelny kontrast.

### Teksty i treści
- Wszystkie teksty w grze po polsku, z polskimi znakami. Trzymaj się ustalonych nazw: OVR, POT, PPG, RPG, APG, „kontrakt dwustronny”, „wolny agent”.
- Nie kopiuj 1:1 treści ani grafik z Copero ani innych gier – wymyślaj własne.
- Kluby mają prawdziwe nazwy z dopiskiem o braku powiązań. Żadnych prawdziwych herbów, logotypów ani zdjęć zawodników (zamiast herbów są inicjały w barwach klubu).

### Dokumentacja i publikacja
- Po każdej nowej funkcji zaktualizuj README.md i CLAUDE.md, a zmianę dopisz do CHANGELOG.md (data + krótki opis).
- Po wypchnięciu na main sprawdź, czy strona na GitHub Pages działa, i podaj mi link.

### Na koniec każdego zadania
- Napisz krótko: co zmieniłeś, w których plikach, wynik testów i co sprawdziłeś w przeglądarce. Jeśli coś zostało niedokończone albo widzisz ryzyko – powiedz wprost.

## Struktura

Skrypty ładują się w index.html w tej kolejności (każdy korzysta z poprzednich):

- `js/data.js` – tryby (decyzje co 1/2/3 sezony), pozycje PG–C i po 3 style gry na pozycję, 198 krajów z flagami SVG i ustawieniami kadry, ligi, ~150 klubów (NBA 30, G League 30 z klubami macierzystymi, NCAA, licea USA, Europa, Australia, Argentyna), 18 wydarzeń z szansami.
- `js/trophies.js` – rysunki trofeów (puchar NBA, Euroliga, korona MVP, medale, odznaki kamieni milowych) i kafelki gabloty z dymkami.
- `js/game.js` – stan kariery `S`, kontrakty, draft, wymiany, decyzje, symulacja sezonu, rozwój OVR/POT.
- `js/scenes.js` – sceny pełnoekranowe: akcja w finale, negocjacje, pasek losowania, ceremonia draftu, ogłoszenia, powiadomienia.
- `js/ui.js` – ekrany (start, tożsamość, kariera, podsumowanie), zapis gry w localStorage, skróty klawiszowe, render.
- `tests/simulation.mjs` – test bez przeglądarki (vm + atrapa DOM).

Kod (nazwy, komentarze, komunikaty testu) jest po angielsku. Po polsku celowo zostają:
- teksty widoczne dla gracza,
- klucze localStorage (`kariera-koszykarza-zapis`, `kariera-koszykarza-tempo`) – zmiana skasowałaby zapisane kariery,
- tytuły trofeów (np. „Król strzelców …”) – trafiają do zapisu, a `trophyArtName` rozpoznaje po nich rysunek,
- kody ręki rzucającej `P`/`L` – są zapisane w stanie `S`.

**Układ na komputerze.** Na końcu `css/style.css` jest blok `@media (min-width:880px) and (min-height:600px)`, który dopasowuje każdy ekran do wysokości okna, żeby strona się nie przewijała. Wiersze osi siedzą w `.rows` z `style="--rows:N"` (liczba wierszy wieku z `timelineHtml`), a ich wysokość liczy CSS z jednostek kontenera (`cqh`) – od 42 px do 16 px. Przewijać się wewnątrz mogą tylko: oś przy rozwiniętym rozpisie sezonów, lewa kolumna przy bardzo długiej decyzji i lista klubów w podsumowaniu przy kilkunastu klubach. Blok `… and (max-height:700px)` zagęszcza układ na niskich laptopach (1280×720).

**Układ na telefonie.** Blok `@media (max-width:879px) and (min-height:560px)` robi to samo na telefonie trzymanym pionowo (i tablecie, z kolumną do 640 px): nagłówek w jednej linii, zakładki Decyzja / Przebieg kariery, oś z `cqh` (maks. 40 px, na niskich telefonach od 15 px). Podsumowanie ma `.sum-body` – na komputerze `display:contents`, na telefonie przewijaną ramkę nad przyciskami. Poziomy telefon (poniżej 560 px wysokości) zostaje przy przewijanej stronie. `main` ma `overflow:clip`, bo animacja wejścia ekranu przesuwa go o 10 px. Przy zmianach wyglądu sprawdź rozdzielczości 1280×720, 1366×768, 1536×864 i 1920×1080 oraz telefony 360×640, 375×667 i 390×844.

**Dostępność.** `render()` zapamiętuje fokus (`rememberFocus` / `restoreFocus` po atrybutach `data-*`), a zmiana ekranu przenosi go na nagłówek (`focusScreen`). `openOverlay` ustawia `inert` na tle i oddaje fokus po `closeOverlay`. Komunikaty dla czytników ekranu idą przez `announce()` do `#announce` (`aria-live`). Kolor tekstu na kolorach klubów i ramkach OVR wybiera `readableOn()` z progiem `MIN_TEXT_CONTRAST` (4,5:1, WCAG AA).

## Najważniejsze mechaniki

- **OVR i POT**: start OVR 50, potencjał losowany 60–96. Do 28 lat zawodnik co sezon odrabia część dystansu do POT (szybciej przy dużej liczbie minut), potem spadek. Przełomowy sezon +2–4 POT, ława −2–3 POT. Wydarzenia w młodym wieku zmieniają POT o połowę zmiany OVR.
- **Ścieżka startu**: kraj ma ligę domową; USA/Kanada/Afryka/Ameryka Środkowa → licea USA (do 18 lat) → NCAA (18–22 lata, maks. 4 sezony, tylko amatorzy).
- **Draft NBA**: 19–22 lata, prognoza wyboru z (OVR + POT) / 2, loteria czterech najsłabszych drużyn, 1. runda = 4 lata, wybory 46–60 = kontrakt dwustronny w G League. Do NBA tylko przez draft, po nieudanym drafcie albo od 23 lat.
- **Kontrakty**: pensja zależy od ligi i OVR względem klubu; negocjacje +25% / +50% z ryzykiem wycofania oferty; wykup poza NBA; wymiany w NBA (prośba 60% albo wymiana bez pytania).
- **Finały**: pierwszy finał w bloku rozstrzyga gracz. Szansa z OVR: 0,2 + (OVR − 50) × 0,012, plus trudność akcji i premia stylu gry.
- **Nagrody**: zasada 65 meczów w NBA (nie dotyczy All-Star i Debiutanta roku), kamienie milowe, medale reprezentacji.
- **Wydarzenia**: każda ryzykowna opcja pokazuje szanse; wynik losuje się przed animacją paska.

## Uwagi

- Gra jest opublikowana na GitHub Pages: https://bejcior.github.io/kariera-koszykarza/ (repozytorium bejcior/kariera-koszykarza, gałąź main, folder główny).
- Kluby mają prawdziwe nazwy (z dopiskiem o braku powiązań), bez herbów – zamiast nich inicjały w barwach klubu. Przed publiczną publikacją rozważyć fikcyjne kluby.
- Pomysły na później: fikcyjne kluby z własnymi herbami.
