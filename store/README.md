# Publishing the extension in the stores

This guide has everything needed to publish the [PingPong browser extension](../README.md) in the Chrome Web Store, in Firefox Add-ons and in the App Store: which file to upload, the texts and pictures for the listing, and the answers to the questions each store asks. All texts are ready to copy.

It is meant for the maintainers of PingPong. If you only want to use the extension, see [Installation](../README.md#installation).

## Before you upload

1. Raise the version in `manifests/common.json`. A store accepts each version only once.
2. Run `npm run pack:all` to create the files, or `npm run pack:chrome` or `npm run pack:firefox` for only one:

| Store | File |
|---|---|
| Chrome Web Store, also for Edge | `builds/pingpong-chrome.zip` |
| Firefox Add-ons | `builds/pingpong-firefox.zip` |
| App Store | none, it takes the Mac app from Xcode, see below |

3. Install the extension from the folder `builds` and send a request with it, as described under [Installation](../README.md#installation).

## Texts and pictures for all stores

**Name:** PingPong - API Testing Tool

**Short description** (Chrome takes it from the manifest)

```text
Lets the PingPong web app send requests to any server, also to servers that block web pages.
```

**Description**

```text
PingPong is an API client that runs in your browser. This extension lets it send requests to any server.

What the extension does
• Sends the requests you make in PingPong, also to servers that don't answer web pages (CORS), and to servers on your own computer
• Gets OAuth 2.0 tokens from servers that don't answer web pages
• Opens PingPong from the toolbar

What you can do in PingPong
• Send requests with headers, sign-in, files, JSON and GraphQL
• Keep requests in collections and folders, with environments and secret variables
• Check responses, and run a whole collection to see what fails and why
• Bring your collections from Postman and OpenCollection, or paste a cURL command

What is sent, and where
When you press Send or run a collection, the extension sends those requests to the addresses you entered, with everything you put in them, such as headers, tokens and files. They go straight from your device to that server. Nothing is sent to us.

The extension can't send anything until you allow it, and you can take that back at any time. It never adds the cookies of your browser, and it doesn't read the pages you visit.

PingPong has no accounts. Your collections stay in your browser. The app is a web page at www.playpingpong.app/table and also works without the extension, for servers that allow web pages.
```

**Links**

| | |
|---|---|
| Website | `https://www.playpingpong.app` |
| Privacy policy | `https://www.playpingpong.app/privacy` |
| Support | `https://www.playpingpong.app/support`, or where a store wants an email address, `support@playpingpong.app` |

**Pictures:** the four numbered files in this folder, in that order. All are 1280 by 800.

**How to test it** (Chrome: *Test instructions*, Firefox: *Notes to reviewer*)

```text
No account is needed.
1. Install the extension. It opens the PingPong web app, www.playpingpong.app/table.
2. Enter https://example.com and press Send. That server doesn't allow web pages, so PingPong says why there is no answer and offers "Allow and send again".
3. Click it and allow access to all sites. The request is sent again, now through the extension, and the answer appears.
The code is not minified or built.
```

## Chrome Web Store

| Field | Value |
|---|---|
| Category | Developer Tools |
| Language | English |
| Small promo tile | `promo-small-440x280.png` |
| Marquee promo tile | `promo-large-1400x560.png` |
| Remote code | No, I am not using remote code |

**Single purpose**

```text
Sends HTTP requests for the PingPong web app, an API client, to the servers that the user enters there.
```

**Why it needs host permissions**

```text
https://www.playpingpong.app/* is our own web app. A content script there passes its messages to the extension, and the toolbar button finds the open tab.

Access to all sites is optional and not given at installation. PingPong is an API client, so the user decides which server a request goes to, and the addresses can't be known in advance. The browser asks for this access only after the user clicks "Allow" in the app. It is used only to send the requests that the user sends, without cookies. No script runs on other sites, and no page is read.
```

**Data usage**

Tick **Authentication information** and **Website content**. The extension keeps neither, but it passes on tokens that people put into their requests, and the answers of the servers. Chrome wants to know about data that is only passed on too. Then confirm the three statements below it, which are all true.

If a reviewer asks: the [user data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq) says that the limited use rules don't apply to a client that sends data to servers its user specifies.

## Firefox Add-ons

| Field | Value |
|---|---|
| Where | On this site |
| ID | `pingpong@zeroxlabs.space`, from the manifest. Firefox needs an `@` in it, and it can't change later |
| Works with | Firefox, not Firefox for Android |
| Category | Web Development |
| License | MIT License |
| Source code | No. Nothing is minified or built |

**More for the reviewer**, below the test steps

```text
Data: the manifest declares no data collection. The extension only sends the requests that the user sends in the app, as a direct result of pressing "Send" or starting a run, to the server the user entered. It adds no cookies, identifiers or analytics, and nothing goes to us. The listing and the page that asks for access say so.

Messages: our web app, www.playpingpong.app/table, is an ordinary web page without access to the APIs of the extension. page.js passes on five kinds of messages, and background.js checks the sender and the address of every request.
```

## App Store, for Safari

It needs a membership in the Apple Developer Program.

1. Run `npm run pack:safari`. Open `builds/safari/PingPong/PingPong.xcodeproj` in Xcode.
2. Under **Signing & Capabilities**, check that both targets, **PingPong** and **PingPong Extension**, have the same team. Otherwise Xcode says that the embedded binary is not signed with the same certificate.
3. Run it once, turn the extension on in the Settings of Safari, and send a request.
4. In App Store Connect, choose **Apps**, **+** and **New App**, with the values below.
5. In Xcode, choose **Product**, **Archive**, then **Distribute App** and **App Store Connect**.
6. When the build has arrived, choose it for version 1.0, fill in the page and submit it.

| Field | Value |
|---|---|
| Platform | macOS. For iOS the app isn't made for small screens yet |
| Name | PingPong - API Testing Tool |
| Subtitle | Send requests to any server |
| Bundle ID | `space.zeroxlabs.pingpong`. The extension in it has `space.zeroxlabs.pingpong.Extension`. They can't change later |
| SKU | `pingpong-safari` |
| Category | Developer Tools |
| Age rating | Everything "None", which gives the lowest age |
| Price | Free |
| App Privacy | Data Not Collected. Apple means data that you or your partners can read, and requests go only to the servers people enter |
| Encryption | Only what the system has, such as HTTPS, so it is exempt |
| Screenshots | The four numbered files, for Mac |

**Keywords**

```text
api,http,rest,graphql,client,request,oauth,cors,json,developer,testing,collection
```

**Add this to the end of the description**

```text
After installing
1. Open the Settings of Safari, choose Extensions and turn on PingPong.
2. Go to www.playpingpong.app/table, choose PingPong in the toolbar and allow it on this website.
Safari asks for each server before PingPong may send requests to it.
```

**Notes for the review**

```text
No account is needed. The app contains a Safari web extension, and the app itself only explains how to turn it on.
1. Turn on PingPong in the Settings of Safari, under Extensions.
2. Open www.playpingpong.app/table, choose PingPong in the toolbar and allow it on this website. Reload the page.
3. Enter https://example.com and press Send. That server doesn't allow web pages, so PingPong offers "Allow and send again".
4. Click it and allow access to example.com. The request is sent again, now through the extension, and the answer appears.
The code of the extension is not minified or built.
```

## After a store has accepted it

See "After the first upload to a store" in the [development guide](../DEVELOPMENT.md#after-the-first-upload-to-a-store).
