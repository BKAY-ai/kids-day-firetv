# Yahya & Leyla's Day — Fire TV app

The routine page; background is `art/pink.jpg` (ISO Republic, free to use).
The routine page (`app/src/main/assets/index.html`) wrapped as a Fire TV app.
It runs full screen, keeps the screen awake, and the remote's arrows, OK and Back all work.

To change the routine: edit `index.html`, push, and GitHub builds a new `kids-day.apk`
under Releases → "latest". Install it on the Fire TV with the Downloader app.

## Stickers
The app checks a sticker feed (`stickers.json` in this repo) every 90 seconds.
Each sticker looks like:
`{"id":"7","kid":"Leyla","type":"star","note":"Tidied every toy away","at":"2026-12-14T13:55:00Z"}`
Types: star, heart, moon, sun, medal, lantern. Counts reset every Monday.

## Self-update
The app fetches `app/src/main/assets/index.html` from this repo on start, on return to the app,
and every hour, keeping the last good copy for offline use. Design changes therefore reach the TV
without reinstalling. New pictures, fonts or sounds (anything else in `assets/`) still need a reinstall.
