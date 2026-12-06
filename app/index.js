import React from "react";

import Form from '../src';

// A picture made here, so the page needs no network.
const picture = (from, to) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="4" height="3" fill="url(#g)"/></svg>`)}`;

// A page to look at the choices with: open it with ?show=<name>.
const shows = {
  choice: { title: "How did you hear about us?", input: { options: ["A friend told me", "I searched for it", "I saw it in a shop"], other: "Something else", required: true } },
  multiple: { title: "What would you like to drink?", description: "Pick up to two.", input: { options: ["Tea", "Coffee", "Water", { value: "juice", label: "Juice", description: "Orange, pressed here" }], multiple: true, max: 2 } },
  yesno: { title: "Will you come again?", input: { type: "yesno", required: true } },
  legal: { title: "May we keep your answers?", description: "We use them to make the place better, and for nothing else.", input: { type: "legal", required: true } },
  checkbox: { title: "One more thing", input: { type: "checkbox", label: "Send me the newsletter, once a month" } },
  pictures: { title: "Where would you rather be?", input: { options: [{ value: "sea", label: "By the sea", image: picture("#7fd3ff", "#1668c4") }, { value: "hills", label: "In the hills", image: picture("#b9e77d", "#2f7d32") }, { value: "town", label: "In town", image: picture("#ffd27f", "#c4551f") }], required: true } }
};

export default function App() {
  const name = new URLSearchParams(window.location.search).get("show") || "choice";
  const [answer, setAnswer] = React.useState();
  const [sent, setSent] = React.useState(false);

  if (sent) {
    return <Form key="sent" title="Thank you" description={`The answer was ${JSON.stringify(answer)}.`} input={{ options: [] }} controls={[{ title: "Again", action: () => setSent(false) }]} />;
  }

  return <Form key={name} {...(shows[name] || shows.choice)} actionAnswer={(value) => { setAnswer(value); setSent(true); }} />;
}
