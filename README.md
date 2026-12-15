# Postroll

Open dist/index.html directly in Chrome or Edge, or use the separately provided Postroll.html. No sign-in. Keep it at the same path and use the same browser profile. Local file storage varies by browser. Export regularly and import the JSON before switching machines or versions. Imports replace the workspace. Demo progress is illustrative. Create a new campaign for real work.

One campaign per video. The checklist follows Vanessa Lau's 18 post-upload topics (https://www.youtube.com/watch?v=2Sc_Xwg4UsE). Skipped tasks count toward coverage. Posts hold local dates, caption, destination and status. There is no publishing, analytics sync or automatic reminder service. The playlist builder combines links for videos already in your public playlist. Smart links require an external service.

## Development
Use Node 22.12+ or 24. Run npm ci then npm run dev. Run npm run build for a self-contained dist/index.html. To run node smoke.mjs after building, set CHROME to your Chromium executable. Source and offline versions use separate browser storage. Transfer data with Export / Import.
# Postroll
