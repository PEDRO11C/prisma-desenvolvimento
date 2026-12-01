import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createContext, runInContext } from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const html = read('index.html');
const site = read('assets/site.js');
const panel = read('assets/painel.js');
const plans = ['Essencial', 'Profissional', 'Premium'];

test('pricing buttons and optional form selector offer the same plans', () => {
  assert.deepEqual([...html.matchAll(/href="#orcamento" data-plan="([^"]+)"/g)].map(m => m[1]), plans);
  const options = html.match(/<select id="quote-plan" name="plano">(.+?)<\/select>/)?.[1];
  assert.ok(options?.startsWith('<option value="">'));
  for (const plan of plans) assert.ok(options.includes('<option>' + plan + '</option>'));
  assert.match(html, /id="quote-details" name="detalhes" maxlength="700"/);
});

test('quote flow keeps the final plan and preserves customer notes', async () => {
  const elements = new Map();
  const make = () => ({
    events: {}, style: {}, value: '', disabled: false,
    addEventListener(name, callback) { this.events[name] = callback; },
    querySelector() { return this.button ||= make(); }, querySelectorAll() { return []; },
    reportValidity() { return true; }, replaceChildren() {}, appendChild() {},
  });
  const get = id => {
    if (!elements.has(id)) elements.set(id, make());
    return elements.get(id);
  };
  const links = plans.map(plan => Object.assign(make(), { dataset: { plan } }));
  const quote = get('quote-form');
  const plan = get('quote-plan'), notes = get('quote-details');
  quote.reset = () => { plan.value = ''; notes.value = ''; };
  const review = get('review-form');
  review.reset = () => { review.elements.nota.value = ''; };
  review.elements = { nota: { value: '5' } };
  quote.values = { nome: 'Cliente fictício', negocio: 'Negócio teste', servico: 'Landing page', contato: 'teste@example.com' };
  review.values = { nome: 'Cliente fictício', nota: '5', comentario: 'Avaliação sem envio real.' };
  const posts = [];
  let responseStatus = 201;
  const context = createContext({
    console,
    document: { getElementById: get, querySelectorAll: () => links, createElement: make },
    FormData: class {
      constructor(form) { this.form = form; }
      get(key) {
        if (key === 'plano') return plan.value;
        if (key === 'detalhes') return notes.value;
        return this.form.values[key] ?? '';
      }
    },
    fetch: async (url, options) => {
      if (options.method !== 'POST') return { ok: true, json: async () => [] };
      posts.push({ endpoint: new URL(url).pathname, body: JSON.parse(options.body) });
      return { ok: responseStatus === 201, status: responseStatus };
    },
  });
  runInContext(site, context);
  const choose = index => links[index].events.click();
  const submit = form => form.events.submit({ preventDefault() {}, currentTarget: form });
  const expectQuote = (selected, details) => {
    const { endpoint, body } = posts.at(-1);
    assert.equal(endpoint, '/rest/v1/mensagens');
    assert.equal(body.servico, selected ? 'Landing page | Plano: ' + selected : 'Landing page');
    assert.equal(body.detalhes, details);
    assert.deepEqual(Object.keys(body), ['nome', 'negocio', 'servico', 'contato', 'detalhes']);
    assert.equal(plan.value, '');
    assert.equal(notes.value, '');
  };

  choose(0); notes.value = 'Quero uma galeria.'; choose(2);
  await submit(quote); expectQuote('Premium', 'Quero uma galeria.');
  assert.match(new URL(get('quote-whatsapp').href).searchParams.get('text'), /Plano: Premium/);
  notes.value = 'Texto escrito antes'; choose(1);
  await submit(quote); expectQuote('Profissional', 'Texto escrito antes');
  choose(2); plan.value = 'Essencial'; notes.value = 'x'.repeat(700);
  await submit(quote); expectQuote('Essencial', 'x'.repeat(700));
  choose(0); plan.value = ''; notes.value = 'Pedido avulso';
  await submit(quote); expectQuote('', 'Pedido avulso');
  assert.doesNotMatch(new URL(get('quote-whatsapp').href).searchParams.get('text'), /Plano:/);
  choose(2); await submit(quote); expectQuote('Premium', null);
  plan.value = 'Fictício'; await submit(quote); expectQuote('', null);

  responseStatus = 429;
  choose(2); notes.value = 'Não perder se o envio falhar';
  await submit(quote);
  assert.match(get('quote-status').textContent, /limite de envios/);
  assert.equal(plan.value, 'Premium');
  assert.equal(notes.value, 'Não perder se o envio falhar');
  assert.equal(quote.button.disabled, false);
  responseStatus = 201;
  quote.values.website = 'Bot';
  const before = posts.length;
  await submit(quote); assert.equal(posts.length, before);

  await submit(review);
  assert.deepEqual(posts.at(-1), {
    endpoint: '/rest/v1/avaliacoes',
    body: { nome: 'Cliente fictício', nota: 5, comentario: 'Avaliação sem envio real.' },
  });
});

test('dashboard formats the plan separately and preserves old quotes', () => {
  const context = createContext({});
  const esc = panel.match(/^const esc=.*;$/m)?.[0];
  const view = panel.slice(panel.indexOf('function messageServiceLabel'), panel.indexOf('function notificationsView'));
  runInContext(esc + '\n' + view, context);
  assert.match(runInContext('messageServiceLabel("Landing page | Plano: Premium")', context), /Landing page<br>.*Plano: Premium/);
  assert.equal(runInContext('messageServiceLabel("Landing page")', context), 'Landing page');
  assert.match(runInContext('messageServiceLabel("<Teste> | Plano: Premium")', context), /&lt;Teste&gt;<br>/);
  const result = runInContext(`
    const messages = [{
      id: 1, nome: "Cliente fictício", contato: "teste@example.com",
      negocio: "Loja", servico: "Landing page | Plano: Premium",
      detalhes: "Quero uma galeria.", status: "nova"
    }];
    const dateLabel = () => "";
    const messageContactAction = () => "";
    messagesView();
  `, context);
  assert.match(result, /Landing page<br>.*Plano: Premium/);
  assert.match(result, /<td>Quero uma galeria\.<\/td>/);
});
