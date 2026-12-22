# Głosy Doliny • jeden komputer

Rozpakuj ZIP, otwórz **Jeden-komputer.html** w Chrome lub Edge albo kliknij **START.bat**. Nie wpisuj adresu IP ani kodów. Ten symulator nie uruchamia serwera i nie wymaga Pythona.

- Domyślnie działa tryb **Kreskówka**. Każda postać ma inny rytm, wysokość głosu i krótki motyw. Możesz wyłączyć sam motyw. Aby porównać obie wersje, odznacz Kreskówka i kliknij Powtórz. Niektóre głosy systemowe ignorują zmianę wysokości.
- Dla własnych nagrań tryb Kreskówka zmienia prędkość i wysokość, a przy dostępnym Web Audio dodaje filtr i delikatne echo. Nie zmienia plików na dysku.
- Kliknij Zawołaj. Wybierz polski głos dla aktywnej maskotki i kliknij Sprawdź głos. Możesz też wpisać własne zdanie.
- Odtwórz wyprawę uruchamia cztery stacje po kolei. Zmiana roli zamienia dwie postacie miejscami. Stop przerywa kolejkę.
- Jeśli lektor nie działa, sprawdź głośność, wyciszenie karty i dostępność polskiej mowy w systemie. Możesz też wybrać z dysku plik audio dla każdej postaci. Zastępuje on podstawowe zawołanie, również podczas wyprawy. Własne teksty i podpowiedzi nadal używają syntezy.
- Pliki audio pozostają na komputerze. Ustawienia są tymczasowe. Głosy sieciowe mogą wysłać tekst do usługi głosowej. Do próby bez internetu wybierz głos lokalny lub własne nagranie.

## Opcjonalny tryb wielu telefonów

Potrzebujesz komputera z Windows i Pythonem 3.10 lub nowszym, OnePlusa w roli pilota oraz jednego lub kilku starych telefonów z przeglądarką obsługującą syntezę mowy. Telefon może korzystać ze swojego głośnika lub własnego głośnika Bluetooth. Nie trzeba instalować APK. Prototyp działa oddzielnie od gry.

## Uruchomienie

1. Rozpakuj cały ZIP. Podłącz sprzęt do jednej zaufanej sieci domowej. Na komputerze uruchom START-SIEC.bat. Jeśli widzisz kilka adresów, wybierz numer odpowiadający karcie domowego Wi-Fi. Adres 127.0.0.1 służy wyłącznie do testu na komputerze.
2. Na OnePlusie otwórz dokładny adres http z konsoli, łącznie z portem 8787. Wpisz prywatny kod pilota i wybierz **Pilot prowadzącego**. Zamiast OnePlusa możesz skopiować pełny link pilota do przeglądarki na komputerze.
3. Na każdym starym telefonie otwórz ten sam krótki adres. Wpisz kod maskotek, wybierz **Maskotka**, dotknij **Włącz i przetestuj głos**. Zapamiętaj usłyszany numer. Zacznij przy małej głośności. Upewnij się, że test jest słyszalny i poprawnie czytany po polsku.
4. W pilocie wybierz przy tym numerze Sowę, Smoka, Wilczka lub Golema. **Zawołaj** uruchamia zaproszenie do gry. **Podpowiedź** daje drugą kwestię. Możesz również wpisać własny tekst do 280 znaków. Kolejna wypowiedź tej samej postaci przerywa poprzednią. Przydzielenie roli innemu urządzeniu odbiera ją poprzedniemu.
5. Zostaw karty przeglądarki aktywne i ekrany włączone. Po odświeżeniu tej samej karty rola pozostaje w danej sesji serwera. Ponownie dotknij testu dźwięku. Po zamknięciu karty lub ponownym uruchomieniu serwera może być potrzebne nowe parowanie.
6. Zakończ grę przez **Wycisz wszystkie**, sprawdź każdy telefon i zatrzymaj program na komputerze klawiszami Ctrl+C. Wyciszenie działa po odebraniu komendy przez urządzenie. Telefon poza siecią wycisz ręcznie.

## Pierwsza zabawa • Zaginione jabłko

Przy dwóch maskotkach wybierz Sowę i Smoka. Połóż wcześniej na widoku duże filcowe jabłko. Ustaw Sowę przy drzewie lub na półce, a Smoka przy kocu. Wpisz Smokowi „Dziękuję za jabłko! Czy potraficie zaklaskać trzy razy tak cicho, żeby nie obudzić małego smoka?”. Wywołaj Sowę. Gdy dzieci znajdą jabłko, włącz Smoka. Jeśli masz cztery telefony, użyj gotowych kwestii po kolei od Sowy do Golema. Stacje uruchamia prowadzący.

## Rekwizyty

Otwórz Maskotki.html na komputerze i wydrukuj wybrane strony A4. Naklej na karton, wytnij obrys z zapasem. Na odwrocie wpisz numer telefonu. Ustaw telefon za postacią na stabilnym stojaku z odsłoniętym głośnikiem i dostępem powietrza. Maskotkę możesz posadzić obok. Nie wkładaj ładowanego telefonu w wypełnienie zabawki. W ogrodzie zapewnij suche, zacienione miejsce w zasięgu wzroku opiekuna i sprawdź zasięg sieci przed grą.

## Ograniczenia

- Lokalny HTTP bez szyfrowania. Używaj tylko w prywatnej, zaufanej sieci. Nie przekierowuj portów, nie podawaj danych dzieci i nie publikuj kodu pilota. Stan i teksty serwera są w pamięci na czas gry. Serwer przyjmuje do 32 identyfikatorów kart na sesję i oferuje cztery niezależne role.
- Jeśli adres nie działa, sprawdź numer IP, port, czy urządzenia mogą się komunikować w tej sieci oraz ustawienia zapory dla Pythona w sieci prywatnej. Sieć gościnna może izolować urządzenia. Nie wyłączaj zapory.
- Przeglądarka korzysta z dostępnego głosu polskiego, preferując lokalny. Jeżeli go brakuje, silnik urządzenia może wymagać internetu lub przesłać tekst do usługi głosowej. Wysokość i tempo mogą się różnić lub zostać zignorowane. Stan „Odtworzono” pochodzi z przeglądarki i nie potwierdza fizycznej głośności.
- Telefon odpytuje serwer mniej więcej co 0,8 sekundy. Oczekująca kwestia wygasa po 8 sekundach. Gdy połączenie wróci, sprawdź status. Podczas utraty sieci nie ma gwarancji odtworzenia. Nie używaj jako systemu alarmowego.
- Bez GPS, mikrofonu, NFC i automatycznego wykrywania obecności. Na tym etapie dorosły decyduje, kiedy odzywa się postać.

Test dla programisty to python test_glosy.py z Playwright i Chrome. Uruchamia lokalny serwer na 127.0.0.1 i trzy izolowane przeglądarkowe profile z symulacją syntezy mowy.
