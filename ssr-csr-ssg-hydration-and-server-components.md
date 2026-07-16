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


## Plain HTML, CSS, and JavaScript (the third comparison point)

Alongside SSR and CSR, it helps to place a plain (non-React) HTML/CSS/JS page as a baseline, since it skips concepts covered so far entirely.

The user navigates to a page, the browser requests it, and the server sends back a complete, already-finished HTML document — all content present, inline and external CSS referenced, and any JavaScript linked via `<script>` tags or embedded directly. The browser parses this HTML and renders it immediately. Once the linked JS downloads and executes, any event handlers get attached to elements — and this is the one case in this whole note where a literal `onclick="..."` HTML attribute genuinely exists as written text in the markup, because this isn't React. There is no React element tree, no Fiber tree, no matching-against-existing-DOM step of any kind here — the script just runs `element.onclick = handleClick` (or equivalent) directly against DOM nodes that are already sitting there.

**Q: In plain HTML/JS, the browser attaches the event listener directly by running code like `element.onclick = handleClick`. Why can't React do the same thing when it sends HTML to the browser?**

In plain HTML/JS, a human wrote the wiring by hand, targeting a specific known element:

```js
document.getElementById("myButton").onclick = handleClick;
```

That code explicitly says which DOM node (`#myButton`) gets which function (`handleClick`). You typed that mapping yourself. The browser doesn't need to figure anything out — it just executes the instruction you gave it.

In React, no such instruction exists anywhere in your code. You never write `document.getElementById(...).onclick = ...`. You only write JSX:

```jsx
<button onClick={handleClick}>Click Me</button>
```

This JSX doesn't say *which* DOM node to attach to — it just describes structure ("there should be a button here, with this handler"). There's no line of code anywhere that says "grab the 3rd `<button>` in the DOM and attach `handleClick` to it." That mapping isn't written explicitly — it only exists implicitly, encoded in the *position* of that JSX inside your component tree.

So when the browser has the server-rendered HTML sitting there and wants to wire up `handleClick`, it has a problem the plain-HTML case never has: it doesn't know which specific DOM node corresponds to which JSX. There's no ID, no selector, no explicit target written by you.

The only way to recover that mapping is to actually run the component function again (Section 0's element-tree process), rebuild the structure, and walk it in the same order the DOM was built in — matching "this is the 1st button in my rebuilt structure" to "this is the 1st button in the real DOM." That structural, position-by-position matching is the Fiber/hydration process (Sections 3–5).

**The deeper reason — even a "magic" listener shortcut wouldn't be enough, because of state**

Even if we hand-waved the listener-attachment problem away entirely — say the browser could magically know "this DOM node = this handler" with zero matching step — React would *still* need Fiber, for a completely separate reason: **state has to live somewhere, and it has to survive across re-renders.**

Take `useState`:

```jsx
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

Where does `count` actually live between renders? Not in the DOM — the DOM only ever knows "text content is currently `0`." Not in the React element object either, that's a disposable object, thrown away and rebuilt fresh on every single render. If state lived there, it would reset to its initial value every time `Counter()` ran again.

State lives on the **Fiber**. The Fiber is the thing that persists across renders — the same Fiber node is reused render after render, holding `count`'s current value in between calls (React stores hook state as a linked list on the Fiber). When you click and `setCount` runs, React reruns `Counter()` and gets a *new* element object (as always, per Section 0) — but it matches that new element to the *same, persistent* Fiber, and reads `count`'s stored value off that Fiber for this render. That persistence is the only reason a counter doesn't silently reset to `0` on every re-render.

So: even in a hypothetical world with a magic listener-attach shortcut, React would still need Fiber (or something functionally identical) purely to have somewhere durable to hold state, effects, and "what happened last render" between one render and the next. The listener-matching problem (above) and the state-persistence problem (this section) are two separate, independent justifications for the same piece of machinery — Fiber solves both at once, but either one alone would already require it.

### CSR vs Plain HTML/CSS/JS

- **CSR:** server sends `<div id="root"></div>`; browser downloads JS, then builds `<button>Click Me</button>` from scratch, exactly as walked through in the CSR section.
- **Plain HTML:** server sends `<button style="background-color:blue;">Click Me</button>` already complete; the browser shows it immediately, no JS required just to see it.

CSR builds the page later, once JS runs; plain HTML shows it right away, before any JS runs at all.

### SSR vs Plain HTML/CSS/JS

Both send back HTML that's already visible on arrival, and the resulting markup looks broadly similar. But they're not identical: React's SSR output can include hydration boundary markers — comment nodes around Suspense boundaries, for instance — that plain hand-written HTML never has, because plain HTML has no hydration step to mark boundaries for. That's also the core difference in behavior: SSR output still needs the full hydration walkthrough (Sections 3–5 of this note) before it's interactive, while plain HTML with inline `onclick` attributes is interactive the moment the script tag finishes running — no separate matching-against-DOM pass required, since there's no React element tree or Fiber tree to reconcile against real DOM in the first place.

### Which is Faster?

**Plain HTML/CSS/JS** generally has the fastest path to interactivity — no hydration walk at all, inline handlers work as soon as the script executes. **SSR** is close behind: content is visible immediately, same as plain HTML, but there's a hydration delay (Sections 3–5) before it's actually interactive. **CSR** is usually slowest to show *anything* at all, since — per the CSR section — the browser has to download and run JS just to build the page's very first paint, not merely to make it interactive.

### Key Differences (three-way)

- **Plain HTML/CSS/JS:** server sends everything upfront; browser displays and wires up interactivity directly, no element tree, no Fiber tree, no matching step.
- **SSR:** server sends pre-rendered HTML (no handlers, per the SSR walkthrough); JS downloads afterward and the hydration process links Fibers to that existing DOM to add interactivity.
- **CSR:** server sends a near-empty shell; the browser builds the entire element tree, Fiber tree, and DOM from scratch after JS downloads, per the CSR section.

In both SSR and plain HTML, the browser receives real content, not an empty shell. SSR content is typically **dynamic** — computed per request from server-side logic/data — while plain static HTML is usually **static**, though this is a common pattern rather than a hard rule (SSR can serve unchanging content too — see SSG, below).

### Event Listeners in SSR, CSR, and Plain HTML/CSS/JS

- **SSR:** HTML is pre-rendered and visible immediately; hydration (Sections 3–5) matches Fibers to the existing DOM and attaches one delegated listener at the root.
- **CSR:** the browser builds elements, Fibers, and DOM from scratch (no existing DOM to match against, per the CSR section), then attaches the same kind of delegated listener as part of that same initial render.
- **Plain HTML/CSS/JS:** no delegation, no Fiber — the browser's JS engine attaches literal per-element `onclick`-style handlers once the script executes.

In all three cases, real interactivity only exists once the relevant JS has actually run — what differs is the mechanism (one delegated root listener via Fiber links, vs. individual native listeners with no React machinery involved at all).

### Summary of API Calling Execution

- **SSR:** data fetching during render happens on the server (as in the "Server: the initial request" section); handlers triggered by user actions (clicks, submits) run in the browser, same as always.
- **CSR:** all API calls — both on initial render and inside event handlers — happen in the browser.
- **Plain HTML/CSS/JS:** API calls inside a handler happen in the browser; there's no built-in "fetch data automatically on page load" mechanism — you'd have to trigger that manually, e.g. a `<script>` that runs on load.


## SSR vs SSG

Everything through the "Fiber" and "event delegation" sections describes *how* hydration works, mechanically, once the browser has HTML to hydrate. SSR and SSG are two different answers to a separate question: *when* does the server actually generate that HTML?

- **SSR:** the server runs the full render (the "Server: the initial request" process) **fresh, on every single incoming request**. Sequence: user requests page → server runs React → fresh HTML generated → HTML sent to browser → browser hydrates it (Sections 3–5, unchanged).
- **SSG:** the server runs that same render process only **once, at build time** (`npm run build`) — not per request. The resulting static HTML file is saved. From then on, every request is served that same saved file — by the server or a CDN — with React never running again on the server for it. The browser still goes through the exact same hydration process (Sections 3–5) once that HTML arrives; hydration doesn't care whether the HTML it's matching against was generated a millisecond ago (SSR) or during a build last week (SSG) — the mechanics are identical either way.
- **CSR**, by contrast, has no HTML worth hydrating at all — the server sends the near-empty shell described in the CSR section, so there's nothing to match Fibers against; React does its from-scratch initial render instead.

**When to use which:**
- Use **SSR** when data changes frequently and/or different users see different content — e.g. a dashboard.
- Use **SSG** when content rarely changes and everyone sees the same thing — e.g. blog posts.

**Why not just always use SSR?** Say 1 million users hit your page. With SSR, that's 1 million separate requests, each one re-running the full server-side render process described earlier — expensive, repeated work for identical output if the content doesn't actually change per user. With SSG, that render happens exactly once at build time; all 1 million requests afterward are just the server (or CDN) handing out the same already-generated file — far cheaper, since no React execution happens per request. The client-side outcome is the same either way: the page still fully hydrates and becomes interactive, with all of React's client-side capabilities intact — SSG just avoids paying the server-render cost repeatedly to get there.

(Worth knowing as a middle ground: **Incremental Static Regeneration (ISR)** lets a statically-generated page be regenerated on the server after a configurable time interval — Next.js's `revalidate` option — combining SSG's low per-request cost with periodic freshness, without going back to full per-request SSR.)

---

## How Hooks and Event Handlers Behave During SSR & Hydration

`onClick` is a prop → travels with the element tree on both server and client → dropped only at the HTML-string-conversion step on the server → survives intact on the client → ends up wired to the host fiber for event delegation.

`useState` and `useEffect` are **not** props on any element. They're hook calls that happen during the execution of the component function, so they don't exist on the element tree at all — neither on the server nor on the client.

So when the component runs on server and client, are all these state things skipped? No — they run on **both** the server and the client. The key is where their results actually live.

`useState(0)` runs on the server. It returns `[0, setCount]`. The number `0` gets used to produce the initial HTML (the button text). The setter (`setCount`) is captured inside the `onClick` handler, which is a prop on the `<button>` element in the element tree. When React serializes the tree to an HTML string, the handler — and everything inside it, including the setter — is dropped completely.

On the client, `useState(0)` runs again, returning a fresh `[0, setCount]`. This time, the handler (with the setter inside it) stays in memory and gets wired up for interactivity. The state value and the setter are both stored inside the **Counter component's fiber**, not inside the element tree. The handler itself is stored on the **host fiber** (the button's fiber). But because that handler is a closure that captured the setter, the connection works like this: when a click happens, React grabs the handler from the host fiber, calls it, and the handler calls `setCount`, which knows exactly which Counter fiber's state to update. So the setter lives in the component fiber, the handler lives in the host fiber, and the closure is the bridge between them.

useEffect runs its callback only on the client. On the server, it registers the effect but never executes it, then discards it during serialization. 
On the client, the callback does not fire immediately after the DOM is updated. Instead, React schedules it to run asynchronously, after the browser has painted the screen. That’s what makes useEffect suitable for side effects that don’t need to block the user from seeing the latest UI (like fetching data, setting up subscriptions). If you ever need code that runs synchronously right after DOM mutations and before the paint (e.g., measuring layout, synchronously modifying the DOM to avoid a flicker), React provides useLayoutEffect — that’s the one that fires in the “immediately after DOM updates” moment and before the paint.

useLayoutEffect: DOM is updated → callback runs (synchronously, blocking paint) → browser paints.

useEffect: DOM is updated → browser paints → callback runs (asynchronously, non‑blocking).