---
type: case-study
slug: sunsethunters-club
order: -2
needs_translation: false
locale: pl
title: Sunset Hunters Club
subtitle: Od codziennego rytuału zachodu słońca do premiery na iOS, bety w Google Play i automatyzacji social media
cover: sunsethunters-club/cover.jpg
summary: >-
  Samodzielnie zbudowana aplikacja społecznościowa i zaplecze operacyjne dla jednego zdjęcia zachodu słońca dziennie:
  React Native z natywnymi widżetami odliczania, moderacja w Supabase, zgodne z RODO potoki publikacji na Instagram
  i Threads oraz własna analityka bez zewnętrznych SDK.
stack:
  - React Native
  - Expo
  - TypeScript
  - Swift
  - Supabase
  - OpenAI API
  - MapLibre
  - Meta Graph & Threads API
---

## Jeden zachód słońca na żywo dziennie

Sunset Hunters Club zamienia codzienną złotą godzinę we wspólny rytuał: wyjdź na zewnątrz, zrób jedno zdjęcie na żywo w lokalnym oknie zachodu słońca (około godziny wokół zachodu), bez wgrywania starych plików z galerii. Każde zatwierdzone ujęcie trafia do 24-godzinnego feedu społeczności, na interaktywną mapę świata, do serii (streaków), rankingów regionalnych i codziennego konkursu „Zdjęcie dnia”.

Linki: [sunsethunters.club](https://sunsethunters.club/) · [App Store (iOS)](https://apps.apple.com/app/sunset-hunters/id6755496827) · [Google Play (beta Android)](https://play.google.com/apps/testing/club.sunsethunters.app) · [@sunsethunters.club na Instagramie](https://www.instagram.com/sunsethunters.club/).

![Globus internetowy Sunset Hunters Club z linią terminatora i lokalnym odliczaniem](sunsethunters-club/web-globe.jpg)

*Portal sunsethunters.club renderuje w Canvas 2D kropkowy globus na danych Natural Earth z żywą linią terminatora liczoną według równań słonecznych NOAA.*

## Kontekst

Zmiana prostego nawyku w wieloplatformowy produkt społecznościowy wymaga znacznie więcej niż samego ekranu aparatu. System musiał dokładnie obliczać okna zachodu na różnych szerokościach geograficznych, wyświetlać odliczanie poza aplikacją, sprawdzać każde zdjęcie przed publikacją, przejść wymagania UGC w App Store i Google Play, zbierać weryfikowalną zgodę przed udostępnieniem zdjęć na Instagramie, prowadzić regularną komunikację na Threads i mierzyć retencję bez zewnętrznych SDK śledzących.

## Wkład

**Czas trwania.** Ok. 14 miesięcy (październik 2025 – grudzień 2026; 238 commitów aplikacji, 36 commitów strony, 53 migracje bazy danych, 19 Edge Functions, 156 plików testowych)

**Rola.** Założyciel, Design Engineer i Full-Stack Developer

**Zespół.** Samodzielnie

### Ograniczenia

- Aparat jest zablokowany poza lokalnym oknem zachodu, co wymagało jasnych instrukcji dla recenzentów oraz stałego dostępu do feedu, mapy i profilu
- Treści użytkowników podlegają wytycznym App Store Guideline 1.2, zasadom UGC/CSAE w Google Play oraz unijnemu/polskiemu RODO
- Zero zewnętrznych SDK analitycznych i raportujących błędy — wszystkie metryki pochodzą z własnej bazy danych
- Ograniczenia platformy Meta: brak OAuth użytkowników na Instagramie, brak automatycznych polubień na Threads oraz wymóg App Review dla `threads_keyword_search`

### Co było trudne

- Zsynchronizowanie wersji regulaminu i polityki prywatności (`TOU-2026-12-17` / `PP-2026-12-19`), znaczników zgody po stronie serwera oraz kolejki publikacji, aby żadne zdjęcie nie zostało udostępnione bez aktualnej, wyraźnej zgody
- Zbudowanie niezawodnych natywnych widżetów odliczania dla iOS Live Activities (APNs push-to-start) i alarmów Androida bez zapisywania dokładnych współrzędnych
- Przeprowadzenie aplikacji społecznościowej z kamerą na żywo przez recenzję App Store i zamknięte testy Google Play w pojedynkę

```mermaid
flowchart TD
  mobile["Aplikacja mobilna (iOS i Android + widżety)"]
  backend["Backend Supabase (Auth, Storage, 19 Edge Functions)"]
  mod["Moderacja przed publikacją w OpenAI"]
  feed["Feed społeczności, mapa i rankingi"]
  insta["Instagram (/insta + Graph API)"]
  threads["Threads (/threads + rozszerzenie Chrome)"]
  stats["Własna analityka (/stats)"]
  mobile --> backend
  backend --> mod
  backend --> feed
  backend --> insta
  backend --> threads
  backend --> stats
```

## Aplikacja mobilna, premiera na iOS i Google Play

```gallery
- src: sunsethunters-club/screen-home.jpg
  alt: Ekran główny z odliczaniem do zachodu, serią dni, miejscem w rankingu kraju i najnowszym zdjęciem
- src: sunsethunters-club/screen-feed.jpg
  alt: Feed na żywo z ostatnich 24 godzin pokazujący zdjęcia zachodów i liczbę promieni
- src: sunsethunters-club/screen-map.jpg
  alt: Interaktywna mapa świata z przełącznikiem 24H i All Time na kafelkach OpenFreeMap i OpenStreetMap
- src: sunsethunters-club/screen-journal.jpg
  alt: Miesięczny dziennik zachodów w formie siatki zdjęć dzień po dniu
- src: sunsethunters-club/screen-leaderboard.jpg
  alt: Rankingi świata, kraju i miasta z liczbą promieni, zdjęć i najlepszym ujęciem
```

### Kluczowe mechaniki i natywne widżety

Klient powstał w Expo, React Native i TypeScript w ośmiu językach (`en`, `be`, `pl`, `uk`, `ru`, `de`, `fr`, `es`). Mapy wykorzystują MapLibre na kafelkach OpenFreeMap, geokodowanie zwrotne Nominatim (współrzędne zaokrąglane na serwerze do ok. 1 km) oraz nazwy mórz i oceanów z domeny publicznej Natural Earth.

Własny moduł natywny (`SunsetCountdown`) udostępnia odliczanie na obu systemach:

- **iOS:** ActivityKit Live Activities na ekranie blokady i Dynamic Island, sterowane minutową funkcją `sunset-live` przez APNs push-to-start z obliczonymi na 366 dni naprzód czasami słonecznymi i bez zapisywania dokładnych współrzędnych.
- **Android:** widżet ekranu głównego łączący lekkie alarmy minutowe z alarmami wybudzającymi na zmianach faz, dzięki czemu licznik nie spada poniżej zera i działa poprawnie po restarcie lub zmianie czasu.

### Bezpieczeństwo, prywatność i moderacja

Każde zdjęcie przechodzi dwufazową funkcję `moderate-photo`: niezmienne pliki JPEG trafiają do prywatnego koszyka, OpenAI `omni-moderation-latest` sprawdza pełny kadr oraz miniaturę, a dopiero zatwierdzone obrazy przechodzą do publicznego storage. Po zgłoszeniach z trzech niezależnych kont zdjęcie automatycznie trafia do kwarantanny i prywatnej kolejki `/moderate` z czasem reakcji 24 godzin. Użytkownicy mogą wyeksportować swoje dane w formacie JSON lub usunąć konto w aplikacji — z unieważnieniem tokenu Sign in with Apple (Guideline 5.1.1(v)) oraz cogodzinnym czyszczeniem plików.

### Premiera w App Store i zamknięte testy w Google Play

- **iOS App Store (`id6755496827`):** wersja 1.17.1 opublikowana w grudniu 2026 roku na 174 rynkach (poza Chinami kontynentalnymi) po testach w TestFlight. Zawiera zlokalizowane zrzuty ekranu i opisy, natywne Sign in with Apple z cofnięciem uprawnień przy usuwaniu konta, Privacy Manifest oraz deklarację **Tracking: No**.
- **Google Play (`club.sunsethunters.app`):** zautomatyzowane paczki `.aab` w EAS Build z usuniętymi zbędnymi uprawnieniami (pozostają tylko `CAMERA`, foreground `ACCESS_COARSE_LOCATION` i opcjonalne `POST_NOTIFICATIONS`), ankietami Data Safety i CSAE, zewnętrzną stroną usuwania konta i aktywnym torem testów zamkniętych.

![Afterglow Collection — geometryczne naklejki osiągnięć za serie, kraje i Zdjęcie dnia](sunsethunters-club/stickers.png)

*Afterglow Collection: geometryczne naklejki osiągnięć przyznawane za serie zdjęć, odwiedzone kraje, promienie i wygrane w konkursie „Zdjęcie dnia”.*

## System publikacji „Zdjęcia dnia” na Instagramie

Konkurs „Zdjęcie dnia” rozlicza doby według czasu UTC: wygrywa widoczne zdjęcie z największą liczbą promieni od innych użytkowników w pierwszych 24 godzinach. Udostępnianie prac społeczności na `@sunsethunters.club` wymagało rygorystycznego procesu RODO i praw autorskich zamiast ślepej automatyzacji.

Zgodnie z `TOU-2026-12-17` zwycięzcy wybierają jedną z trzech niewstępnie zaznaczonych opcji — **Tak, z moim nickiem**, **Tak, bez mojego imienia** (podpis „Sunset Hunters Club member”) lub **Nie publikuj** — zapisywanych przez RPC ze znacznikiem `chosen_at`. Zaproszenia do współpracy na Instagramie (`collab_invite`, `collab_username`) wymagają osobnej zgody i nigdy nie pobierają hasła ani logowania OAuth.

```mermaid
flowchart TD
  win["Wyłonione Zdjęcie dnia (doba UTC)"]
  consent["Weryfikacja zgody TOU-2026-12-17 i podpisu"]
  strip["Ponowne kodowanie JPEG bez EXIF i GPS"]
  people["Weryfikacja obecności osób w OpenAI Vision"]
  crop["Kadr 4:5 i prywatny link ważny 5 min"]
  reserve["Ponowne sprawdzenie i atomowa rezerwacja"]
  publish["Publikacja przez Meta Graph API v26.0"]
  withdraw["Kolejka usuwania po cofnięciu zgody"]
  win --> consent --> strip --> people --> crop --> reserve --> publish
  publish --> withdraw
```

Publikacją steruje prywatny panel `/insta` oraz funkcje `admin-insta` / `potd/publish.ts` korzystające z Facebook Graph API v26.0:

- Ponownie koduje wyłącznie piksele (usuwając EXIF i GPS), przycina wysokie zdjęcia do proporcji 4:5 i udostępnia plik przez prywatny link ważny 5 minut.
- Wykonuje test OpenAI Vision (bez przechowywania obrazów i bez szablonów twarzy), pomijając każdy kadr z rozpoznawalną osobą lub niepewnym wynikiem.
- Tuż przed wysłaniem do Meta ponownie sprawdza aktualną zgodę, atomowo rezerwuje dzień funkcją `reserve_club_winner` i usuwa plik tymczasowy.
- Automatycznie kieruje posty do kolejki usuwania (`removal_requested_at`), gdy autor wycofa zgodę, usunie lub podmieni zdjęcie albo ukryje je moderacja.

## Automatyzacja Threads i rozszerzenie Chrome

Prywatny panel `/threads` (z przełącznikiem języka białoruskiego i angielskiego) prowadzi 7-dniowy harmonogram wyłącznie tekstowych wpisów za pomocą Edge Function `threads` i cogodzinnego zadania `threads-tick`. Wpisy nie zawierają zdjęć użytkowników, więc zasady zgód Instagrama ich nie dotyczą. Tokeny odnawiają się automatycznie dwa tygodnie przed wygaśnięciem, a tryb `dry_run` chroni przed przypadkową publikacją.

### Tygodniowy kalendarz tekstowy

- **Poniedziałek:** pytanie o kolejną funkcję z opcjonalną ankietą (2–4 opcje).
- **Wtorek:** najludniejszy kraj ONZ bez żadnego widocznego zdjęcia w klubie (odświeżany przed publikacją, oznaczany przez `topic_tag`).
- **Środa:** pytanie o najlepsze wspomnienie związane z zachodem słońca.
- **Czwartek:** niepowtarzający się fakt z rotacją czterech tagów (`🌅 sunset`, `☀️ sun`, `🌿 habits`, `📍 spots`).
- **Piątek:** największe miasto GeoNames (top 211 poza Chinami kontynentalnymi) bez widocznego zdjęcia w promieniu 25 km, z 5-tygodniową przerwą dla kraju i `topic_tag`.
- **Sobota:** podsumowanie „New this week” z ostatnich 7 dni commitów GitHub przygotowywane przez `gpt-4.1-mini` (**wyłącznie ręczna publikacja**).
- **Niedziela:** zbiorcze podsumowanie tygodnia społeczności (nowe zdjęcia, uczestnicy, flagi krajów i liczba nowych miast).

### Ręczne komplementy i rozszerzenie Manifest V3

Wyszukiwanie `keyword_search` po stronie serwera przygotowuje do 10 kart podglądu dziennie z 30-dniową karencją na autora i wysyłką jednym kliknięciem — automatycznie wstrzymując się przy błędach uprawnień, dopóki `threads_keyword_search` czeka na App Review w Meta.

Pracę w przeglądarce uzupełnia **lokalne rozszerzenie Chrome Manifest V3** (`threads-extension/`). Przenosi tę samą bibliotekę 50 krótkich fraz i 30-dniową karencję bezpośrednio do feedu Threads: wyświetla pasek 3 fraz pod każdym postem, nigdy nie wysyła automatycznie pod własnymi wpisami ani do autorów na pauzie, oraz pozwala ukrywać już skomentowane posty i filtrować własne feedy do ostatnich 24 godzin.

![Prywatny panel /threads z tygodniowym harmonogramem i kontrolą szkiców](sunsethunters-club/threads-dashboard.jpg)

*Prywatny panel `/threads` pokazany na przykładowych danych demonstracyjnych (klucze produkcyjne i szkice są chronione autoryzacją administratora).*

## Własna statystyka do analizy

Ponieważ aplikacja mobilna nie używa żadnych zewnętrznych SDK analitycznych ani raportujących awarie, cała telemetria produktu jest wyliczana bezpośrednio w Postgresie (`public.admin_stats(from, to, tz)`). Funkcja `admin-stats` zwraca wyłącznie zagregowane liczby — bez ID, adresów e-mail i nazw — do panelu `/stats` bez zewnętrznych bibliotek, z własnymi interaktywnymi wykresami SVG, obsługą klawiatury i eksportem CSV.

Panel dzieli analizę kondycji produktu na cztery obszary:

- **Odbiorcy i aktywność:** DAU, WAU, MAU, Stickiness (DAU/MAU) i zmiany względem poprzedniego okresu — na podstawie `auth.audit_log_entries` (logowania, odświeżenia sesji, rejestracje), wysłanych/opublikowanych zdjęć i przyznanych promieni w strefie czasowej przeglądarki, z pominięciem usuniętych kont.
- **Wzrost, retencja i odpływ:** nowi użytkownicy, tempo wzrostu, rolling retention D1 / D7 / D30 (wyłącznie dla kohort z pełnym okresem obserwacji), mapa cieplna kohort tygodniowych, churn rate oraz użytkownicy powracający po przerwie.
- **Zaangażowanie:** aktywne dni na użytkownika, odsetek publikujących zdjęcia, odsetek przyznających promienie, promienie na aktywnego użytkownika oraz zdjęcia na autora.
- **Źródła i lejek treści:** platforma (na podstawie pierwszej sesji: iOS, Android, Web), metoda rejestracji (Apple, Google, Email), główne kraje (z łączeniem kodów ISO i nazw), a także lejek moderacji (przesłane → opublikowane → odrzucone / błędy) oraz rozkład zdjęć według krajów. Atrybucja ze sklepów pozostaje osobno w App Store Connect i Play Console.

![Prywatny panel analityczny /stats z wykresami SVG DAU/WAU/MAU i kafelkami KPI](sunsethunters-club/stats-dashboard.jpg)

*Prywatny panel `/stats` pokazany na danych przykładowych — rzeczywiste metryki pozostają zabezpieczone kluczem administratora.*

## Wyniki

- Wdrożony globus internetowy (`sunsethunters.club`), **premiera iOS w App Store v1.17.1** na 174 rynkach w 8 językach oraz **zamknięte testy w Google Play** na Androidzie.
- Samodzielnie zbudowana pełna platforma: 53 migracje Supabase, 19 Edge Functions, 156 plików testowych, natywne iOS Live Activities i widżet odliczania na Androida.
- Spójne zaplecze operacyjne: weryfikowana publikacja „Zdjęcia dnia” na Instagramie (`/insta`), 7-dniowy harmonogram Threads (`/threads`) z rozszerzeniem Chrome Manifest V3, 24-godzinna kolejka moderacji (`/moderate`) i własna analityka bez SDK (`/stats`).
