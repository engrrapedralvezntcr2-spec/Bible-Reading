# Bible Through the Year

Morning New Testament and evening Old Testament readings for the whole year, with the text in English (Berean Standard Bible) and Tagalog (Ang Biblia, 1905). Both texts are in the public domain. Works offline.

- `public/` is the website. Progress stays on each phone or computer; "Copy code" on the Progress screen moves it.
- `android/` is the source of the Android app, which wraps the files in `public/`.
- To deploy: GitHub > Actions > **Deploy Bible app to Firebase** > **Run workflow**. It uses its own site, `bible-year-7e8f1.web.app`, and never touches the BOW website or its database.
- For each release, raise `V` in `public/sw.js` so phones pick up the new version.
