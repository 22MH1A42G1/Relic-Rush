# RELIC RUSH  
Local server and project guide

## PLAY ON THIS COMPUTER

1. Extract the ZIP. In the folder containing this guide and the dist folder,
   open a terminal. On Windows, click the address bar in File Explorer,
   type cmd and press Enter.

2. If you have Python 3.7 or newer, run the command for your system.
```
   # Windows
   py -m http.server 8000 --bind 127.0.0.1 --directory dist

   # Linux or macOS
   python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```
   If your Python 3 command is python, use python in place of py or python3.

3. Open `http://127.0.0.1:8000/` in your browser and tap Play.
   Keep the terminal open while playing. Press `Ctrl+C` there to stop.

   If port `8000` is busy, change `8000` to `8080` in the command and the URL.
   The game uses browser modules. Opening `index.html` by double-clicking
   can block the game code. Open the HTTP address above instead.

## USE YOUR OWN WEB SERVER

Set the document root to dist, or copy everything inside dist into a
folder on your static server. Keep the art and type subfolders intact.
Use index.html as the default document and serve .js as JavaScript.
The game also works under a subfolder such as `/relic-rush/`.

All images, fonts and game code are local. Sound effects run in the
browser. No build, npm install, login, database or API key is required.

## PLAY ON YOUR PHONE OVER WI-FI

The commands above serve only the computer running them. If you want to
play from a phone, connect both devices to the same trusted Wi-Fi network.
Find the computer's Wi-Fi IPv4 address (on Windows, use ipconfig).
Replace `127.0.0.1` in the command and browser address with that address.
For example, if the computer's Wi-Fi IP is `192.168.1.23`, open
`http://192.168.1.23:8000/` on the phone. Other devices on that network may
also be able to open the game. Stop the server with `Ctrl+C` when finished.

## BRING YOUR RECORDS WITH YOU

Game progress lives in the browser for each address. The ZIP contains
the game files. It has no personal save data.

1. In your existing game, tap the trophy, open Transfer scores and tap Copy.
2. In the local game, open the same panel. Paste the code under
   "Code from another device" and tap Apply.
3. The game keeps the higher best distance, coin total and run count.
   Mira unlocks at 20 coins and Onyx at 60. Select a runner again using
   the two-person icon. Continue using the same address for future games.

## CONTROLS

Swipe left or right to change lanes, up to jump and down to slide.
On a keyboard use the arrow keys or WASD. Esc pauses the run.
With winged boots active, jump again in midair to flip.
For a slower phone, open the question mark or pause menu and choose Low.

## PROJECT FILES
```
dist/                         Complete editable game and static website
dist/art/                     Desktop and mobile WebP artwork
dist/type/                    Font files and their licenses
tests/                        Game rules, movement, powers and score tests
.openai/hosting.json          Original hosting settings, unused locally
Relic_Rush_Project_Map.pdf    Two-page illustrated guide to the source
```
## OPTIONAL TESTS

From this same folder, run all three commands with Node.js 24.
`Node.js` is only needed to run these developer tests.
```
node tests/mobile.mjs
node tests/powers.mjs
node tests/roster.mjs
```
