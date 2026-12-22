# Dolina Iskierki 0.2 • Leśny plecak

[Pobierz plik HTML](releases/Dolina-Iskierki.html) przyciskiem Download raw file i otwórz go w przeglądarce. To wersja domowa z osobnym zapisem, bez GPS i NFC. Lokalny zapis zależy od ustawień przeglądarki. Plik APK w tym katalogu nadal zawiera poprzednią wersję 0.1.

Dotknij jabłka i wybierz wolne pole. Możesz obrócić owoce, przeciągnąć je albo poprosić o pomoc. Wybierz zapakowany owoc, aby nakarmić towarzysza. Liczba zajętych pól określa przyrost PD. Po czterech krokach pierwszej wyprawy dotknij gwiazdki w prawym górnym rogu mapy. Przyciskiem + powiększysz widok, a palcem przesuniesz go po ekranie.

Kod Androida zachowuje poprzednie zapasy jagód. Zbieranie zatrzymuje pomiar spaceru. Pomiary wznawia się ręcznie na mapie. Układ dróg jest fikcyjny.

Test logiki plecaka uruchom poleceniem `node android/pack.test.cjs`. Pełny test przeglądarkowy wymaga ponownego zbudowania APK.

## Pierwsze wydanie 0.1.0 i budowanie Androida

Samodzielny prototyp terenowy Hybrydy. Wymaga Androida 8 lub nowszego i aktualnego Android System WebView. Działa offline. Kampania na PC ma osobny zapis. Ta wersja nie obejmuje walki, AR ani synchronizacji z serwerem.

## Pierwsza wyprawa

1. Pobierz [Dolina-Iskierki.apk](releases/Dolina-Iskierki.apk) i otwórz instalator systemowy. To wersja testowa podpisana lokalnym kluczem.
2. W domu naciśnij sześć razy „Zrób krok”, a potem „Rozpocznij spotkanie”. Uspokój wilczka, trzymając telefon nieruchomo. Możesz też użyć przycisku na ekranie.
3. Na dworze wybierz „Spacer z GPS” i zezwól na dokładną lokalizację podczas używania aplikacji. Wybierz własną trasę. Mapa przedstawia fikcyjną dolinę, a spacer zasila licznik dystansu. Zatrzymaj się przed rozpoczęciem zadania.
4. Odwiedź zakładki Chowańce i Opieka. Wybierz towarzysza i nakarm go. Pierwsza przemiana wymaga 8 PD i 10 minut od poznania stwora. Druga wymaga 24 PD i dwóch dni od poznania.
5. W Plecaku opcjonalnie zeskanuj znacznik NFC-A po dzienną nagrodę. Gra nie odczytuje treści ani nie zapisuje identyfikatora.

Aplikacja nie ma uprawnienia do internetu. Współrzędne pozostają w pamięci na czas spaceru. Gra pomija niedokładne pomiary GPS i może zaniżać dystans. Przejście w tło zatrzymuje spacer, czujniki i skanowanie. Postęp jest lokalny. Usunięcie danych aplikacji usuwa zapis.

## Budowanie i testy

Z katalogu repozytorium, z Pythonem 3, JDK 17 (JAVA_HOME) i Android SDK (ANDROID_HOME, platforma 35, build-tools 35.0.0) uruchom `python android/build.py`. Opcjonalne zmienne ANDROID_PLATFORM i ANDROID_TOOLS wskazują katalogi tej platformy i narzędzi, ECJ wskazuje plik JAR kompilatora Eclipse.

Wynik trafia do `android/build/Dolina-Iskierki.apk`. Skrypt weryfikuje podpis i wyrównanie. Zachowaj lokalny klucz testowy build/test.p12 do aktualizacji własnej kompilacji. Nowy klucz nie pozwala zastąpić istniejącej instalacji z innym podpisem.

Test z zainstalowanym Chrome i pakietem Python playwright uruchom przez `python android/check.py`. Sprawdza zasoby z APK w przeglądarce bez okna, symulując most Androida. Na telefonie pozostają do sprawdzenia instalacja, zapis po zamknięciu procesu, zgody lokalizacji, realny spacer, bezruch oraz NFC-A.

SHA-256 testowego APK w releases

`4e9e7198543d24693869372837292251be17606b7ac7a4ddc656cef452dfd960`
