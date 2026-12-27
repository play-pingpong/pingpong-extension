import assert from 'node:assert/strict';
import { test } from 'node:test';
import { load } from './load.mjs';

const ORIGIN = 'https://www.playpingpong.app';

/** page.js in a fake page. `post` is one window message to it. */
function page(sendMessage = async (message) => ({ echo: message })) {
  const listeners = [];
  const sent = [];
  const posted = [];
  const window = {};
  const globals = {
    window,
    location: { origin: ORIGIN },
    globalThis: {},
    addEventListener: (type, listener) => listeners.push(listener),
    postMessage: (...message) => posted.push(message),
    chrome: { runtime: { sendMessage: (message) => (sent.push(message), sendMessage(message)) } },
  };
  load('page.js', globals);
  const data = { to: 'pingpong-extension', id: '7', message: { type: 'hello' } };
  const post = (more) => Promise.all(listeners.map((listener) => listener({ source: window, origin: ORIGIN, data, ...more })));
  return { post, sent, posted, globals, data };
}

test('a message of the app is passed on, and answered with the same id', async () => {
  const { post, sent, posted } = page();
  await post();
  assert.deepEqual(sent, [{ type: 'hello' }]);
  assert.deepEqual(posted, [[{ to: 'pingpong-app', id: '7', answer: { echo: { type: 'hello' } } }, ORIGIN]]);
});

test('other windows, origins and receivers are ignored', async () => {
  const { post, sent, posted, data } = page();
  await post({ source: {} });
  await post({ origin: 'https://evil.test' });
  await post({ data: { ...data, to: 'pingpong-app' } });
  await post({ data: null });
  assert.deepEqual([sent, posted], [[], []]);
});

test('it listens once, also when it runs twice', async () => {
  const { post, sent, globals } = page();
  load('page.js', globals);
  await post();
  assert.equal(sent.length, 1);
});

test('the app is told when the extension is gone', async () => {
  const { post, posted } = page(async () => { throw new Error('Extension context invalidated'); });
  await post();
  assert.equal(posted[0][0].answer.isGone, true);
});
