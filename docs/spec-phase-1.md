# Handpan Tuner - Spezifikation Phase 1 (v1.8)

21\. Dez. 2026 - @Thierry — Version 1.1 (Entscheidungen aus der Review eingearbeitet)
22\. Dez. 2026 — Version 1.2 (Stand der Umsetzung: Harmonic umgesetzt, Datenmodell, PWA, Testmodus)
23\. Dez. 2026 — Version 1.3 (Zuhören pro Klick statt dauerhaft, ein Spektrum-Diagramm mit Zooms über die volle Bildschirmbreite)
23\. Dez. 2026 — Version 1.4 (Instrument im App-Header, Diagramm zuoberst, darunter Instrument 1/3 und Werte 2/3, Session zuunterst; Werte immer als Verlauf mit einer Kurve pro Teilton)
23\. Dez. 2026 — Version 1.5 (Oberfläche auf Deutsch und Englisch)
24\. Dez. 2026 — Version 1.6 (Aufnahme läuft über mehrere Schläge, bis der Stimmer sie stoppt)
29\. Dez. 2026 — Version 1.7 (F Pygmy als fünfte Skala)
29\. Dez. 2026 — Version 1.8 (Schläge in kurzen Abständen werden gemessen, statt die laufende Messung zu verwerfen)

## 1. Akustisches Fachwissen

### Was ist Hertz (Hz)?

Hz bedeutet Schwingungen pro Sekunde. Ein Metallstück das mit 220 Hz schwingt, bewegt sich physisch 220-mal pro Sekunde vor und zurück. Das Gehirn interpretiert diese Frequenz als Tonhöhe: höhere Hz = höherer Ton.

### Warum hat ein Handpan-Ton drei Frequenzen?

Jedes Tonfeld (die Delle in der Oberfläche) schwingt gleichzeitig in mehreren Moden. Beim Handpan werden die ersten drei Moden gezielt so abgestimmt, dass sie im Verhältnis 1:2:3 stehen:

| Partialton | Bezeichnung | Verhältnis | Beispiel |
| --- | --- | --- | --- |
| F1 | Grundton | 1× | 220 Hz |
| F2 | Oktave | 2× | 440 Hz |
| F3 | Duodezime (Oktave + Quinte) | 3× | 660 Hz |

Das Gehirn hört die drei Frequenzen nicht getrennt, sondern als einen einzigen Ton — vollklingend, glockenhaft. Erst wenn die Verhältnisse nicht exakt 1:2:3 sind, klingt es scheppernd oder verstimmt.

### Peaks im Spektrum

Ein Spektrum-Analyser zeigt die Stärke aller Frequenzen gleichzeitig. Bei einem gut gestimmten Handpan-Feld erscheinen drei deutliche Peaks genau bei F1, F2 und F3. Alle anderen Schwingungsmoden des Metalls sind vorhanden, aber ihre Peaks sind viel kleiner und werden vom Ohr kaum wahrgenommen. Das Ziel des Stimmens ist, diese drei Peaks stark, scharf und exakt im Verhältnis 1:2:3 zu haben.

Reale Handpan-Töne liegen typischerweise zwischen etwa 130 Hz und 800 Hz, abhängig von Instrument und Tonfeld.

## 2. Das Stimmen von Handpans

### Warum ist das Metall der schwingende Körper

Beim Handpan gibt es keine Saite und keine Luftsäule. Das Metall der Delle selbst schwingt und erzeugt den Ton. Das unterscheidet es fundamental von Gitarre (Saite schwingt, Holz verstärkt) oder Blasinstrumenten (Luftsäule im Rohr schwingt, Metall ist nur Behälter). Da das Metall das Instrument selbst ist, kann es nicht ausgetauscht werden — jeder Fehler beim Stimmen betrifft das Instrument direkt.

### Wie Hämmern das Metall verändert

Durch Hämmern verändern sich Krümmung, Steifigkeit und innere Spannung des Metalls an der Schlagstelle. Das verschiebt die Frequenzen der drei Moden. Jeder Schlag beeinflusst F1, F2 und F3 gleichzeitig, aber in unterschiedlichem Mass je nach Position. Zu hartes Hämmern streckt das Metall — es wird dünner und breiter. Das ist nicht direkt rückgängig zu machen.

### Faktoren eines Hammerschlags

- **Position** auf der Delle (wichtigster Faktor, bestimmt welche Moden wie stark beeinflusst werden)
- **Stärke** (wie viel sich verändert, nicht in welche Richtung)
- **Hammerkopf** (gross/klein, hart/weich — beeinflusst die Fläche des Effekts)

### Warum es so schwierig ist

Die drei Moden sind gekoppelt: Korrigiert man F2, wandern F1 und F3 mit. Zusätzlich beeinflusst jeder Schlag die Nachbarfelder leicht, da sich die Spannung im Material überträgt. Es gibt keine universelle Karte “Schlag hier für F2” — das Schwingungsbild jeder Delle ist individuell und verändert sich mit jedem Schlag. Das Stimmen ist ein iterativer Prozess: Messen, Schlag setzen, wieder messen, nächsten Schlag wählen.

Dazu kommt: Wer wiederholt an derselben Stelle schlägt, erhält abnehmende Wirkung — das Metall ermüdet lokal. Die Reihenfolge der Schläge spielt ebenfalls eine Rolle, da jeder Schlag den Ausgangszustand für den nächsten verändert.

### Vergleich mit anderen Instrumenten

| Instrument | Was schwingt | Wie gestimmt | Obertone 1:2:3 |
| --- | --- | --- | --- |
| Gitarre | Saite | Wirbelspannung (nur Grundton) | automatisch durch Physik |
| Blasinstrument | Luftsäule | Rohrlänge (Klappen) | automatisch |
| Handpan | Metall der Delle | Hämmern | muss manuell erreicht werden |
| Steeldrum | Metall der Delle | Hämmern | gleiches Problem |

## 3. Bestehende Tools und Marktlücke

### Was es bereits gibt

Es existieren bereits Tools, die alle drei Partialtöne einer einzelnen Delle gleichzeitig messen:

| Tool | Plattform | Besonderheit |
| --- | --- | --- |
| PanTuner | iOS/Android | Strobe + Spektrum, 30 Handpan-Skalen |
| HandpanTuner | Browser | Stabilitätsgraph, Logbuch |
| Tapadum | Browser | Kostenlos, Overtone Analyzer |
| OverTune | iOS | Drei unabhängige Panels in Echtzeit |
| Linotune | Win/Mac/iOS/Android | Profi-Stroboskop, Standard bei professionellen Stimmern |

### Was fehlt

Keines dieser Tools bietet:

- Eine **Gesamtansicht** des ganzen Instruments: alle Dellen auf einen Blick, mit klarem Status pro Delle (gut gestimmt / leichte Abweichung / schlecht)
- Eine **strukturierte Datenerfassung** für Stimmvorgänge (Position, Stärke, Frequenzveränderung pro Schlag)
- Irgendeinen **Vorhersage-Ansatz** für Stimmkorrekturen

### Zwei Ebenen der Stimmqualität

Bestehende Tools messen meistens nur Ebene 1. Beide Ebenen sind relevant:

- **Ebene 1 — Ist die Delle auf dem richtigen Ton?** Der Grundton (F1) liegt nicht auf der Zielfrequenz der gewünschten Note (z.B. D4 = 293.7 Hz). Die Delle klingt falsch im Zusammenspiel mit den anderen.
- **Ebene 2 — Klingt die Delle in sich gut?** F1, F2, F3 stehen nicht im Verhältnis 1:2:3. Die Delle klingt scheppernd, auch wenn der Grundton zufällig stimmt.

Ein normaler Gitarren-Tuner sieht nur Ebene 1 und ist deshalb für Handpans ungeeignet.

## 4. Spezifikation Phase 1

Phase 1 liefert eine App, die den Zustand eines Handpans visuell und zahlenmässig darstellt. Kein Backend, kein Server, kein ML. Messungen werden lokal auf dem Gerät gespeichert, damit ein Verlauf sichtbar ist.

- **Zielgruppe:** Handpan-Stimmer. Daraus folgen strengere Toleranzen und genaue Zahlen.
- **Sprache der Oberfläche:** Deutsch (Standard, in Schweizer Schreibweise) und Englisch. Umgeschaltet wird über ein Symbol neben den Einstellungen; die Wahl bleibt gespeichert. Dieses Dokument nennt Schaltflächen und Texte in der englischen Fassung; «Target» und «Harmonic» heissen auf Deutsch «Sollwert» und «Harmonisch».
- **Projektname:** «Pantune» ist ein Arbeitstitel.

### Ablauf

1. Der Stimmer wählt ein Instrument oder legt mit «New handpan» im Header ein neues an (Name, Skala, Referenzton). Hat er noch kein eigenes, öffnet die App direkt die Stimmansicht mit einem D Kurd in 440 Hz. Dieses vorgegebene Instrument erscheint erst in der Liste, wenn darauf ein Schlag gemessen wurde.
2. Er setzt die letzte Session fort oder startet mit «Start new session» eine neue (z. B. für einen neuen Stimmtermin). Schläge landen immer in der neuesten Session; gibt es noch keine, beginnt sie mit dem ersten Schlag. Eine Zeile zuunterst auf der Seite nennt die Session (bei einer Session von heute die Startzeit, sonst das Datum), zeigt, wie viele Felder gemessen sind, und führt zu den vergangenen Sessions.
3. Er wählt im Handpan-Diagramm die Delle, die er stimmen will.
4. Die App berechnet die Sollwerte: F1 = Frequenz der Note, F2 = 2 × F1, F3 = 3 × F1 (exaktes Verhältnis 1:2:3, nicht die temperierte Note). Beispiel D4 bei 440 Hz: F1 = 293.66 Hz, F2 = 587.33 Hz, F3 = 880.99 Hz.
5. Er klickt auf «Record» (Mikrofon-Symbol). Die App nimmt über das Mikrofon auf, bis er auf «Stop» (abgerundetes Viereck) klickt. Die Erlaubnis wird einmal erfragt. Wird sie abgelehnt, erscheint ein freundlicher Hinweis («Pantune needs your microphone to measure tones») mit einer Schaltfläche, um erneut anzufragen.
6. Die App erkennt einen Schlag automatisch über eine Lautstärke-Schwelle. Den Zeitpunkt des Schlags muss niemand bestätigen.
7. Die App ignoriert die ersten ~0.5 Sekunden (Anschlagsgeräusch).
8. Die App analysiert den Nachklang (~2–3 Sekunden) und berechnet stabile Ist-Frequenzen pro Peak.
9. Das Ergebnis erscheint statisch, ohne zitterndes Live-Signal. Es wird als Messung gespeichert, und die Delle wird im Diagramm eingefärbt.
10. Die Aufnahme läuft weiter, und der nächste Schlag wird ohne Klick gemessen. Auch die Delle lässt sich während der Aufnahme wechseln. Der Bildschirm bleibt so lange an, sofern der Browser das unterstützt. Wer hämmert oder spricht, stoppt die Aufnahme, damit kein ungewollter Schlag gemessen wird.

Ein neuer Schlag ersetzt die Anzeige und erzeugt eine neue Messung. Kommt er, während der letzte noch gemessen wird, zählt der letzte mit dem Klang bis dahin, sofern er nach der Ausblendzeit mindestens 0.5 Sekunden geklungen hat. Sonst wird er verworfen, und die App bittet darum, den Ton etwa 2 Sekunden klingen zu lassen.

Findet die App keinen passenden Ton (falsche Delle angeschlagen, zu leise, zu viel Störgeräusch), zeigt sie «No matching tone detected» statt Zahlen und speichert nichts. Das letzte Ergebnis bleibt sichtbar, und die Aufnahme läuft weiter.

### Anzeigemodi

Ein Umschalter wechselt zwischen zwei Modi. Es ist immer nur ein Modus sichtbar. Die gewählte Einstellung wird gespeichert.

| Modus | F1 gemessen gegen | F2 gemessen gegen | F3 gemessen gegen | Beantwortet |
| --- | --- | --- | --- | --- |
| **Target** (Standard) | Soll-F1 | 2 × Soll-F1 | 3 × Soll-F1 | Wie weit ist jeder Teilton von seinem Ziel entfernt? |
| **Harmonic** | Soll-F1 | 2 × gemessenes F1 | 3 × gemessenes F1 | Ebene 1 (richtiger Ton?) und Ebene 2 (in sich stimmig?) getrennt |

Die Messung ist in beiden Modi dieselbe, nur die Berechnung der Anzeige unterscheidet sich. Beide Modi sind umgesetzt. Der Umschalter «Compare with» steht unter den Werten, dazu oben in der Liste der Sessions. Er wirkt auch auf die Farben im Diagramm und in den Listen. Ein Satz daneben erklärt, wogegen gemessen wird.

### Aufteilung der Seite

- Name, Skala und Referenzton des Instruments stehen im Header der App. Ein Klick auf das Logo führt zur Liste der Instrumente.
- Zuoberst folgt direkt das Diagramm über die volle Breite, auch wenn es noch leer ist. So verschiebt sich nichts, wenn ein Ergebnis kommt. Beim unbenutzten vorgegebenen Instrument steht dort eine Kurzanleitung in drei Schritten, bis eine Delle gewählt ist, dazu «See an example».
- Das Beispiel (`#/example`) zeigt eine erfundene Session auf einem D Kurd: alle Dellen sind gemessen, und die Schläge auf D4 nähern sich dem Sollwert. Die Schläge sind synthetisch, werden aber wirklich analysiert. Sie sind als simuliert beschriftet und werden nicht gespeichert.
- Darunter steht auf breiten Bildschirmen links das Instrument mit dem Mikrofon (1/3 der Breite), rechts stehen die Werte der gewählten Delle (2/3). Beide zusammen nehmen fast die ganze Breite des Bildschirms ein, mit etwas Rand (höchstens 1920 px). Auf dem Handy stehen sie untereinander, und das Diagramm ist niedriger, damit es mit dem Instrument auf einen Bildschirm passt.
- Zuunterst steht die Session mit «Past sessions» und «Start new session».
- Die Werte erscheinen immer als Verlauf aller Schläge der Session. Eine eigene Ansicht nur für den letzten Schlag gibt es nicht.
- Unter der Stimmansicht und der Liste der Instrumente beschreibt ein Text, was Pantune macht (für neue Besucher und Suchmaschinen). In der installierten App ist er ausgeblendet.

### Anzeige — Werte

Die Abweichung steht immer in Cent, Hz wird nirgends angezeigt. 100 Cent sind 1 Halbton. 10 Cent bedeuten bei 150 Hz dasselbe wie bei 800 Hz, was Hz-Werte nicht leisten.

- **Kurven:** Pro Teilton zeigt eine Kurve die Abweichung über alle Schläge auf die Delle, mit dem Wert an jedem Punkt und dem grünen Bereich als Band. Oben ist zu hoch (sharp), unten zu tief (flat). Die drei Kurven liegen untereinander, die Schläge sind ausgerichtet und ein Cent ist überall gleich hoch. So sieht der Stimmer, was ein Schlag bei F1, F2 und F3 zugleich bewirkt hat.
- **Zahlen:** Links neben jeder Kurve stehen der Wert des gewählten Schlags in der Farbe seines Status und die Veränderung seit dem Schlag davor. Gewählt ist immer der letzte Schlag, bis der Stimmer einen anderen anklickt. Ein neuer Schlag wird wieder automatisch gewählt.
- **Urteil:** Neben der Veränderung steht «closer» oder «further off», z. B. «↓ −3.4 closer». Es fehlt, wenn sich der Abstand um weniger als 1 Cent verändert hat (vorläufig) oder wenn sich der Teilton entfernt hat, aber noch im grünen Bereich liegt.
- Haben nicht alle Schläge Platz, lässt sich der Verlauf seitlich schieben.

Ampelschwellen (vorläufig, zentral im Code konfigurierbar, mit dem Stimmer zu bestätigen):

| Partial | Grün | Gelb | Rot |
| --- | --- | --- | --- |
| F1 | ≤ 3 Cent | > 3 bis ≤ 8 Cent | > 8 Cent |
| F2, F3 | ≤ 5 Cent | > 5 bis ≤ 12 Cent | > 12 Cent |

Liegt ein Wert genau auf einer Grenze, zählt die bessere Stufe.

### Anzeige — Diagramm

Ein einziges Spektrum-Diagramm über die volle Breite des Bildschirms, mit einem Zoom in jeden der drei Peaks:

- Unten steht der ganze Ton: das Spektrum vom 0.5- bis zum 3.5-Fachen des Soll-F1 auf einer linearen Achse. F1, F2 und F3 liegen damit in der Mitte von drei gleich breiten Dritteln.
- Darüber steht pro Teilton ein Zoom, zentriert um den Sollwert. Ein Trichter verbindet ihn mit dem Ausschnitt, den er vergrössert.
- Die Achse jedes Zooms ist in Cent, nicht in Hz: sichtbar sind ±50 Cent. Gespeichert werden ±60 Cent (in 0.5-Cent-Schritten, Pegel in dB relativ zum Maximum des Zooms).
- Das Diagramm zeigt den Schlag, dessen Werte darunter stehen: den letzten oder den im Verlauf gewählten.
- Schläge, die vor Version 1.3 gemessen wurden, zeigen nur die Zooms.
- Jeder Zoom zeigt den gemessenen Peak, die Sollposition (vertikale Linie) und die Toleranzzone. Diese entspricht dem grünen Bereich der Ampel (F1 ±3 Cent, F2/F3 ±5 Cent).
- Im Modus Harmonic liegt die Sollposition von F2 und F3 beim Vielfachen des gemessenen F1.
- Liegt der Peak ausserhalb des sichtbaren Bereichs, steht eine gestrichelte Linie am Rand.

Der Stimmer sieht auf einen Blick: Wo ist der Peak? Trifft er die Ziellinie?

### Skala, Delle und Referenzton

Zur Auswahl stehen 5 Skalen, je in der verbreiteten Variante mit 9 Tönen (Ding + 8 Tonfelder):

| Skala | Ding | Tonfelder (tief → hoch) |
| --- | --- | --- |
| D Kurd | D3 | A3 Bb3 C4 D4 E4 F4 G4 A4 |
| C# Kurd | C#3 | G#3 A3 B3 C#4 D#4 E4 F#4 G#4 |
| D Celtic | D3 | A3 C4 D4 E4 F4 G4 A4 C5 |
| F# Pygmy | F#3 | G#3 A3 C#4 E4 F#4 G#4 A4 C#5 |
| F Pygmy | F3 | G3 Ab3 C4 Eb4 F4 G4 Ab4 C5 |

Das Handpan-Diagramm zeigt eine runde bzw. ovale Fläche mit dem Ding in der Mitte. Die Tonfelder liegen im Kreis darum: Das tiefste liegt unten auf der Spielerseite, die weiteren folgen im Zickzack links/rechts nach oben. Jedes Feld ist mit seinem Notennamen beschriftet und anklickbar.

Der Referenzton (440 Hz Standard oder 432 Hz) wird pro Instrument festgelegt. Alle Sollfrequenzen werden relativ dazu berechnet (gleichstufige Stimmung).

### Gesamtansicht

Das Handpan-Diagramm färbt jede Delle nach ihrer letzten Messung in der aktuellen Session ein:

- grau: noch nicht gemessen
- grün / gelb / rot: der schlechteste der drei Teiltöne bestimmt die Farbe

Nach einem Durchgang über alle Felder sieht der Stimmer den Zustand des ganzen Instruments auf einen Blick.

### Verlauf und Speicherung

Gespeichert wird lokal im Browser (IndexedDB über Dexie.js), ohne Server und ohne Synchronisation zwischen Geräten.

Datenmodell (umgesetzt):

```
Instrument   id, name, scaleId, referencePitch (440 | 432), createdAt, starter (nur beim vorgegebenen)
  └─ Session   id, instrumentId, startedAt
       └─ Measurement   id, sessionId, field (z. B. "D4"), timestamp,
                        referencePitch,
                        partials: [F1, F2, F3] je { frequency (Hz), amplitude, snrDb }
                                  oder leer, wenn F2/F3 nicht gefunden wurde,
                        spectra: [F1, F2, F3] je Spektrumfenster ±60 Cent,
                        overview: Spektrum des ganzen Tons (0.5–3.5 × Soll-F1),
                        source ("microphone" | "simulation"),
                        expectedCents (nur bei Testschlägen)
Settings     displayMode, developerMode, lastInstrumentId, installHintDismissed
```

- `referencePitch` steht zusätzlich in jeder Messung, damit alte Messungen gültig bleiben, wenn der Referenzton des Instruments später geändert wird.
- Die Skala eines Instruments lässt sich nach dem Anlegen nicht mehr ändern, Name und Referenzton schon.
- Wird ein Instrument gelöscht, werden seine Sessions und Messungen mitgelöscht (mit Bestätigung).

- Gespeichert werden die **gemessenen Frequenzen**, nicht die Cent-Werte. Cent werden erst bei der Anzeige berechnet. So bleiben alte Messungen gültig, wenn sich Modus, Toleranzen oder Darstellung ändern, und die Daten sind die Grundlage für Phase 2.
- **Verlauf innerhalb einer Session:** siehe «Anzeige — Werte».
- **Verlauf über Sessions:** Pro Instrument gibt es eine Liste der vergangenen Sessions, die man nur lesend öffnen kann.
- Einstellungen (Anzeigemodus, Entwicklermodus, zuletzt gewähltes Instrument) werden ebenfalls lokal gespeichert. Beim Öffnen springt die App zum zuletzt gewählten Instrument.
- Die App bittet den Browser, die Daten dauerhaft zu behalten (`navigator.storage.persist()`). iOS Safari löscht Daten von Websites nach 7 Tagen ohne Nutzung, für eine auf dem Home-Bildschirm installierte PWA gilt das nicht. Die App empfiehlt deshalb die Installation.
- Die Bitte um dauerhafte Speicherung wird beim Anlegen eines Instruments oder nach dem ersten gemessenen Schlag gestellt. Den Stand zeigen die Einstellungen.

### Messtechnik

- Das Mikrofon wird ohne Browser-Verarbeitung abgegriffen (`echoCancellation`, `noiseSuppression`, `autoGainControl` aus). Das Verhalten muss auf iOS Safari geprüft werden.
- Da die Sollwerte bekannt sind, sucht die Analyse jeden Peak in einem schmalen Fenster um den Sollwert und interpoliert zwischen den FFT-Bins. Ziel: ±1 Cent Messgenauigkeit bei synthetischen Testsignalen.
- Frequenzbereich der aktuellen Skalen: F1 ab 138.6 Hz (C#3), F3 bis ca. 1.7 kHz (3 × C#5).
- Parameter (Schlag-Schwelle, Ausblendzeit, Analysedauer) liegen zentral an einer Stelle und sind leicht anpassbar. Aktuelle Werte: Ausblendzeit 0.5 s, Analysedauer 2.5 s (mindestens 0.5 s, wenn der nächste Schlag früher kommt), Suchfenster ±60 Cent um den Sollwert, Peak mindestens 20 dB über dem Rauschen, F1 höchstens 30 dB unter dem stärksten Peak, F1 nach dem Schlag lauter als davor (sonst klingt die Delle nur nach, und das Geräusch zählt nicht als Schlag), Schlag-Erkennung bei einem Anstieg um 6 dB. Alle Werte sind vorläufig und müssen am echten Handpan bestätigt werden.
- Schlag-Erkennung und Analyse laufen in einem Web Worker, damit die Oberfläche während der Analyse flüssig bleibt.
- Mitschwingende Nachbarfelder, vor allem Oktavfelder, können F2 und F3 verfälschen. Die App weist darauf hin, Nachbarfelder abzudämpfen.
- Ein Entwicklermodus zeigt zusätzlich Hz-Werte und Rohdaten. Er ist nur für die Entwicklung gedacht und im normalen UI nicht sichtbar.

### Testen

1. **Synthetische Signale in automatisierten Tests:** Töne mit genau bekannter Abweichung, plus Abklingen, Anschlagsgeräusch, Rauschen und mitschwingende Nachbarfelder. Geprüft wird, ob die Analyse die bekannte Abweichung misst.
2. **Testmodus im Browser:** Im Entwicklermodus gibt «Simulate strike» einen synthetischen Schlag mit zufälliger, bekannter Abweichung direkt in die Analyse; die Abweichung steht als «Expected» neben dem Messwert. «Play test tone» spielt einen solchen Schlag über den Lautsprecher ins Mikrofon. So wird auch die Mikrofonkette auf echten Geräten geprüft.
   Auf dem Handy wird über HTTPS getestet: `npm run dev:phone` startet den Entwicklungsserver im lokalen Netz mit einem selbst signierten Zertifikat (der Browser warnt einmal).
3. **Echter Handpan:** erst danach.

### Tech-Stack

- React + TypeScript
- Web Audio API (im Browser eingebaut)
- Vite als Build-Tool (Projekt bereits aufgesetzt)
- Progressive Web App (PWA): läuft auf iOS, Android und Desktop ohne App-Store. Sie lässt sich installieren und funktioniert danach ohne Verbindung. Eine neue Version wird erst nach Rückfrage («Reload») geladen, damit keine Messung unterbrochen wird. Installieren und offline nutzen geht nur mit einer echten HTTPS-Adresse (oder auf localhost), nicht mit dem selbst signierten Zertifikat des Entwicklungsservers.
- Dexie.js für IndexedDB
- Vitest für automatisierte Tests
- Kein Backend, kein Server

### Design-Prinzip und Abgrenzung

Design-Prinzip: simpel und minimal, nichts anzeigen, was nicht direkt gebraucht wird. Jedes UI-Element muss einen klaren Nutzen für den Stimmer haben.

Nicht enthalten:

- Kein Strobe-Tuner
- Keine Live-Anzeige (kein zitterndes Echtzeitsignal)
- Kein Hz-Wert sichtbar (ausser im Entwicklermodus)
- Keine Empfehlung, wohin gehämmert werden soll
- Kein Vergleich mehrerer Instrumente (Instrumente anlegen und verwalten ja, vergleichen nein)
- Keine Nutzerverwaltung, keine Synchronisation zwischen Geräten
- Keine Erfassung von Schlagposition und -stärke (Phase 2)
- Weitere Skalen (z. B. E Amara) und Instrumente mit mehr als 9 Tönen

## 5. Ausblick

### Phase 1 hat Wert unabhängig von allem weiteren

Ein Handpan-Besitzer kann heute nicht einfach sehen, ob sein Instrument verstimmt ist — er muss es hören, und das braucht ein geschultes Ohr. Die App macht beides sichtbar: ob eine Delle auf dem richtigen Ton ist (Ebene 1) und ob sie intern gut klingt (Ebene 2). Das ist bereits ein klarer Mehrwert ohne jedes ML.

### Phase 2 — Datenerfassung (hypothetisch)

Wenn Phase 1 im Einsatz ist und der Handpan-Stimmer mitmacht, könnte die App nebenbei Stimmvorgänge protokollieren:

- Anfangszustand: F1, F2, F3 vor dem Schlag
- Schlag: Position auf der Delle (Winkel + Radius), Stärke (1–10)
- Endzustand: F1, F2, F3 nach dem Schlag

Der Anfangs- und Endzustand (F1, F2, F3) wird ab Phase 1 bereits gespeichert (siehe «Verlauf und Speicherung»). Für Phase 2 fehlt nur noch die Erfassung des Schlags. Diese Daten wären die Grundlage für spätere Analysen. Wichtig: Die Datenerfassung darf seinen Workflow nicht stören, sonst wird sie nicht durchgehalten.

### ML-Hypothese (langfristig und ungewiss)

Mit genügend Daten könnte ein Modell lernen: “Von diesem Zustand kommst du mit diesem Schlag an dieser Position zu jenem Zustand.” Das wäre eine Entscheidungshilfe, keine perfekte Vorhersage.

Aber: Das setzt voraus, dass ein lernbares Muster existiert. Das ist nicht sicher. Manche Faktoren (innere Materialspannung, individuelle Delle) sind kaum messbar. Die ML-Frage wird erst nach Phase 2 neu beurteilt.

Falls ML nicht funktioniert, bleibt Phase 1 trotzdem nützlich — und eine breitere Nutzerbasis (mehrere Stimmer) könnte die Datenlage verbessern.
