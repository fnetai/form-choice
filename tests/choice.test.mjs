// Run with: frun test   (after fnode build)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { React, lib, draw, act } from './env.mjs';

const Form = lib.default;
const h = React.createElement;

const q = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const options = () => all('[data-option]');
const option = (text) => options().find(element => element.textContent.includes(text));
const click = (element) => act(async () => { element.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); });
const key = (element, name, more = {}) => act(async () => {
  element.dispatchEvent(new window.KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more }));
});
const ok = () => click(q('.asya-button'));
const checked = () => options().filter(element => element.getAttribute('aria-checked') === 'true').map(element => element.textContent);

async function show(input, more = {}) {
  const answers = [];
  const screen = await draw(h(Form, { title: 'Q', input, actionAnswer: (value) => answers.push(value), ...more }));
  return { answers, screen };
}

test('one of a list: pick, then send; the answer is the value of the option', async () => {
  const { answers, screen } = await show({ options: ['Tea', 'Coffee', { value: 'h2o', label: 'Water', description: 'Still' }] });

  assert.equal(q('.asya-options').getAttribute('role'), 'radiogroup');
  assert.deepEqual(options().map(element => element.getAttribute('role')), ['radio', 'radio', 'radio']);
  assert.deepEqual(all('.asya-key').map(element => element.textContent), ['A', 'B', 'C']);
  assert.ok(option('Water').textContent.includes('Still'));

  await click(option('Coffee'));
  assert.deepEqual(checked(), ['BCoffee']);
  await click(option('Water'));
  assert.deepEqual(checked().length, 1, 'picking another takes the first one back');

  await ok();
  assert.deepEqual(answers, ['h2o']);
  await screen.remove();
});

test('nothing picked: sent as no answer, or refused when required', async () => {
  let { answers, screen } = await show({ options: ['Tea', 'Coffee'] });
  await ok();
  assert.deepEqual(answers, [undefined]);
  await screen.remove();

  ({ answers, screen } = await show({ options: ['Tea', 'Coffee'], required: true }));
  await ok();
  assert.equal(q('.asya-message').textContent, 'Please fill this in.');
  assert.deepEqual(answers, []);
  await click(option('Tea'));
  assert.equal(q('.asya-message'), null);
  await ok();
  assert.deepEqual(answers, ['Tea']);
  await screen.remove();
});

test('several of a list: the answer is a list, in the order of the options; min and max are held', async () => {
  const { answers, screen } = await show({ options: ['Tea', 'Coffee', 'Water', 'Juice'], multiple: true, min: 2, max: 3 });

  assert.equal(q('.asya-options').getAttribute('role'), 'group');
  assert.equal(options()[0].getAttribute('role'), 'checkbox');

  await click(option('Water'));
  await ok();
  assert.equal(q('.asya-message').textContent, 'Please pick at least 2.');

  await click(option('Tea'));
  await ok();
  assert.deepEqual(answers, [['Tea', 'Water']]);

  await click(option('Coffee'));
  await click(option('Juice'));
  await ok();
  assert.equal(q('.asya-message').textContent, 'Please pick at most 3.');

  await click(option('Juice'));
  await ok();
  assert.deepEqual(answers[1], ['Tea', 'Coffee', 'Water']);
  await screen.remove();
});

test('several of a list with min: held when something is picked; nothing picked is what required decides', async () => {
  // Not required: the question can be passed over, and min is about an answer that is given.
  let { answers, screen } = await show({ options: ['Tea', 'Coffee', 'Water'], multiple: true, min: 2 });
  await ok();
  assert.deepEqual(answers, [[]]);
  await screen.remove();

  // Required as well: nothing picked is refused, and so is one.
  ({ answers, screen } = await show({ options: ['Tea', 'Coffee', 'Water'], multiple: true, min: 2, required: true }));
  await ok();
  assert.ok(q('.asya-message'), 'nothing picked is not sent');
  await click(option('Tea'));
  await ok();
  assert.equal(q('.asya-message').textContent, 'Please pick at least 2.');
  assert.deepEqual(answers, []);
  await screen.remove();
});

test('two picks before the screen is drawn again both count', async () => {
  const { answers, screen } = await show({ options: ['Tea', 'Coffee', 'Water'], multiple: true });
  await act(async () => {
    option('Tea').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    option('Water').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  });
  await ok();
  assert.deepEqual(answers, [['Tea', 'Water']]);
  await screen.remove();
});

test('the value to start with', async () => {
  let { screen } = await show({ options: ['Tea', 'Coffee'], value: 'Coffee' });
  assert.deepEqual(checked(), ['BCoffee']);
  await screen.remove();

  ({ screen } = await show({ options: ['Tea', 'Coffee', 'Water'], multiple: true, value: ['Water', 'Tea'] }));
  assert.equal(checked().length, 2);
  await screen.remove();
});

test('other: one more option, answered by typing', async () => {
  const { answers, screen } = await show({ options: ['Tea', 'Coffee'], other: true, required: true });
  assert.ok(option('Other'));
  assert.equal(q('input.asya-field'), null);

  await click(option('Other'));
  const field = q('input.asya-field');
  assert.ok(field);

  await ok();
  assert.equal(q('.asya-message').textContent, 'Please fill this in.', 'Other, left empty, is no answer');

  await act(async () => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(field, ' Mate ');
    field.dispatchEvent(new window.Event('input', { bubbles: true }));
  });
  await ok();
  assert.deepEqual(answers, ['Mate']);
  await screen.remove();

  const again = await show({ options: ['Tea', 'Coffee'], other: 'Something else', multiple: true, value: ['Tea', 'Mate'] });
  assert.ok(option('Something else'));
  assert.equal(q('input.asya-field').value, 'Mate', 'a value that is not an option is what was typed');
  await ok();
  assert.deepEqual(again.answers, [['Tea', 'Mate']]);
  await again.screen.remove();
});

test('yesno: answered with true or false', async () => {
  const { answers, screen } = await show({ type: 'yesno', required: true });
  assert.deepEqual(options().map(element => element.textContent), ['AYes', 'BNo']);

  await click(option('No'));
  await ok();
  await click(option('Yes'));
  await ok();
  assert.deepEqual(answers, [false, true]);
  await screen.remove();
});

test('legal: accept or not; when required, only accept goes on', async () => {
  const { answers, screen } = await show({ type: 'legal', required: true });
  assert.deepEqual(options().map(element => element.textContent), ['AI accept', 'BI do not accept']);

  await ok();
  assert.equal(q('.asya-message').textContent, 'Please fill this in.');

  await click(option('I do not accept'));
  await ok();
  assert.equal(q('.asya-message').textContent, 'Please accept to go on.');
  assert.deepEqual(answers, []);

  await click(option('I accept'));
  await ok();
  assert.deepEqual(answers, [true]);
  await screen.remove();

  const free = await show({ type: 'legal' });
  await click(option('I do not accept'));
  await ok();
  assert.deepEqual(free.answers, [false], 'not required: no is an answer');
  await free.screen.remove();
});

test('checkbox: one box to tick, answered with true or false', async () => {
  const { answers, screen } = await show({ type: 'checkbox', label: 'Send me the newsletter' });
  assert.equal(options().length, 1);
  assert.equal(options()[0].getAttribute('role'), 'checkbox');
  assert.ok(options()[0].textContent.includes('Send me the newsletter'));

  await ok();
  await click(options()[0]);
  assert.equal(options()[0].getAttribute('aria-checked'), 'true');
  await ok();
  assert.deepEqual(answers, [false, true]);
  await screen.remove();

  const must = await show({ type: 'checkbox', label: 'I have read the terms', required: true });
  await ok();
  assert.equal(q('.asya-message').textContent, 'Please accept to go on.');
  assert.deepEqual(must.answers, []);
  await must.screen.remove();
});

test('the keyboard: a letter picks, arrows move and pick, space ticks, Enter sends', async () => {
  let { answers, screen } = await show({ options: ['Tea', 'Coffee', 'Water'] });

  await key(options()[0], 'b');
  assert.deepEqual(checked(), ['BCoffee']);
  assert.equal(document.activeElement, options()[1]);

  await key(options()[1], 'ArrowDown');
  assert.deepEqual(checked(), ['CWater']);
  await key(options()[2], 'ArrowDown');
  assert.deepEqual(checked(), ['ATea'], 'it goes round');

  await key(options()[0], 'Enter');
  assert.deepEqual(answers, ['Tea']);
  await screen.remove();

  ({ answers, screen } = await show({ options: ['Tea', 'Coffee', 'Water'], multiple: true }));
  await key(options()[0], ' ');
  await key(options()[0], 'ArrowDown');
  assert.equal(checked().length, 1, 'with several, moving does not pick');
  await key(options()[1], 'c');
  await key(options()[2], 'Enter');
  assert.deepEqual(answers, [['Tea', 'Water']]);
  await screen.remove();
});

test('Enter on an option that is not picked picks it; the next Enter sends', async () => {
  const { answers, screen } = await show({ options: ['Tea', 'Coffee'], required: true });
  await key(options()[1], 'Enter');
  assert.deepEqual(checked(), ['BCoffee']);
  assert.deepEqual(answers, []);
  await key(options()[1], 'Enter');
  assert.deepEqual(answers, ['Coffee']);
  await screen.remove();
});

test('one option takes Tab: the picked one, or the first', async () => {
  let { screen } = await show({ options: ['Tea', 'Coffee', 'Water'] });
  assert.deepEqual(options().map(element => element.tabIndex), [0, -1, -1]);
  await click(option('Water'));
  assert.deepEqual(options().map(element => element.tabIndex), [-1, -1, 0]);
  await screen.remove();
});

test('advance: picking one sends it at once', async () => {
  const { answers, screen } = await show({ options: ['Tea', 'Coffee'], advance: true });
  await click(option('Coffee'));
  assert.deepEqual(answers, ['Coffee']);
  await screen.remove();
});

test('keys: false takes the letters away', async () => {
  const { screen } = await show({ options: ['Tea', 'Coffee'], keys: false });
  assert.equal(all('.asya-key').length, 0);
  await key(options()[0], 'b');
  assert.deepEqual(checked(), []);
  await screen.remove();
});

test('pictures: an option with an image is a card, in a grid', async () => {
  const { screen } = await show({ options: [{ value: 'sea', label: 'Sea', image: 'https://example.com/sea.jpg' }, { value: 'hill', label: 'Hills', image: 'https://example.com/hill.jpg' }] });
  assert.equal(q('.asya-options').style.display, 'grid');
  assert.equal(all('.asya-option img').length, 2);
  assert.equal(q('.asya-option img').getAttribute('alt'), '');
  await screen.remove();
});

test('the words can be given', async () => {
  const { screen } = await show({ type: 'yesno', required: true, labels: { yes: 'Evet', no: 'Hayır' }, messages: { required: 'Lütfen seçin.' } });
  assert.deepEqual(options().map(element => element.textContent), ['AEvet', 'BHayır']);
  await ok();
  assert.equal(q('.asya-message').textContent, 'Lütfen seçin.');
  await screen.remove();
});

test('without actionAnswer (a flow built by an earlier CLI) sending says the step is done; onChange hears each pick', async () => {
  const calls = [];
  const heard = [];
  const screen = await draw(h(Form, { title: 'Q', input: { options: ['Tea', 'Coffee'], onChange: (change) => heard.push(change.value) }, actionClick: () => calls.push('done') }));
  await click(option('Tea'));
  await ok();
  assert.deepEqual(heard, ['Tea']);
  assert.deepEqual(calls, ['done']);
  await screen.remove();
});
