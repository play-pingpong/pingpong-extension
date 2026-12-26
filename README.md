<a href="https://www.playpingpong.app/"><img src="https://www.playpingpong.app/logo.png" alt="PingPong" width="96" height="96"></a>

# PingPong browser extension

**Lets the PingPong web app send requests to any server.** A small extension for Chrome, Firefox and Safari that does the one thing a web page can't: read responses from servers that don't allow web pages.

[![Pack](https://github.com/play-pingpong/pingpong-extension/actions/workflows/pack.yml/badge.svg)](https://github.com/play-pingpong/pingpong-extension/actions/workflows/pack.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## About PingPong

[PingPong](https://github.com/play-pingpong) is an open-source toolkit for working with HTTP APIs. Its [web app](https://www.playpingpong.app/table/) is an API client in a browser tab: you send requests, organize them in collections, check the responses and run test suites.

## Why an extension is needed

Browsers protect their users with a rule called CORS: a web page can only read the response of a server that explicitly allows it. For an API client this is a problem, because most APIs were never meant to be called from a web page, and Safari also blocks plain `http` addresses such as `http://localhost:3000`.

Extensions may send such requests when the user allows it. So this extension sends them on behalf of the web app and passes the responses back. The complete user interface stays in the web app. That keeps the extension small and easy to review, and it rarely needs an update.

The web app also works without the extension, for all servers that allow web pages.

## How it works

```mermaid
sequenceDiagram
    participant App as Web app
    participant Page as page.js
    participant Bg as background.js
    participant API as Your API
    App->>Page: request (window message)
    Page->>Bg: request (extension message)
    Bg->>Bg: check sender, address and permission
    Bg->>API: HTTP request, without browser cookies
    API-->>Bg: response
    Bg-->>Page: response
    Page-->>App: response
```

Clicking the toolbar button opens the web app, or switches to the tab where it is already open.

## Permissions and security

Whoever controls the web app can send requests through this extension. It therefore does as little as possible by itself:

- **It only answers `www.playpingpong.app/table`.** No other website can reach it, not even other pages of the same site.
- **It can't send anything until you allow it.** The browser asks for this permission after you click **Allow and send again** in the app, and you can take it back at any time in the browser's settings.
- **It never adds your browser's cookies** to a request.
- **It only opens `http` and `https` addresses.**
- **It stores nothing and reports nothing.** There are no analytics, and requests go directly to the server you entered.

| Permission | Why |
|---|---|
| `https://www.playpingpong.app/*` | To exchange messages with the web app and find its open tab |
| All sites (optional) | To send requests to the servers you enter. It is not granted at installation. |

## Installation

The extension is being reviewed by the Chrome Web Store, Firefox Add-ons and the App Store. The [downloads page](https://www.playpingpong.app/downloads) will link to it as soon as it is available. Until then, you can install it from the source code.

You need [Node.js](https://nodejs.org) to put the extension together. There are no dependencies to install.

```bash
git clone https://github.com/play-pingpong/pingpong-extension.git
cd pingpong-extension
npm run pack
```

**Chrome, Edge and other Chromium browsers** (version 121 or newer)
1. Open `chrome://extensions` and turn on **Developer mode**.
2. Choose **Load unpacked** and select the folder `builds/chrome`.

**Firefox** (version 142 or newer)
1. Open `about:debugging#/runtime/this-firefox`.
2. Choose **Load Temporary Add-on** and select `builds/firefox/manifest.json`. Firefox removes it again when it restarts.

**Safari** (macOS 15 or newer, needs Xcode)
1. Run `npm run pack:safari`.
2. Open `builds/safari/PingPong/PingPong.xcodeproj` in Xcode, choose your own team for both targets under **Signing & Capabilities**, and run it.
3. In Safari's settings, turn on PingPong under **Extensions**.

Then open the [web app](https://www.playpingpong.app/table/). The bar at the bottom shows whether the extension is connected.

## Development

### Project structure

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
├── scripts/                 Put the versions for each browser together
└── store/                   Texts, pictures and steps for the stores
```

The code is plain JavaScript without a build step, and the same for all browsers. Only the manifest differs, because each browser warns about keys that are meant for another one. `npm run pack` merges `common.json` with the file of each browser and writes:

| Output | For |
|---|---|
| `builds/chrome`, `builds/firefox` | Loading the extension while developing |
| `builds/pingpong-chrome.zip`, `builds/pingpong-firefox.zip` | Uploading it to the stores |
| `builds/safari` | The Xcode project, after `npm run pack:safari` |

Run `npm run pack` again after each change, and reload the extension in the browser. `npx addons-linter builds/firefox` runs Mozilla's checks, which also run for every pull request.

### Differences between browsers

- **Asking for permission:** Chrome accepts the click in the web app. Firefox and Safari need a click on a page of the extension, so `allow.html` opens in a new tab.
- **Safari grants access to one server at a time.** It answers a question for all servers with yes and then still blocks each one. The extension therefore asks for the server of the current request.

### Working with the web app

The other end of the connection is [`app/utils/bridge.ts`](https://github.com/play-pingpong/pingpong-pwa/blob/trunk/app/utils/bridge.ts) in [pingpong-pwa](https://github.com/play-pingpong/pingpong-pwa). The web app is updated much more often than the extension, so a change to the messages has to keep working with the versions that people have installed.

### Releasing

1. Raise the version in `manifests/common.json`. Stores accept each version only once.
2. Run `npm run pack`, and `npm run pack:safari` for the App Store.
3. Upload the files as described in the [store guide](store/README.md).

#### After the first upload to a store

- Never change the ID in `manifests/firefox.json`. Firefox would treat the extension as a new one.
- Add the address of the store page to `STORES` in `app/utils/bridge.ts` of `pingpong-pwa`, so that the web app links to it.

## Contributing

Bug reports and pull requests are welcome. Please read the [contributing guide](https://github.com/play-pingpong/.github/blob/trunk/CONTRIBUTING.md) first, and report security problems [privately](https://github.com/play-pingpong/.github/blob/trunk/SECURITY.md). For questions, see the [support page](https://www.playpingpong.app/support).

## License

[MIT](LICENSE). PingPong is a product of [0xlabs.space](https://www.0xlabs.space), developed by [0xdps](https://www.dps.codes/).
