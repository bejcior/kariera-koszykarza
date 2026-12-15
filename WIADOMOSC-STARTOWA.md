Cześć! Przenoszę do ciebie projekt, który rozwijałem w czacie na claude.ai. Pliki są w tym folderze. Poniżej masz cały kontekst – przeczytaj go, a potem zrób zadania z końca wiadomości.

## Co to jest

„Kariera koszykarza” – przeglądarkowy symulator kariery koszykarza od 16. do 40. roku życia. Wzorowałem się na minigrze „Simulador de carrera” z copero.com.ar (wersja piłkarska), przeniesionej na koszykówkę i mocno rozbudowanej. Cały interfejs i teksty są po polsku. Szczegóły techniczne są też w CLAUDE.md i README.md.

## Jak wygląda gra

1. Ekran startowy: wybór trybu – Intensywny (decyzja co sezon), Normalny (co 2 sezony), Ekspresowy (co 3 sezony). Jest też przycisk „Kontynuuj”, jeśli w przeglądarce jest zapisana kariera.
2. Tworzenie zawodnika: nazwisko i numer na koszulce, ręka rzucająca, narodowość (198 krajów z flagami rysowanymi w SVG, z wyszukiwarką), pozycja wybierana na połowie boiska (PG, SG, SF, PF, C) i jeden z trzech stylów gry przypisanych do pozycji.
3. Ekran kariery: po lewej karta zawodnika (OVR, pasek rozwoju do POT, wiek, wartość rynkowa, kontrakt z kropkami pozostałych lat, sumy meczów i średnie PPG/RPG/APG, gablota z narysowanymi trofeami i dymkami po najechaniu) i panel decyzji. Po prawej oś wieku, która wypełnia się wierszami: klub, OVR, mecze, PPG, RPG, APG. Wiersz można rozwinąć do rozpisu sezon po sezonie. Na dole wiersz reprezentacji.
4. Podsumowanie: karta zawodnika ze szczytowym OVR, POT i wartością, draft, zarobki, reprezentacja z medalami, nagrody indywidualne, kamienie milowe, kafelki wszystkich klubów w ich barwach. Przycisk „Kopiuj wynik”.

## Mechaniki

- **Rozwój**: start OVR 50, potencjał (POT) losowany 60–96. Do 28 lat zawodnik co sezon odrabia część dystansu do POT – szybciej, gdy dużo gra (+20%), wolniej na ławce (−35%). Po 28 latach spadek. Przełomowy sezon +2–4 POT, siedzenie na ławce −2–3 POT. Wyniki wydarzeń w młodym wieku przesuwają POT o połowę zmiany OVR. Skauci pokazują POT jako przedział, który zawęża się z wiekiem.
- **Style gry** (po 3 na pozycję, np. PG: Mózg gry, Rozgrywający-strzelec, Penetrator; C: Obrońca obręczy, Podkoszowy, Rozciągający środkowy). Zmieniają mnożniki statystyk, premie w finałach, nagrody i tempo rozwoju.
- **Start kariery**: w lidze domowej kraju. USA, Kanada, Afryka i Ameryka Środkowa zaczynają w amerykańskich liceach (do 18 lat), potem NCAA (18–22 lata, maks. 4 sezony, tylko amatorzy – kto podpisał zawodowy kontrakt, nie wraca na uczelnię). Reszta Europy – europejskie akademie, Ameryka Południowa – Argentyna, Azja Wschodnia i Oceania – Australia, Bliski Wschód – Turcja.
- **Draft NBA**: 19–22 lata, prognoza wyboru z (OVR + POT) / 2, szanse na 1. rundę / 2. rundę / brak wyboru. Loteria czterech najsłabszych drużyn. 1. runda = 4 lata kontraktu (pensja zależna od numeru), wybory 31–45 = 2 lata, 46–60 = kontrakt dwustronny w G League. Do NBA można trafić tylko przez draft, po nieudanym drafcie albo od 23 lat.
- **Ceremonia draftu**: przewijające się wybory, pauza „Z wyborem numer…”, karta drużyny z konfetti.
- **G League**: 30 drużyn powiązanych z klubami NBA, kontrakty dwustronne, awans do NBA do klubu macierzystego.
- **Kontrakty**: pensja zależy od ligi i OVR względem poziomu klubu. Po wygaśnięciu – wolny agent. Negocjacje: przyjęcie, +25% albo +50% i dłuższa umowa, z ryzykiem wycofania oferty. Poza NBA możliwy wykup przez mocniejszy klub. W NBA okno wymian (prośba o wymianę 60% / odmowa −2 OVR) i wymiany bez pytania.
- **Wydarzenia**: 18 rodzajów z jawnymi szansami, np. obóz w górach Kolorado (50% +5 / 50% −2), turniej 3×3 (45% +4 / 35% bez zmian / 20% −3), rok kontraktowy, reality TV. Wynik losuje się przed animacją paska.
- **Kontuzje**: poważny uraz z wyborem – szybki powrót (55% bez strat / 45% −6 OVR) albo rehabilitacja (−2 OVR i pół sezonu przerwy).
- **Finały**: pierwszy finał w bloku sezonów rozgrywa gracz – tablica wyników, 3 sekundy, wybór: rzut za trzy, wejście pod kosz, podanie. Szansa = 0,2 + (OVR − 50) × 0,012, plus trudność akcji i premia stylu. Wygrana pokazuje animację pucharu.
- **Nagrody**: mistrzostwa lig, Euroliga, MVP, MVP finałów, All-Star, Piątka sezonu, Debiutant roku, Król strzelców, Obrońca roku, Lider asyst i zbiórek, medale reprezentacji, 13 kamieni milowych. W NBA obowiązuje zasada 65 meczów (nie dotyczy All-Star i Debiutanta roku).
- **Animacje**: pasek losowania szans (sam znika, tylko „Pomiń”), liczniki odliczające wartości, pulsujący OVR, powiadomienia o trofeach, przełącznik tempa (normalne / szybkie / bez animacji).
- **Sterowanie**: klawisze 1–9 wybierają opcję, spacja/Enter pomija animację, Esc wraca z negocjacji. Na telefonie zakładki „Decyzja” i „Przebieg kariery”.
- **Zapis**: kariera zapisuje się sama w localStorage po każdej decyzji.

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
- Do każdej nowej zasady gry dopisz sprawdzenie w tests/symulacja.mjs (tak jak „brak NBA przed draftem” czy „zasada 65 meczów”).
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
- Nowe treści (kluby, kraje, wydarzenia, nagrody) dodawaj w js/dane.js jako dane, a nie jako warunki rozsiane po logice.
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

## Pomysły na później

Galeria sław zapisanych karier, wyzwanie dnia (to samo losowanie dla wszystkich), fikcyjne kluby z własnymi herbami.

## Zadania na teraz

1. Przeczytaj CLAUDE.md, README.md i CHANGELOG.md, przejrzyj pliki i uruchom `npm test`, żeby sprawdzić, czy wszystko działa.
2. Zainicjuj repozytorium git w tym folderze i zrób pierwszy commit z opisem po polsku.
3. Za pomocą gh utwórz publiczne repozytorium „kariera-koszykarza” na moim koncie GitHub (bejcior) i wypchnij kod.
4. Włącz GitHub Pages z gałęzi main (folder główny), żeby gra była dostępna pod adresem https://bejcior.github.io/kariera-koszykarza/
5. Sprawdź, czy strona się otwiera, i podaj mi link.
6. Przepisz kod na angielski zgodnie z zasadami (na osobnej gałęzi):
   - nazwy plików: js/dane.js → js/data.js, js/trofea.js → js/trophies.js, js/gra.js → js/game.js, js/sceny.js → js/scenes.js, js/widok.js → js/ui.js, tests/symulacja.mjs → tests/simulation.mjs (zaktualizuj index.html, package.json i test),
   - nazwy zmiennych, funkcji i stałych, które są po polsku – na angielskie,
   - komentarze na angielski; usuń te, które tylko powtarzają kod, zostaw te, które wyjaśniają „dlaczego”,
   - teksty widoczne dla gracza zostają po polsku bez zmian, klucze localStorage też (żeby nie skasować zapisanych karier),
   - po zmianach uruchom testy, sprawdź grę w przeglądarce (komputer i telefon), zaktualizuj CLAUDE.md, README.md i CHANGELOG.md, scal do main i sprawdź stronę na GitHub Pages.
   Gra ma działać dokładnie tak samo jak przed zmianą.

Jeśli gh nie jest zainstalowany albo nie jestem zalogowany, powiedz mi krok po kroku, co mam zrobić.
