# Bible Through the Year

Morning New Testament and evening Old Testament readings for the whole year, with the text in English (Berean Standard Bible) and Tagalog (Ang Biblia, 1905). Both texts are in the public domain. Works offline.

- `public/` is the website. Progress stays on each phone or computer; "Copy code" on the Progress screen moves it.
- `android/` is the source of the Android app, which wraps the files in `public/`.
- To deploy: GitHub > Actions > **Deploy Bible app to Firebase** > **Run workflow**. It uses its own site, `bible-year-7e8f1.web.app`, and never touches the BOW website or its database.
- The website shows **Get the Android app** on Android phones. The link is in `public/version.json`; change it with `node tools/version.mjs <Drive link>`.
- The Android app updates its pages from the website by itself. A new APK is needed only when something in `android/` changes: raise `versionCode` there and in `Main.java`, then build with `tools/apk.sh`.
- For each release, raise `VER` in `public/index.html` and `V` in `public/sw.js`, then run `node tools/version.mjs`.

**Never put here:** `bible-year.keystore`, its password, or the Firebase key. This repository is public.
