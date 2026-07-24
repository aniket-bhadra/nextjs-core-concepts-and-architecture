# Next.js Notes

## Table of Contents

1. [Why Use Next.js Over React?](#why-use-nextjs-over-react)
2. [Next.js Files and Folders Breakdown](#nextjs-files-and-folders-breakdown)
   - [How `layout.js` Works](#how-layoutjs-works)
   - [Key Takeaway](#key-takeaway)
3. [Next.js Routing](#nextjs-routing)
   - [Route Groups](#route-groups)
   - [Dynamic Routes](#dynamic-routes)
   - [Catch-All Routes](#catch-all-routes)
   - [Optional Catch-All Routes](#optional-catch-all-routes)
   - [Search Params on the Client Side](#search-params-on-the-client-side)
   - [Parallel Routes](#parallel-routes)
4. [SSR · CSR · SSG · Hydration & Server Components](./ssr-csr-ssg-hydration-and-server-components.md)
   - [0. Foundation: what JSX actually becomes (React Elements)](./ssr-csr-ssg-hydration-and-server-components.md#0-foundation-what-jsx-actually-becomes-react-elements)
   - [1. Server: the initial request](./ssr-csr-ssg-hydration-and-server-components.md#1-server-the-initial-request)
   - [2. What the browser has at this point](./ssr-csr-ssg-hydration-and-server-components.md#2-what-the-browser-has-at-this-point)
   - [3. Hydration begins](./ssr-csr-ssg-hydration-and-server-components.md#3-hydration-begins)
   - [4. Fiber — how React actually tracks and matches things](./ssr-csr-ssg-hydration-and-server-components.md#4-fiber--how-react-actually-tracks-and-matches-things)
   - [5. Making it interactive: event delegation](./ssr-csr-ssg-hydration-and-server-components.md#5-making-it-interactive-event-delegation)
   - [Recap — the full order of events](./ssr-csr-ssg-hydration-and-server-components.md#recap--the-full-order-of-events)
   - [CSR: pure client-side rendering](./ssr-csr-ssg-hydration-and-server-components.md#csr-pure-client-side-rendering)
   - [Plain HTML, CSS, and JavaScript](./ssr-csr-ssg-hydration-and-server-components.md#plain-html-css-and-javascript-the-third-comparison-point)
   - [CSR vs Plain HTML/CSS/JS](./ssr-csr-ssg-hydration-and-server-components.md#csr-vs-plain-htmlcssjs)
   - [SSR vs Plain HTML/CSS/JS](./ssr-csr-ssg-hydration-and-server-components.md#ssr-vs-plain-htmlcssjs)
   - [Which is Faster?](./ssr-csr-ssg-hydration-and-server-components.md#which-is-faster)
   - [Key Differences (Three-Way)](./ssr-csr-ssg-hydration-and-server-components.md#key-differences-three-way)
   - [Event Listeners in SSR, CSR, and Plain HTML/CSS/JS](./ssr-csr-ssg-hydration-and-server-components.md#event-listeners-in-ssr-csr-and-plain-htmlcssjs)
   - [Summary of API Calling Execution](./ssr-csr-ssg-hydration-and-server-components.md#summary-of-api-calling-execution)
   - [SSR vs SSG](./ssr-csr-ssg-hydration-and-server-components.md#ssr-vs-ssg)
   - [How Hooks and Event Handlers Behave During SSR & Hydration](./ssr-csr-ssg-hydration-and-server-components.md#how-hooks-and-event-handlers-behave-during-ssr--hydration)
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
### `layout.js` (`app/`)

- Defines a shared layout for all routes in its directory via `children`.
- Don't import `page.js`; Next.js automatically renders the matched page as `children`. Just default export the page component.
- Components outside `app/` (e.g. `components/`) are **not** auto-imported; import them manually where needed.

A nested `layout.js` **extends** its parent layout—it does **not** replace it.

Example:

```jsx
// app/layout.js
<Navbar />
{children}
```

```jsx
// app/dashboard/layout.js
<Sidebar />
{children}
```

`/dashboard` renders:

```
Navbar
Sidebar
Dashboard Page
```

`Sidebar` is shared only by routes inside `dashboard/`.

A nested layout **cannot remove** UI rendered by the root layout. Therefore, if some routes (e.g. `/login`) shouldn't show the `Navbar`, keep the root layout minimal:

```jsx
<html>
  <body>{children}</body>
</html>
```

and place shared UI in section-specific layouts using route groups.

### Route Groups

```
app/(courses)/Java/page.js
```

URL:

```
/Java
```

A route group (`()`) is omitted from the URL. It is used to organize routes and apply different layouts without adding a URL segment.

Example:

```
app/
├── layout.js                  // html + body
├── (marketing)/
│   ├── layout.js              // Navbar
│   ├── page.js
│   └── about/
│       └── page.js
├── (dashboard)/
│   ├── layout.js              // Navbar + Sidebar
│   ├── page.js
│   └── settings/
│       └── page.js
└── (auth)/
    ├── layout.js              // Auth layout (no Navbar)
    ├── login/
    │   └── page.js
    └── signup/
        └── page.js
```

Result:

```
/               → Navbar + Home
/about          → Navbar + About
/dashboard      → Navbar + Sidebar + Dashboard
/login          → Auth Layout + Login
/signup         → Auth Layout + Signup
```

here

- `app/page.js` → **does not exist**
- `(marketing)/page.js` → handles `/`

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

## `params` (Next.js 15+)

`params` is a **Promise**, so unwrap it before accessing route params.

**Server Component**

```jsx
const { id } = await params;
```

**Client Component** *(can't use `await` here since Client Components can't be `async`)*

```jsx
const { id } = use(params);
```

Both receive `params` as a Promise.

- **Server:** `await params`
- **Client:** `use(params)`

we can useParams hook on client sdie compent to get the data

  const { id } = useParams();

## Catch-all Dynamic Routes

To capture **multiple dynamic URL segments**, use:

```
app/blog/[...posts]/page.jsx
```

`[...posts]` matches **one or more** segments after `/blog/`.

- `/blog` → ❌ 404
- `/blog/user` → ✅
- `/blog/user/fav/2020/main` → ✅

Example:

```
/blog/detective-movies/best/2024
```

```jsx
{
  posts: ["detective-movies", "best", "2024"]
}
```



Access it the same way via `params`:

**Server Component**

```jsx
const { posts } = await params;
```

**Client Component**

```jsx
const { posts } = use(params);
```

```
app/blog/[[...posts]]/page.jsx
```

Same as `[...posts]`, except **zero segments are also allowed**.

- `/blog` → ✅ `posts: undefined`
- `/blog/user` → ✅
- `/blog/user/fav/2024` → ✅

## Search Params

**File:** `app/blog/posts/page.jsx`

Example URL:

```
/products?query=react&page=2
```

### Using the `searchParams` prop

In Next.js 15+, `searchParams` is passed as a **Promise**.

**Server Component**

```jsx
export default async function Page({ searchParams }) {
  const { query, page } = await searchParams;
}
```

**Client Component**

```jsx
"use client";

import { use } from "react";

export default function Page({ searchParams }) {
  const { query, page } = use(searchParams);
}
```

### Using the `useSearchParams()` hook

Instead of using the `searchParams` prop, a Client Component can also read the current URL's search parameters using the `useSearchParams()` hook.


# Parallel Routes

## 1. The core problem

Say you have a dashboard `page.js` and two components, `Team.jsx` and `Analytics.jsx`. Importing them straight into `page.js` works fine visually — but you lose per-section control:

- Reload analytics → normally the *whole* page reloads, not just analytics.
- Analytics throws an error → normally that error bubbles up and takes the *whole page* down with it, not just that section.

You could manually wrap each one in its own `<Suspense>` and a custom error-boundary component to fix this — it's possible, just not automatic. Parallel routes give you that isolation **for free**, via the file system: each slot gets its own `page.js`, `loading.js`, `error.js`, `default.js`, and Next.js wires the isolation up itself.

## 2. The file shape — and how the slot reaches `layout.js`

```
app/dashboard/
├─ layout.js        // receives {children, team, analytics} as props
├─ page.js
├─ @team/
│  ├─ page.js        // this slot's real content
│  ├─ loading.js      // shown ONLY while @team is fetching
│  ├─ error.js         // catches ONLY @team's errors
│  └─ default.js       // fallback on hard nav / no match
└─ @analytics/
   ├─ page.js
   ├─ loading.js
   ├─ error.js
   └─ default.js
```

There's no manual `import Team from './Team'` anywhere — Next.js sees the `@team` and `@analytics` folder names and **automatically** passes them into `layout.js` as props with matching names:

```jsx
// app/dashboard/layout.js
export default function DashboardLayout({ children, team, analytics }) {
  return (
    <div className="dashboard">
      <section>{team}</section>
      <section>{analytics}</section>
      {children}
    </div>
  );
}
```

That's the whole "wiring" — name the folder `@team`, receive a `team` prop. Nothing else to configure.

## 3. When to use it vs. when to skip it

**Use parallel routes:**
- Dashboard widgets that fetch independently and shouldn't block each other
- A section can legitimately fail (rate-limited API) without taking the whole page down
- You want a modal/panel that's also a real, shareable URL (paired with intercepting routes)
- Different roles need genuinely different content in one region of a fixed layout

**Just use components:**
- Static layout, one data source, nothing needs to fail independently
- Pure visual composition (grid, cards, sidebar) — no routing concern at all
- You'd never deep-link or conditionally swap that section by role/route
- The "loading state" is just one spinner while one fetch resolves — a local `useState` or single `<Suspense>` is enough

## 4. Giving a slot its own sub-URL

`@team` by itself never becomes a URL — visiting `/dashboard` always renders `@team/page.js`. To make it respond to `/dashboard/team`, nest a real folder inside the slot:

```
app/dashboard/
├─ @team/
│  ├─ page.js          → /dashboard
│  └─ team/page.js      → /dashboard/team  ← this is the piece you add
└─ @analytics/
   ├─ page.js
   └─ default.js         → used automatically, since @analytics has no "team" match
```

Hit `/dashboard/team` → `@team` renders `team/page.js`. `@analytics` has no folder called `team`, so instead of erroring out, it falls back to `default.js` (usually just re-rendering its normal content, so it looks unchanged even though the URL moved).

## 5. Role-based content inside a slot

A slot's `page.js` can decide its own content with zero help from `layout.js`:

```js
// app/dashboard/@analytics/page.js
export default async function Analytics() {
  const user = await getUser();
  return user.role === 'admin' ? <AdminAnalytics /> : <BasicStats />;
}
```

`layout.js` just renders `{analytics}` — it has no idea which version rendered.

## 6. The Instagram-style modal

Click a photo on Instagram → it opens as a modal overlay, and the URL changes to `/profile/photo/456`. Copy that URL, paste it in a new tab → same photo now loads as its own full standalone page, no grid behind it. Parallel routes + intercepting routes are what make one URL behave two different ways depending on how you arrived.

```
app/
├─ layout.js                          renders {children} and {modal} together
├─ profile/
│  ├─ page.js                          the grid
│  └─ photo/[id]/page.js               the REAL full standalone photo page
└─ @modal/
   ├─ default.js                       renders null → nothing shows normally
   └─ (.)profile/photo/[id]/page.js    the OVERLAY version
```

- Paste `/profile/photo/456` directly (or refresh) → `@modal` isn't involved, so `photo/[id]/page.js` renders as a normal full page.
- Click a photo *from inside the grid* (`<Link>` soft-navigation) → Next.js intercepts it and uses `@modal`'s version instead, so it shows as an overlay while the URL still updates to `/profile/photo/456`.
- Remove `@modal` entirely → clicking a photo just goes straight to `photo/[id]/page.js` every time, same as pasting the URL — no overlay behavior at all.

`modal` isn't a reserved keyword — you could call that slot `@overlay` or anything else. The overlay *look* is plain CSS, done by you in the root layout:

```jsx
export default function Layout({ children, modal }) {
  return (
    <>
      {children}
      {modal}   {/* position:fixed, dark backdrop, centered box — your own CSS */}
    </>
  );
}
```

`children` is the grid (stays mounted underneath, untouched). `modal` is whatever `@modal` matched. Next.js's only real job is deciding — via the `(.)` intercept — which route fills that `modal` slot depending on whether you clicked from inside the app or landed on the URL directly.
---

## SSR · CSR · SSG · Hydration & Server Components
- [SSR · CSR · SSG · Hydration & Server Components](./ssr-csr-ssg-hydration-and-server-components.md)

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