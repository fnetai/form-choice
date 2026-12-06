# @fnet/form-choice

The Flownet form for a question that is answered by picking: one of a list, several of a
list, yes or no, accept or not, a box to tick, options with pictures.

```yaml
- drink:
    form: npm:@fnet/form-choice
    props:
      title: What would you like to drink?
      input:
        options: [Tea, Coffee, Water]
        other: true
        required: true
    result: drink            # 'Tea', or what was typed under Other

- again:
    form: npm:@fnet/form-choice
    props:
      title: Will you come again?
      input: { type: yesno }
    result: again            # true or false
```

- `multiple: true` with `min` and `max`: the answer is a list.
- `type: yesno`, `legal`, `checkbox`: the answer is `true` or `false`; with `required`, only
  accept (or a ticked box) goes on.
- Options with `image` are cards in a grid.
- At a desk the list is answered from the keyboard: a letter picks (A, B, C), arrows move,
  Space ticks, Enter sends.
- `labels` and `messages` give the words in another language.
- A list in the frame of `@fnet/react-layout-asya`: readable on any screen, each option as
  high as a finger needs, dark when the reader's screen is.

As a React component:

```jsx
import FormChoice from '@fnet/form-choice';

<FormChoice title="Tea or coffee?" input={{ options: ['Tea', 'Coffee'] }} actionAnswer={(drink) => ...} />
```

The reference:
[.justai/expert/reference/form-choice.md](https://github.com/fnetai/form-choice/blob/main/.justai/expert/reference/form-choice.md).
