Portfolio site - Amr Elhdad
===========================

What is in this folder
----------------------
index.html            the whole page
assets/style.css      styles
assets/main.js        small script (mobile menu, scroll reveal)
assets/*.woff2        fonts (Inter, Instrument Serif, JetBrains Mono)
assets/portrait.jpg   your photo, cropped
assets/project-*.png  the three project visuals

No build step, no frameworks, no internet needed to open it. Double-click
index.html to view it in a browser.

The three project visuals are code-accurate mockups, not screenshots of a
running app: the housing system has no public repository, so there is nothing
to screenshot. The page labels them "Interface preview" and "Topology diagram".

How to publish it on GitHub Pages
---------------------------------
Option A - replace the old site (keeps the same URL)
  1. Open https://github.com/mrw411389-web/protofol
  2. Click "Add file" -> "Upload files".
  3. Drag in index.html and the whole "assets" folder from this zip.
  4. Click "Commit changes".
  5. Wait about a minute, then open https://mrw411389-web.github.io/protofol/
     (refresh with Ctrl+F5 if you still see the old page).

Option B - a new site next to the old one
  1. Open https://github.com/new, name it "portfolio", keep it Public,
     click "Create repository".
  2. "uploading an existing file" -> drag in index.html and the assets folder
     -> "Commit changes".
  3. Settings -> Pages -> Source: "Deploy from a branch" ->
     Branch: main, folder / (root) -> Save.
  4. After a minute the site is at https://mrw411389-web.github.io/portfolio/

Editing
-------
All the text lives in index.html. The email link is the mailto: at the bottom
of the file. To swap the photo, replace assets/portrait.jpg with a portrait
crop (5:6, around 600x720).
