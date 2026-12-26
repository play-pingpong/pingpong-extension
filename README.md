<a href="https://www.playpingpong.app/"><img src="https://www.playpingpong.app/logo.png" alt="PingPong" width="96" height="96"></a>

# PingPong browser extension

The app is a web page, at [www.playpingpong.app/table](https://www.playpingpong.app/table/). This extension does what a page can't:

- **Sends requests** to servers that don't let web pages read their answers (CORS), and to http addresses. The ones for OAuth 2.0 tokens too
- **Toolbar button**: opens the app, or goes to the tab that has it

It is for Chrome, Firefox and Safari. The code is the same for all of them and isn't built, but each browser gets its own manifest: `npm run pack` puts them together in `builds`, and makes the zip files for the stores of Chrome and Firefox. The texts, pictures and steps for the stores are in [store](store/README.md).

| File | What it does |
|---|---|
| `extension/background.js` | Sends the requests |
| `extension/page.js` | Passes messages between the web app and `background.js` |
| `extension/allow.html`, `allow.js` | Asks for access, only in Firefox and Safari. Chrome's version doesn't have them |
| `manifests/common.json` | What all browsers get, such as the name and the version |
| `manifests/chrome.json`, `firefox.json`, `safari.json` | What only this browser gets. Another one would warn about it |

The web app's side is in [`app/utils/bridge.ts`](https://github.com/play-pingpong/pingpong-pwa/blob/trunk/app/utils/bridge.ts) of [pingpong-pwa](https://github.com/play-pingpong/pingpong-pwa). Both have to understand each other, so change the messages between them in a way that an older extension still works. The app works without the extension too, and offers it where it helps.

## What keeps it safe

Whoever controls the web app can send requests through this extension, so it does little by itself:

- It only answers `www.playpingpong.app/table`. No other page can reach it, not even the rest of that website.
- It can't send anything until someone allows it. The browser asks that, and only after a click.
- It never sends the cookies this browser has for a server.
- It only opens `http` and `https` addresses.

## Try it

Run `npm run pack` first, and again after each change. It needs [Node](https://nodejs.org), and nothing to install.

**Chrome:** open `chrome://extensions`, turn on **Developer mode**, choose **Load unpacked** and pick the folder `builds/chrome`.

**Firefox:** open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on** and pick `builds/firefox/manifest.json`. It is gone after a restart. `npx addons-linter builds/firefox` runs Mozilla's check.

**Safari:** `npm run pack:safari` makes an Xcode project in `builds/safari`. Open it and run it, which installs the extension. The team in `scripts/pack-safari.sh` signs both parts, the app and the extension in it.

It connects to the web app that is online.

## Different in Firefox and Safari

- In both, a click in the web app doesn't count when an extension asks for access. So a page of the extension opens and asks.
- In Safari, people give access to one server at a time. It says yes to a question for all servers without asking anyone, and then still refuses each one. So the extension asks for the server of the request, and the web app lets it try each request first.

## After the first upload to a store

- For each new upload, raise the version in `manifests/common.json`.
- Keep the `gecko` ID in `manifests/firefox.json`. Firefox takes another one for a new extension.
- Put the address of its store page in `STORES` in `app/utils/bridge.ts` of `pingpong-pwa`. The app then links to it, and stops saying that it is coming soon.

---

The other repositories are on the [page of PingPong](https://github.com/play-pingpong). MIT licensed, see [LICENSE](LICENSE). PingPong is a product of [0xlabs.space](https://www.0xlabs.space), developed by [0xdps](https://www.dps.codes/).
