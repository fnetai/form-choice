---
tags:
  - form-choice
  - flownet
  - index
  - form
  - ux

summary: |
  The index for `@fnet/form-choice` (repo `fnetai/form-choice`): the Flownet form for a question
  answered by picking: one or several of a list, an Other that is typed, yes or no, accept or
  not, a box to tick, options with pictures. It names the reference document, the tests and
  the demo page.

queries:
  # Questions
  - "What is the fnetai/form-choice repo?"
  - "Where is the documentation of @fnet/form-choice?"
  - "Which version of @fnet/form-choice do these documents describe?"

  # Noun/keyword phrases
  - "Index of @fnet/form-choice documents"
  - "fnetai/form-choice documents"

  # Imperative/task forms
  - "Find the document for a multiple choice question in a form"
---

# `@fnet/form-choice`

The Flownet form for a question that is answered by picking: one of a list, several of a
list, an Other that is typed, yes or no, accept or not, a box to tick, options with pictures.
It is the frame of a screen (`@fnet/react-layout-asya`) with a list of options in it.

The documents describe `@fnet/form-choice` 0.1.1, the first release, on
`@fnet/react-layout-asya` 0.2.3, built with the Flownet CLI after 1.28.0.

## Documents

| Document | Holds |
| --- | --- |
| `expert/reference/form-choice.md` | the reference: the step in a flow and its result, every key of `input`, each kind with what the answer is, the keyboard, the messages and other languages, limits, symptoms |

## Sources

| Folder | Holds |
| --- | --- |
| `src/` | `index.js`: the form |
| `tests/` | `choice.test.mjs`: each kind picked with the mouse and the keyboard in a DOM, and sent |
| `app/` | a demo page with one screen for each kind |
