# Serwer gry na telefonie (Termux)

Rozstrzyga punkt z planu: **gdzie w terenie działa Python**. Serwer używa tylko biblioteki
standardowej, więc w Termuxie nie trzeba instalować żadnych pakietów z `pip`.

> Status: instrukcja **nie była sprawdzona na prawdziwym telefonie**. Zachowanie serwera przy
> zawodnej sieci jest przetestowane (`python3 -m tools.field_sim`), ale sam Termux, hotspot i
> oszczędzanie baterii trzeba potwierdzić na urządzeniu.

## Instalacja
1. Zainstaluj Termux (zalecane wydania z F-Droid lub z GitHuba projektu Termux; wersja ze sklepu Play bywa nieaktualna).
2. W Termuxie:
   ```
   pkg update
   pkg install python git
   git clone https://github.com/rybak9r2390r2/hybryda-nfc-ai.git
   cd hybryda-nfc-ai
   ```

## Uruchomienie w terenie
```
termux-wake-lock
python -m server.app --host 0.0.0.0 --gm-code TWOJ_KOD
```
- `--host 0.0.0.0` udostępnia serwer innym urządzeniom w sieci (np. w hotspocie telefonu).
- `--gm-code` chroni Pilota MG i podgląd stanu. Bez niego każdy w sieci może wejść na `/gm`.
- Symulator (`/`) i Pilot MG (`/gm`) otwierasz w przeglądarce pod adresem telefonu. Na samym telefonie: `http://localhost:8000`.
- Serwer wypisuje adres przy starcie. Jeśli telefon nie ma dostępu do internetu (sam hotspot), wypisze
  `<adres-telefonu>`. Adres sprawdzisz poleceniem `ifconfig` lub `ip addr` (często `192.168.43.1`).

## Uwagi
- Android może zatrzymywać Termux w tle. Wyłącz optymalizację baterii dla Termuxa i zostaw `termux-wake-lock`.
- Profil ucznia (`data/profile.json`) i logi (`logs/`) zapisują się w katalogu projektu. Zrób kopię przed aktualizacją.
- Kod dostępu jest przesyłany zwykłym HTTP. To wystarcza w prywatnym hotspocie, ale nie w sieci publicznej.
- Nie wystawiaj serwera do internetu.
