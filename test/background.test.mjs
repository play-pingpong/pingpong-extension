import assert from 'node:assert/strict';
import { test } from 'node:test';
import { load } from './load.mjs';

const APP = 'https://www.playpingpong.app/table/';

/** background.js with a fake browser. `ask` is one message to it. */
function extension({ isAllowed = true, fetch = async () => new Response('ok') } = {}) {
  let listener;
  const calls = [];
  const event = { addListener() {} };
  const chrome = {
    runtime: { getURL: () => 'chrome-extension://id/', getManifest: () => ({ version: '1' }), onInstalled: event, onMessage: { addListener: (added) => (listener = added) } },
    action: { onClicked: event },
    permissions: { contains: async () => isAllowed },
  };
  load('background.js', { chrome, fetch: (url, init) => (calls.push({ url, ...init }), fetch(url, init)) });
  const ask = (message, sender = { url: APP }) => new Promise((resolve) => {
    if (!listener(message, sender, resolve)) resolve('ignored');
  });
  const send = (more) => ask({ type: 'send', request: 'a', url: 'https://example.com/', method: 'GET', headers: {}, ...more });
  return { ask, send, calls };
}

const textOf = (answer) => Buffer.from(answer.body, 'base64').toString();

/** A response whose body the test feeds, and which fails when its request is stopped, as in a browser */
function open(type) {
  const state = { pulls: 0 };
  state.fetch = async (url, { signal }) => new Response(new ReadableStream({
    start(body) {
      state.push = (text) => body.enqueue(new TextEncoder().encode(text));
      state.end = () => body.close();
      signal.addEventListener('abort', () => body.error(signal.reason));
    },
  }), { headers: { 'content-type': type } });
  return state;
}
const soon = () => new Promise((resolve) => setTimeout(resolve, 10));

test('only the web app is answered', async () => {
  const { ask } = extension();
  assert.equal((await ask({ type: 'hello' })).version, '1');
  for (const url of [
    'https://evil.test/table/',
    'https://www.playpingpong.app/',
    'https://www.playpingpong.app/docs',
    'https://www.playpingpong.app/tables/',
    'https://www.playpingpong.app.evil.test/table/',
    'https://evil.test/https://www.playpingpong.app/table/',
    'http://www.playpingpong.app/table/',
    undefined,
  ]) assert.equal(await ask({ type: 'hello' }, { url }), 'ignored', url);
});

test('unknown types are ignored, inherited names too', async () => {
  const { ask } = extension();
  for (const type of ['nothing', 'constructor', 'toString', '__proto__', undefined]) assert.equal(await ask({ type }), 'ignored', type);
  assert.equal(await ask(undefined), 'ignored');
});

test('nothing is sent without permission', async () => {
  const { send, calls } = extension({ isAllowed: false });
  assert.deepEqual(await send(), { isAllowed: false });
  assert.equal(calls.length, 0);
});

test('only http and https', async () => {
  const { send, calls } = extension();
  for (const url of ['file:///etc/hosts', 'ftp://example.com/', 'data:text/plain,a', 'chrome-extension://id/allow.html']) assert.match((await send({ url })).error, /Only http/);
  assert.equal(calls.length, 0);
  await send({ url: 'http://localhost:3000/' });
  assert.equal(calls.length, 1);
});

test('never the cookies, and only two kinds of redirect', async () => {
  const { send, calls } = extension();
  for (const redirect of [undefined, 'follow', 'manual', 'error']) await send({ redirect, credentials: 'include' });
  assert.deepEqual(calls.map((call) => call.credentials), ['omit', 'omit', 'omit', 'omit']);
  assert.deepEqual(calls.map((call) => call.redirect), ['follow', 'follow', 'manual', 'follow']);
});

test('an answer without a body', async () => {
  const { send } = extension({ fetch: async () => new Response(null, { status: 204 }) });
  const answer = await send();
  assert.deepEqual([answer.status, answer.body], [204, '']);
});

test('stop ends its own request only, as an error', async () => {
  const bodies = { 'https://a.test/': open('text/plain'), 'https://b.test/': open('text/plain') };
  const { ask, send } = extension({ fetch: (url, init) => bodies[url].fetch(url, init) });
  const a = send({ request: 'a', url: 'https://a.test/' });
  const b = send({ request: 'b', url: 'https://b.test/' });
  await soon();
  bodies['https://a.test/'].push('half');
  await ask({ type: 'stop', request: 'a' });
  assert.ok((await a).error);
  bodies['https://b.test/'].push('whole');
  bodies['https://b.test/'].end();
  assert.equal(textOf(await b), 'whole');
});

test('a stopped event stream answers with what came so far', async () => {
  const stream = open('Text/Event-Stream; charset=utf-8');
  const { ask, send } = extension({ fetch: stream.fetch });
  const answer = send();
  await soon();
  stream.push('data: 1\n\n');
  stream.push('data: 2\n\n');
  await soon();
  await ask({ type: 'stop', request: 'a' });
  assert.equal(textOf(await answer), 'data: 1\n\ndata: 2\n\n');
});

test('an event stream that breaks on its own is an error', async () => {
  const { send } = extension({ fetch: async () => new Response(new ReadableStream({ pull: (body) => body.error(new Error('lost')) }), { headers: { 'content-type': 'text/event-stream' } }) });
  assert.equal((await send()).error, 'lost');
});

test('a too large response is not read to its end', async () => {
  for (const type of ['application/octet-stream', 'text/event-stream']) {
    let pulls = 0;
    const piece = new Uint8Array(5_000_000);
    // Twice the limit
    const body = new ReadableStream({ pull: (to) => (++pulls > 18 ? to.close() : to.enqueue(piece)) });
    const { send, calls } = extension({ fetch: async () => new Response(body, { headers: { 'content-type': type } }) });
    assert.match((await send()).error, /more than 45 MB/);
    assert.ok(pulls < 13, `${pulls} pieces`);
    assert.ok(calls[0].signal.aborted);
  }
});
