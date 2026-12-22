# Dolina Iskierki • księga gry i przewodnik do dalszej pracy

**Wersja 1.1 • 22 grudnia 2026 • etap twórczy, bez wdrażania zmian w grze**

Repozytorium [rybak9r2390r2/hybryda-nfc-ai](https://github.com/rybak9r2390r2/hybryda-nfc-ai/tree/android/wyprawa) · gałąź `android/wyprawa` · sprawdzony punkt odniesienia `a1cb30a15bd32a07c4c8badea48fae9786de9d7c`.

> **Gdyby z całej gry została jedna scena.** Dwoje dzieci kuca obok kartonu. Ze środka słychać cichutkie mruczenie. Jedno odtwarza rytm łapkami, drugie przytyka do pudełka papierowy klucz. Z kartonu odzywa się bardzo poważny głos. „Dziękuję za otwarcie drzwi. Czy możecie je teraz zamknąć? Chcę wejść jeszcze raz”. Dzieci wybuchają śmiechem. Telefon przez cały czas trzyma dorosły.

## 1. Start dla Kiro, Claude’a lub kolejnej rozmowy

Skopiuj poniższy akapit razem z plikiem albo wskaż ten plik w repozytorium.

> Przejmujesz rodzinną grę „Dolina Iskierki” w projekcie Hybryda NFC-AI. Przeczytaj tę księgę w całości. Rozmawiamy po polsku. Na razie prowadzimy burzę mózgów. Zachowaj kod i istniejące zapisy bez zmian. Najpierw porównaj stan gałęzi android/wyprawa z rozdziałem 3. W kilku zdaniach powiedz, co istnieje, co jest makietą i co pozostaje pomysłem. Zaproponuj jedną scenę do wspólnego dopracowania. Dopiero po wyraźnym poleceniu budowy wdrażaj uzgodniony fragment. Każdą nowość trzeba móc przetestować na jednym komputerze bez telefonu i zakupów. Nie uruchamiaj samoczynnie okien ani plików BAT u użytkownika. Przy zmianach wykonaj testy bez okien i napisz, czego nie sprawdziłeś na żywo. Nie publikuj zmian na main. Nie modyfikuj Planera2. Jeżeli nie widzisz repozytorium, korzystaj z opisu poniżej i zaznacz, że stan kodu pozostaje niezweryfikowany.

**Punkt wznowienia.** Wysłuchaliśmy nagrania z testów rodzinnych. Efekty zwierzęce sprawdzają się lepiej niż odczytywanie ich liter przez lektora. Na dziś najbardziej interesuje nas, jak napisać zabawną obsadę i dać dzieciom pole do odegrania własnych pomysłów. Szczególne życzenie rodziny to kotek. Najnowszy priorytet to projektowanie kampanii na mapie. Zacznij od rozdziałów 11–15. Robocze imiona, teksty i liczby w części twórczej można zmienić.

## 2. Co ma zostać w pamięci po zabawie

Rodzinna przygoda dla dzieci około siedmiu lat i dorosłego prowadzącego. Rozgrywamy ją w pokoju, ogrodzie, parku lub na spacerze. Największą frajdę ma dawać to, że dzieci czegoś dokonały razem, a postacie to zapamiętały. Dziecko ma móc opowiedzieć „Uratowaliśmy kocią pocztę, bo odkryliśmy, że listonoszka śpi w paczce”.

### Kierunek ustalony z rodziną

- **Prawdziwe rekwizyty.** Duże filcowe owoce z naklejkami NFC, papierowe zwoje, karty zaklęć, klucze i fragmenty mapy. Jeden skan zabiera rzecz, kolejne świadome przyłożenie w odpowiedniej scenie jej używa.
- **Telefon wraca do kieszeni.** Krótka wskazówka głosowa, zadanie w świecie, krótki powrót z wynikiem. Małe dzieci mogą zagrać bez osobistego telefonu. Dla prowadzącego mapa, opcjonalna duża strzałka na postoju oraz możliwość powtórzenia podpowiedzi.
- **Pracownia dorosłego i przygoda dzieci.** Dorosły zna teren, oznacza miejsca, wybiera postacie i rozstawia przedmioty. Dzieci odkrywają tylko potrzebny fragment tajemnicy.
- **Przyjaźń ze stworzeniami.** Spotkanie, uspokojenie, nakarmienie, opieka, ewolucje, talent na wyprawie i pomoc w walce. Dużo gatunków i indywidualnych osobników. Przerwa w grze nie może krzywdzić pupila.
- **Kooperacja.** Osobne ścieżki, wspólne cele, wymiany za obustronną zgodą i pomoc dla kogoś, kto utknął. Wznowienie od razu na mapie.
- **Humor.** Zwierzęta mają własne interesy, drobne wady i zabawne odruchy. Potrafią droczyć się ze sobą. Nigdy nie wyśmiewają dziecka.
- **Sprzęt.** Docelowo Android, w rodzinie OnePlus Nord CE 3 Lite 5G. Starsze telefony mogą siedzieć za kartonowymi postaciami. Na razie mamy jeden komputer do testowania całej zabawy. Arduino, ESP32 i ruchoma plansza magnetyczna są opcjonalnymi dodatkami.

## 3. Mapa istniejącej pracy

To oddzielne części projektu. Nie zakładaj, że dzielą zapis, mają wspólny serwer albo że wszystko znajduje się w APK.

| Część | Co jest w repozytorium | Granica obecnej wersji |
|---|---|---|
| Kampania PC | [README.md](README.md), [PLAN.md](PLAN.md), `server/`, `web/`, `tests/`, `tools/`. Wirtualne wydanie 2B.4, kampania „Iskierka i pięć zaginionych run”, dziewięć trybów, dziesięć rozdziałów, karty, czujniki, Pilot MG i opcjonalny podgląd narracji. Start przez `URUCHOM_HYBRYDE.bat`. | Rodzina przetestowała kampanię. To wcześniejsza linia gry. Historia w PLAN.md obejmuje także przyszłe aspiracje. |
| Android | [android/README.md](android/README.md), `android/MainActivity.java`, `android/assets/game.js`, `art.js`, `style.css`, `index.html`. Lokalna gra w WebView. Tryb domowy, pomiar dystansu GPS, czujnik bezruchu, dzienna nagroda NFC-A. | **Udostępniony APK ma wersję 0.1.** Kod i przeglądarkowy [plik 0.2](android/releases/Dolina-Iskierki.html) zawierają leśny plecak. Plik HTML ma osobny zapis i symulowany spacer. Nie potwierdzono aktualizacji 0.2 na fizycznym telefonie. |
| Dwa brzegi | [Makieta](android/koncepcja/Dwa-brzegi.html), [plan](android/koncepcja/Plan.md), [30 kart misji](android/koncepcja/Misje.md). Maja i Olek, własne zadania, wspólne uratowanie Lunka. | Dwa profile na jednym urządzeniu. AR, skany, kierunek i sieć są symulowane. Edytor pozwala zmieniać punkty na szkicu. |
| Głosy Doliny | [Instrukcja](glosy/README.md), [Jeden-komputer.html](glosy/Jeden-komputer.html), `glosy/START.bat`. Pilot, cztery postacie, wbudowane kwestie, własny tekst i nagrania, tryb Kreskówka. | Wersja do dzisiejszych prób. Odtwarzanie odbywa się na jednym komputerze. Nie ma jeszcze kota. |
| Stacje w sieci | `glosy/START-SIEC.bat`, `glosy/glosy.py`, `glosy/index.html`, `glosy/Maskotki.html`. Komputer pośredniczy między pilotem a stacjami w prywatnym Wi-Fi. | Testowane w izolowanych profilach przeglądarki. Użytkownik napotkał przekroczenie czasu połączenia. Nie potwierdzono pracy na kilku telefonach. To sterowanie dźwiękiem, a nie pełny multiplayer. |

**Ważne przy dalszej budowie.** Prototyp Androida używa klucza zapisu `dolina-1` i indeksów 0–3 dla dotychczasowych stworzeń. Zachowaj ich kolejność do czasu sprawdzonej migracji. Dodanie kota do symulatora głosów nie odblokuje go w grze. Kod dziennej jagody nie jest rejestrem fizycznych przedmiotów. Mapa krajobrazu jest ilustracją. Starsze dokumenty potraktuj jako szczegóły, a rozbieżności rozstrzygaj w aktualnym kodzie i z rodziną.

## 4. Nowa bohaterka • kotka Nela, zwana Panią Nyan

**Propozycja do odegrania na głos.** Nela jest maleńką kurierką ogromnych przesyłek. Ma za duży granatowy beret, jedno ucho na wierzchu, a drugie zawsze gdzieś pod spodem. Wąsiki układają się w strzałki. Zamiast pieczątki używa łapki. Na każdą ważną okazję ma odświętne pudełko. Na zwykłe okazje też.

**Jej sekret.** Potrafi usłyszeć, do kogo tęskni zagubiona rzecz. Nie słyszy tylko własnej zgubionej czapki, bo ma ją na głowie. Bardzo chce, żeby choć raz ktoś przysłał list do niej. To ostatni odcinek pierwszej kociej historii.

**Jej żart.** Każde pudełko musi zbadać od środka. Nieważne, że właśnie usiłuje je dostarczyć. Dzieci mogą wołać „Kontrola kartonu!”, a ona na chwilę znika z ekranu. Po trzecim razie z pudełka wystaje już tylko malutka tabliczka „Zajęte”.

**Jej kocie „nyan”.** Rozmawia zwyczajnie. Kiedy jest szczególnie dumna, zaskoczona lub próbuje coś ukryć, na końcu zdania wymyka jej się krótkie, melodyjne „nyan!”. Czasem robi to dziecko za nią. Rozegraj trzy próby i pozwól dzieciom wybrać.

| Wariant | Kwestia do wypowiedzenia | Osobny gest albo dźwięk |
|---|---|---|
| Nyan | „Przesyłka doręczona osobiście!” | Jasne, krótkie „nian!” jak radosna końcówka słowa |
| Mruczka | „To najwygodniejsza poszlaka, na jakiej siedziałam.” | Dwa miękkie pomruki i przymknięcie oczu |
| Dziecko dubbinguje | „Na mocy pieczęci i czterech łap ogłaszam…” | Nela nadstawia ucho. Dzieci wymyślają końcówkę. Dorosły zalicza gestem |

Alternatywne imiona do rodzinnego głosowania to **Mru**, **Pusia Pudełkowska** i **Kluska**. Najważniejsze, żeby dziecku łatwo było ją zawołać. Nela może dostać imię wpisane przez rodzinę bez nagrywania głosu dziecka.

### Pula kwestii na pierwszą sesję

| Kiedy | Nela mówi |
|---|---|
| Pierwsze spotkanie | „Dzień dobry. Czy to wy zamawialiście kota? Bo ja zamawiałam pudełko.” |
| Skan jabłka | „Ładne. Okrągłe. A co się stanie, jak je lekko popchnę łapką?” |
| Pełny plecak | „Zrobiłam miejsce. Wyjęłam siebie.” |
| Ktoś długo myśli | „Mam teorię. Jeszcze nie wiem jaką. Pomyślimy razem?” |
| Druga próba | „O, to już wiemy, które drzwi prowadzą do szafy. Ważne odkrycie.” |
| Zabrakło zwoju | „Została rolka po zwoju. Nadaje się na lunetę!” |
| Dzieci odnalazły trop | „Zgadza się! Właśnie miałam wam to podpowiedzieć. Za chwilkę. Po drzemce.” |
| Potrzebuje ciszy | „Teraz nasłuchujemy. Wąsy do przodu.” |
| Powrót po przerwie | „Pamiętasz ten karton? Właśnie skończyłam sprawdzać drugi róg.” |
| Po otrzymaniu listu | „Do mnie? Naprawdę? To… przeczytajcie jeszcze raz, dobrze?” |

### Kocia opieka i rozwój

- **Kociak pocztowy** uczy się rozpoznawać symbole. Po pierwszej dostarczonej przesyłce dostaje torbę z filcu.
- **Listonoszka chmur** wyrasta z zadań, w których gracz pomógł innym. Raz na wyprawę przynosi zapomnianą wskazówkę. W walce dostarcza tarczę koledze.
- **Detektywka wąsatka** wyrasta z rozwiązywania zagadek. Potrafi wykluczyć jeden fałszywy trop. W walce odkrywa zapowiadany ruch przeciwnika.
- Dziecko samo potwierdza wybór drogi. Późniejsza misja pozwala nauczyć się drugiej specjalności. Żadnego zamykania dostępu do ulubionej kotki dlatego, że ktoś inny wybrał ją pierwszy. Wspólna Nela może prowadzić fabułę, a gracze adoptują różne kociaki z pocztowej rodziny.

## 5. Komedia drużynowa

Każdy bohater ma inny powód, żeby być śmieszny. Po samym zdaniu dziecko powinno móc zgadnąć, kto się odezwał.

| Postać | Jak rozumie świat | Mały odruch | Próbka dialogu |
|---|---|---|---|
| Sowa Mądruś | Nadaje zwykłym sprawom rangę odkrycia naukowego | Poprawia nieistniejące okulary, ciche pohukiwanie | „Po długich badaniach stwierdzam, że ktoś siedzi na mapie. Nelu?” |
| Smok Iskierka | Chce być groźna, ale od emocji robi się malutka | Czkawka i obłoczek dymu | „Mogę podpalić pochodnię! Albo… mogę ją potrzymać, gdy będziecie zapalać.” |
| Wilczek Lunek | Ma doskonały słuch i boi się własnego echa | Uszy drgają w różne strony | „Ktoś za mną idzie. Stop. Też stanął. Ojej, to mój ogon.” |
| Golem Kamyk | Rozumie polecenia zbyt dosłownie i potrzebuje czasu | Dwa kamienne stuknięcia | „Kazaliście mi pilnować czasu. Uciekły mi dwie minuty.” |
| Kotka Nela | Wszystko mierzy tym, czy da się w tym zamieszkać | Unosi ogon jak znak zapytania, czasem „nyan” | „Ta skrzynia jest pusta. Zaraz naprawię.” |

**Trzy krótkie scenki do wypróbowania przy stole**

**Mapa.** Sowa pyta „Gdzie jest północ?”. Nela odpowiada „Pod moją lewą łapką”. Sowa prosi „A południe?”. Nela wzdycha „Naprawdę muszę wstać?”. Dzieci przesuwają kartonową łapkę. Pod nią czeka kolejna wskazówka.

**Smoczy szept.** Iskierka szepcze „Umiem już ryczeć w tajemnicy”. Słychać cichy pisk. Kamyk po długiej pauzie mówi „Bardzo się przestraszyłem. W tajemnicy”. Dzieci wymyślają najcichszy ryk świata.

**Żart, który wraca pod koniec wyprawy.** Na starcie Nela mówi „Nie siedzę w pudełku. Jestem w pracy”. W finale dzieci zaglądają do pustego pudełka. Zza niego odzywa się Kamyk „Jestem w pracy”. Pierwszy raz w życiu się uśmiecha.

### Jak pisać kwestie

1. Najpierw proste polecenie albo jasna sytuacja. Po żarcie dziecko nadal musi wiedzieć, co robić. Przyciskiem „Co teraz?” można usłyszeć tylko zadanie.
2. Krótki żart może zamienić się w gest, zagadkę albo odkrycie. Kiedy dziecko odpowiada, postać robi miejsce na odpowiedź. Brak limitu czasu.
3. Nie powtarzaj puenty przy kolejnych próbach. Zapisuj ostatnie dowcipy danej postaci. Na powtórkę daj konkretny trop. Wzruszająca scena może pozostać bez żartu.
4. Motywy i odgłosy dobieraj do emocji. W pilotażu wypróbuj „nyan” raz na kilka wypowiedzi. Dodaj przełącznik „rzadko / często / tylko dzieci / wyłącz”. Niech sam wybór będzie zabawą, np. „Ile kota w kocie?”.
5. Trzymaj się autorskich postaci. Z inspiracji anime bierz rytm, przesadną mimikę i kontrast między wielką deklaracją a drobną wpadką.

## 6. Reżyseria głosu i zachowanie dotychczasowych poprawek

**Obserwacje z testów.** Wbudowane polskie głosy wystarczają do prób. Rodzina lepiej oceniła głosy online. Syntetyczne odgłosy przed kwestią zostały dobrze przyjęte. Lektor czytający dodatkowo „Hu, hu!” brzmiał dziwnie. W nagraniu testowym słychać też dłuższe przerwy między zdaniami. Nie publikować prywatnych nagrań testowych ani nie używać ich do trenowania głosów.

**Propozycja dla Neli.** Zakończenie powinno brzmieć jak koci akcent tej samej wypowiedzi. Przetestować krótki klip zagrany przez dorosłego bezpośrednio po zdaniu, półśpiewne „nian” wypowiedziane w ramach jednego nagrania oraz odpowiedź na żywo z sali. Najbardziej naturalny może okazać się jeden aktorski dubel. W takim przypadku oznacz, że końcówka już jest w pliku. Nie doklejaj jej ponownie.

Przykład przyszłych danych sceny. Ten format nie jest wdrożonym protokołem.

```json
{
  "id": "poczta.paczka.01",
  "speaker": "nela",
  "emotion": "proud",
  "speech": "Przesyłka doręczona osobiście!",
  "caption": "Przesyłka doręczona osobiście! Nyan!",
  "before": null,
  "after": "cat_nyan_short",
  "recordingIncludesAfter": false,
  "gesture": "tail_question",
  "repeatHint": "Połóż list na poduszce z łapką."
}
```

- **Tekst i dźwięk.** Do TTS wysyłaj tylko pole mówione. Podpis może pokazać „nyan”, miauknięcie albo zdarzenie osobie niedosłyszącej. Także podpis działa bez lektora.
- **Rytm.** Domyślnie jeden odgłos na kwestię. Dla Neli najczęściej końcówka, dla Sowy najczęściej wstęp. Odtwarzaj końcówkę po faktycznym zakończeniu głosu. Stop i zmiana postaci usuwają wszelkie oczekujące dźwięki. Nie wywołuj odgłosu po przerwanym zdaniu.
- **Porównanie.** Ta sama kwestia, ten sam poziom głośności, trzy wersje. Zapamiętaj wybór dorosłego. Zapytaj dzieci „Kto to mówi?” i „Co mamy teraz zrobić?”. Nie podsuwaj oceny.
- **W przyszłości.** W pracowni przygotować zatwierdzone kwestie, klipy emocji i odgłosy do odtwarzania offline. Głośne tła przyciszać pod dialogiem. AI może podsunąć wariant żartu, a Sędzia rozstrzyga wynik i nagrodę. Nigdy nie czekamy na model, żeby zakończyć turę.

## 7. Pierwsza kocia minikampania • Poczta pod Wąsem

**Do próby jeszcze przed pisaniem kodu.** Jeden prowadzący, dwoje dzieci lub jedno dziecko i pomocnik, 10–15 minut. Przygotuj duży pusty karton z pokrywką położoną obok, papierowe uszy, kopertę, kartki z łapką i piórem, trzy duże rysunki paczek oraz ołówek. Dorosły mówi głosem Neli zza pudełka. Dzieci wkładają do środka tylko rekwizyty. Nie zamykaj w kartonie ludzi, zwierząt ani telefonu.

| Scena | Co robią dzieci bez ekranu | Zmiana w historii i pomoc |
|---|---|---|
| 1. Paczka, która mruczy | Pierwsze dziecko wymyśla pukanie, drugie odpowiada takim samym rytmem. Karton odpowiada trzecim, błędnym rytmem. | Dzieci poprawiają dorosłego. Zza kartonu wychodzą uszy. W razie trudności wystarczą dwa stuknięcia lub dwa gesty. |
| 2. Kontrola kartonu | Kurier opisuje obrazek bez pokazywania. Detektyw dopasowuje paczkę do łapki albo pióra. Potem zamiana. | Ostatnia koperta nie ma znaku. Na odwrocie jest wąs. Gdy brakuje pomysłu, Nela pyta „Czyj to wąs i dlaczego łaskocze mnie w nos?”. |
| 3. Urząd zaginionych głosów | Jedno dziecko gra Sowę, drugie tłumacza. Sowa może tylko pokazać skrzydłami, gdzie leży ołówek. | Karta mowy zwierząt pozwala zadać jedno pytanie po ludzku. Bez karty prowadzący pokazuje kierunek. |
| 4. List do listonoszki | Dzieci rysują na kopercie portret adresatki. Jedno doręcza, drugie robi dźwięk pocztowego dzwonka. | Nela pierwszy raz otrzymuje własny list. Chce wiedzieć, jak dzieci nazwą pocztę. Ich nazwa wraca przy następnym spotkaniu. |

**Finał do wyboru.** Jeśli dzieci chcą żartować, Nela dyktuje adres zwrotny „Pudełko numer dwa, piętro pierwsze, zaraz nad pudełkiem numer jeden”. Jeśli okazują jej czułość, pozwól jej tylko zamruczeć. Nagrodą jest pieczątka na kartce, pierwszy znaczek przyjaźni i prawo do zaprojektowania kolejnej przesyłki.

**Dalsze odcinki.** „Złodziej lewych skarpet” zostawia wskazówki do układania w pary. „Kot, który bał się ogórka” odkrywa, że sam narysował potwora na odwrocie mapy. „Wielki strajk pudeł” wymaga zapakowania paczek w plecaku 5 × 4. „Poczta dla wczoraj” wykorzystuje rozmowę z dawnym listonoszem. „Tajemnica piątego mruczenia” rozwiązuje się, gdy dzieci zauważą, że jedno mruczenie pochodzi od Golema.

## 8. Jak składamy całą grę

### Pętla rodzinnej wyprawy

1. Dorosły wybiera szkic domu, ogród lub przygotowaną trasę spaceru. Ustawia bezpieczne miejsca i wykluczenia, układa sceny, przypisuje rekwizyty, testuje przebieg. W pracowni może przesłuchać wszystkie kwestie.
2. Dziecko wybiera portret. Mapa przywraca ostatni potwierdzony etap, plecak i towarzysza. Krótka wiadomość przypomina, co wydarzyło się ostatnio.
3. Dzieci słyszą zaproszenie. Jedno odszukuje znak, inne rozpoznaje rytm lub wymienia się poszlaką. Dorosły trzyma telefon. Na jednym komputerze kliknięcie symuluje przyłożenie przedmiotu, przybycie na miejsce i sygnały czujników.
4. Zdobycz trafia do plecaka. Łatwiejszy wariant pomaga obrócić przedmiot. Rzeczy fabularne mają bezpieczną kieszeń. Gra nie pozwala zużyć ostatniego klucza do finału w przypadkowym miejscu.
5. Spotkanie z chowańcem odbywa się na postoju. Spokojny gest, wspólny rytm, karmienie. Na początku ilustracja 2D. Później aparat do symboli, kolorów i fragmentów mozaiki, następnie ewentualne AR po sprawdzeniu zgodności telefonu. Bez aparatu też da się ukończyć każdą scenę.
6. Zapis nagrody oraz krótkiego wspomnienia. Po zakończeniu dorosły dostaje listę rekwizytów do zebrania. Po przerwie nie ma kary ani powtarzania odebranych nagród.

### Zasady świata, których warto pilnować od początku

| Temat | Proponowana zasada | Próba na jednym PC |
|---|---|---|
| Przedmioty | Osobny identyfikator egzemplarza i typ przedmiotu. Świat → plecak → rezerwacja albo użycie. Skan podczas podglądu niczego nie zużywa. | Dwukrotnie zeskanuj to samo jabłko. Podnieś drugie o takim samym wyglądzie. Nakarm pupila i odśwież. Ma zostać jedno. |
| Wspólna misja | Każdy ma własny wkład. Osoba, która skończyła wcześniej, może przygotować finał. MG może przekazać rolę nieobecnej osoby. | Otwórz dwa symulowane profile. Jedna osoba znika w połowie. Sprawdź zastępstwo i powrót. |
| Wymiana | Obie strony widzą oferty i zatwierdzają. Zmiana zeruje zgody. Sędzia przenosi obie rzeczy jednocześnie. | Zmień ofertę po pierwszej zgodzie. Rozłącz gracza przed i po zatwierdzeniu. Nie może zniknąć ani powielić się żaden przedmiot. |
| Towarzysze | Indywidualne imię, wygląd, talent i historia. W grupie najpierw proponuj różne gatunki. Wspólni bohaterowie fabularni mogą odwiedzać każdego. | Dwoje dzieci chce kociaka. Każde wybiera inną cechę i widzi odmienny sposób pomocy w tej samej scenie. |
| Głośniki | Każda stacja ma rolę, kolejkę i możliwość przerwania. Na PC jedna wypowiedź naraz. W terenie rozdziel stacje, które się słyszą. | Zmień rolę w połowie wypowiedzi. Sprawdź, czy stare miauknięcie nie pojawi się po głosie Smoka. |
| Lokalizacja | Miejsca wyznacza dorosły. Fikcyjne ścieżki pozostają w bezpiecznym obszarze. Gdy GPS jest niepewny, wskazówka opisuje znak. | Wyłącz pozycję. Sprawdź, czy dorosły może zaliczyć stację bez GPS i czy domowy wariant pozostaje grywalny. |

**Docelowa architektura.** Zdarzenia z symulatora, NFC, telefonu i Pilota MG trafiają do jednego Sędziego danej sesji. Sędzia sprawdza reguły i zapisuje wynik. Narrator, ekran i stacje głosowe dostają gotowy rezultat. W przyszłej grze sieciowej gospodarz potwierdza własność. Każda akcja ma swój identyfikator, wersję stanu i wynik do bezpiecznego powtórzenia. Na dziś Python i JavaScript to odrębne implementacje. Przed łączeniem uzgodnić wspólny model zdarzeń, zapisów i migracji.

**Prywatność i teren.** Prywatna sesja rodzinna, pseudonimy i portrety. Brak publicznego śledzenia dzieci. Domyślnie nie zapisujemy trasy, obrazu ani głosu. Wyraźny wybór dorosłego przed usługą online. W każdej misji wariant bez czujnika, bez pośpiechu i z prawem do odmowy. Symboliczny most na podłodze, symboliczne drzwi, żadnych wypraw za dźwiękiem poza obszar wyznaczony przez opiekuna.

## 9. Kolejność proponowanych prac

Poniższa kolejność jest propozycją do akceptacji. Teraz pozostajemy przy punkcie 0.

| Krok | Mały rezultat | Po czym poznamy, że działa |
|---|---|---|
| 0. Burza mózgów | Przeczytać w domu scenkę z kartonem. Wybrać imię kotki i jeden sposób zakończenia kwestii. | Dzieci pamiętają żart i potrafią powiedzieć, co robić dalej. |
| 1. Kocia próba dźwięku | Dopiero po zgodzie dodać piątą rolę do symulatora PC. Cztery stacje mogą pozostać. Trzy warianty końcówki oraz cisza. | Jedna kwestia, najwyżej jeden odgłos. Stop, Powtórz, przełączenie roli i własne nagranie działają. Zachowane poprzednie postacie. |
| 2. Jeden pełny rozdział | „Poczta pod Wąsem” na jednym komputerze, dwa portrety, symulowane rekwizyty, zapis. | Wznowienie w każdej scenie, przejście solo i w parze, brak podwójnego prezentu. |
| 3. Pracownia | Dorosły przestawia stacje, zmienia dialogi, wybiera głosy i testuje scenariusz. | Da się przenieść całą przygodę z ogrodu do pokoju bez zmian w kodzie. |
| 4. Android i przedmioty | Sprawdzić drogę aktualizacji 0.1 do 0.2, następnie profile i odczyt konkretnego rekwizytu. | Na OnePlusie pozostają stare zapasy. Jedno prawdziwe jabłko daje się znaleźć i wykorzystać dokładnie raz. |
| 5. Kooperacja sieciowa | Najpierw dwa okna testowe, potem dwa urządzenia, wymiana, synchronizacja i powrót po przerwie. | Dwie osoby próbują zabrać ten sam przedmiot. Stan końcowy jest zgodny. |
| 6. Teren i kamera | Stylizowana mapa, głos w kieszeni, rodzinne punkty, rozpoznawanie znaków i opcjonalne AR. | Trasa działa też przy braku zasięgu, GPS i zgody na kamerę. |
| 7. Rozwój świata | Kocia rodzina, więcej gatunków, ewolucje, kooperacyjne walki, edukacja, magiczna plansza jako kolejny moduł. | Każdy dodatek przechodzi własną mikropróbę na PC i da się go wyłączyć. |

## 10. Notatka warsztatowa dla kolejnego wykonawcy

- Pracuj w repozytorium wskazanym na początku. Przed edycją sprawdź gałąź, stan zmian i aktualne pliki. Nie wykonuj automatycznego resetu. W katalogu głównym istnieje starszy `PLAN.md`. Zachowaj go.
- Testy głosów to `python glosy/test_pc.py` i `python glosy/test_glosy.py`. Wymagają Playwright i Chrome. Większość sprawdzeń automatyzuje kolejkę i symuluje lektora. To nie jest odsłuch. Prawdziwy głos na komputerze rodziny działał podczas nagrania, chociaż próba bez okna zgłaszała błąd.
- Test plecaka to `node android/pack.test.cjs`. Test `python android/check.py` czyta zasoby ze zbudowanego APK. Nie potwierdza zachowania fizycznych czujników. Przed nowym APK sprawdź ciągłość podpisu i zachowaj zapis. Nigdy nie dodawaj klucza podpisującego do repozytorium.
- Po przyszłej zmianie źródeł pamiętaj o zgodności paczki `glosy/Glosy-Doliny.zip` i samodzielnych wydań HTML. Nie podmieniaj działającego instalatora bez weryfikacji. Raportuj oddzielnie wersję źródeł, wersję paczki i wyniki na urządzeniu.
- Po każdej sesji uzupełnij ten plik o decyzje, faktycznie zmienione pliki, testy, pozostałe niewiadome oraz jeden najbliższy krok. Nie zmieniaj propozycji w decyzje bez ustalenia z rodziną.

## 11. Kampanie na żywo • ustalenia rodziny i projekt pracowni

**Aktualny kierunek.** Rodzina chce tworzyć na mapie własne kampanie, lokacje, postacie poboczne i misje. Wrogów można pokonać, nikogo się nie zabija. Chcemy dużo pomagania z wyczuwalnym morałem i równie pełnoprawne przygody dla samego śmiechu. Inspiracją z fabularnych RPG są akty, swoboda wyboru, obóz, więzi z drużyną i powracające skutki decyzji. Poniższe nazwy, reguły i scenariusze są propozycją do wypróbowania. Nie zostały jeszcze zaprogramowane.

### Odkrycie, które pozwala zagrać nawet w małym mieszkaniu

**Świat ma dwie mapy.** Na pierwszej dorosły zaznacza miejsca, do których da się bezpiecznie dojść. Na drugiej dzieci odkrywają krainy i drogi między nimi. Dorosły łączy je jak reżyser obsadzający tę samą scenę w kilku rolach. Kartonowe okno w kuchni rano jest kasą biletową, po odwróceniu dekoracji staje się wejściem do podziemnego archiwum. Aplikacja pamięta, że to dwa różne miejsca w opowieści.

Na początku przygody każde dziecko dostaje fragment papierowej mapy. Gdy grupa otwiera nową drogę, dorosły wręcza jej naklejkę do wklejenia między regionami. Po całej kampanii zostaje duża, autorska mapa rodziny. Można ją rozwinąć przy stole i opowiedzieć całą historię bez ekranu.

### Jak dorosły buduje kampanię

| Widok pracowni | Co robi prowadzący | Co przygotowuje aplikacja |
|---|---|---|
| 1. Moje miejsca | Wybiera szkic domu, podwórko lub spacer. Nadaje punktom własne nazwy, dodaje opis dojścia, granice i wariant na deszcz. | Prywatną mapę terenu. Może działać bez GPS. |
| 2. Atlas świata | Kładzie na mapie miasta, gaje, domy, polany i wnętrza. Łączy drogi sznurkiem na ekranie. Do każdego miejsca przypina fizyczne stanowisko i dekorację. | Mapę dzieci z mgłą zakrywającą nieodkryte miejsca. Rysunkowe skróty pokazują połączenia fabularne. O dojściu decyduje dorosły. |
| 3. Mieszkańcy | Naciska „Dodaj postać”, wybiera portret, głos, rolę dla dorosłego lub maskotkę. Określa, gdzie postać bywa rano, po zadaniu i wieczorem. | Kartę aktora z kwestią powitalną, pragnieniem, sekretem i reakcjami na wcześniejsze decyzje. |
| 4. Przygody | Na mieszkańca lub lokację przeciąga misję. Może użyć szablonu, skopiować starą albo napisać nową. Dodaje wymagane rzeczy, role dzieci, alternatywy, podpowiedzi i nagrody. | Czytelną ścieżkę „kiedy → co robimy → co się zmieni”. Można dopiąć scenę do ogniska nawet dwa dni później. |
| 5. Kalendarz | Grupuje sceny w dni i akty. Wybiera, które sprawy czekają, a które zmienią się po odpoczynku. Oznacza zadania poboczne i sekretne. | Krótką zapowiedź konsekwencji odpoczynku i listę dekoracji do zamiany poza wzrokiem dzieci. |
| 6. Obsada i próba | Podaje liczbę dzieci, dorosłych i dostępnych urządzeń. Symuluje odmowę, zgubione jabłko, deszcz, wcześniejszy koniec i powrót następnego dnia. | Listę ustawienia stanowisk, kartki dla aktorów, zapasowe wskazówki i ostrzeżenia o sprzecznościach. |
| 7. Prowadzenie | Odsłania lokację, uruchamia głos, zatwierdza twórcze rozwiązanie, zatrzymuje sesję lub przenosi scenę pod dach. | Oddzielny widok dzieci i prywatną ściągę MG. Po finale lista rekwizytów do zebrania i kronika świata. |

**Ważna funkcja edytora.** Przycisk „Dzieci zrobiły coś, czego nie przewidziałem”. Prowadzący wybiera najbliższy skutek albo dopisuje własny fakt. Przykład: dzieci nie naprawiły dzwonu ani nie zwołały chóru, tylko nauczyły mieszkańców migać chorągiewkami. MG zaznacza „miasto umie się porozumieć”, dopisuje „język chorągiewek” i od tej chwili taki znak może otworzyć bramę. Żadna aplikacja nie powinna karać dziecka za lepszy pomysł niż scenarzysta.

### Karta nowego mieszkańca • wzór do skopiowania

- **Imię, sylwetka, rekwizyt.** Pani Szpulka, borsucza krawcowa. Dorosły zakłada papierową miarkę jak szalik. Zdejmuje ją, kiedy wychodzi z roli.
- **Czego chce?** Uszyć płaszcz dla kogoś, kogo nigdy nie widziała.
- **Co ukrywa?** Nie umie czytać listu z zamówieniem i wstydzi się przyznać.
- **Co dzieci zauważą?** Trzyma kartkę do góry nogami. Zapytana o rozmiar odpowiada „Bardzo wtorek”.
- **Co może zaoferować?** Naprawia torby, szyje proporzec, zna tajne przejście przez garderobę.
- **Jak ją zagrać?** Dorosły, kartonowa postać z nagraniem lub list w kopercie. Na widok dużych rzeczy mierzy je w kotach. Nela kwestionuje wyniki.
- **Gdzie wróci?** Na targu rano, przy ognisku po uzyskaniu pomocy, w finale z gotowym płaszczem. Jeśli jej nie spotkano, można znaleźć jej warsztat po napisach końcowych.

### Karta misji • „Płaszcz dla wiatru”

**Początek.** Wystarczy spotkać Szpulkę lub znaleźć list z fragmentem materiału. Misja jest poboczna. Działa na jednym stole.

**Dwa zadania.** Pierwsze dziecko pokazuje ruchem rzeczy narysowane w liście. Drugie układa z papieru części płaszcza dla kogoś, kto nie ma rąk. Dzieci mogą też poprosić Szpulkę, żeby opowiedziała, co rozumie z zamówienia.

**Zaskoczenie.** Zamawiającym jest wiatr. Każdy pomysł, który pozwala mu poruszyć materiałem, może zadziałać. Szalik, chorągiewka, kieszeń na podmuch albo latający rękaw. Wystarczy pomachać kartką przy papierowym modelu.

**Dwa echa.** Jeśli dzieci pomogły przeczytać list, następnego dnia Szpulka prowadzi tablicę obrazkowych ogłoszeń dostępną dla wszystkich. Jeśli zbudowały model, w finale wiatr pokazuje nim kierunek parady. Można uzyskać oba skutki. Bez wykonania misji pochód nadal się odbędzie.

**Sens dla dorosłego.** Zauważyć, kiedy ktoś potrzebuje pomocy, i zapytać, jakiej. Nie ogłaszać na koniec lekcji. Pozwolić dzieciom odkryć zmianę na ulicy.

### Co sprawdza próba kampanii przed wyjściem

- Czy można dojść do finału bez każdego pojedynczego zadania oznaczonego jako opcjonalne?
- Czy po odmowie wymiany, pominięciu postaci i użyciu mikstury wcześniej istnieje zapasowa droga?
- Czy dwie drużyny nie potrzebują w tej samej chwili jednej osoby, tej samej maskotki albo tego samego rekwizytu?
- Czy pierwsze dziecko nie rozwiąże całej misji, zanim drugie dostanie cokolwiek do zrobienia?
- Czy jest droga do obozu, gdy kończy się czas, zabraknie internetu, pada deszcz albo dziecko chce zrobić przerwę?
- Czy po zmianie dekoracji dzieci rozpoznają miejsce i dowiedzą się, skąd nastąpiła zmiana?

## 12. Kampania do rozegrania • „Kto ukradł jutro?”

**Otwarcie.** W Mieście Stu Dzwonków jest już trzeci raz ten sam wtorek. Środowa dostawa bułek nigdy nie przyjeżdża. Nela zarobiła trzy razy, bo codziennie doręcza ten sam list. Jest jedyną osobą, która nie widzi problemu.

**Sekret dla dorosłego.** Borsuk Tymek, młody zegarmistrz, zatrzymał mechanizm, bo w środę jego przyjaciółka Jaskółka odlatuje. Chciał przedłużyć ostatni dzień. Nakręcane budziki wymknęły się spod kontroli i zabierają mieszkańcom wszystko, co kojarzy się z jutrem. Drużyna musi je powstrzymać. Zrozumienie Tymka pozwala mu pomóc, a naprawa szkód wciąż pozostaje jego zadaniem.

### Jedna scenografia, kilka krain

| Miejsce w opowieści | Podwórko / dom | Co szykuje dorosły | Jak miejsce żyje |
|---|---|---|---|
| Rynek Stu Dzwonków | Stół ogrodowy / stół kuchenny | Obrus, szyld, papierowe monety, woreczek listów | Co powrót nowa gazeta z wydarzeniami wywołanymi przez dzieci. Sprzedawca wymienia plotkę za dowcip. |
| Gaj Szeptów | Drzewo / zielona chusta na oparciu krzesła | Trzy koperty z obrazkami liści i kartonowa Sowa | Bez mikstury zwierzęta mówią gestami, po niej można zadać im po jednym pytaniu. |
| Port Latających Listów | Ławka / parapet oglądany z podłogi | Pudełko pocztowe i papierowe ptaki | Dzieci wysyłają listy do postaci. Odpowiedzi wracają podczas następnego spotkania. |
| Archiwum Wczoraj | Altana / regał z książkami | Odwrócony szyld targu, latarka skierowana na papier, stare bilety | Zwój rozmowy z duchami odtwarza wspomnienie świadka. Młodsze dzieci mogą porozmawiać z pamiętającym wszystko kapeluszem. |
| Wieża Zegara | Ściana tarasu / karton na stole | Tarcza z ruchomymi wskazówkami, trzy duże koła z tektury | Każde pokonane zabezpieczenie pozwala obrócić jedno koło. Dzieci widzą, ile zostało. |
| Obóz | Koc i poduszki / ten sam koc w salonie | Papierowe płomyki i lampka LED, torba wspomnień | Każda uratowana lub zaprzyjaźniona postać może zostawić tu drobiazg. Obóz rośnie z każdym aktem. |

### Akt I • Miasto, które się powtarza

**Dzień 1. Trzy śniadania.** Dorosły jako piekarz trzy razy powtarza tę samą krótką scenę. Za pierwszym razem podaje papierową bułkę, za drugim razem bułka ma pieczątkę wtorku, za trzecim jeden z budzików próbuje ją zabrać. Dzieci mogą przerwać pętlę, zmieniając choć jedną rzecz w scenie. Piekarz jest zachwycony. „Od trzech dni próbuję powiedzieć coś innego! Kalafior!”

Dwie drogi do tropu. Jedna grupa odtwarza z pamięci brakujące szczegóły na straganie, druga uczy się języka ptaków w porcie. Każda może osobno odkryć, że środa została wysłana do Gaju. Obie razem poznają adres nadawcy.

**Ognisko.** Z jednej koperty wypada bilet „W jedną stronę”. Nela próbuje skasować go zębami. Dzieci wybierają, czy rano odwiedzą port, czy gaj. Dorosły przekłada odpowiedni szyld. Miasto zostaje dostępne do powrotu.

### Akt II • Gaj, który zapomniał piosenki

**Dzień 2. Dwie ścieżki.** Tropiciele układają trasę ptaków z kart. Słuchacze dowiadują się, że budziki wykradły ostatnią nutę pożegnalnej melodii. Grupy łączą wyniki. Jedno dziecko może wykonać obie role z dorosłym. W Gaju działają trzy próby poboczne z tabeli niżej, dobrane do energii dzieci.

**Starcie z Kapitanem Pobudką.** Trzy nakręcane budziki nadają rozkazy. Jeden reaguje na przeciwny rytm, drugi na ruch w zwolnionym tempie, trzeci na absolutnie niedorzeczną kołysankę. Dzieci mogą też przekonać Kapitana, że dostał polecenie „pilnować jutra”, a jutro właśnie zaginęło. Pokonany Kapitan wydaje drużynie przepustkę. Jeśli został przekonany, w finale sam odwróci uwagę ostatniego strażnika.

**Ognisko.** Wieczorem Jaskółka zdradza, że musi odlecieć. Prosi o pomoc w pożegnaniu z Tymkiem. Grupa może napisać list, wymyślić melodię na powitanie po powrocie albo zostawić wiadomość, której bohaterowie jeszcze nie poznają.

### Akt III • Wieża i pierwszy poranek

**Dzień 3. Co zrobimy z jutrem?** Drużyna dociera do wieży. Można wejść przez główną bramę z przepustką, wejść przez warsztat dzięki Szpulce albo rozwiązać zagadkę dwóch świadków przy archiwum. Wystarczy jedna droga. Pod koniec każde dziecko obraca element zegara, pokazuje znak lub wypowiada słowo.

**Trzy równorzędne zakończenia i miejsce na czwarte**

- **Poczta na odległość.** Dzieci zakładają trasę między Tymkiem i Jaskółką. W następnej kampanii może przyjść list z nieznanej wyspy.
- **Święto powrotów.** Mieszkańcy wymyślają nowy dzień w kalendarzu. Drużyna sama ustala nazwę i najśmieszniejszy zwyczaj.
- **Drużyna naprawcza.** Tymek oddaje narzędzia poszkodowanym i razem naprawiają targ. W następnej przygodzie rynek ma pracownię wynalazków.
- **Własny finał dzieci.** MG pyta „Co teraz stanie się z rzeczami, które budziki zabrały?”. Dzieci dopowiadają rozwiązanie. Prowadzący zapisuje je na odwrocie tarczy zegara.

**Ostatnia scena.** Nazajutrz piekarz wreszcie mówi „Dzień dobry, dziś środa!”. Nela przybiega z workiem. „Mam trzysta zaległych listów. Czy ktoś umie z powrotem zrobić wtorek?”

### Jak dorosły może to udźwignąć

- **Jeden dorosły.** Zmienia kapelusz i głos przy dzieciach. Dopóki ma na głowie sitko z papieru, jest zegarmistrzem. Po zdjęciu jest prowadzącym. Gdy musi grać rozmowę dwóch postaci, druga odpowiada z wcześniej przygotowanej kartki lub nagrania.
- **Dwoje dorosłych.** Pierwsze prowadzi grupę, drugie odgrywa mieszkańców i podmienia dekorację po przejściu dzieci. Ustalają znak dłoni na powtórzenie kwestii i znak na przerwę.
- **Większa rodzina.** Każdy dorosły dostaje jedną kopertę. W środku tylko cel postaci, zdanie na wejście, sekret, dwa dopuszczalne rozwiązania i rzecz, którą ma oddać. Nikt nie musi znać całego scenariusza.
- **Próba w 20 minut.** Jedno powtarzające się śniadanie, Kapitan Pobudka, skrócone ognisko i finał z listem. Wszystko na jednym stole, bez przebierania i elektroniki.

## 13. Ognisko, odpoczynek i pokonywanie przeciwników

### Przy ognisku • rytuał na koniec każdego dnia

Rozłóż na kocu trzy papierowe polana z ikonami ucha, serca i księżyca. Każde dziecko może dołożyć polano do papierowego ogniska. Lampka LED w środku daje nastrój bez prawdziwego ognia. Dziecko może pominąć swoją kolej.

1. **Ucho • kto przyszedł?** Dorosły wyjmuje przedmiot ze skrzynki obozowej. Igła z kartonu oznacza Szpulkę, pióro Jaskółkę. Tylko jedna krótka wizyta na wieczór. Pozostałe czekają w poczcie.
2. **Serce • chwila z towarzyszem.** Można nakarmić pupila, pogadać, załatać mu torbę lub zaprosić do namiotu. Cicha scena jest równie dobra jak żart. Nela zadaje pytanie „Czy ty też czasem nie chcesz, żeby jutro już było jutro?”.
3. **Księżyc • wspólna decyzja.** Drużyna układa na mapie znacznik następnej wyprawy. Prowadzący pokazuje, co zmieni się rano. Gracze mogą cofnąć wybór przed zatwierdzeniem.
4. **Sen.** Odnawiają się talenty i energia. Do kroniki trafiają wybrana droga, zmiany mieszkańców i kolejne zadanie. Po wznowieniu jedno zdanie przypomnienia. Dzieci mogą kontynuować tego samego dnia albo po tygodniu.

**Dwa osobne przyciski.** „Zapisz i przerwij” kończy sesję w dowolnej chwili bez przesunięcia czasu świata. „Śpimy do rana” uruchamia konsekwencje fabularne po potwierdzeniu. Jeżeli sprzedawca rano odpływa, dorosły i dzieci usłyszą to wcześniej. Zabrany przez niego ważny przedmiot trafia do poczty. Nie ma utraty postępów za pójście spać o prawdziwej porze.

### Jak wygrać starcie

Przeciwnik ma widoczny **cel** i od jednego do trzech symboli przeszkód. Dzieci wiedzą, co próbują powstrzymać. Zdejmują symbole dzięki pomysłom, kartom i działaniom w świecie. Obok każdego symbolu prowadzący ma prostą podpowiedź do pokazania bez czytania. Kiedy zniknie ostatni, przeciwnik przerywa działanie, ucieka, zostawiając łup na miejscu, oddaje rzecz albo prosi o rozejm. Dzieci mogą mu pomóc, ale nie mają obowiązku się z nim zaprzyjaźnić.

| Wróg i jego cel | Wygrana sprytem | Wygrana działaniem | Co później |
|---|---|---|---|
| Król Kleks zakleja mapę plamami | Dopasować plamom nowe znaczenia i stworzyć legendę | Zdjąć papierowe plamy, odgadując spod nich symbole | Oddaje mapę. Może malować szyldy, jeśli mieszkańcy go zaproszą |
| Chmura Focha chce odwołać paradę | Zorganizować paradę parasoli z papieru | Ułożyć z kart podmuchów drogę chmury nad ogród | Mieszkańcy zakładają ogród lub teatr cieni pod parasolem |
| Rycerz Rzep przyczepia się do cudzych skarbów | Wykazać, że przyczepił do siebie też rachunek za wszystko | Zdejmować rzepy z planszy w kolejności z zagadki | Przedmioty wracają do właścicieli, rycerz może odejść |
| Smok Niedokończonych Zdań kradnie końcówki | Dopowiedzieć trzy własne zakończenia, z którymi nie potrafi się spierać | Dobrać obrazki do niedokończonych podpowiedzi | Oddaje słowa. Przez resztę dnia mówi wyłącznie początki dowcipów |

Drużyna może wycofać się do obozu. Po nieudanej próbie wróg odsłania sekret, zmienia regułę na łatwiejszą albo pojawia się pomocnik. Nie odbieramy zdobytego pupila ani pamiątki. Pojedynek ruchowy rozgrywamy gestami, kartami i rekwizytami na stole.

## 14. Dwadzieścia cztery nowe przygody poboczne

Numery 31–54 uzupełniają [pierwsze 30 kart](android/koncepcja/Misje.md). Do pierwszej próby wybierz jedną historię i jeden wygłup. Mieszkańców można przenosić między kampaniami.

### A. Pomagamy i widzimy, co się zmieniło

Kolumna z sensem jest dla prowadzącego. Nie trzeba pytać dziecka o morał. Wystarczy, że następnego dnia spotka bohatera w nowej sytuacji.

| Nr i zleceniodawca | Co robimy naprawdę | Co wraca do gry • sens dla dorosłego |
|---|---|---|
| 31. Piekarz Bez Reszty | O sześć bułek proszą trzy różne rodziny. Dzieci mogą dopytać o liczbę osób, podzielić papierowe bułki lub zorganizować drugie pieczenie. | Piekarz prosi rodziny o własne zamówienia. Sprawiedliwość może wymagać wysłuchania potrzeb. |
| 32. Żółw spóźniony na start | Zorganizować wyścig, w którym meta może się poruszać. Żółw sam wybiera swój sposób uczestnictwa. | Na paradzie prowadzi orkiestrę we własnym tempie. Włączanie kogoś do zabawy za jego zgodą. |
| 33. Orkiestra Nietoperza | Dyrygent zgubił słuchawki i nie słyszy dzwonków. Dzieci wymyślają gesty do startu, pauzy i finału. | W mieście pojawia się teatr gestów. Zmiana zasad dla różnych potrzeb. |
| 34. Kret i zburzony tunel | Ustawić kartoniki drogi, wysłuchać budowniczego i właścicielki ogródka. Znaleźć przejście bez niszczenia rysunków roślin. | Na mapę trafia prawdziwy skrót narysowany przez dzieci. Szukanie kompromisu. |
| 35. Dwie wersje kałuży | Połączyć dwa obrazki. Na jednym widać łapę przewracającą wiadro, na drugim tę samą łapę odsuwającą je od gniazda. | Gazeta prostuje plotkę. Warto poznać kontekst przed osądem. |
| 36. Biblioteka zgubionych końców | Wysłuchać początku historii starszej sąsiadki. Każde dziecko dokłada jedno zakończenie, a sąsiadka wybiera, którego dziś potrzebuje. | Jej opowieść wraca przy następnym ognisku. Słuchanie i szacunek dla wyboru. |
| 37. Niedźwiedź odmawia przytulania | Znaleźć gest powitania wygodny dla obu stron. Zagrajcie też sytuację, w której ktoś zmienia zdanie. | Niedźwiedź powtarza ustalony gest przy kolejnej wizycie. Granice i zgoda. |
| 38. Wiewiórka pożyczyła cały targ | Dopasować trzy przedmioty do opisów właścicieli. Jeden opis jest niepełny, więc trzeba zapytać. | Powstaje wypożyczalnia z obrazkowymi kwitami. Odpowiedzialność za cudze rzeczy. |
| 39. Lisek, który podarł proporzec | Pomóc liskowi przyznać, co zrobił, i zaproponować dwie naprawy. Właściciel wybiera wzór łatki. | Łatka staje się godłem drużyny. Naprawianie szkód po błędzie. |
| 40. Ogród jednego koloru | Każdy dostaje odmienny zestaw kart. Razem układają rabatę, którą rozpoznaje się również po kształcie i fakturze. | Pszczelarz oznacza nowe ule figurami. Projektowanie z myślą o innych. |
| 41. Mała latarnia bardzo się boi | Zapytać, czego potrzebuje. Dzieci mogą ustawić papierowe gwiazdy albo posiedzieć obok. Nie trzeba robić ciemności. | Latarnia zostawia dzieciom gwiazdkę na trudniejszy dzień. Towarzyszenie zamiast przymuszania. |
| 42. Książę od pierwszego miejsca | Przygotować order dla kogoś, kto zrobił coś ważnego poza sceną. Trzeba opisać konkretny czyn gestem lub rysunkiem. | W kronice pojawiają się też osoby, które przygotowały zabawę. Zauważanie niewidocznej pracy. |

### B. Czysty absurd • żadnego morału, żadnego sprawdzianu

| Nr i nazwa | Co uruchamia dorosły | Jak mogą zaszaleć dzieci |
|---|---|---|
| 43. Urząd Nadawania Imion Ziemniakom | Wyciąga z koperty portret bardzo dostojnego kartofla. | Wymyślają mu imię, absurdalny tytuł i sposób witania się. Od tej pory NPC oficjalnie się na niego powołują. |
| 44. Niewidzialna orkiestra zupy | Udaje kucharza, który musi usłyszeć, czy pomidorowa już gra. | Jedno jest bulgoczącą zupą, drugie skrzypiącą pokrywką. Dyrygent nagle zamawia rosół w stylu operowym. |
| 45. Inspekcja kocich kartonów | Nela ocenia każdy karton w jednostkach „miau na metr”. | Dzieci pokazują kartonowej kotce hotel z pudełek. Nela wybiera pudełko po hotelu. |
| 46. Golem ma czkawkę w zwolnionym tempie | Dorosły zaczyna jedno ogromne „hi…”. | Grupa zdąży odegrać cały poranek, zanim padnie „…k!”. Potem zamiana. |
| 47. Reklama dziury w skarpecie | Sprzedawca pokazuje narysowaną dziurę jako wynalazek roku. | Dzieci nagrywają na niby reklamę. Dorosły gra zachwyconego klienta i próbuje kupić dwie dziury bez skarpety. |
| 48. Winda do piwnicy na chmurze | Kartonowe przyciski prowadzą na piętra „pikle”, „wczoraj” i „do góry brzuchem”. | Po każdym naciśnięciu wszyscy grają mieszkańców nowego piętra. Kabiną jest zwykły kawałek dywanu. |
| 49. Zastępstwo za echo | Głos z jaskini składa podanie o urlop. | Dzieci są echem, któremu wolno zmieniać ostatnie słowo. „Gdzie jest skarb?” wraca jako „Gdzie jest karp?”. |
| 50. Turniej groźnych min dla naleśników | Dorosły podnosi papierowy naleśnik z dorysowanym wąsem. | Wymyślają minę tak groźną, że naleśnik sam się zwija. Naleśnik prosi o bis. |
| 51. Bal królów obrusów | Herold przedstawia każdego jako władcę zupełnie zwyczajnego przedmiotu. | Każdy wymyśla taniec swojej rzeczy. Na środku sali spotykają się obrażona łyżeczka i zmęczona serwetka. |
| 52. Pociąg, który odjechał bez siebie | Konduktor sprzedaje bilety na stacje narysowane przez dzieci. | Pasażerowie imitują odgłosy pociągu, ale na stacji okazuje się, że prowadzący jest wciąż kioskiem. |
| 53. Awaria tłumacza smoków | Iskierka mówi wyłącznie „bu”, za każdym razem z inną emocją. | Tłumacz wygłasza przesadnie długi przekład, a Smok kończy krótkim „nie”. |
| 54. Proces kanapki | Sędzia poważnie pyta „Kto ugryzł księżyc?”. Na stole leży papierowy rogalik. | Dzieci bronią rogalika lub wzywają na świadka ser. Wyrok to obowiązkowa zmiana nazwy Księżyca. |

## 15. Najbliższa sesja projektowa i przekazanie

**Najnowsza decyzja o priorytecie.** Zanim zaczniemy kolejne funkcje głosu, dopracujmy projektowanie kampanii na mapie. Rozdział 9 zachowuje wcześniejszy plan techniczny. Dzisiejszy etap nadal jest burzą mózgów. Edytor, nowi mieszkańcy, walka bez zabijania i ognisko są projektem.

**Najmniejsza przyszła makieta do uzgodnienia.** Jeden ekran dla dorosłego. Po lewej szkic z trzema stanowiskami. Po prawej karta miejsca z przyciskami „Dodaj mieszkańca”, „Dodaj misję”, „Połącz z innym miejscem” i „Co po odpoczynku?”. Na dole oś dwóch dni oraz przełącznik „Zobacz oczami dzieci”. Celem próby jest samodzielne dodanie Szpulki, przypisanie jej do kuchni, zagranie misji z płaszczem, odpoczynek i zauważenie chorągiewki na mapie kolejnego dnia. W drugiej próbie pomijamy krawcową. Finał pozostaje dostępny.

**Co przekazać kolejnej osobie.** Księga 1.1 rozszerza wyłącznie dokumentację. Nie zmieniono gry, instalatora, głosów ani poprzedniej makiety. Nie przeprowadzono jeszcze opisanej kampanii z rodziną. Pierwsze pytanie do rozstrzygnięcia przy stole brzmi „Który przedmiot z dzisiejszej zabawy chcielibyście znaleźć w obozie jutro?”. Od tej odpowiedzi warto zacząć projekt pamięci świata.
