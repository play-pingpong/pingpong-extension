# Developing the browser extension

This guide is for people who work on the code. What the extension does, and how to install it, is described in the [readme](README.md).

## Requirements

- [Node.js](https://nodejs.org) 20 or newer. There are no packages to install.
- Chrome, Firefox or Safari
- For Safari: a Mac with Xcode

## Setup

```bash
git clone https://github.com/play-pingpong/pingpong-extension.git
cd pingpong-extension
npm run pack
```

Then load the extension as described under [Installation](README.md#installation). After a change, run `npm run pack` again and reload the extension in the browser.

## Commands

| Command | What it does |
|---|---|
| `npm test` | Runs the tests of `background.js` and `page.js`, with a fake browser |
| `npm run pack:all`, or `npm run pack` | Puts the extension together for each browser, and creates the files for the Chrome and Firefox stores |
| `npm run pack:chrome` | The same, only for Chrome |
| `npm run pack:firefox` | The same, only for Firefox |
| `npm run pack:safari` | Puts the extension together for Safari, and creates the Xcode project |
| `npx addons-linter builds/firefox` | Runs Mozilla's checks, which also run for every pull request |

## Project structure

```
pingpong-extension/
├── extension/
│   ├── background.js        Checks and sends the requests
│   ├── page.js              Passes messages between the web app and background.js
│   ├── allow.html, .js      Asks for access, in Firefox and Safari
│   └── icons/
├── manifests/
│   ├── common.json          What all browsers share, including name and version
│   └── chrome.json, firefox.json, safari.json
├── test/                    Tests, see below
├── scripts/                 Put the versions for each browser together
└── store/                   Texts, pictures and steps for the stores
```

## How the versions for each browser are made

The code is plain JavaScript without a build step, and the same for all browsers. Only the manifest differs, because each browser warns about keys that are meant for another one. `npm run pack` merges `common.json` with the file of each browser and writes:

| Output | For |
|---|---|
| `builds/chrome`, `builds/firefox` | Loading the extension while developing |
| `builds/pingpong-chrome.zip`, `builds/pingpong-firefox.zip` | Uploading it to the stores |
| `builds/safari` | The Xcode project, after `npm run pack:safari` |

## Differences between browsers

- **Asking for permission:** Chrome accepts the click in the web app. Firefox and Safari need a click on a page of the extension, so `allow.html` opens in a new tab.
- **Safari grants access to one server at a time.** It answers a question for all servers with yes and then still blocks each one. The extension therefore asks for the server of the current request.

## Working with the web app

The other end of the connection is [`app/utils/bridge.ts`](https://github.com/play-pingpong/pingpong-pwa/blob/trunk/app/utils/bridge.ts) in [pingpong-pwa](https://github.com/play-pingpong/pingpong-pwa). The web app is updated much more often than the extension, so a change to the messages has to keep working with the versions that people have installed.

The messages are `hello`, `allow`, `send`, `stop` and `awake`. `background.js` checks the sender and the address of each one, and refuses everything that doesn't come from the web app.

## Rules for changes

- **Keep it small.** Everything that can live in the web app belongs there. A small extension is easier to trust, and passes the reviews of the stores faster.
- **Ask for as few permissions as possible.** A new required permission disables the extension for everyone until they agree to it.
- **Never add the browser's cookies** to a request, and don't collect anything.

## Tests

`npm test` checks who may use the extension and what it sends. GitHub runs it, checks the scripts and packs the extension for every pull request. A warning from Mozilla's checks counts as a failure. Please also try a change by hand in all three browsers: load the extension, open the [web app](https://www.playpingpong.app/table/), send a request to a server that doesn't allow web pages, such as `https://example.com`, and allow access.

## Releasing

1. Raise the version in `manifests/common.json`. Stores accept each version only once.
2. Run `npm run pack`, and `npm run pack:safari` for the App Store.
3. Upload the files as described in the [store guide](store/README.md).

### After the first upload to a store

- Never change the ID in `manifests/firefox.json`. Firefox would treat the extension as a new one.
- Add the address of the store page to `STORES` in `app/utils/bridge.ts` of `pingpong-pwa`, so that the web app links to it.

## Contributing

The [contributing guide](https://github.com/play-pingpong/.github/blob/trunk/CONTRIBUTING.md) explains how we work together: branches, pull requests and reviews. Report security problems [privately](https://github.com/play-pingpong/.github/blob/trunk/SECURITY.md).
