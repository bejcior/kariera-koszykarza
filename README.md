# Kariera koszykarza

Przeglądarkowa gra, w której prowadzisz karierę koszykarza od 16. do 40. roku życia. Tworzysz zawodnika, co kilka sezonów podejmujesz decyzje (transfery, wydarzenia z podanymi szansami, draft NBA, negocjacje kontraktów, akcje w finałach) i obserwujesz, jak wypełnia się oś kariery.

## Uruchomienie

Zagraj online: https://bejcior.github.io/kariera-koszykarza/

Gra nie wymaga instalacji ani serwera – wystarczy otworzyć `index.html` w przeglądarce.

## Struktura

```
index.html        układ ekranów
css/style.css     wygląd
js/data.js        tryby, pozycje i style gry, kraje z flagami, ligi, kluby, wydarzenia
js/trophies.js    rysunki trofeów
js/game.js        logika: stan kariery, kontrakty, draft, wymiany, symulacja sezonów
js/scenes.js      sceny na pełnym ekranie: finał, negocjacje, losowanie, draft
js/ui.js          ekrany, zapis gry, obsługa kliknięć i klawiatury
tests/            test symulacyjny
```

Skrypty to zwykłe pliki JavaScript ładowane po kolei, bez bundlera. Kod i komentarze są po angielsku, teksty gry po polsku.

## Testy

```
npm test            # 400 karier
node tests/simulation.mjs 1000
```

Test rozgrywa losowe kariery bez przeglądarki i sprawdza m.in.:

- czy każda kariera dobiega końca i zawsze jest jakaś decyzja do podjęcia,
- czy nikt nie trafia do NBA z pominięciem draftu,
- czy w liceum gra się do 18 lat, a w NCAA od 18 do 22 lat,
- zasadę 65 meczów dla nagród indywidualnych w NBA,
- czy zapis gry da się zserializować.

## Wygląd

Każdy ekran mieści się w oknie przeglądarki bez przewijania strony – na komputerze (także na niskich laptopach, np. 1280×720) i na telefonie trzymanym pionowo. Oś kariery zagęszcza wiersze, gdy sezonów jest dużo. Na telefonie karta zawodnika i oś kariery są w osobnych zakładkach, a podsumowanie przewija się w swojej ramce, z przyciskami zawsze na dole. Telefon obrócony poziomo ma zwykły, przewijany układ.

## Dostępność

- cała gra działa z klawiatury, fokus jest widoczny i po każdym wyborze zostaje w sensownym miejscu (po zmianie ekranu trafia na jego nagłówek),
- sceny pełnoekranowe (negocjacje, losowanie, draft, finał) zatrzymują fokus w sobie, a po zamknięciu oddają go tam, skąd przyszedł,
- czytnik ekranu dostaje komunikat o każdej nowej decyzji, symulacji i końcu kariery; grupy przycisków mają etykiety,
- napisy na kolorach klubów i ramkach OVR mają kontrast co najmniej 4,5:1 (kolor tekstu wybierany automatycznie).

## Sterowanie

- `1`–`9` – wybór opcji
- `Spacja` / `Enter` – pominięcie animacji
- `Esc` – powrót z negocjacji
- `Tab` / `Shift+Tab` – przechodzenie między przyciskami
- przełącznik w nagłówku – tempo animacji (normalne, szybkie, bez animacji)

## Uwaga

Nazwy klubów służą wyłącznie identyfikacji w symulacji. Gra nie jest powiązana z wymienionymi klubami ani przez nie wspierana. Herby klubów zastąpiono inicjałami w barwach klubu.
