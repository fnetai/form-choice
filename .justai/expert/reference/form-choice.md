---
tags:
  - form-choice
  - form
  - question
  - choice
  - options
  - ux
  - typeform
  - flownet
  - reference

summary: |
  The reference for `@fnet/form-choice`: the Flownet form for a question that is answered by
  picking. One node covers one of a list, several of a list, an "other" answered by typing,
  yes or no, accept or not, a box to tick, and options with pictures. The document covers the
  step in a flow and its result, every key of `input`, each kind with what the answer is, the
  keyboard, the messages and other languages, the limits and the symptoms.

queries:
  # Questions
  - "How do I ask a multiple choice question in a Flownet form?"
  - "What is @fnet/form-choice?"
  - "How do I let the user pick several options in a form?"
  - "How do I ask a yes or no question in a flow?"
  - "How do I ask the user to accept terms in a form?"
  - "How do I add a checkbox for consent to a form?"
  - "How do I add an Other option where the user types an answer?"
  - "How do I show options with pictures in a form?"
  - "How do I limit how many options can be picked?"
  - "Can the user answer a choice with the keyboard?"
  - "How do I go on as soon as an option is picked?"
  - "Which Typeform question types does form-choice cover?"

  # Noun/keyword phrases
  - "@fnet/form-choice"
  - "form: npm:@fnet/form-choice"
  - "input options multiple min max"
  - "input type yesno legal checkbox"
  - "input other"
  - "picture choice"
  - "multiple choice question"
  - "input advance"
  - "letter keys A B C"

  # Imperative/task forms
  - "Ask the user to pick one of a list"
  - "Ask the user to pick up to two options"
  - "Ask a yes or no question and branch on the answer"
  - "Ask the user to accept before going on"
  - "Show a consent checkbox"

  # Symptoms
  - "Please accept to go on."
  - "Please pick at least 2."
  - "Please fill this in."
  - "the answer of a yes or no question is a text"
  - "Enter picks the option but does not send"
---

# `@fnet/form-choice`

The reference for `@fnet/form-choice` 0.1.2, on `@fnet/react-layout-asya`
0.2.3, built with the Flownet CLI after 1.28.0 and run with React 18.3. Each statement about
what is picked and what is answered is a test in `tests/choice.test.mjs`, which clicks and
types in the form in a DOM.

## What it is for

The other half of all questions is answered by picking: which of these, which few of these,
yes or no, do you accept. They are one question with a different list, so they are one form.

The form is the frame of a screen (`@fnet/react-layout-asya`) with a list of options in it.
The frame owns the title, the description, the buttons, sending and what is said when an
answer cannot go; this node owns the list.

## In a flow

```yaml
main:
  steps:
    - drink:
        form: npm:@fnet/form-choice
        props:
          title: What would you like to drink?
          input:
            options: [Tea, Coffee, Water]
            required: true
        result: drink                  # 'Tea'

    - again:
        form: npm:@fnet/form-choice
        props:
          title: Will you come again?
          input:
            type: yesno
        result: again                  # true or false
```

The answers are variables of the flow, so a later step can branch on them as on any
variable (`if:`, `switch:`; see the flows reference of the Flownet CLI).

The person picks, then sends with the button (`OK` unless `controls` says otherwise) or with
Enter. The answer is the result of the step (`result:`, from the Flownet CLI after 1.28.0).

## `input`

| Key | Is |
| --- | --- |
| `type` | `choice` (the default), `yesno`, `legal`, `checkbox` |
| `options` | the list. Each is a text, or `{ value, label, description, image }` |
| `multiple` | `true`: several may be picked |
| `min`, `max` | with `multiple`: the least and the most that may be picked |
| `other` | `true`, or the words for it: one more option, answered by typing |
| `value` | what is picked to start with: a value, or a list of values |
| `required` | `true`: nothing picked cannot be sent. For `legal` and `checkbox`: only yes goes on |
| `advance` | `true`: picking one sends it at once. Not with `multiple`, and not for the option that is typed |
| `keys` | `false`: no letter keys |
| `labels` | the words of what the form makes itself: `yes`, `no`, `accept`, `decline`, `other`, `otherPlaceholder` |
| `label` | for `checkbox`: the words beside the box |
| `messages` | the words to say: `required`, `accept`, `min`, `max` |
| `hint` | the words beside the button, or `false` for none |

An option written as a text is its own value. As an object, `value` is what the flow gets
and `label` what the person reads; `description` is a second, smaller line.

## The kinds, and what the answer is

| Write | The person sees | The answer |
| --- | --- | --- |
| `options: [...]` | a list, one can be picked | the value of the option; `undefined` when nothing is picked |
| `options: [...]`, `multiple: true` | a list, each can be ticked | a list of values, in the order of the options; `[]` when nothing is picked |
| `other: true` | one more option, `Other`; picked, a field appears under the list | what was typed (in the list of values, with `multiple`). Picked and left empty, it is no answer |
| `type: yesno` | `Yes`, `No` | `true` or `false` |
| `type: legal` | `I accept`, `I do not accept` | `true` or `false`. With `required`, `false` is refused: `Please accept to go on.` |
| `type: checkbox`, `label: ...` | one box with words beside it | `true` or `false`. With `required`, it has to be ticked |
| options with `image` | cards with the picture over the words, in a grid | as a list without pictures |

- **`min` asks for at least so many**, also when nothing is picked at all: with `min: 2`,
  sending with none or one ticked says `Please pick at least 2.` So `min: 1` is "pick at
  least one", without `required`. (Until 0.1.1 nothing ticked was "no answer", which only
  `required` refused: with `min` and without `required`, an empty list was sent.)
- **`max`** is held when something is picked. Without `min` and `required`, the question
  can be passed over and the answer is `[]`.
- **A value given to start with that is not an option**, when there is an Other, is what
  was typed there.

These are the question types of Typeform that are answered by picking: Multiple Choice
(with multiple selection and Other), Picture Choice, Yes/No, Legal and Checkbox.

## The keyboard

At a desk the first option has the focus when the screen appears, and the list is answered
without the mouse:

| Key | Does |
| --- | --- |
| a letter (`A`, `B`, `C` ...) | picks that option; with `multiple`, ticks or unticks it. The letter is shown before each option |
| Arrow down, right | goes to the next option, round to the first. Where one is picked, it picks |
| Arrow up, left | the same, the other way |
| Space | picks, or ticks and unticks |
| Enter | sends the answer. On an option that is not picked it picks first; the next Enter sends |
| Tab | leaves the list: one option takes Tab, the picked one or else the first |

The options say what they are to a screen reader: a `radiogroup` of `radio`, or a `group` of
`checkbox`, with `aria-checked`. The picked look is drawn from that attribute.

## Messages and other languages

| Name | Said |
| --- | --- |
| `required` | `Please fill this in.` (the frame's) |
| `accept` | `Please accept to go on.` |
| `min`, `max` | `Please pick at least {n}.`, `Please pick at most {n}.` |

```yaml
input:
  type: yesno
  required: true
  labels: { yes: Evet, no: Hayır }
  messages: { required: Lütfen seçin. }
```

## Limits

- **Up to 26 letter keys.** Options after the 26th have none.
- **No search in the list.** A long list (countries) wants a form that filters as one
  types.
- **A picture is drawn 4 by 3**, cropped to fit. It has no text of its own for a screen
  reader; the label is read.
- **`advance: true` sends on a pick**, also on one made by mistake. It is off unless asked
  for, so that every question is sent the same way.
- Not measured: a real phone, a screen reader.

## Symptoms

| Symptom | Cause | Do |
| --- | --- | --- |
| the result is `undefined` | nothing was picked and the answer is not required; or the flow was built with a CLI up to 1.28.0 | `required: true`; build with a later CLI |
| the result of a yes or no is a text | the options were written by hand (`[Yes, No]`) | `type: yesno` |
| `Please accept to go on.` | `legal` or `checkbox` with `required`, and the answer is no | accept, or remove `required` |
| Enter picks and does not send | the focused option was not picked yet | Enter again |
| a letter key does nothing | the focus is in the field of Other, where letters are typed | Tab out, or click an option |

## Looking at it

| Command | Does |
| --- | --- |
| `fnode build`, then `frun test` | `tests/choice.test.mjs` on the built package: each kind picked, with the mouse and the keyboard, and sent |
| `frun look` | serves the demo page; `?show=choice`, `multiple`, `yesno`, `legal`, `checkbox`, `pictures` |
