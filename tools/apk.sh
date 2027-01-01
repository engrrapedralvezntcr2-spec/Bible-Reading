#!/bin/bash
# Builds the APK. Needs aapt, dalvik-exchange, zipalign, apksigner, a JDK and bible-year.keystore (never in this repo).
# Use: KEY=/path/bible-year.keystore PASS=... tools/apk.sh out.apk
set -e; cd "$(dirname "$0")/.."; J=/usr/lib/android-sdk/platforms/android-23/android.jar; T=$(mktemp -d)
mkdir $T/o $T/assets; cp public/* android/migrate.html $T/assets; rm $T/assets/{sw.js,manifest.webmanifest,icon-512.png}
mkdir $T/gen; aapt package -m -J $T/gen -M android/AndroidManifest.xml -S android/res -I $J
javac -nowarn -source 8 -target 8 -bootclasspath $J -d $T/o android/src/ph/pedralvez/biblethroughtheyear/*.java $T/gen/ph/pedralvez/biblethroughtheyear/R.java
(cd $T; dalvik-exchange --dex --min-sdk-version=26 --output=classes.dex o)
aapt package -f -M android/AndroidManifest.xml -S android/res -A $T/assets -I $J -F $T/u.apk; (cd $T; aapt add u.apk classes.dex >/dev/null)
zipalign -f 4 $T/u.apk $T/a.apk; apksigner sign --ks "$KEY" --ks-pass env:PASS --out "$1" $T/a.apk; rm -rf $T "$1.idsig"
