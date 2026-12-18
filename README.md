# AutoApp

Mobilny asystent kierowcy zbudowany w React Native 0.88, Expo SDK 58 i TypeScript. Na jednym ekranie pokazuje przebieg auta, zbliżający się serwis i wydatki. Aplikacja korzysta z lokalnych danych przykładowych i nie wymaga konta ani backendu.

## Uruchomienie na emulatorze Androida

Potrzebujesz Node.js z npm, Android SDK oraz emulatora z wersją Expo Go zgodną z SDK 58. Projekt sprawdzono na Windows z Node.js 26.15.1.

1. Uruchom emulator w Device Managerze w Android Studio.
2. W katalogu z plikiem `package.json` zainstaluj zależności i uruchom aplikację.

```sh
npm ci
npm run android
```

Przy kolejnych uruchomieniach wystarczy `npm run android`. Jeśli Expo nie wykrywa emulatora, sprawdź poleceniem `adb devices`, czy urządzenie ma status `device`.

Alternatywnie po zainstalowaniu zależności uruchom serwer deweloperski Expo.

```sh
npx expo start
```

Gdy w terminalu pojawi się menu Expo, naciśnij `a`, aby otworzyć aplikację na uruchomionym emulatorze Androida.

## Co można sprawdzić

- **Garaż i serwis** — dla przykładowego Porsche 911 Carrera S z przebiegiem 42 580 km do wymiany oleju pozostaje 2 420 km. Aplikacja oblicza termin na podstawie przebiegu przy poprzednim serwisie i interwału.
- **Wydatki** — wybierz 3, 6 lub 12 miesięcy, aby zmienić sumę, średnią i wykres. Każdy okres kończy się w grudniu 2025 roku. Kwoty w danych są zapisane w groszach.
- **Asystent AI** — dotknij „Zobacz wskazówkę”. Panel wyświetli lokalną poradę, ilustrację i animowany wykres. Kolejne otwarcie losuje inną poradę. To symulacja bez połączenia z modelem AI.

Aby zamknąć panel, przeciągnij nagłówek w dół, dotknij × lub tła albo użyj przycisku Wstecz. Panel uwzględnia systemowe ograniczenie animacji. Haptykę najlepiej sprawdzić na fizycznym urządzeniu.

## Decyzje projektowe

AutoApp zaprojektowałam jako wirtualny garaż, który pozwala kierowcy szybko sprawdzić informacje dotyczące pojazdu, najbliższego serwisu oraz kosztów eksploatacji. Najważniejsze dane są dostępne bezpośrednio na ekranie głównym. Ciemny motyw i kontrastowe akcenty kolorystyczne podkreślają hierarchię informacji. Wysuwany panel asystenta łączy treści edukacyjne i wizualizację danych z naturalnymi animacjami oraz haptyką. Celowo ograniczyłam zakres do jednego dopracowanego ekranu.

## Workflow z AI

Do opracowania koncepcji produktu i dopracowania poleceń wykorzystałam ChatGPT, a do implementacji Codex zintegrowany z VS Code. Pracowałam iteracyjnie, upraszczając zaproponowaną architekturę i ograniczając liczbę zależności. Samodzielnie sprawdziłam aplikację na emulatorze oraz przekazałam uwagi dotyczące wyglądu i interakcji. Po zakończeniu implementacji zleciłam code review, przeanalizowałam wyniki i zaakceptowałam poprawki dotyczące przypadków brzegowych oraz jakości kodu.

## Struktura projektu

| Plik | Odpowiedzialność |
| --- | --- |
| [App.tsx](App.tsx) | Ekran główny, prezentacja auta i statusu serwisu |
| [src/data.ts](src/data.ts) | Dane demonstracyjne i asynchroniczna funkcja `getDashboard()` |
| [src/dashboard.ts](src/dashboard.ts) | Typy, obliczenia serwisowe, podsumowania i formatowanie |
| [src/ExpensesCard.tsx](src/ExpensesCard.tsx) | Wybór okresu i wykres wydatków |
| [src/Assistant.tsx](src/Assistant.tsx) | Panel asystenta, gesty, animacje i haptyka |
| [src/tips.ts](src/tips.ts) | Wskazówki, dane wykresów i logika losowania |
| [src/theme.ts](src/theme.ts) | Kolory, typografia, odstępy i wspólne style |

Pochodzenie wizualizacji samochodu i kokpitu opisano w [dokumentacji grafik](assets/README.md).

## Kontrola jakości

```sh
npx tsc --noEmit
npx eslint . --no-cache
npx expo install --check
```

## Ograniczenia i dalszy rozwój

W przyszłości aplikację można rozbudować o integrację z API, dodawanie pojazdów, aktualizowanie przebiegu, historię serwisową i rzeczywistego asystenta AI. Haptyka została zaimplementowana, ale nie była fizycznie testowana na rzeczywistym urządzeniu.

### Ostrzeżenia npm audit

Podczas końcowej weryfikacji `npm audit` zgłosił trzy ostrzeżenia o umiarkowanej wadze w łańcuchu zależności `expo → @expo/fingerprint → minimatch`. Wynikają one z dwóch problemów w zainstalowanej wersji `minimatch@10.2.6`.

- [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) — przetwarzanie niektórych wzorców może prowadzić do nadmiernego zużycia zasobów i odmowy usługi.
- [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) — wzorzec zwrócony przez `minimatch.escape()` może dopasować inne ciągi znaków niż podany tekst.

Nie zastosowałam `npm audit fix --force`, ponieważ proponowana naprawa obniżyłaby wersję Expo z 58.1.4 do 52.0.49. Po aktualizacji zależności zgodnej z SDK 58 warto ponownie uruchomić `npm audit`.
