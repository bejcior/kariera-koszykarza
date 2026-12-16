# Historia zmian

## 2026-12-16
- Telefon: każdy ekran mieści się w oknie (pionowo, od 360×640) – start, tworzenie zawodnika, decyzje, oś kariery i sceny; podsumowanie przewija się w ramce z przyciskami na dole. Tablet w pionie dostaje ten sam układ w kolumnie do 640 px.
- Niskie laptopy (wysokość okna do 700 px, np. 1280×720): gęstszy układ, żeby nic nie przewijało się w środku.
- Klawiatura: fokus zostaje po wyborze trybu, kraju, pozycji, stylu i karty; po zmianie ekranu trafia na nagłówek; sceny pełnoekranowe zatrzymują fokus i oddają go po zamknięciu; `Enter` i `Spacja` działają na przyciskach scen.
- Czytniki ekranu: komunikaty o decyzjach, symulacji i końcu kariery, etykiety grup przycisków.
- Kontrast: inicjały i nazwy klubów, kolumna wieku i ramki OVR mają co najmniej 4,5:1.
- Naprawione: po „Wróć do ofert” karty decyzji zostawały przyciemnione; przy zmianie ekranu na chwilę migał pasek przewijania.

## 2026-12-15
- Na komputerze (szerokość od 880 px, wysokość od 600 px) każdy ekran mieści się w oknie bez przewijania strony: szersza lewa kolumna i karty decyzji obok siebie, wiersze osi kariery dopasowują wysokość do okna (42–16 px), boisko i lista krajów wypełniają wolne miejsce, poziome kafelki klubów w podsumowaniu. Telefon bez zmian.
- Publikacja na GitHub Pages: https://bejcior.github.io/kariera-koszykarza/
- Kod po angielsku: nowe nazwy plików (`data.js`, `trophies.js`, `game.js`, `scenes.js`, `ui.js`, `tests/simulation.mjs`), komentarze i komunikaty testu po angielsku, zbędne komentarze usunięte, klasa CSS `vitrina` → `showcase`. Rozgrywka, teksty gry i format zapisu bez zmian.
- Pierwsza wersja przeniesiona z czatu na claude.ai: tworzenie zawodnika (198 krajów, 5 pozycji, 15 stylów gry), oś kariery 16–40 lat, potencjał i rozwój, licea USA i NCAA, draft NBA z ceremonią, G League i kontrakty dwustronne, kontrakty z negocjacjami, wykupy i wymiany, 18 wydarzeń z paskiem losowania, kontuzje, akcje w finałach, trofea rysowane w SVG, kamienie milowe, zasada 65 meczów w NBA, zapis gry, skróty klawiszowe, tempo animacji, widok na telefon, test symulacyjny.
