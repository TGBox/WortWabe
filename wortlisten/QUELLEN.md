# Quellen der Wortliste

`basis.txt` entsteht mit `npm run wortliste:bauen -- <pfad/zu/ngerman>` aus zwei offenen Quellen:

- **ngerman** aus [igerman98](https://www.j3e.de/ispell/igerman98/) von Björn Jacke (GPL-2.0-or-later). Sie legt fest, welche Wörter es gibt und wie sie geschrieben werden. Die Datei steckt im Debian/Ubuntu-Paket `wngerman` (`/usr/share/dict/ngerman`).
- **[hermitdave/FrequencyWords](https://github.com/hermitdave/FrequencyWords)**: Häufigkeiten aus OpenSubtitles 2018 (Inhalte CC BY-SA 4.0). Es bleiben nur Wörter, die auch unter den 30.000 häufigsten sind.

Abkürzungen (in ngerman komplett großgeschrieben) werden ausgelassen. Eigennamen lassen sich nicht automatisch erkennen, sie kommen in `gesperrt.txt`.

Für eine öffentliche Version sollten die Lizenzhinweise (GPL, CC BY-SA) mit veröffentlicht werden.
