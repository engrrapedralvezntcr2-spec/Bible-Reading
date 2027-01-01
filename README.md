# Bible Through the Year

A morning and evening reading plan, a full Bible reader (Berean Standard Bible, King James Version, Ang Biblia 1905) and sermon notes. The texts are free to share. Cross-references come from openbible.info (CC BY). Works offline.

- `public/` is the website: `core.js` (shared helpers), `reader.js` (Bible tab), `notes.js` (notes), `account.js` (login and sync), `community.js` (groups). Progress, notes and highlights stay on each phone; "Copy code" on the Progress screen moves them.
- `android/` is the source of the Android app, which wraps the files in `public/`.
- To deploy: GitHub > Actions > **Deploy Bible app to Firebase** > **Run workflow**. It uses its own site, `bible-year-7e8f1.web.app`, and never touches the BOW website or its database.
- The website shows **Get the Android app** on Android phones. The link is in `public/version.json`; change it with `node tools/version.mjs <Drive link>`.
- The Android app updates its pages from the website by itself. A new APK is needed only when something in `android/` changes: raise `versionCode` there and in `Main.java`, then build with `tools/apk.sh`.
- For each release, raise `VER` in `public/index.html` and `V` in `public/sw.js`, then run `node tools/version.mjs`.

- Accounts use the Firebase project `bible-through-the-year` (Authentication and Firestore). The settings in `tools/fb.src.js` are public. `public/fb.js` is rebuilt with `tools/fb.sh`.
- `firestore.rules` decides who can read what. After a change, paste it into Firebase console > Firestore > Rules and press Publish.
- An App Owner is a document in the `owners` collection whose ID is the person's User UID. Add it only in the console.

- Push to the `test` branch to try the Android app on an emulated phone (Actions > Test the Android app). It never touches the live website.
- `public/.well-known/assetlinks.json` lets invite links open in the Android app. It holds the public fingerprint of the signing key.

**Never put here:** `bible-year.keystore`, its password, or the Firebase key. This repository is public.
