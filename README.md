<a href="https://www.playpingpong.app/"><img src="https://www.playpingpong.app/logo.png" alt="PingPong" width="96" height="96"></a>

# PingPong browser extension

**Lets the PingPong web app reach every API.** A small companion to the web app, for Chrome, Firefox and Safari. It sends the requests a web page isn't allowed to send, only after you agree, and without ever seeing your cookies.

![The PingPong web app after a request to a server that doesn't allow web pages: the extension sent it, and the response is shown.](store/1-any-server.png)

## Why PingPong

PingPong is part of building an API, from day one. It isn't one more testing tool that comes in when the work is done.

Usually, the same knowledge about an API is written down again and again: as a request someone tries out, as a shared collection, as a test, as a script for CI and as documentation. The copies drift apart, and nobody knows which one is right. With PingPong, the first request you try while writing an endpoint **becomes** the test that protects it, the collection your team shares and the check that runs before every release. It is all kept as plain text in your project, so it grows with your API.

[Read the whole story](https://github.com/play-pingpong) and see how a project develops from the first request to CI.

## What the extension adds

The [PingPong web app](https://www.playpingpong.app/table/) runs in a browser tab, so you can start without installing anything. But browsers have a rule that protects their users, called CORS: a web page can only read the response of a server that explicitly allows it. Many APIs don't, especially while you are still building them, and Safari also blocks plain `http` addresses such as `http://localhost:3000`.

The extension removes this limit for PingPong. With it, you can

- test **any API**, not only those that allow web pages
- work on an endpoint that runs **on your own computer**
- sign in to services with **OAuth 2.0** whose servers don't answer web pages
- open PingPong with one click on the toolbar

Without the extension, the web app still works with all servers that allow web pages.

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

An extension that can send requests deserves a close look. This one is small on purpose: everything you see and use is in the web app, and the extension only does what the app can't.

- **It only answers `www.playpingpong.app/table`.** No other website can reach it, but other pages of `www.playpingpong.app` share the app's origin, so a script on one of them could reach it through the app.
- **It can't send anything until you allow it.** The browser asks for this permission after you click **Allow and send again** in the app, and you can take it back at any time in the browser's settings.
- **It never adds your browser's cookies** to a request.
- **It only opens `http` and `https` addresses.**
- **It stores nothing and reports nothing.** There are no analytics, and requests go directly to the server you entered.

| Permission | Why |
|---|---|
| `https://www.playpingpong.app/*` | To exchange messages with the web app and find its open tab |
| All sites (optional) | To send requests to the servers you enter. It is not granted at installation. |

## Installation

**Chrome, Edge, Brave and other browsers built on Chromium:** get it from the [Chrome Web Store](https://chromewebstore.google.com/detail/pingpong-api-testing-tool/gbabdmkdmcdoiniobiijnlkamaplleaa).

**Firefox** (version 142 or newer): get it from [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/pingpong-api-testing-tool/).

**Safari:** the extension is still being reviewed there. The [downloads page](https://www.playpingpong.app/downloads) will link to it as soon as it is available. Until then, you can install it from the source code.

You need [Node.js](https://nodejs.org) for this, but nothing else has to be installed.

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

## The PingPong family

Every product can be used on its own. The web app, the command line and Core all work with the same projects.

| Product | Use it to | Status |
|---|---|---|
| [**Web app**](https://www.playpingpong.app/table/) | Build requests, collections and test suites, run them, and see why something failed | Available |
| [**Command line**](https://github.com/play-pingpong/pingpong-cli) | Run projects in a terminal and in CI/CD | Available |
| [**Core**](https://www.npmjs.com/package/@pingpong-js/core) | Run projects from your own JavaScript code | Available |
| [**Fetch**](https://www.npmjs.com/package/@pingpong-js/fetch) | Call APIs from your application | Available |
| [**Project format**](https://github.com/play-pingpong/pingpong-format) | Understand the files of a project, or build a tool of your own | Available |

## Help and development

- **Questions and problems:** the [support page](https://www.playpingpong.app/support) helps with common ones and says how to reach us.
- **Bugs and ideas:** open an [issue](https://github.com/play-pingpong/pingpong-extension/issues).
- **Working on the code:** [DEVELOPMENT.md](DEVELOPMENT.md) explains the setup, the structure and the tests. The [contributing guide](https://github.com/play-pingpong/.github/blob/trunk/CONTRIBUTING.md) applies to all PingPong projects.
- **Security problems:** please report them [privately](https://github.com/play-pingpong/.github/blob/trunk/SECURITY.md).

## License

[MIT](LICENSE). PingPong is a product of [0xlabs.space](https://www.0xlabs.space), developed by [0xdps](https://www.dps.codes/).
