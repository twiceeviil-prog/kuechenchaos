# Küchen-Chaos – APK bauen

## Weg A: GitHub (nichts installieren)
1. Auf github.com einloggen → oben rechts „+“ → „New repository“ → Name z. B. `kuechenchaos` → „Create repository“.
2. Auf der leeren Repo-Seite: „uploading an existing file“ anklicken.
3. Den **Inhalt** des entpackten Ordners `kuechenchaos` hineinziehen (inkl. der Ordner `.github`, `app`, `gradle`).
   Tipp: Der Ordner `.github` ist versteckt – im Dateimanager mit Strg+H einblenden.
   Einfacher per Terminal (im entpackten Ordner):
   ```
   git init && git add . && git commit -m "Version 1"
   git branch -M main
   git remote add origin https://github.com/DEINNAME/kuechenchaos.git
   git push -u origin main
   ```
4. Reiter „Actions“ → Lauf „APK bauen“ abwarten (ca. 5 Min., grüner Haken).
5. Lauf anklicken → unten bei „Artifacts“ → `KuechenChaos-APK` herunterladen → ZIP entpacken → `app-debug.apk`.
6. APK aufs Handy kopieren und installieren („Installation aus unbekannten Quellen“ einmal erlauben).

## Weg B: Auf CachyOS bauen
```
sudo pacman -S jdk17-openjdk
yay -S android-sdk-cmdline-tools-latest
sdkmanager "platforms;android-34" "build-tools;34.0.0"
cd kuechenchaos
echo "sdk.dir=/opt/android-sdk" > local.properties
./gradlew assembleDebug
```
Die APK liegt danach in `app/build/outputs/apk/debug/app-debug.apk`.
Direkt aufs Handy (USB-Debugging an): `adb install -r app/build/outputs/apk/debug/app-debug.apk`

## Spiel ohne APK testen
`app/src/main/assets/index.html` im Browser öffnen – das ist das komplette Spiel.
Die Spiellogik liegt in `app/src/main/assets/js/` (data.js = alle Gerichte, Küchen, Standorte, Upgrades).

## 3D-Grafik
Die 3D-Küche nutzt three.js (MIT-Lizenz) und Modelle aus Kenney Food Kit und Furniture Kit (CC0).
Die Lizenztexte liegen im Projektordner (`LICENSE-*.txt`).
Dateien im Spiel: `app/src/main/assets/lib3d.js` (three.js) und `models.js` (eingebettete Modelle).
Das Spiel braucht WebGL (jedes aktuelle Android-Handy kann das).

## Was in Version 5 drin ist
- **Karriere in 6 Stufen:** Kleiner Foodtruck → Großer Foodtruck → Foodtruck mit Terrasse → Imbissbude → Restaurant → Gourmet-Restaurant
- **11 Küchenrichtungen** mit zusammen **168 Gerichten** (Italienisch, Amerikanisch, Mexikanisch, Türkisch, Griechisch, Chinesisch, Japanisch, Indisch, Thailändisch, Vietnamesisch, Deutsch/Österreichisch)
- Richtung pro Standort fest, beim Umziehen neu wählbar; ab dem Restaurant eigene Speisekarte aus allen Küchen (jederzeit änderbar)
- Gerichte passen zum Standort (Streetfood / Imbiss / Restaurant / Gourmet)
- **Gastraum als eigenes Fenster:** Kunden am Truckfenster bzw. an der Theke, im Restaurant Gäste platzieren, am Tisch bestellen, servieren, abräumen
- **Stationen:** Schneidebrett (10 Schnittarten), Reiben, Mörser, Teig ausrollen, Belegen/Stapeln/Rollen/Falten/Panieren, Topf (Löffel-Symbol), Pfanne (Pfannenwender: schwenken bzw. wenden), Wok, Grill, Fritteuse (Korb schütteln), Steinofen (drehen), Drehspieß (Döner/Gyros/Al Pastor), Zapfanlage
- **Kochschule** (Aufbau-, Meister-, Sterne-Kurse), **Meisterschaft** pro Gericht (Stufe 1–5), **Rezeptbuch**
- **19 Upgrades**, **Tagesziele**, **10 Stammgäste** mit Freundschaft, **Zwischenfälle** (Ratte, Hygienekontrolle, Ansturm, Restaurantkritiker)
- Spielstand wird automatisch gespeichert

## Testversion für andere (ohne Installation)

Im Ordner `.github/workflows` liegt `pages.yml`. Damit stellt GitHub das Spiel als normale Webseite online:

1. Im Repository auf **Settings → Pages** gehen.
2. Bei **Source** „GitHub Actions“ auswählen.
3. Einmal etwas hochladen (oder unter **Actions → Testversion im Browser → Run workflow** starten).
4. Danach steht der Link unter Settings → Pages, z. B. `https://DEINNAME.github.io/REPO-NAME/`.

Den Link kann jeder am Handy im Browser öffnen, ohne Konto und ohne Installation. Hinweis: Bei einem privaten Repository braucht GitHub Pages ein bezahltes Konto – dann das Repository auf „Public“ stellen.

## Version 6: Auto-Update und fester Schlüssel

- **Fester Schlüssel:** Die App wird jetzt immer mit demselben Schlüssel signiert (`app/kuechenchaos.jks`). Dadurch gehen neue APKs einfach über die alte drüber – ohne Deinstallation, ohne Verlust des Spielstands.
- **Auto-Update (optional):** Die App kann sich beim Start selbst aktualisieren, wenn sie online ist. Dafür in `app/src/main/java/at/umut/kuechenchaos/MainActivity.java` die Zeile
  `private static final String UPDATE_URL = "";`
  auf deine GitHub-Pages-Adresse setzen, z. B.
  `"https://DEINNAME.github.io/kuechenchaos/"` (mit Schrägstrich am Ende).
  Der Pages-Workflow legt dort automatisch `version.txt` und `game.zip` an. Lässt du die Zeile leer, läuft das Spiel normal, nur ohne automatische Updates.
- Bei jeder neuen Spielversion in `app/build.gradle` den `versionCode` erhöhen und in `MainActivity.java` `BUNDLED_VERSION` sowie in `tools/release.sh` die `version.txt`-Zahl gleichsetzen.
