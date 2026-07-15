# SSR + Hydration — Full Flow

## 0. Foundation: what JSX actually becomes (React Elements)

Before anything about server/browser, understand this one concept — everything else in this note builds on it. And note up front: **this entire process (Steps A–D below) works identically no matter where it runs — on the server during SSR, or in the browser during hydration/CSR. Same rules, every time. The only thing that changes later is what's done with the final result.**

There are two completely different kinds of "elements" that get mixed up when people say "React component." Keep them separate in your head:

- **Component element** — `type` is a function you wrote (e.g. `Button`). This is a *placeholder* saying "go run this function and see what it gives back." It is not real UI by itself.
- **Host element** — `type` is a plain string that matches a real HTML tag (e.g. `"button"`, `"div"`). This *is* real UI — a leaf, nothing left to expand.

Now walk through it concretely.

**Step A — JSX compiles to a plain object, nothing is executed yet.**

```jsx
<Button color="blue">Hello</Button>
```

This line of JSX does not run `Button()`. It just creates a React element — a plain JS object describing *intent*:

```js
{
  type: Button,          // a function reference, not called yet
  props: { color: "blue", children: "Hello" }
}
```

Proof this is just an inert object and nothing has executed:

```js
console.log(<Button />);
// { $$typeof: Symbol(react.element), type: Button, props: {}, ... }
```

**Step B — React checks `type`. Since it's a function, it calls it.**

Because `type: Button` is a function (a component element, not a host element), React now actually calls `Button(props)`. Whatever JSX that function returns becomes a *new* React element — this is a fresh object, one level deeper than the one in Step A.

Say `Button` returns:

```jsx
<button style={{ color: "blue" }}>Hello</button>
```

That becomes:

```js
{
  type: "button",        // now a string, not a function
  props: { style: { color: "blue" }, children: "Hello" }
}
```

**Step C — React checks `type` again. This time it's a string → stop.**

`type: "button"` is a host element — a real, final HTML tag. There is no function to call here, nothing further to expand. This branch of the tree is done.

**Step D — repeat Steps B–C for every branch, until only host elements remain.**

If `Button` itself contained more components, each one would get executed the same way (Step B), producing more elements, checked again (Step C), until every single branch bottoms out at a string `type` — a real tag. Only then is the tree "finished." For example:

```
App                (component — gets executed)
└── div            (host — final)
    ├── h1         (host — final)
    └── Button     (component — gets executed)
        └── button (host — final)
```

The complete set of these objects — component elements that got expanded, all the way down to host elements — is called the **React element tree** (informally, "virtual DOM"). The React element tree includes both kinds of nodes, component elements (App, Button) and host elements (div, h1, button).The component element (Button) stays in the tree as a real node. What it returns becomes its child in the tree. One node = one plain JS object. Nothing here is real UI yet; it's purely a description, sitting in memory.

This exact A→B→C→D process is what a "render" *is*, whether it's the server rendering `Button.jsx` to produce HTML, or the browser re-running the same function during hydration. Same object shapes, same rules, at this point — including function props like `onClick`, which are real, live function references in this object on **both** sides, server and client alike.

**So where does the difference actually come from? The network boundary — not React.**

To display a webpage, the browser ultimately needs *real DOM objects* — things like `HTMLButtonElement`, with live methods, `addEventListener`, all of it. A real object like that only exists inside a running process's memory. It cannot be sent over a network wire — a wire only carries bytes/text, never a live object or a live function reference.

This single fact is the whole reason the server and client paths diverge after Step D:

- **On the server**, the finished element tree has to leave the process and cross the network to reach the browser. The only transmittable format is text. So React is forced to convert the tree into an HTML *string* — and in doing so, it has no choice but to drop anything that can't survive as text, like function references (`onClick`). This is covered in Section 1.
- **On the client**, there is no network boundary to cross — the JS is already running inside the browser process. So React never needs to serialize anything into a string here. It works with the element tree directly, in memory, function references intact, and hands it straight to the DOM-matching/creation process. This is covered in Section 3.

Keep this one idea in mind through the rest of the note: **string conversion only exists because of the network boundary. The server has one to cross. The client doesn't.** Every "why does X happen only on the server" question in this note traces back to this.

---

## 1. Server: the initial request

1. User navigates to `/button`.
2. Browser sends a request to the server.
3. The server (running Next.js) reads `Button.jsx` and executes it — same mechanism as Section 0: it runs the function, gets a React element, if that element's `type` is a component it runs *that*, and so on, until the whole tree bottoms out at host elements only (`button`, `div`, etc.). At this stage the in-memory element for the button looks the same as it would on the client — `onClick: handleClick` is present, as a real function reference, because the code producing it is running normally either way.
4. Once the tree is nothing but host elements, React converts it to an HTML string — this is the network-boundary step from Section 0. For example:

   ```jsx
   <button onClick={handleClick} style={{ backgroundColor: "blue" }}>Click Me</button>
   ```

   becomes:

   ```html
   <button style="background-color:blue;">Click Me</button>
   ```

5. Notice `onClick={handleClick}` did **not** survive into the HTML. This isn't React withholding it arbitrarily — it's a direct consequence of Section 0's rule: a function reference cannot be written as text, so it's dropped at exactly the moment the tree is turned into a string. `handleClick` isn't sent as a string or attribute at all; it only exists as real code inside the JS bundle, which is a completely separate download.

   **Why doesn't the server just attach the listener itself, then?** Two separate reasons, either one fatal on its own:
   - There's no real DOM on the server to attach anything to. `addEventListener` needs an actual `HTMLButtonElement`-type object with its own internal listener machinery — that object doesn't exist until the *browser* parses the HTML string. You cannot call `.addEventListener()` on a string.
   - Even if that weren't true, `handleClick` is often a closure capturing specific variables from the component at that moment. There's no way to encode "this exact function with these exact captured values" as text. All HTML can express is a hardcoded string like `onclick="someGlobalFunction()"` — fine for simple plain-HTML/JS pages, not for React's kind of handler.

   And even if both of those were somehow solved, it wouldn't help: the click still has to be handled by code running in the browser's JS engine, which doesn't exist until the JS bundle downloads and executes. There's no way to be "interactive before JS runs" — that's not a missed optimization, it's what "interactive" means.
6. Any code in `Button.jsx` that exists *outside* the handler function (e.g. a top-level `console.log`, or general render logic) executes on the server during this step — because it's part of running the component function itself. The handler's *body* is never called during render.
7. Inline styles get written directly into the `style="..."` attribute. For the external stylesheet (`buttonStyles.css`), the server only writes a `<link>` reference into the HTML — it does not apply those styles itself. That happens later, in the browser.
8. The server sends: the HTML string + the CSS `<link>` reference. The React element tree that produced this HTML is now gone — it only ever existed in the server's memory during that one render, and the browser never receives it (only the string derived from it).

---

## 2. What the browser has at this point

The browser receives *only*:

```html
<button style="background-color:blue;">Click Me</button>
```

That's it. No `handleClick`. No React object. No memory of any component. Just inert text.

- The browser's HTML parser reads this string and, just like it does for any webpage (nothing React-specific here), constructs a real, live DOM object from it:

  ```js
  HTMLButtonElement {
    innerText: "Click Me",
    style: ...,
    addEventListener: ...,
    // built-in browser methods and properties
  }
  ```

  This is the moment the text finally becomes a real object again — but notice it has no `onClick` anywhere on it, because the string it was built from never contained one.

- The browser then downloads `buttonStyles.css` and applies it, adding to the inline styles already present.
- The page is now fully visible, but **not interactive**. Clicking the button does nothing yet — nothing on the page knows what function should run on click, because that wiring was never sent (and, per Section 1, couldn't have been).

Keep the distinction from Section 0 in mind here: this `HTMLButtonElement` is a real, browser-native DOM node — a completely different *kind* of object from a React element (which is just a disposable plain JS object). This distinction matters in Section 4.

---

## 3. Hydration begins

The browser downloads the JS bundle (React + your component code) and calls `hydrateRoot()`.

React's job now: *"make this dead `<button>` actually do something when clicked."* To do that it needs to figure out two things — which DOM node is "the button" (so it knows where to attach behavior), and which function belongs to it. The only place that connection exists in your code is inside `Button.jsx` itself. So React runs it again — client-side, from scratch.

This produces a **new** React element tree (Section 0's A→D process, run again) — structurally identical to what the server produced, but a brand-new object in memory, not the one the server had (that one's long gone, and was never sent anyway — only the HTML string derived from it was).

```js
{
  type: "button",
  props: { children: "Click Me", onClick: handleClick }
}
```

This time, unlike the server's HTML output, `onClick: handleClick` is present and stays present — because, per Section 0, there's no network boundary here. Nothing needs to be serialized to text. This object stays exactly as-is, in memory, and gets handed directly to the next step (Fiber creation, Section 4) — no string conversion involved anywhere in this path.

At this point React has *not* touched the real DOM yet. This is still just an in-memory object.

---

## 4. Fiber — how React actually tracks and matches things

React elements (Section 0) are cheap, disposable objects — thrown away after every render, whether their `type` is a component (`Button`) or a host tag (`"button"`). React needs something more durable to actually manage the UI over time: track state, know parent/child/sibling relationships, and hold a live link to the real DOM node. That durable structure is called a **Fiber** — and, importantly, **every** element gets one, component elements included, not just host elements. A `Button` Fiber just won't have a real DOM node attached to it (there's no browser tag called `Button`); a `"button"` Fiber will.

The pipeline is:

```
JSX
 ↓
React Element   (plain JS object — "what should be rendered?")
 ↓
Fiber           (React's internal working node — one per element,
                 holds props, state, links to parent/child/sibling,
                 and — for host elements — a reference to the real DOM node)
 ↓
Real DOM (or HTML, during SSR)
```

**Important correction on ordering:** this is not three separate full passes over the tree — build every element first, then build every Fiber, then go match against DOM as a final separate sweep. It's interleaved, one node at a time, while walking down the tree:

For each node, in order: create its element (Section 0) → immediately create/update its Fiber → if it's a host element, immediately resolve it against the DOM (see below) — then move to the next node.

That last sub-step is where hydration and plain CSR differ, and only there:

- **During hydration:** React doesn't already have a Fiber tree waiting on the client (Fibers are a client-only, in-memory structure — the server never built or sent one; it only sent an HTML string, per Section 1). So for each host element's Fiber, React checks the corresponding position in the **already-existing DOM** (the one the browser parsed from the server's string, per Section 2): same tag? same position? If yes — React does **not** discard and recreate that DOM node. It reuses it, and the Fiber it just created stores a reference (`stateNode`) pointing at that real, already-on-screen `HTMLButtonElement`.
- **During plain CSR** (no server-rendered DOM to match against): there's nothing existing to check, so this same Fiber-creation step instead calls `document.createElement(...)` and builds a brand-new DOM node from scratch.

Same Fiber machinery either way — only this one sub-step (reuse vs. create) differs.

(One more nuance: the “match against raw DOM” step only happens during hydration, because that’s the first time the client builds a Fiber tree. On every later re‑render (from state or props changes), React already has a Fiber tree. It creates a brand‑new React element tree, then walks it side by side with the existing Fiber tree, updating each Fiber’s props, state, and effects in place to match the new description. Fibers are only created or deleted for elements that are added or removed. So in short: after the initial hydration, the Fiber tree is built once and updated on every render, while a fresh element tree is built for each render.

However, updating the Fiber tree does not automatically update the DOM. The Fiber reconciliation only records what needs to change. Once the entire Fiber tree has been walked and all differences are marked, React enters a commit phase, where it takes those recorded changes and applies the minimal set of real DOM operations — creating, modifying, or removing nodes — in one synchronized batch. That is the moment the screen actually reflects the new state.)

Once a Fiber is linked to its DOM node, React has what it needs: for that specific `<button>` on screen, it now knows the associated `onClick` handler (`handleClick`), because that's stored on the Fiber.

---

## 5. Making it interactive: event delegation

With the Fiber tree built and linked to the real DOM, React makes the page interactive — but not by attaching a listener to every element individually.

Instead, React attaches **one delegated event listener** (per event type, e.g. `click`) to the **root container** of the app (e.g. `#root`), not to each button separately.

When you actually click the button:

1. The browser fires a native click event on that `<button>` DOM node.
2. Native event bubbling carries it up the DOM tree until it reaches the root container.
3. React's single root listener catches it and checks `event.target` — the actual DOM node that was clicked.
4. Because React already linked that DOM node to a Fiber (Section 4), it looks up the Fiber for that node, reads the handler stored on it (`handleClick`), and calls it.

This is what "hydration completing" actually buys you: not new DOM, not new visuals — just this full chain (element → Fiber → DOM link → delegated listener) being wired up, so a click now actually reaches `handleClick`.

---

## Recap — the full order of events

1. Server runs `Button.jsx` → produces a React element tree (with `onClick` intact, in memory) → has to cross the network, so it's converted to an HTML string, dropping `onClick` in the process → sends HTML + CSS link.
2. Browser's HTML parser reads that string and constructs real (but handler-less) DOM objects from it → page is visible immediately, but dead — no JS has run yet.
3. Browser downloads JS bundle, calls `hydrateRoot()`.
4. React re-runs `Button.jsx` client-side → produces a *new* React element tree — this time `onClick` stays intact, since there's no network boundary here to strip it.
5. React builds Fiber nodes from that new tree, node by node, matching each host element to the corresponding existing real DOM node and linking them (instead of recreating DOM).
6. React attaches one delegated event listener at the root, using the Fiber links to route future clicks to the correct handler.
7. Only after all of this — the button is finally interactive.


## CSR: pure client-side rendering

Same foundational rules as the JSX/React-element foundation, the browser-DOM-construction step, the hydration walkthrough, the Fiber section, and event delegation all apply here — nothing new to relearn, just a different starting condition. The one thing that changes: there's no pre-existing server-rendered DOM to match against, so wherever the Fiber section said "check if a DOM node already exists, reuse it if so," CSR simply never has that option — it always takes the "create new" branch.

1. User navigates to the page.
2. Browser sends a request to the server.
3. The server still has to cross the network boundary (that rule from the JSX/React-element foundation doesn't go away just because there's less to send) — but this time there's essentially no component tree to render at all. The server just sends a near-empty HTML shell: `<div id="root"></div>`. No `Button.jsx`, no `App.jsx`, nothing was executed server-side to produce this.
4. The browser's HTML parser reads that string and builds one real DOM object from it — an empty `HTMLDivElement` (same parsing mechanism described in "what the browser has at this point," just with far less content to build).
5. Browser downloads the JS bundle (React/Vue + your component logic).
6. React calls `createRoot(rootDiv).render(<App />)`. This kicks off the JSX/React-element foundation's A→D process — JSX → element tree, components expanded, host elements as leaves — but this is the only time this tree gets built; there is no server-side version of it to compare against. Since this all runs in the browser, there's no network boundary to cross at this step, so every function prop (`onClick`, etc.) is present and intact in these elements, same as during hydration in the SSR case.
7. React builds Fiber nodes from this tree the same way the Fiber section describes — one node at a time, interleaved, not as separate passes. But for every host element, the "does a matching DOM node already exist?" check always comes back no (there's nothing under `#root` yet), so React takes the create-new branch every time: `document.createElement(...)`, append it, move to the next node. This is real DOM construction from scratch — not the process of comparing a new tree against something that already exists and working out the minimal set of changes needed (that comparison-and-patching process is what's usually meant by "reconciliation") — which is exactly why this step is not called hydration. Hydration specifically means matching new render output against DOM the server already produced; here there's nothing server-produced to match against, so the term doesn't apply.
8. Once the tree is built and every Fiber is linked to its (newly created) DOM node, React attaches interactivity exactly as described in event delegation — one delegated event listener at the root, using the Fiber links to route clicks to the right handler. Same mechanism, no difference from the hydration case at this point.
9. After this initial render, `useEffect` (React) / `onMounted` (Vue) callbacks fire — same as they would post-hydration in the SSR path. If one of them triggers a state update, React already has a Fiber tree at that point, so it builds a fresh element tree and compares it node-by-node against that existing Fiber tree, figuring out exactly what changed and updating only those parts of the real DOM (rather than rebuilding anything from scratch). Event listeners already attached in the previous step stay attached — React doesn't tear them down and reattach them on every re-render.

Server: React code → React element tree → HTML string (no Fiber involved at all on the server side).
Client: React code → React element tree → Fiber tree → real DOM (either linked/reused during hydration, or created fresh during CSR, or updated in-place during a later re-render).

**Where all this fits in a real Next.js app ?**

Take a Next.js home page:

```jsx
// Page.jsx (Server Component – no directive)
import Counter from './Counter';

export default function Page() {
  return (
    <div>
      <h1>My Page</h1>
      <Counter />
    </div>
  );
}
```

```jsx
// Counter.jsx
'use client';
import { useState } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

When a request comes in, the server renders the whole thing — `Page` and `Counter` — into a React element tree, then converts that tree to an HTML string (dropping event handlers, as always). That HTML is sent to the browser. The browser parses the string, builds real DOM objects, and the page is visible immediately. Meanwhile, the browser downloads the JS bundle. Because `Counter` is marked `"use client"`, its code is included in that bundle. React then runs on the client: it rebuilds the element tree for the interactive part, creates/updates a Fiber tree, links fibers to the already-existing DOM nodes, and attaches event listeners via delegation. Now the button works — state updates, effects, re-renders — the full client-side life. This is SSR + hydration for the `"use client"` subtree. It never behaves like raw CSR where an empty `<div>` is sent; the server always sends the actual button markup.

Now take a component that does **not** have `"use client"`. In this case the server still renders it into HTML and sends it to the browser. But its JavaScript is **not** shipped to the client. React never runs it on the client side — no hydration, no state, no event handlers, no re-renders. The HTML is static and stays that way. That's a Server Component.

So the rule is simple: a Next.js page always server-renders the initial HTML. `"use client"` tells the framework "also pack this component's code for the client, and make it interactive through hydration." Without that directive, the component lives only on the server.

The one exception, with a caveat: you can force a component to behave as true CSR (skipping server-rendering of that subtree's actual content, and building it client-side instead) using `dynamic(() => import('./Component'), { ssr: false })`. But this only works when the `dynamic()` call is made **inside a Client Component** — `next/dynamic` with `ssr: false` is explicitly disallowed directly inside a Server Component and will throw an error if you try. In practice, this means wrapping the dynamically-imported component in a small `"use client"` wrapper file, then importing *that* wrapper from your Server Component. With that wrapper in place, this is the one way to get the pure CSR path inside Next.js.
