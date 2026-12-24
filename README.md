# World History

World History is a set of story lessons for children aged 8 to 12. In an old travellers' inn, children solve a case about a box hidden in a wall, and find out how we know about the past: clues, time order, first cities, writing, trade and what to do when two accounts differ. It is a first look that builds skills children use later at IGCSE and O Level.

Part of Learn with Famza: https://ansmou.github.io/learnwithfamza/

## Good to know

- It is a set of plain web pages. There is no server, no account and no tracking.
- Progress is saved only in the browser on the device (localStorage).
- It gives a first grounding in the ideas. It does not cover a full syllabus.
- Dates of long ago are given with "about", because historians are still finding out more.
- The numbers in the village and donkey toys are pretend, and the screen says so.

## Run it on your own computer

From the folder above this one:

    python -m http.server 8000

Then open http://localhost:8000/history-lab/ in a browser.

## Build and check

The tools live in the Story Lab `tools` folder.

    node sync-engine.js --check <path to this folder>
    python build.py <path to this folder>

`build.py` stamps a new version, writes `index.html`, `manifest.webmanifest` and `sw.js`, then runs the checker.
Edit `lab.json` for the title and description. Do not edit the generated files by hand.

## Copyright

See [NOTICE.md](NOTICE.md).
