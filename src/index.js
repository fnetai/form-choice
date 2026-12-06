import React from "react";
import Layout from "@fnet/react-layout-asya";

/**
 * A question that is answered by picking: one of a list, several of a list, yes or no,
 * accept or not, a box to tick.
 *
 * It is the frame (@fnet/react-layout-asya) with a list of options in it. The frame gets
 * the title, the description and the buttons from the props, as it does for every form;
 * what is about the choice is under `input`:
 *
 *   type        choice (the default), yesno, legal, checkbox
 *   options     the list: a text each, or { value, label, description, image }
 *   multiple    true: several may be picked; min and max say how many
 *   other       true (or the words for it): one more option, answered by typing
 *   value       what is picked to start with
 *   required    true: nothing picked cannot be sent; for legal and checkbox: it must be yes
 *   advance     true: picking one sends it at once (not with multiple or other)
 *   keys        false: no letter keys (A, B, C ...) at a desk
 *   labels      the words of the options the form makes itself (yes, no, accept, decline, other ...)
 *   label       the words beside the box, for checkbox
 *   messages    the words to say, for another language
 *
 * The answer is the value of the option; with multiple, a list of values; for yesno, legal
 * and checkbox, true or false.
 */

const LABELS = {
  yes: 'Yes',
  no: 'No',
  accept: 'I accept',
  decline: 'I do not accept',
  other: 'Other',
  otherPlaceholder: 'Type your answer'
};

const MESSAGES = {
  accept: 'Please accept to go on.',
  min: 'Please pick at least {n}.',
  max: 'Please pick at most {n}.'
};

// The option that is answered by typing has no value of its own; this marks it as picked.
const OTHER = Symbol('other');

const letterOf = (index) => (index < 26 ? String.fromCharCode(65 + index) : null);

// An option as the form uses it, from a text or an object.
const optionOf = (option) => (option !== null && typeof option === 'object'
  ? { value: Object.hasOwn(option, 'value') ? option.value : option.label, label: option.label ?? String(option.value), description: option.description, image: option.image }
  : { value: option, label: String(option) });

export default (props) => {
  const input = props.input || {};
  const type = ['yesno', 'legal', 'checkbox'].includes(input.type) ? input.type : 'choice';
  const labels = { ...LABELS, ...input.labels };
  const say = (name, n) => (input.messages?.[name] || MESSAGES[name]).replace('{n}', n);

  // The options. yesno, legal and checkbox make their own, answered with true or false.
  const options = React.useMemo(() => {
    if (type === 'yesno') return [{ value: true, label: labels.yes }, { value: false, label: labels.no }];
    if (type === 'legal') return [{ value: true, label: labels.accept }, { value: false, label: labels.decline }];
    if (type === 'checkbox') return [{ value: true, label: input.label || labels.accept }];
    return (Array.isArray(input.options) ? input.options : []).map(optionOf);
  }, [type, input.options, input.label, labels.yes, labels.no, labels.accept, labels.decline]);

  const box = type === 'checkbox';
  const multiple = type === 'choice' && input.multiple === true;
  const hasOther = type === 'choice' && !!input.other;
  const withKeys = input.keys !== false && !box;

  // What is picked: the values, in the order of the options. A value that is not an option
  // (and there is an Other) is what was typed there.
  const start = input.value === undefined || input.value === null ? [] : (Array.isArray(input.value) ? input.value : [input.value]);
  const known = (value) => options.some(option => Object.is(option.value, value));
  const typedAtStart = hasOther ? start.find(value => !known(value)) : undefined;

  const [picked, setPicked] = React.useState(() => [
    ...start.filter(known),
    ...(typedAtStart !== undefined ? [OTHER] : [])
  ]);
  const [typed, setTyped] = React.useState(typedAtStart !== undefined ? String(typedAtStart) : '');

  // What is picked as of the last pick, also before the screen was drawn again: two picks
  // in a row (a second finger, a script) each start from the one before.
  const latest = React.useRef(picked);
  latest.current = picked;

  const isPicked = (value) => picked.some(one => Object.is(one, value));

  // The answer, from what is picked.
  const answerOf = (list, text) => {
    const values = [
      ...options.filter(option => list.some(one => Object.is(one, option.value))).map(option => option.value),
      // Other, picked and left empty, is no answer.
      ...(list.includes(OTHER) && text.trim() !== '' ? [text.trim()] : [])
    ];
    if (box) return values.length > 0;
    if (multiple) return values;
    return values.length > 0 ? values[0] : undefined;
  };

  const answer = answerOf(picked, typed);

  const pick = (value) => {
    const now = latest.current;
    const next = multiple || box
      ? (now.some(one => Object.is(one, value)) ? now.filter(one => !Object.is(one, value)) : [...now, value])
      : [value];
    latest.current = next;
    setPicked(next);
    input.onChange?.({ value: answerOf(next, typed) });

    // Picking one is the answer, when the form was told to go on at once.
    if (input.advance === true && !multiple && !box && value !== OTHER) send(answerOf(next, typed));
  };

  const send = (value) => {
    if (typeof props.actionAnswer === 'function') props.actionAnswer(value);
    else props.actionClick?.();
  };

  const validate = (value) => {
    // A required accept or tick has to be yes: no is an answer, but not one that goes on.
    if ((type === 'legal' || box) && input.required === true && value !== true) return say('accept');
    if (multiple) {
      if (input.min !== undefined && value.length < Number(input.min)) return say('min', input.min);
      if (input.max !== undefined && value.length > Number(input.max)) return say('max', input.max);
    }
    return true;
  };

  // Where the keyboard is: one option at a time takes Tab, as in any group of choices.
  const group = React.useRef(null);
  const all = hasOther ? [...options.map(option => option.value), OTHER] : options.map(option => option.value);
  const tabStop = picked.length > 0 ? all.findIndex(value => isPicked(value)) : 0;

  const focusOption = (index) => group.current?.querySelectorAll('[data-option]')[index]?.focus();

  const onKeyDown = (event) => {
    if (event.target.tagName === 'INPUT') return;
    const at = [...(group.current?.querySelectorAll('[data-option]') || [])].indexOf(event.target);

    if (event.key === 'ArrowDown' || event.key === 'ArrowRight' || event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      if (at === -1) return;
      event.preventDefault();
      const step = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1;
      const to = (at + step + all.length) % all.length;
      focusOption(to);
      // In a list where one is picked, moving picks, as with any radio buttons.
      if (!multiple && !box) pick(all[to]);
      return;
    }

    if (event.key === ' ') {
      if (at === -1) return;
      event.preventDefault();
      pick(all[at]);
      return;
    }

    // Enter on an option that is not picked picks it; the next Enter sends.
    if (event.key === 'Enter' && at !== -1 && !isPicked(all[at])) {
      event.preventDefault();
      pick(all[at]);
      return;
    }

    if (withKeys && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const index = event.key.toUpperCase().charCodeAt(0) - 65;
      if (index >= 0 && index < all.length && index < 26) {
        event.preventDefault();
        focusOption(index);
        pick(all[index]);
      }
    }
  };

  // Several of a list, and at least so many: nothing picked is then not something to send.
  const needsSome = multiple && Number(input.min) > 0;

  const pictures = options.some(option => option.image);
  const role = multiple || box ? 'checkbox' : 'radio';

  return (
    <Layout
      {...props}
      answer={{
        value: answer,
        // A box always has an answer (ticked or not); whether it must be ticked is validate's.
        // A list with nothing picked is no answer to the frame, and it asks validate only
        // about an answer: so with min, the frame is told that one is required, in the
        // words of min.
        required: (input.required === true || needsSome) && !box,
        validate,
        messages: needsSome ? { ...input.messages, required: say('min', input.min) } : input.messages,
        hint: input.hint
      }}
      actionAnswer={send}
    >
      <div
        ref={group}
        className="asya-options"
        role={multiple || box ? 'group' : 'radiogroup'}
        aria-label={typeof props.title === 'string' ? props.title : undefined}
        onKeyDown={onKeyDown}
        style={pictures ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(9rem, 100%), 1fr))' } : undefined}
      >
        {options.map((option, index) => (
          <div
            key={index}
            data-option=""
            className="asya-option"
            role={role}
            aria-checked={isPicked(option.value)}
            tabIndex={index === tabStop ? 0 : -1}
            onClick={() => pick(option.value)}
            style={option.image ? { flexDirection: 'column', alignItems: 'stretch', padding: '0.5rem' } : undefined}
          >
            {option.image && (
              <img src={option.image} alt="" style={{ inlineSize: '100%', aspectRatio: '4 / 3', objectFit: 'cover', borderRadius: 'calc(var(--asya-radius) - 0.25rem)' }} />
            )}
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {withKeys && letterOf(index) && <span className="asya-key" aria-hidden="true">{letterOf(index)}</span>}
              {box && <span className="asya-key" aria-hidden="true">{isPicked(option.value) ? '✓' : ' '}</span>}
              <span>
                {option.label}
                {option.description && <span className="asya-label" style={{ margin: '0.125rem 0 0', fontWeight: 400 }}>{option.description}</span>}
              </span>
            </span>
          </div>
        ))}

        {hasOther && (
          <div
            data-option=""
            className="asya-option"
            role={role}
            aria-checked={picked.includes(OTHER)}
            tabIndex={options.length === tabStop ? 0 : -1}
            onClick={() => pick(OTHER)}
          >
            {withKeys && letterOf(options.length) && <span className="asya-key" aria-hidden="true">{letterOf(options.length)}</span>}
            <span>{typeof input.other === 'string' ? input.other : labels.other}</span>
          </div>
        )}
      </div>

      {picked.includes(OTHER) && (
        <input
          className="asya-field"
          style={{ marginTop: '0.75rem' }}
          autoFocus
          placeholder={labels.otherPlaceholder}
          aria-label={typeof input.other === 'string' ? input.other : labels.other}
          value={typed}
          onChange={(event) => { setTyped(event.target.value); input.onChange?.({ value: answerOf(picked, event.target.value) }); }}
        />
      )}
    </Layout>
  );
};
