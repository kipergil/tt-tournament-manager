# Tournament desk (tt-tournament-manager)

A web page that runs a table tennis tournament: set-up, players, draws, check-in, scores, knockouts, prizes and printing.
It is plain HTML, CSS and JavaScript. There is no server: players and results stay in the browser on one device.

Live site: https://tt-tournament-manager.vercel.app

## Run it

```
npm install
npm run build      # website into public/, with the guide pictures
npm start          # http://localhost:3000
npm run offline    # the whole desk in one file: dist/tournament-desk-offline.html
```

The guide pictures need Chrome. If the build says they were skipped, set `CHROME` to the path of your Chrome and build again.

## Check it

```
npx playwright install chromium
npm run build && npm run offline && npm test
```

## What is where

| Folder | Holds |
| --- | --- |
| `src/` | The app. `core.js` rules and ranking, `store.js` tournaments and saving, `app.js` pages, `act.js` button actions, `pdf.js` printing, `guide.js` the guide, `desk.css` the look |
| `scripts/` | Build, offline copy, local server, test runner |
| `tests/` | Ranking logic, menu, messages, Excel export and print selection |
| `videos/` | The tutorial videos (`site/` is the finished page, live at `/videos`) and the scripts that record them |

## Tutorial videos

`videos/scenes.js` holds the script of each video: what is said and what is tapped.

1. Install `ffmpeg`, and `pip install kokoro-onnx soundfile numpy`.
2. Put `kokoro-v1.0.onnx` and `voices-v1.0.bin`, from the kokoro-onnx releases on GitHub (`model-files-v1.0`), in `videos/work/models/`.
3. `DRY=1 node videos/scenes.js setup` saves a picture of each step, to check quickly.
4. `python3 videos/voices.py` speaks the lines. Then, for each video, `node videos/scenes.js setup` records it and `node videos/finish.js setup` adds the sound.

The videos are `setup`, `players`, `draw`, `checkin`, `results`, `knockouts`, `print` and `backup`.

## Deploy

`vercel.json` holds the settings. Vercel runs `npm run build` and serves `public/`.
