# Next.js Notes

## Table of Contents

1. [Why Use Next.js Over React?](#why-use-nextjs-over-react)
2. [Next.js Files and Folders Breakdown](#nextjs-files-and-folders-breakdown)
   - [How layout.js Works](#how-layoutjs-works)
   - [Key Takeaway](#key-takeaway)
3. [Next.js Routing](#nextjs-routing)
   - [Route Groups](#route-groups)
   - [Dynamic Routes](#dynamic-routes)
   - [Catch-All Routes](#catch-all-routes)
   - [Optional Catch-All Routes](#optional-catch-all-routes)
   - [Search Params on the Client Side](#search-params-on-the-client-side)
   - [Parallel Routes](#parallel-routes)
4. [Server-Side Components and SSR](#server-side-components-and-ssr)
   - [How SSR Works Step by Step](#how-ssr-works-step-by-step)
   - [Client-Side Rendering (React/Vue Components)](#client-side-rendering-reactvue-components)
   - [Plain HTML, CSS, and JavaScript](#plain-html-css-and-javascript)
   - [CSR vs Plain HTML/CSS/JS](#csr-vs-plain-htmlcssjs)
   - [SSR vs Plain HTML/CSS/JS](#ssr-vs-plain-htmlcssjs)
   - [Which is Faster?](#which-is-faster)
   - [Key Differences](#key-differences)
   - [Event Listeners in SSR, CSR, and Plain HTML/CSS/JS](#event-listeners-in-ssr-csr-and-plain-htmlcssjs)
   - [Summary of API Calling Execution](#summary-of-api-calling-execution)
5. [Data Fetching in Next.js](#data-fetching-in-nextjs)
   - [Pages Router vs App Router Data Fetching](#pages-router-vs-app-router-data-fetching)
6. [Why SSR is Better for SEO than CSR](#why-ssr-is-better-for-seo-than-csr)
7. [Use Cases: Server-Side vs Client-Side Components](#use-cases-server-side-vs-client-side-components)
8. ["use client"](#use-client)
   - [Server Actions](#server-actions)
9. [Building APIs with Next.js](#building-apis-with-nextjs)
10. [Metadata](#metadata)
11. [Middleware / Proxy](#middleware--proxy)

---

## Why Use Next.js Over React?

Next.js offers more features than React alone:

- **Server-Side Rendering (SSR):** Next.js provides built-in SSR, improving SEO and initial page load times.
- **File-based Routing:** It simplifies routing by creating pages based on file structure, making project organization easier.
- **Built-in Features:** Next.js offers features like API routes, data fetching, and static site generation, streamlining development.

---

## Next.js Files and Folders Breakdown

- `.next` — Automatically created when you build or run Next.js. Stores compiled output.
- `node_modules` — Contains all dependencies installed for your project.
- `public` — Holds files like images, audio, etc., which are publicly accessible.
- `globals.css` — Applies global CSS styles to all components and pages.
- `layout.js` — Wraps components/pages as children. Defines global layout, SEO meta tags, and ensures only this file uses the root `<html>` and `<body>` tags.
- `page.js` — Acts as the index or entry point for the homepage when visiting your domain. It opens whenever someone hits your domain.
- `jsconfig.json` — Helps configure absolute imports and module paths.
- `next.config.mjs` — Used to configure and customize the behavior of your Next.js app, such as settings for performance, environment variables, or custom webpack/Turbopack configurations.

### How layout.js Works

In Next.js, you only need to export your pages or components from their respective files. The `RootLayout` (`layout.js`) automatically wraps all these pages and components without you needing to manually import them. You define the layout once in `layout.js`, and Next.js handles everything behind the scenes. Just make sure each page has a default export, and `RootLayout` will take care of including them. You don't need to manually import or wrap anything in `layout.js` — Next.js does that for you automatically.

If you define a `layout.js`, it wraps all the pages within that directory. The way Next.js determines the hierarchy is based on folder structure. If you have a `layout.js` in the root of your `app/` folder, it will wrap all your pages. You can also have layouts inside subdirectories, which will wrap only the pages within those directories.

- If you put `layout.js` inside the root of the `app/` folder, it will wrap all the pages inside that directory.
- Deeply nested pages will still be wrapped by the root `layout.js`, plus any additional `layout.js` files that exist at intermediate folder levels between the root and that page — layouts nest, they don't just skip straight to the deepest one.
- `layout.js` only wraps pages inside the `app/` directory, not components or pages outside of it. So any page or component outside that `app/` directory will not be wrapped by `layout.js`.

So just put the `layout.js` file inside the `app/` directory, and you'll see the layout applied across all the pages in that folder.

**Pages inside the app directory:**

Each `page.js` file is treated as a separate route or endpoint in Next.js. They are automatically wrapped by the relevant `layout.js`, but they are not displayed all at once. Each page corresponds to a different URL path (e.g., `/page2`, `/page3`), and you need to navigate to that path for it to be rendered.

**The children concept:**

The `children` prop means that the **current page** being rendered is passed as a child to `layout.js`. Only one page at a time is rendered as the default child, depending on the active route.

**How it works:**

1. `layout.js` wraps the current page. For example, when you navigate to `/`, `layout.js` wraps `page.js`. When you go to `/page2`, `layout.js` wraps `page2.js`.
2. You don't need to import `page.js` in `layout.js` — the current page (depending on the URL) is automatically wrapped as a child.

**Your experiment explained:**

- You created `page2.js` and `page3.js`. They won't automatically display unless you navigate to `/page2` or `/page3`.
- Components created outside the `app/` directory and imported into pages still work because they are manually included in the page files (like `page.js`). `layout.js` doesn't affect this.

### Key Takeaway

`layout.js` wraps only the **current page**, not all pages at once. To display a specific page, you must navigate to its route. Other components used in a page need to be manually imported into the page where you want to use them.

---

## Next.js Routing

### Route Groups

```
app/(courses)/Java/page.jsx
```
Route group — navigate to: `localhost:3000/Java/`

Parentheses mark a folder as a route group; the folder name is stripped from the URL. Route groups exist purely to organize files (or to apply different layouts to different sections) without adding a URL segment.

### Dynamic Routes

```
app/user/profile/[id]/page.jsx
```
Dynamic route — navigate to: `localhost:3000/user/profile/anything`

That `anything` can be captured inside `page.jsx` to render content dynamically. As of Next.js 15+, `params` is a `Promise` and must be awaited (or unwrapped with `use()` in a Client Component) — you can no longer read `params.id` synchronously.

### Catch-All Routes

```
app/blog/[...posts]/page.jsx
```

A catch-all segment requires **at least one** URL segment after `/blog/`. Hitting `localhost:3000/blog` (with or without a trailing slash) 404s, because there's nothing for `[...posts]` to capture — it isn't specifically about the trailing slash, it's about there being zero segments. Once you add at least one segment — e.g. `localhost:3000/blog/user/fav/2020/main` — that `page.jsx` renders, and everything after `/blog/` is captured as an array via `params`.

Example — for `http://localhost:3000/blog/detective-movies/best/2024` you get:

```js
{ posts: [ 'detective-movies', 'best', '2024' ] }
```
(remember `params` is a Promise you need to await, per the note above).

### Optional Catch-All Routes

```
app/blog/[[...posts]]/page.jsx
```

Everything is the same as the regular catch-all route, except hitting `http://localhost:3000/blog` alone (zero segments) will also render that `page.jsx`, with `posts` being `undefined`. Everything else remains the same.

### Search Params on the Client Side

File: `app/blog/posts/page.jsx`

```jsx
// Client Component
'use client';

import { useSearchParams } from 'next/navigation';

export default function MyComponent() {
  const searchParams = useSearchParams();
  const paramValue = searchParams.get('paramName'); // Replace 'paramName' with the actual param

  return (
    <div>
      Search param value: {paramValue}
    </div>
  );
}
```

Note: this is the Client Component pattern. In a Server Component you'd instead receive `searchParams` as a prop on `page.js`, and as of Next.js 15+ that prop is also a `Promise` you need to await.

### Parallel Routes

- **Step 1:** Create slot folders for parallel routes, e.g., `@left` and `@right`, each containing a `page.jsx`.
- **Step 2:** In the parent folder (e.g., `sidebar`), add `layout.js`. Here, `children` refers to the default (non-slot) `page.jsx` of that folder, and `left` / `right` refer to the `page.jsx` files inside the `@left` and `@right` folders — these arrive as separate named props on the layout, matching the slot folder names.
- **Step 3:** Use conditional rendering inside `layout.js` to display the slots based on conditions, like `{showLeft && left}` and `{showRight && right}`.

Parallel routes let you display multiple independently-navigable routes simultaneously (e.g., left/right panels), each with its own loading and error state. You define a layout once in `layout.js` and then focus on creating pages per slot.

Next.js implicitly uses a layout structure behind the scenes. If you add a `layout.js`, you take control; otherwise, it's handled by the nearest parent layout (ultimately falling back to the root layout).

By default, each folder's `page.jsx` is handled by the nearest parent layout. When you create a `layout.js` inside that folder, it takes control, and you can customize the layout for that folder's routes.

**Common questions:**

**Q: If I create `layout.js` in `app/admin/`, can I control what is shown in both `app/admin/dashboard/page.jsx` and `app/admin/profile/page.jsx`?**

Yes. If you create `layout.js` inside the `admin/` folder, it controls the layout for both `dashboard` and `profile` routes, and you can show whatever you want.

**Q: What does `{children}` in `layout.js` refer to?**

In `layout.js`, `{children}` refers to the content of the specific `page.jsx` being rendered in that route, such as `dashboard` or `profile`.

**Q: What is the difference between normal routing and parallel routes in terms of `{children}`?**

- In normal routing, `{children}` refers to the current route's `page.jsx`, rendering only one route at a time.
- In parallel routes (using `@folder`), the layout receives `children` (the default slot) plus one additional prop per named slot, all rendered simultaneously.

Parallel routes help when you need to display multiple sections at once, while normal routing only handles one route's `page.jsx` as `{children}`.

---

## Server-Side Components and SSR

### How SSR Works Step by Step

1. The user navigates to a page (e.g., `/button`).
2. The browser sends a request to the server asking for the content.
3. The server (running Next.js) reads the `Button.jsx` code.
4. The server does the following:
   - Renders the component tree into plain HTML. For example, `<button onClick={handleClick} style={{ backgroundColor: 'blue', color: 'white' }}>Click Me</button>` becomes `<button style="background-color:blue; color:white;">Click Me</button>`.
   - **React does not write `onclick="..."` attributes into the server-rendered HTML at all.** Unlike raw HTML, React never serializes event handlers as HTML attributes — SSR output is pure markup with zero handler wiring. `handleClick` is not sent as a string or attribute; the function only exists in the JS bundle, which is downloaded and executed separately.
   - Any code **outside a function passed to an event prop** (like a top-level `console.log()`, or a Server Component's own render logic) is executed by the server during this rendering step.
   - Inline styles are added directly into the HTML.
   - The server links to the external CSS file (`buttonStyles.css`) but does not apply the styles itself — the browser applies it once downloaded.
5. The server sends the pre-rendered HTML and a link to the external CSS file to the browser.
6. The external CSS file is loaded by the browser, applying further styles.
7. **Browser displays pre-rendered HTML/CSS immediately.** The page is visible at this point, but not yet interactive — clicking the button does nothing until hydration completes.
8. **Hydration phase begins.** The browser downloads the JS bundle (React + your component code) and calls `hydrateRoot()`. React re-runs your component functions client-side to build an in-memory tree, then walks that tree against the existing server-rendered DOM node-by-node. Instead of recreating matching nodes, it reuses them and attaches its internal instrumentation — including a single delegated event listener at the root of the app, not one listener per element — so that clicks anywhere get routed to the right handler. Only after this walk completes is the button actually interactive.

**Who attaches the event listener?**

The browser's React runtime attaches it, during hydration — as one delegated listener at the app root (React's synthetic event system), not by wiring up `onclick="..."` per element (there was never such an attribute to wire up).

**Full summary of SSR:**

The user navigates to `/button`, so the browser sends a request to the server. The server reads the corresponding `component.jsx` / `page.jsx` code and renders it to plain HTML, with inline styles attached directly to each element and external CSS linked via `<link>`. No event-handler markup is embedded anywhere in this HTML — React SSR output never contains `onclick` attributes. Any component code that runs during rendering (outside of event-handler functions) executes on the server during this phase.

The server then sends this HTML, along with the external CSS reference, to the browser. No JavaScript logic is sent as part of the HTML — the browser receives markup, renders it, downloads and applies the external CSS, and displays the (currently non-interactive) page. The browser then downloads the JS bundle and runs `hydrateRoot()`, which re-executes the component render logic client-side, reconciles it against the existing DOM, and attaches event handling. Only then is the button functional.

Critically, hydration is **not conditional on user interaction** — it runs automatically and immediately once the JS bundle loads, regardless of whether the user has clicked anything. `useEffect` hooks also fire right after this initial client-side render/hydration completes, with no click required. The only code that's genuinely gated behind a user action is the body of an actual event handler (`onClick`, `onSubmit`, etc.).

> Even in a Server Component, the server only handles rendering the initial content; the browser (via hydration) is what wires up all event-driven interactivity afterward.

### Client-Side Rendering (React/Vue Components)

The user navigates to the page, and the browser sends a request for the React/Vue app. The server sends a mostly empty HTML file with a `div` (like `<div id="root"></div>`). No content is present in the HTML at this point. The browser receives this empty HTML and starts downloading the JavaScript bundle, which includes both the React/Vue library and the app's component logic. As the browser downloads and executes the JavaScript, it builds the DOM dynamically — creating elements like `button`, `h1`, `div`, and `main`, applying both inline and external CSS as it goes. During this process, any component code outside of an event handler (e.g., a top-level `console.log`) is executed immediately by the browser. Once the DOM is fully rendered, the browser attaches event handlers (like `onClick`) to the elements, making them interactive. Note there is no "hydration" step here in the technical sense — hydration specifically means reconciling new render output against DOM that the server already produced. In CSR there's nothing to reconcile against; React is creating everything from scratch via `createRoot().render()`.

When a Next.js Client Component renders (i.e., a component marked `"use client"` with no server-rendered markup for it to attach to), it follows broadly the same idea — though in a full Next.js app, the root shell itself is still typically server-rendered, so pure CSR-from-empty-div is more characteristic of a plain Create React App / Vite SPA than of Next.js's default behavior.

Once the initial render completes, `useEffect` (React) or `onMounted` (Vue) callbacks fire. These callbacks might trigger a state update, which can modify the DOM, causing a re-render. Event listeners, once attached after the first render, remain attached across subsequent re-renders (React doesn't re-attach them per state update).

For more on streaming: [Streaming in Next.js](https://nextjs.org/docs/app/building-your-application/routing/loading-ui-and-streaming#what-is-streaming)

### Plain HTML, CSS, and JavaScript

The user navigates to a page (e.g., `/button`), and the browser sends a request to the server. The server sends back a complete HTML document with all the content already present, including inline and external CSS references. JavaScript, if any, is directly linked or embedded in `<script>` tags within the HTML file. The browser parses the HTML, downloads and applies the external CSS, and renders the content. Once the JavaScript is downloaded and executed, any event handlers (like `onclick="handleClick()"`) are attached to elements — this is the one case where a literal `onclick="..."` HTML attribute genuinely exists, because this isn't React.

### CSR vs Plain HTML/CSS/JS

- **CSR:** Server sends `<div id="root"></div>`. Browser downloads JS, then creates `<button>Click Me</button>`.
- **Plain HTML:** Server sends `<button style="background-color:blue;">Click Me</button>`, and the browser shows it immediately.

CSR builds the page later; plain HTML shows it right away.

### SSR vs Plain HTML/CSS/JS

In SSR, content is generated on the server based on API calls and component logic, with inline styles and external CSS references attached. In plain HTML/CSS/JS, a static file is sent directly to the browser. The resulting markup looks broadly similar in both cases, but React's SSR output isn't byte-for-byte identical to hand-written static HTML — it can include reconciliation markers (e.g. comment nodes around Suspense boundaries) that plain static HTML wouldn't have, and it still requires a hydration pass to become interactive, whereas plain HTML with inline `onclick` attributes is "interactive" as soon as it's parsed (no separate reconciliation step needed).

### Which is Faster?

**Plain HTML/CSS/JS** generally has the fastest path to an interactive page, since there's no separate hydration/reconciliation step — inline handlers work as soon as the script tag runs. SSR is close behind: content is visible immediately, but there's a hydration delay before it's interactive. CSR is usually slowest to show *anything*, since it waits for JS to download and run before building the page at all.

### Key Differences

- **Plain HTML/CSS/JS:** Server sends everything upfront (HTML, CSS, JS), so the browser displays and wires up interactivity with no separate reconciliation pass.
- **SSR (Server-Side Rendering):** Server sends pre-rendered HTML; JavaScript is downloaded afterward and hydration reconciles it against that HTML to add interactivity.
- **CSR (Client-Side Rendering):** Server sends an empty HTML shell, and the browser builds everything dynamically after downloading JavaScript.

In both SSR and plain HTML, the HTML is sent to the browser and rendered. In SSR, the content is typically **dynamic** (computed per-request from server-side logic/data), while in plain static HTML, the content is usually **static**. This is a common pattern, not an inherent rule — SSR *can* serve unchanging content too.

### Event Listeners in SSR, CSR, and Plain HTML/CSS/JS

- **SSR:** The HTML is pre-rendered and visible immediately; the browser downloads JS and runs hydration, which reconciles against the existing DOM and attaches a delegated event listener at the root.
- **CSR:** The browser creates the elements from the JavaScript bundle (no pre-existing DOM to reconcile against), then attaches event handling as part of that same render.
- **Plain HTML/CSS/JS:** The HTML and CSS are rendered first, and then the browser's JS engine attaches the literal `onclick`-style handlers once the script executes.

In all cases, meaningful interactivity is only available once the relevant JS has executed — the exact mechanism (delegated listener via hydration vs. per-element listener via plain script) differs.

### Summary of API Calling Execution

- **SSR:** Data fetching during render happens on the server. Handlers triggered by user actions (form submits, clicks) run in the browser.
- **CSR:** All API calls (both on initial render and in event handlers) happen in the browser.
- **Plain HTML/CSS/JS:** API calls (like in a submit handler) happen in the browser. Automatic data fetching on page load isn't built in — you'd trigger it manually, e.g. via a `<script>` that runs on load.

---

## Data Fetching in Next.js

> Important distinction the original notes blurred: `getServerSideProps` is a **Pages Router** API (the `pages/` directory). It does not exist in the **App Router** (the `app/` directory used throughout the rest of these notes — `layout.js`, `page.js`, etc.). These are two different routing systems in the same framework, not two versions of the same function.

**Pages Router (`pages/` directory) example:**

```js
export async function getServerSideProps() {
  const res = await fetch("https://api.example.com/products");
  const data = await res.json();
  return { props: { products: data } };
}

export default function Products({ products }) {
  return (
    <div>
      {products.map((product) => (
        <div key={product.id}>{product.name}</div>
      ))}
    </div>
  );
}
```

The framework automatically calls `getServerSideProps` before rendering the component and injects the returned data as props.

**Step-by-step execution:**

1. When a user requests the `/products` page, the server starts processing the request.
2. The server runs `getServerSideProps` before rendering the component.
3. It fetches data from `https://api.example.com/products` using the `fetch` API.
4. The server awaits the response, then parses it with `res.json()`.
5. The data is returned as `props` and passed to the `Products` component.
6. The server renders the HTML using that data.
7. The server sends the fully rendered HTML with the product list to the browser.

While the `fetch` call is pending, the server doesn't render the component — it waits for `getServerSideProps` to resolve first.

If an API call happens inside a submit handler (triggered by a user action like a button click), that call always executes in the browser — event handlers run client-side regardless of how the page itself was rendered.

### Pages Router vs App Router Data Fetching

**Pages Router** (legacy, still supported): the data-fetching function must be named exactly `getServerSideProps` (or `getStaticProps` for build-time data). It's automatically called and its return value is passed as `props`.

**App Router** (current default, used by `layout.js`/`page.js`): there's no special function name required. Server Components are `async` by default, so you `await fetch(...)` directly inside the component function body. As of Next.js 15+, this also comes with an important caveat: `params` and `searchParams` passed into `page.js` are now `Promise`s and must be `await`ed rather than read synchronously — this is a breaking change from earlier App Router behavior, not just from the Pages Router.

For readability and modularity it's common to extract the fetch into its own helper function even in the App Router, though calling `fetch` directly in the component body works fine.

---

## Why SSR is Better for SEO than CSR

SSR sends fully rendered HTML to the browser, so search engines can index the content without executing JavaScript. In CSR, the browser first receives an empty shell like `<div id="root"></div>`, and the content is only built by JavaScript after that initial load. Modern Googlebot does execute JavaScript and can often index CSR content, but this adds latency, cost, and risk to the indexing pipeline, and not all crawlers render JS reliably — which is why SSR (or static generation) is still generally preferred for SEO-sensitive pages.

---

## Use Cases: Server-Side vs Client-Side Components

**Use server-side components:**
- When you need data fetching at render time (e.g., product pages with dynamic content).
- For SEO purposes (e.g., blog posts, landing pages).
- For large data sets that require filtering or sorting before rendering, allowing the server to handle heavy processing and reduce client load.

**Use client-side components:**
- For interactive elements (e.g., forms, buttons).
- When the UI changes based on user actions (e.g., filters, live search).
- For client-specific data (e.g., user preferences, real-time updates), or any browser-only API (`localStorage`, `window`, etc.).

> Keep server-side for content, client-side for interactivity.

---

## "use client"

In Next.js App Router, by default every component is a Server Component, meaning it's rendered on the server (and never re-runs in the browser as JS). When you declare `"use client"` at the top of a file, it converts that component into a Client Component — it now also ships as JS to the browser and hydrates/re-renders there. Components imported *into* a Client Component become part of the client bundle too, but note the boundary is set by where `"use client"` is declared, not automatically inherited by every ancestor. Client Components are needed when handling interactivity, state (`useState`), effects (`useEffect`), or browser-specific APIs.

Even inside a Client Component, you can call a Server Action (like `submitForm`) to handle tasks such as secure data fetching or API interactions on the server. This lets you keep sensitive logic and larger dependencies out of the client bundle.

### Server Actions

To define a Server Action, add the `"use server"` directive at the top of a file (or inline at the top of an async function inside a Server Component). All exported async functions in that file are marked as Server Actions, callable from both Client and Server Components:

```js
'use server'

export async function create() {}
```

This can then be used directly or passed as a prop:

```jsx
<button onClick={create}>Create</button>
<ClientComponent createItemAction={create} />
```

Even when imported into a Client Component or passed as a prop, a function marked with `"use server"` always executes on the server — the browser sends a request (technically, Next.js wires this up as a POST behind the scenes) and the function body runs server-side, never in client JS.

So: in general, event handlers in a component run in the browser. But if the handler you pass in is a Server Action (from a `"use server"` file), invoking it from the client triggers a request to the server, and that's where the function body actually executes.

Relying entirely on Server Components/SSR for every update would mean full-page server round-trips for any change. In practice, this isn't solved by "switching to CSR" — it's solved by the fact that once a page is hydrated, the already-loaded Client Components can make ordinary client-side `fetch`/AJAX calls (or invoke Server Actions) to update just part of the page, without a full navigation or reload. That capability is inherent to hydrated React, not a separate CSR mode you opt into.

So Next.js combines Server Components for the initial page load (good for speed and SEO) with ordinary client-side JavaScript — fetch calls, Server Actions, client state — for updating specific parts of the page afterward. This creates a balance of performance and interactivity.

Django and Express (without a frontend framework) render full pages server-side on every request by default, but can be paired with AJAX or a frontend framework (React, Vue, etc.) for partial updates — this generally requires more manual wiring than Next.js's integrated Server Actions/Client Component model.

---

## Building APIs with Next.js

If you rename the `api/` folder or move the API files outside `app/api/`, Next.js will not recognize them as API routes, and you'll likely encounter errors. The `app/api/` structure is required for Next.js to locate and handle your API routes correctly.

When the API route is hit, the server automatically calls the exported function (`GET`, `POST`, etc.) matching the request method, and passes a `NextRequest` object (an extension of the standard `Request`) containing request details.

- **`NextResponse`** — A Next.js utility to build responses in a structured way (e.g., JSON). Similar to Express's `res.json()`, `NextResponse.json()` formats and returns JSON data.
- **`req.headers`** — On `NextRequest`, this is already a standard `Headers` instance out of the box — you generally don't need to manually wrap it in `new Headers()`. You'd construct a `new Headers()` yourself if you're building a fresh response's headers from scratch, not just reading an incoming request's headers.
- **`new URL(req.url)`** — The `URL` constructor takes a URL string and returns an instance with methods and properties to access and manipulate different parts of the URL, including search parameters (`.searchParams`).

---

## Metadata

In every page file, at the top outside of the component function, you can export metadata to change that page's title and description:

```js
export const metadata = {
  title: "page 2",
  description: "this is the page 2",
};
```

---

## Middleware / Proxy

Middleware allows you to run code before a request completes — redirects, rewrites, header/cookie inspection, lightweight auth checks — before the matched route is even rendered. It's invoked for every route in your project by default unless scoped with a matcher.

**Naming update (Next.js 16):** the `middleware.ts` / `middleware.js` file convention is deprecated and has been renamed to `proxy.ts` / `proxy.js`, with the exported function renamed from `middleware` to `proxy`. The behavior and matcher config are otherwise unchanged; Vercel provides a codemod (`npx @next/codemod@canary middleware-to-proxy .`) to do the rename mechanically. The old `middleware.ts` convention still works for now but is on a deprecation path — new code should use `proxy.ts`. `proxy.ts` also runs on the Node.js runtime by default now, rather than being Edge-only.

To include the middleware/proxy only for specific routes, export a `matcher` config:

**Match a single path:**

```js
export const config = {
  matcher: '/about/:path*',
}
```

**Match multiple paths:**

```js
export const config = {
  matcher: ['/about/:path*', '/dashboard/:path*'],
}
```

With a matcher set, the middleware/proxy executes only for the included paths, not for every path.