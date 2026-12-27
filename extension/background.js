// Does what a web page can't: sends requests to any server.
// It only answers the PingPong web app, whose messages come through page.js.

const APP = 'https://www.playpingpong.app/table/';
const ALL_SERVERS = { origins: ['*://*/*'] };
// Browsers ask for access in different ways. The addresses of an extension's pages tell which one this is.
const isIn = (scheme) => chrome.runtime.getURL('').startsWith(`${scheme}:`);
// Chrome passes on messages of up to 64 MB, and base64 makes everything a third longer
const MOST_BYTES = 45_000_000;

chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') chrome.tabs.create({ url: APP });
});

chrome.action.onClicked.addListener(async () => {
  const [open] = await chrome.tabs.query({ url: `${APP}*` });
  if (!open) return chrome.tabs.create({ url: APP });
  await chrome.tabs.update(open.id, { active: true });
  await chrome.windows.update(open.windowId, { focused: true });
});

/** Without an address: whether it may reach all servers */
const isAllowed = (url) => chrome.permissions.contains(url ? { origins: [serverOf(url)] } : ALL_SERVERS);

/** Requests on their way, so that they can be stopped */
const sending = new Map();

const answers = {
  // Only so that this script goes on, see page.js
  awake: async () => ({}),
  hello: async () => ({ version: chrome.runtime.getManifest().version, isAllowed: await isAllowed() }),
  // The browser asks the person, and only right after a click. So in Chrome nothing may come before this.
  allow: async ({ url }, sender) => {
    if (isIn('chrome-extension')) await chrome.permissions.request(ALL_SERVERS);
    else await askInTab(sender, url);
    return { isAllowed: await isAllowed(), isAllowedHere: await isAllowed(url) };
  },
  stop: async ({ request }) => {
    sending.get(request)?.abort();
    return {};
  },
  send,
};

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (!sender.url?.startsWith(APP) || !Object.hasOwn(answers, message?.type)) return;
  answers[message.type](message, sender).then(reply, (error) => reply({ error: error.message }));
  return true; // The reply comes later
});

/** Firefox and Safari don't count a click in the web app, so they need one on a page of the extension */
async function askInTab(sender, url) {
  // Safari gives access to one server at a time. It says yes to all of them without asking, and then still refuses each one.
  const server = isIn('moz-extension') || !url ? '' : `?server=${encodeURIComponent(serverOf(url))}`;
  const { id } = await chrome.tabs.create({ url: chrome.runtime.getURL(`allow.html${server}`), ...(sender.tab && { openerTabId: sender.tab.id }) });
  await new Promise((resolve) => {
    chrome.tabs.onRemoved.addListener(function onRemoved(closed) {
      if (closed !== id) return;
      chrome.tabs.onRemoved.removeListener(onRemoved);
      resolve();
    });
  });
}

async function send({ request, url, method, headers, body, redirect }) {
  const controller = new AbortController();
  sending.set(request, controller);
  try {
    if (!(await isAllowed(url))) return { isAllowed: false };
    const response = await fetch(url, {
      method,
      headers,
      body: body && fromBase64(body),
      redirect: redirect === 'manual' ? 'manual' : 'follow',
      // Never the cookies this browser has for the server
      credentials: 'omit',
      signal: controller.signal,
    });
    const bytes = await read(response, controller);
    return { isAllowed: true, kind: response.type, status: response.status, headers: [...response.headers], body: toBase64(bytes) };
  } finally {
    sending.delete(request);
  }
}

/** The body, piece by piece, so that one that is too large never fills the memory */
async function read(response, controller) {
  // Such a stream may never end, so stopping it is how one gets what it sent
  const isEvents = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() === 'text/event-stream';
  // Not there for HEAD, 204 and redirects that aren't followed
  const reader = response.body?.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (reader && size <= MOST_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      chunks.push(value);
    }
  } catch (error) {
    if (!(isEvents && controller.signal.aborted)) throw error;
  }
  if (size > MOST_BYTES) {
    controller.abort();
    throw new Error(`The response has more than ${MOST_BYTES / 1e6} MB, which is all the extension can pass on.`);
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer());
}

/** The server of an address, the way browsers write it for permissions. They leave out the port. */
function serverOf(url) {
  const { protocol, hostname } = new URL(url);
  // An extension could also open files and its own pages, which are nobody else's business
  if (!/^https?:$/.test(protocol)) throw new Error('Only http and https addresses work');
  return `${protocol}//${hostname}/*`;
}

function toBase64(bytes) {
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
}

const fromBase64 = (text) => Uint8Array.from(atob(text), (character) => character.charCodeAt(0));
