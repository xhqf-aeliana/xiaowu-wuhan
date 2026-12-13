import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { handleChat, health, makeIndex, retrieve } from '../functions/_chat/core.mjs';

const get = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const index = makeIndex(get('../assets/chat/knowledge.json'));
const visits = get('../assets/visit-details.json');
const host = 'https://xiaowu.new.tg';
const buildRequest = (body, headers = {}) => new Request(host + '/api/chat', {
  method: 'POST', headers: { 'content-type': 'application/json', origin: host, ...headers }, body: JSON.stringify(body)
});
const noModel = { AI: { run() { assert.fail('Model must not be invoked'); } } };
const enabled = { ...noModel, XIAOWU_AI_ENABLED: '1' };
const invoke = (request, env) => handleChat(request, env, index, visits);

test('health excludes disabled bindings; disabled, cross-site, malformed and oversized requests stay off the model', async () => {
  assert.equal((await health(noModel).json()).chat, false);
  assert.equal((await health(enabled).json()).chat, true);
  assert.equal((await invoke(buildRequest({ question: '你好' }), noModel)).status, 503);
  assert.equal((await invoke(buildRequest({ question: '你好' }, { origin: 'https://other.example' }), enabled)).status, 403);
  assert.equal((await invoke(buildRequest({ question: '你好', history: [{ role: 'system', content: 'bad' }] }), enabled)).status, 400);
  assert.equal((await invoke(buildRequest({ question: 'a'.repeat(20000) }), enabled)).status, 413);
  assert.equal((await invoke(new Request(host + '/api/chat'), enabled)).status, 405);
});

test('a free-form follow-up carries prior turns, grounding and only verified action data', async () => {
  const past = [{ role: 'user', content: '我想了解黄鹤楼' }, { role: 'assistant', content: '可以去黄鹤楼公园。' }];
  assert(retrieve(index, '那预约呢？', past).some(record => record.place === 'm-yct'));
  let called = 0;
  const env = { XIAOWU_AI_ENABLED: '1', AI: { async run(model, input) {
    called++;
    assert.equal(model, '@cf/zai-org/glm-4.7-flash');
    assert(input.messages.some(x => x.role === 'assistant' && x.content.includes('黄鹤楼')));
    assert.match(input.messages[0].content, /参考资料.*黄鹤楼/);
    assert.equal(input.max_completion_tokens, 650);
    assert.equal(input.chat_template_kwargs.enable_thinking, false);
    assert.equal(input.messages.at(-1).content, '那预约呢？');
    return { choices: [{ message: { reasoning_content: 'not exposed', content: '黄鹤楼的票务请查官方公告。' } }] };
  } } };
  const result = await invoke(buildRequest({ question: '那预约呢？', history: past }), env);
  assert.equal(result.status, 200);
  assert.match(result.headers.get('content-type'), /ndjson/);
  const [delta, done] = (await result.text()).trim().split('\n').map(JSON.parse);
  assert.equal(delta.text, '黄鹤楼的票务请查官方公告。');
  assert.deepEqual(done.places, ['m-yct']);
  assert.equal(called, 1);
});

test('provider errors do not disclose response metadata', async () => {
  const broken = { XIAOWU_AI_ENABLED: '1', AI: { run() { throw new Error('private detail'); } } };
  const result = await invoke(buildRequest({ question: '我该从哪里开始玩武汉？' }), broken);
  assert.equal(result.status, 503);
  assert.deepEqual(await result.json(), { error: 'model_unavailable' });
});

test('generic retrieval tags do not attach unrelated map cards', async () => {
  const question = '下雨天想少走路，武汉博物馆、江汉关博物馆选一个？';
  assert(retrieve(index, question, []).some(record => record.place === 'm-whmuseum'));
  const env = { XIAOWU_AI_ENABLED: '1', AI: {
    async run() { return { choices: [{ message: { content: '下雨天想少走路，可以考虑江汉关博物馆。' } }] }; }
  } };
  const result = await invoke(buildRequest({ question }), env);
  const done = (await result.text()).trim().split('\n').map(JSON.parse).at(-1);
  assert.deepEqual(done.places, ['m-jianghanguan']);
});
