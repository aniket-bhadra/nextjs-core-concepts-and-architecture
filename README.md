# Next.js Notes

## Table of Contents

1. [Why Use Next.js Over React?](#why-use-nextjs-over-react)
2. [Next.js Files and Folders Breakdown](#nextjs-files-and-folders-breakdown)
   - [How layout.js Works](#how-layoutjs-works)
3. [Next.js Routing](#nextjs-routing)
   - [Route Groups](#route-groups)
   - [Dynamic Routes](#dynamic-routes)
   - [params in Next.js 15+](#params-in-nextjs-15)
   - [Catch-All Routes](#catch-all-routes)
   - [Optional Catch-All Routes](#optional-catch-all-routes)
   - [Search Params](#search-params)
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
5. [Why SSR is Better for SEO than CSR](#why-ssr-is-better-for-seo-than-csr)
6. [Use Cases: Server-Side vs Client-Side Components](#use-cases-server-side-vs-client-side-components)
7. ["use client"](#use-client)
8. [Data Fetching in Next.js](#data-fetching-in-nextjs)
   - [Pages Router vs App Router Data Fetching](#pages-router-vs-app-router-data-fetching)
   - [fetch Is Extended in Next.js](#fetch-is-extended-in-nextjs)
   - [Where the Cache Is Stored](#where-the-cache-is-stored)
   - [Caching Options](#caching-options)
   - [The "use cache" Directive](#the-use-cache-directive)
9. [Route Handlers (Building APIs with Next.js)](#route-handlers-building-apis-with-nextjs)
10. [Server Actions](#server-actions)
11. [Client-side Fetching: useEffect vs useSWR](#client-side-fetching-useeffect-vs-useswr)
12. [Metadata](#metadata)
13. [Middleware / Proxy](#middleware--proxy)
14. [Loading, Error and Not Found UI](#loading-error-and-not-found-ui)

---

## Why Use Next.js Over React?

Next.js offers more features than React alone:

- **Server-Side Rendering (SSR):** Next.js provides built-in SSR, improving SEO and initial page load times.
- **File-based Routing:** It simplifies routing by creating pages based on file structure, making project organization easier.
- **Built-in Features:** Next.js offers features like Route Handlers (API endpoints), data fetching, Server Actions, and static site generation, streamlining development.

---

## Next.js Files and Folders Breakdown

- `.next` — Automatically created when you build or run Next.js. Stores compiled output.
- `node_modules` — Contains all dependencies installed for your project.
- `public` — Holds files like images, audio, etc., which are publicly accessible.
- `globals.css` — Applies global CSS styles to all components and pages.
- `layout.js` — Wraps pages as `children`. The **root** `app/layout.js` is required and is the only layout that defines the `<html>` and `<body>` tags. It's also where you can set default metadata (title, description, etc.).
- `page.js` — Makes a route publicly accessible. `app/page.js` is the homepage, it renders when someone hits `/` on your domain.
- `jsconfig.json` — Helps configure absolute imports and module paths (`tsconfig.json` in TypeScript projects).
- `next.config.mjs` — Used to configure and customize the behavior of your Next.js app, such as settings for performance, environment variables, or custom webpack/Turbopack configurations.

### How layout.js Works

- Defines a shared layout for all routes in its directory via `children`.
- Don't import `page.js`; Next.js automatically renders the matched page as `children`. Just default export the page component.
- Components are **not** auto-imported. Anything in `components/` (or anywhere else) has to be imported manually where needed.
- Layouts stay mounted when you navigate between pages inside them (state is preserved, they don't re-render from scratch).

A nested `layout.js` **extends** its parent layout, it does **not** replace it.

Example:

```jsx
// app/layout.js (inside <body>)
<Navbar />;
{
  children;
}
```

```jsx
// app/dashboard/layout.js
<Sidebar />;
{
  children;
}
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

and place shared UI in section-specific layouts using route groups (next section).

---

## Next.js Routing

### Route Groups

```
app/(courses)/Java/page.jsx
```

Navigate to: `localhost:3000/Java`

Parentheses mark a folder as a route group, and the folder name is stripped from the URL. Route groups exist purely to organize files (or to apply different layouts to different sections) without adding a URL segment.

Example with different layouts:

```
app/
├── layout.js                       // html + body only
├── (marketing)/
│   ├── layout.js                   // Navbar
│   ├── page.js                     // /
│   └── about/
│       └── page.js                 // /about
├── (dashboard)/
│   ├── layout.js                   // Navbar + Sidebar
│   └── dashboard/
│       ├── page.js                 // /dashboard
│       └── settings/
│           └── page.js             // /dashboard/settings
└── (auth)/
    ├── layout.js                   // Auth layout (no Navbar)
    ├── login/
    │   └── page.js                 // /login
    └── signup/
        └── page.js                 // /signup
```

Result:

```
/                    → Navbar + Home
/about               → Navbar + About
/dashboard           → Navbar + Sidebar + Dashboard
/dashboard/settings  → Navbar + Sidebar + Settings
/login               → Auth Layout + Login
/signup              → Auth Layout + Signup
```

- `app/page.js` does **not** exist here, `(marketing)/page.js` handles `/`
- Two groups can't both have a `page.js` that resolves to the same URL (e.g. `(marketing)/page.js` and `(dashboard)/page.js` would both be `/`, which is a conflict error). That's why the dashboard pages sit inside a real `dashboard/` folder

### Dynamic Routes

```
app/user/profile/[id]/page.jsx
```

Dynamic route — navigate to: `localhost:3000/user/profile/anything`

That `anything` can be captured inside `page.jsx` to render content dynamically.

### params in Next.js 15+

`params` is a **Promise**, so unwrap it before accessing route params. In Next.js 15 reading `params.id` synchronously still worked but was deprecated (with a warning). In Next.js 16 sync access is removed.

**Server Component**

```jsx
const { id } = await params;
```

**Client Component** _(can't use `await` here since Client Components can't be `async`)_

```jsx
const { id } = use(params);
```

- **Server:** `await params`
- **Client:** `use(params)`

We can also use the `useParams()` hook in a Client Component to get the data (it returns the object directly, no Promise):

```jsx
const { id } = useParams();
```

### Catch-All Routes

To capture **multiple dynamic URL segments**, use:

```
app/blog/[...posts]/page.jsx
```

`[...posts]` matches **one or more** segments after `/blog/`. Hitting `localhost:3000/blog` (with or without a trailing slash) 404s, because there's nothing for `[...posts]` to capture. It isn't about the trailing slash, it's about there being zero segments.

- `/blog` → ❌ 404
- `/blog/user` → ✅
- `/blog/user/fav/2020/main` → ✅

Everything after `/blog/` is captured as an array via `params`. For `http://localhost:3000/blog/detective-movies/best/2024` you get:

```js
{
  posts: ["detective-movies", "best", "2024"];
}
```

Access it the same way as other params (remember it's a Promise):

**Server Component**

```jsx
const { posts } = await params;
```

**Client Component**

```jsx
const { posts } = use(params);
```

### Optional Catch-All Routes

```
app/blog/[[...posts]]/page.jsx
```

Same as `[...posts]`, except **zero segments are also allowed**.

- `/blog` → ✅ `posts: undefined`
- `/blog/user` → ✅
- `/blog/user/fav/2024` → ✅

### Search Params

**File:** `app/products/page.jsx`

Example URL:

```
/products?query=react&page=2
```

**Using the `searchParams` prop**

In Next.js 15+, `searchParams` is passed as a **Promise**. It's only available in `page.js` (not in layouts), and using it makes that route render dynamically (per request).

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

**Using the `useSearchParams()` hook**

Instead of using the `searchParams` prop, a Client Component (anywhere in the tree, not just the page) can read the current URL's search parameters with the `useSearchParams()` hook. It returns a read-only `URLSearchParams` object (`searchParams.get("query")`). In statically rendered routes, wrap the component using it in a `<Suspense>` boundary, otherwise the build can fail.

### Parallel Routes

#### 1. The core problem

Say you have a dashboard `page.js` and two components, `Team.jsx` and `Analytics.jsx`. Importing them straight into `page.js` works fine visually, but you lose per-section control:

- Each section doesn't get its own loading state, so the whole page waits.
- If Analytics throws an error, it bubbles up and can take the _whole page_ down with it, not just that section.

You could manually wrap each one in its own `<Suspense>` and a custom error-boundary component to fix this. It's possible, just not automatic. Parallel routes give you that isolation through the file system: each slot gets its own `page.js`, `loading.js`, `error.js`, `default.js`, and Next.js wires the isolation up itself.

#### 2. The file shape — and how the slot reaches `layout.js`

```
app/dashboard/
├─ layout.js        // receives {children, team, analytics} as props
├─ page.js
├─ default.js       // needed for the implicit children slot too (see section 4)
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

There's no manual `import Team from './Team'` anywhere. Next.js sees the `@team` and `@analytics` folder names and **automatically** passes them into `layout.js` as props with matching names:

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

That's the whole "wiring": name the folder `@team`, receive a `team` prop. Nothing else to configure. Slots (`@team`) are **not** URL segments, they don't change the URL.

In Next.js 16, every parallel route slot needs an explicit `default.js`, otherwise the build fails.

#### 3. When to use it vs. when to skip it

**Use parallel routes:**

- Dashboard widgets that fetch independently and shouldn't block each other
- A section can legitimately fail (rate-limited API) without taking the whole page down
- You want a modal/panel that's also a real, shareable URL (paired with intercepting routes)
- Different roles need genuinely different content in one region of a fixed layout

**Just use components:**

- Static layout, one data source, nothing needs to fail independently
- Pure visual composition (grid, cards, sidebar), no routing concern at all
- You'd never deep-link or conditionally swap that section by role/route
- The "loading state" is just one spinner while one fetch resolves, so a single `<Suspense>` is enough

#### 4. Giving a slot its own sub-URL

`@team` by itself never becomes a URL. Visiting `/dashboard` always renders `@team/page.js`. To make it respond to `/dashboard/team`, nest a real folder inside the slot:

```
app/dashboard/
├─ page.js
├─ default.js
├─ @team/
│  ├─ page.js          → /dashboard
│  └─ team/page.js      → /dashboard/team  ← this is the piece you add
└─ @analytics/
   ├─ page.js
   └─ default.js         → used when @analytics has no "team" match
```

Hit `/dashboard/team` → `@team` renders `team/page.js`. `@analytics` has no folder called `team`, so what happens depends on how you got there:

- **Soft navigation** (clicking a `<Link>`): `@analytics` just keeps whatever it was showing before, it looks unchanged
- **Hard navigation** (typing the URL / refresh): Next.js can't know what to show for the unmatched slot, so it uses that slot's `default.js` (no `default.js` → 404)

The same goes for the implicit `children` slot (`app/dashboard/page.js`), which also has no `team` match, so it needs its own `app/dashboard/default.js`.

#### 5. Role-based content inside a slot

A slot's `page.js` can decide its own content with zero help from `layout.js`:

```js
// app/dashboard/@analytics/page.js
export default async function Analytics() {
  const user = await getUser();
  return user.role === "admin" ? <AdminAnalytics /> : <BasicStats />;
}
```

`layout.js` just renders `{analytics}`, it has no idea which version rendered.

#### 6. The Instagram-style modal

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

- Paste `/profile/photo/456` directly (or refresh) → the intercept doesn't happen, so `photo/[id]/page.js` renders as a normal full page.
- Click a photo _from inside the grid_ (`<Link>` soft-navigation) → Next.js intercepts it and uses `@modal`'s version instead, so it shows as an overlay while the URL still updates to `/profile/photo/456`.
- Remove `@modal` entirely → clicking a photo just goes straight to `photo/[id]/page.js` every time, same as pasting the URL, no overlay behavior at all.

`(.)` means "match a route at the same segment level". It's based on route segments, not the file system, so the `@modal` folder doesn't count as a level. (`(..)` = one level up, `(...)` = from the root `app`.)

`modal` isn't a reserved keyword, you could call that slot `@overlay` or anything else. The overlay _look_ is plain CSS, done by you in the root layout:

```jsx
export default function Layout({ children, modal }) {
  return (
    <>
      {children}
      {modal} {/* position:fixed, dark backdrop, centered box — your own CSS */}
    </>
  );
}
```

`children` is the grid (stays mounted underneath, untouched). `modal` is whatever `@modal` matched. Next.js's only real job is deciding, via the `(.)` intercept, which route fills that `modal` slot depending on whether you clicked from inside the app or landed on the URL directly. To close the modal, call `router.back()` (from `useRouter`) in a Client Component.

---

## SSR · CSR · SSG · Hydration & Server Components

- [SSR · CSR · SSG · Hydration & Server Components](./ssr-csr-ssg-hydration-and-server-components.md)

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

In Next.js App Router, by default every component is a Server Component, meaning it's rendered on the server (and its code is never shipped to the browser). When you declare `"use client"` at the top of a file, it converts that component into a Client Component. It still gets pre-rendered to HTML on the server for the first load, but it also ships as JS to the browser and hydrates/re-renders there. Components imported _into_ a Client Component become part of the client bundle too, but note the boundary is set by where `"use client"` is declared, not automatically inherited by every ancestor. Client Components are needed when handling interactivity, state (`useState`), effects (`useEffect`), or browser-specific APIs.

You can still pass Server Components into a Client Component as `children` (or other props), they stay server-rendered.

Even inside a Client Component, you can call a Server Action (like `submitForm`) to handle mutations (writing data, secure API calls) on the server. This lets you keep sensitive logic and larger dependencies out of the client bundle. (Server Actions are meant for mutations, not for reading/fetching data.)

---

## Data Fetching in Next.js

### Pages Router vs App Router Data Fetching

**Legacy (Pages Router)** — quickly, just so you see what changed

**File:** `pages/posts/[id].js`

```jsx
// OLD WAY — Pages Router
export async function getServerSideProps(context) {
  const { id } = context.params;
  const res = await fetch(`https://api.example.com/posts/${id}`);
  const post = await res.json();
  return { props: { post } }; // gets passed into the component below
}

export default function PostPage({ post }) {
  return <h1>{post.title}</h1>;
}
```

- `getServerSideProps` → runs on **every request**, on the server.
- `getStaticProps` → runs **once at build time**, result reused for every visitor (until rebuilt, or until it expires if you return `revalidate`, which is ISR).
- `getStaticPaths` → tells Next.js _which_ dynamic pages to pre-build (paired with `getStaticProps`).

Three separate exported functions, three separate mental models.

**App Router** — same thing, one mental model

**File:** `app/posts/[id]/page.js`

```jsx
export default async function PostPage({ params }) {
  const { id } = await params;
  const res = await fetch(`https://api.example.com/posts/${id}`);
  const post = await res.json();
  return <h1>{post.title}</h1>;
}
```

No separate function. The **component itself is `async`**, and it just returns JSX after awaiting data. There's no `props.post` handoff, you use the data directly.

Whether this behaves like the old `getServerSideProps` (every request) or `getStaticProps` (build once) depends on what the page uses:

- the options you pass to `fetch()` (rest of this section)
- request-time APIs like `cookies()`, `headers()` or `searchParams` → make the page render per request
- `generateStaticParams` is the replacement for `getStaticPaths`

Next.js 15+ note: `fetch` requests are **not cached by default** anymore (in Next.js 14 the default was cached). You opt in to caching explicitly.

### fetch Is Extended in Next.js

`fetch()` is a **native browser/JS API**. On its own, it has no `cache` (beyond the standard HTTP-cache modes) or `next` option, the `next` one doesn't exist in the spec.

**Next.js patches/extends the global `fetch` function, but only when it runs on the server** (inside Server Components, Route Handlers, Server Actions). When your code runs there and you call `fetch(...)`, you're actually calling Next.js's enhanced version, which understands two extra things bolted on:

```js
fetch(url, {
  cache: '...',      // ← Next.js gives this server-side meaning
  next: { ... }      // ← Next.js added this (revalidate, tags)
})
```

This is **why these options only work in Server Components**. If you call `fetch()` inside a `'use client'` component, that code runs in the _browser_, where it's just plain native `fetch()` again, and `next` is ignored.

### Where the Cache Is Stored

Answer: **on the server, never in the browser.**

- It only applies to **Server Components / Route Handlers / Server Actions**, anything running on the server.
- **Client Components never use this cache.** A `fetch` inside a `'use client'` component runs in the user's browser and only ever obeys normal browser HTTP caching (unrelated to Next.js).
- In production (e.g. on Vercel), the result is kept in a persistent server/CDN-side store (the **Data Cache**), shared across all visitors.
- If you self-host, it's kept on your Next.js server's own cache layer (memory/disk depending on setup), same idea, just not Vercel's managed version.
- In local dev, it's just kept in memory for that dev server process, and resets when you restart it.

One person requests a page → the server runs the fetch → the result is stored on the server. When **another visitor** requests that same page, the server checks its cache first, sees the stored result, and just returns that. It does **not** run the fetch again. Nothing about this involves the browser at all, it's entirely a server-side decision (your Next.js server deciding whether to call the external API again or reuse what it already has).

### Caching Options

#### a) `cache: 'force-cache'` — cache it, shared across all users

```jsx
// app/blog/page.js
export default async function BlogPage() {
  const res = await fetch("https://api.example.com/posts", {
    cache: "force-cache", // explicit opt-in (in Next 15+ no options = NOT cached)
  });
  const posts = await res.json();
  return <PostList posts={posts} />;
}
```

First visitor triggers the real fetch → result saved on the server → every visitor after that gets the cached version instantly, with zero new network calls, until something invalidates it.

If User1 loads `/blog` and that fetch gets cached, then User2 loads `/blog` right after, User2 is served the exact same cached result User1 triggered. This cache has **no concept of "which user"**, it's one shared result for that request, period.

That's exactly _why_ `force-cache` is only correct for data that's the same for everyone (a public blog list, docs, pricing page). If the data is personalized ("my orders", "my dashboard") and you cache it, User2 really could see User1's personal data, because the cache doesn't know or care who's asking. That's the bug `no-store` (next) exists to prevent.

#### b) `cache: 'no-store'` — never cache, real fetch every single time

```jsx
// app/dashboard/page.js
export default async function Dashboard() {
  const res = await fetch("https://api.example.com/me/stats", {
    cache: "no-store", // nothing is stored server-side at all
  });
  const stats = await res.json();
  return <StatsView stats={stats} />;
}
```

Every visitor, every reload → a brand new real request. Use this for per-user or real-time data. (This is already the default in Next 15+, but writing it makes the intent clear.)

#### c) `next: { revalidate: N }` — cached, but goes stale after N seconds

```jsx
// app/products/[id]/page.js
export default async function ProductPage({ params }) {
  const { id } = await params;
  const res = await fetch(`https://api.example.com/products/${id}`, {
    next: { revalidate: 60 }, // stored server-side, but "goes stale" after 60s
  });
  const product = await res.json();
  return <ProductView product={product} />;
}
```

For the first 60 seconds after it's cached, every visitor gets the stored version instantly. After 60 seconds it's stale: the _next_ visitor still gets the stale version immediately, while Next.js re-fetches in the background and stores the fresh result. Visitors after that get the fresh one (this is "stale-while-revalidate"). Automatic, no code needed to trigger it.

#### d) `next: { tags: [...] }` + `revalidateTag(...)` / `updateTag(...)` — cached until _you_ say so

This one needs two places, because tagging where you _read_ the data is separate from where you _invalidate_ it.

**Where it's used — a utility function** (`lib/posts.js`). This is written as a shared utility, not inline in the page, because more than one page/component might need the exact same posts data, so you don't repeat the fetch+tag logic everywhere:

```js
// lib/posts.js
export async function getPosts() {
  const res = await fetch("https://api.example.com/posts", {
    cache: "force-cache",
    next: { tags: ["posts"] }, // tag this cached result as "posts"
  });
  return res.json();
}
```

**Component that reads it:**

```jsx
// app/blog/page.js
import { getPosts } from "@/lib/posts";

export default async function BlogPage() {
  const posts = await getPosts(); // uses the cached, tagged result
  return <PostList posts={posts} />;
}
```

**Where it gets invalidated — inside a Server Action, right after a mutation** (this is why the invalidation almost always lives next to a `createPost`/`updatePost` function, not on its own):

```js
// app/actions/posts.js
"use server";
import { updateTag } from "next/cache";

export async function createPost(formData) {
  await fetch("https://api.example.com/posts", {
    method: "POST",
    body: JSON.stringify({ title: formData.get("title") }),
  });

  updateTag("posts"); // "anything tagged 'posts' is stale, expire it NOW"
}
```

The moment the tag is invalidated, the cached posts are thrown away. The _next_ time anyone visits `/blog`, `getPosts()` runs for real again and re-caches a fresh copy.

Next.js 16 has two functions for this:

- **`updateTag('posts')`**: Server Actions only. Expires immediately, so the user who made the change sees fresh data right away (read-your-own-writes). Good for forms
- **`revalidateTag('posts', 'max')`**: stale-while-revalidate. It now **requires a second argument** (a `cacheLife` profile, `'max'` is the recommended one). The old one-argument `revalidateTag('posts')` is deprecated. Can be used in Route Handlers / webhooks too

There's also `revalidatePath('/blog')` to invalidate by URL path instead of a tag.

### The "use cache" Directive

**Where it applies:** same rule as everything above, **server only**. You'd write this in a function called from a Server Component (never a Client Component, DB access has no business being in the browser anyway).

**Why it exists:** the `fetch` options above only work because you're calling `fetch()`. If you're calling your database directly (Prisma, Drizzle, raw SQL), there's no `fetch()` call to attach `cache`/`next` options to, so Next.js gives you a directive instead that does the same job. It needs to be enabled with `cacheComponents: true` in `next.config`:

```js
// next.config.js
const nextConfig = {
  cacheComponents: true,
};
module.exports = nextConfig;
```

```js
// lib/users.js
import { cacheLife, cacheTag } from "next/cache"; // stable in Next 16 (was unstable_ before)

export async function getUser(id) {
  "use cache"; // marks this function's result as cacheable
  cacheTag(`user-${id}`); // same role as next:{tags} above
  cacheLife("hours"); // same role as next:{revalidate} above

  return db.user.findUnique({ where: { id } }); // a DB call, not fetch
}
```

```jsx
// app/profile/[id]/page.js
import { getUser } from "@/lib/users";

export default async function ProfilePage({ params }) {
  const { id } = await params;
  const user = await getUser(id); // cached result, stored server-side
  return <Profile user={user} />;
}
```

Whether the cache came from `fetch` options or from `"use cache"`, there is **no per-user storage anywhere**. It's not "User1 gets their own cached copy, User2 gets their own cached copy." There is exactly **one shared cache entry** per cached function + its arguments, and whoever asks next gets that same stored result, regardless of who they are.

The cache entry is keyed on the **function + the arguments passed to it**. So `getUser(5)` and `getUser(9)` are two _different_ cache entries, simply because `5` and `9` are different arguments, nothing to do with "who's logged in." This is why your own profile page still shows your own data: you reach it via `/profile/5`, so `getUser(5)` runs, and only ever caches _that specific id's_ result. If someone else views `/profile/5` too, they get the exact same cached result, same key, same data, whoever's asking.

**A broken example, and why it's broken:**

```js
export async function getMyOrders() {
  "use cache";
  const userId = currentUserId; // pretend this comes from somewhere hidden: session, global, etc.
  return db.order.findMany({ where: { userId } });
}
```

1. `getMyOrders()` takes no arguments, the `()` is empty.
2. So Next.js has only **one storage slot** for this function's cached result. Not one slot per user, just one slot, total.
3. User1 visits their orders page. The function runs, fetches User1's orders, and Next.js saves that result in the one slot.
4. User2 visits their orders page right after. Next.js checks the slot, sees something is already there, and just returns it, **it does not run the function again.**
5. So User2 sees User1's orders. That's the bug.

(In practice, if you try to read `cookies()` or `headers()` directly inside a `"use cache"` function, Next.js throws an error, exactly to stop this mistake. You have to read them outside and pass what you need in as arguments. The silent leak happens when the user identity sneaks in some other hidden way.)

**The fix:** read the session _outside_ the cached function and pass the id in as an argument: `getOrders(userId)` instead of `getMyOrders()`.

- Now `getOrders('user1-id')` and `getOrders('user2-id')` are treated as two different calls.
- Each gets its **own** slot.
- User2 no longer collides with User1.

**Same idea applies to `fetch`:**

- `fetch('/api/posts/5')` and `fetch('/api/posts/9')` are two different slots, because the URL is different.
- If instead you cached `fetch('/api/my-orders')` (same URL and same options for every user) and that endpoint secretly returned different data per user based on a cookie, you'd hit the exact same bug: one slot, shared by everyone, first user's result served to everyone after.

**The one general rule to remember**

> **Everything is stored on the server. Nothing is stored per-user. It's stored per-slot, and the slot is decided by the input.**

- **For `fetch`:** the input is the **URL + options** (method, headers, body). Same input → same slot. Different input → different slot.
- **For `"use cache"`:** the input is the **function's arguments**. Same arguments → same slot. Different arguments → different slot. No arguments at all → only one possible slot, ever, shared by everyone who calls it.

Next.js never asks "who is this for", it only ever asks "have I already stored a result for this exact input before?"

---

## Route Handlers (Building APIs with Next.js)

**Rule:** the file must be named exactly `route.js` (or `.ts`), and it must sit inside `app/`. It can't live in the same folder as a `page.js`. The `api/` folder name itself is just a convention (keeps it visually separate from your pages), Next.js doesn't require the literal word "api", but everyone uses it so a Route Handler never accidentally collides with a page route.

**Method rule:** you export a function named exactly after the HTTP method it should handle (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`...). Next.js looks at the incoming request's method and calls the matching exported function. If a method isn't exported, that method returns a 405 automatically.

`GET` handlers are **not cached by default** (Next.js 15+).

**Folder:**

```
app/
└── api/
    └── posts/
        ├── route.js          → /api/posts        (GET all, POST new)
        └── [id]/
            └── route.js      → /api/posts/123     (GET one, DELETE one)
```

**Code — `app/api/posts/route.js`:**

```js
export async function GET() {
  const posts = await db.post.findMany();
  return Response.json(posts);
}

export async function POST(request) {
  const body = await request.json();
  const post = await db.post.create({ data: body });
  return Response.json(post, { status: 201 });
}
```

**Code — `app/api/posts/[id]/route.js`:**

```js
export async function GET(request, { params }) {
  const { id } = await params; // dynamic segment works like page.js: params is a Promise
  const post = await db.post.findUnique({ where: { id } });
  return Response.json(post);
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  await db.post.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
```

Hitting `GET /api/posts/123` from anywhere (Postman, a mobile app, `curl`, another website) runs that exact function. This is a real, standalone HTTP endpoint, completely separate from your pages. Since it's public, validate input and check auth inside.

**A note on `request`/`Response` vs `NextRequest`/`NextResponse`:**

- **`request`** — auto-passed to you as the handler's parameter, no import needed. It's a **`NextRequest`** under the hood, not plain `Request`. Next.js extends the native one with extra convenience (e.g. easier cookies, `request.nextUrl` with `.searchParams` built in).

- **`Response`** — used above (`Response.json(...)`). This is a **native Web API**, built into JS itself (same one `fetch()` returns), globally available, zero imports.

- **`NextResponse`** — the Next.js-specific version. Does the same job as `Response`, but needs an explicit import:

```js
import { NextResponse } from "next/server";
```

and adds a few extra helpers on top (`.redirect()`, `.rewrite()`, simpler cookie setting). For a plain JSON reply like the examples above, both are interchangeable, `NextResponse.json(...)` works the same as `Response.json(...)`.

---

## Server Actions

**The actual problem it solves:** normally, submitting a form needs three separate pieces wired together by hand: a `route.js` API endpoint to receive it, client-side JavaScript (`onSubmit`, `fetch(...)`) to send the form data there, and code to handle the response.

**What a Server Action is:** an async function (marked with `'use server'`) that always executes on the server. You can call it directly from Client or Server Components like any other function, but the code runs securely server-side.

Under the hood each Server Action is a **public POST endpoint**, so treat it like an API: validate the input and check auth/permissions inside the action, never trust that "only my form calls it".

### Example 1 — plain form, Server Component (no client JS involved at all)

```jsx
// app/blog/new/page.js
// NOTE: no 'use client' at the top → this is a Server Component
import { revalidatePath } from "next/cache";

export default function NewPostPage() {
  async function createPost(formData) {
    "use server"; // this function specifically always runs on the server
    const title = formData.get("title");
    await db.post.create({ data: { title } });
    revalidatePath("/blog"); // refresh the blog page's data so the new post shows up
  }

  return (
    <form action={createPost}>
      <input name="title" />
      <button type="submit">Create</button>
    </form>
  );
}
```

**Component type check:** `NewPostPage` is a **Server Component** (no `'use client'`). The `<form>` it returns is just plain HTML.

**What actually happens on submit:**

1. React intercepts the submit itself instead of doing a normal navigation to a URL. (Forms attached to Server Actions in Server Components even work before JS has loaded, as a normal form POST, that's progressive enhancement.)
2. React collects the form's fields into a `FormData` object and sends _that_ to the server, invoking `createPost` there.
3. `createPost` runs **on the server only**, it touches the database directly.
4. The UI only updates if you tell Next.js what changed: `revalidatePath(...)`, `updateTag(...)` or `redirect(...)` inside the action. Without one of those, the data changes but the page keeps showing the old data.

You never wrote a `route.js`, never wrote `fetch`, never parsed JSON, that's the entire point of this pattern.

### Example 2 — same action, but called from a Client Component instead of a form

**Why this needs a separate file:** a Client Component (`'use client'`) is code that ships to and runs in the browser. It's **not allowed** to contain a `'use server'` function inline the way Example 1 did. The server-only function has to live somewhere the browser bundle can safely _import a reference to_, without the actual database code shipping to the browser. That "somewhere" is its own file.

**File 1 — the action itself, in its own file:**

```js
// app/actions/posts.js
"use server"; // marks every exported function in this file as a Server Action

export async function createPost(formData) {
  const title = formData.get("title");
  await db.post.create({ data: { title } });
}

export async function deletePost(id) {
  await db.post.delete({ where: { id } });
}
```

Everything exported from a `'use server'` file must be an async function. This file itself is never sent to the browser, only a small reference/pointer to each function is, so the browser knows what to call.

**File 2 — a Server Component, using `createPost` in a form (identical to Example 1, just imported instead of written inline):**

```jsx
// app/blog/new/page.js
// Server Component — no 'use client'
import { createPost } from "@/app/actions/posts";

export default function NewPostPage() {
  return (
    <form action={createPost}>
      <input name="title" />
      <button type="submit">Create</button>
    </form>
  );
}
```

**File 3 — a Client Component, using `deletePost` from a button click (no form at all):**

```jsx
// components/DeleteButton.jsx
"use client"; // this component's code runs in the browser
import { deletePost } from "@/app/actions/posts";

export default function DeleteButton({ postId }) {
  return <button onClick={() => deletePost(postId)}>Delete</button>;
}
```

**What happens on click:**

1. `DeleteButton` itself runs in the browser. It's a Client Component, so it can have interactive `onClick` handlers like any normal React component.
2. When clicked, it calls `deletePost(postId)`. From the browser's point of view this looks like calling a normal imported function.
3. Because `deletePost` came from a `'use server'` file, React actually sends `postId` to the server and runs the _real_ `deletePost` code (the database delete) **there**, not in the browser.
4. The browser only ever gets the result back, the actual delete logic never runs client-side, even though the click that triggered it did.

**How a Server Component gets to the browser in the first place:** a Server Component runs on the server. Next.js sends the rendered HTML for the first paint (plus a special React payload describing the component tree). So the `<form>` you see on screen was already plain HTML by the time it arrived, nothing special until you submit it.

**Two ways to attach an action to a Server Component:**

- **Inline:** write the function right inside the component, with `'use server'` as its first line (Example 1).
- **Imported:** write the function in a separate file with `'use server'` at the top, then `import` it into the component (Example 2, File 2).

Both result in the identical flow, the only difference is _where the function's code is written_, not how it behaves.

**The one restriction that only applies to Client Components:** a Client Component **cannot** write `'use server'` inline inside any of its own functions, ever. It can only `import` a server action from a separate `'use server'` file, the same way `DeleteButton` imports `deletePost`.

**The one rule this all reduces to:**

> A Server Action's code always runs on the server, no matter which of the two places it's triggered from: a Server Component's form (attached inline or via import) or a Client Component's event handler (only ever via import). The trigger point changes, where the real work executes never does.

**Summary — Server Action vs Route Handler, in one line each:**

- **Server Action:** your own form/button needs to trigger a mutation → call a server function directly, no endpoint needed.
- **Route Handler:** something outside your app (webhook, another app, a public API consumer) needs a URL to hit → build a real endpoint.

---

## Client-side Fetching: useEffect vs useSWR

**Use case:** data that changes _after_ the page is already showing: polling, live counters, anything that needs auto-refresh without a full reload.

**`useEffect`** — fully manual, no caching, you handle loading/error/refetch yourself:

```jsx
"use client";
import { useEffect, useState } from "react";

export default function LikeCount({ postId }) {
  const [likes, setLikes] = useState(null);

  useEffect(() => {
    let ignore = false; // avoid setting state from an outdated request

    fetch(`/api/posts/${postId}/likes`)
      .then((res) => res.json())
      .then((data) => {
        if (!ignore) setLikes(data.count);
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, [postId]);

  return <p>{likes ?? "Loading..."}</p>;
}
```

**`useSWR`** — same idea, but it caches, dedupes, and can poll automatically (install with `npm i swr`):

```jsx
"use client";
import useSWR from "swr";

const fetcher = async (url) => {
  const res = await fetch(url);
  return res.json();
};

export default function LiveStats() {
  const { data, error, isLoading } = useSWR("/api/stats", fetcher, {
    refreshInterval: 5000, // poll every 5s
  });

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Failed to load</p>;
  return <p>Active users: {data.activeUsers}</p>;
}
```

**Where this cache is stored:** entirely in the **browser's memory**, a global cache object the `swr` library creates once and keeps alive for as long as the tab stays open. It is **not** localStorage, not a cookie, nothing persisted to disk.

**The key (`'/api/stats'`) is the cache's storage slot name.** `useSWR` doesn't know or care that it looks like a URL. It just passes that string straight to your `fetcher` function as the argument, and separately uses that same string as the label for where to store the result. Your `fetcher` is the one that decides to treat it as a URL.

**If the browser reloads, the cache is gone.** It lived only in that page's memory, a fresh page load starts with an empty cache, same as any other JS variable.

**Cross-component sharing.** If a _different_ component elsewhere on the same page also calls `useSWR('/api/stats', fetcher, ...)` with the same key, SWR sees it's the same slot and shares the same cached data, and dedupes the requests instead of firing a second independent fetch. Change the key in either one, and they become two separate cache entries again, fetched independently.

(TanStack Query is the other popular library for this, same idea.)

---

## Metadata

In a `page.js` or `layout.js` file, at the top outside of the component function, you can export metadata to change that page's title and description:

```js
export const metadata = {
  title: "page 2",
  description: "this is the page 2",
};
```

- Only works in **Server Components** (not in files with `'use client'`)
- Metadata in a layout applies to all its pages, and a page's own metadata overrides it
- For dynamic metadata (depends on `params`, fetched data...), export an async `generateMetadata` function instead:

```js
export async function generateMetadata({ params }) {
  const { id } = await params;
  const post = await getPost(id);
  return { title: post.title };
}
```

---

## Middleware / Proxy

In Next.js 16, the traditional `middleware.ts` file has been **renamed to `proxy.ts`** (the exported function is now `proxy` instead of `middleware`). The old naming still works but is deprecated; new projects should use `proxy.ts`. The behavior is otherwise the same. `proxy` runs on the **Node.js runtime** (the Edge runtime isn't supported in `proxy`; if you specifically need Edge, you'd have to keep using `middleware.ts`).

### What it does

The `proxy` function runs **before a request hits your route** (page, API route, or static file). It can read and modify the request/response, making it perfect for:

- Authentication checks (redirect unauthenticated users)
- Geolocation / locale detection
- A/B testing or feature flags
- Rewriting URLs (internal route changes)
- Adding/removing headers or cookies

### Where it lives

Create a `proxy.ts` (or `proxy.js`) file at the **root of your project** (same level as `app/` and `next.config.ts`, or inside `src/` if you use one). It applies to **all routes** unless you add a `config.matcher` to limit it.

### Does it care about SSR vs CSR?

**No.** The proxy runs purely on the server, so it intercepts **every incoming request** regardless of whether the destination page uses SSR, SSG, ISR, or CSR.

- For **SSR/SSG/ISR** pages, the proxy runs before the page is rendered, so you can redirect before any HTML is generated.
- For **CSR pages** (Client Components), the initial HTML request still passes through the proxy. If the proxy redirects to a login page, the browser never even downloads the client bundle.
- For **API routes**, the proxy can validate headers, block unwanted origins, etc., before the handler runs.

It is not something you "use inside" a component, it's an infrastructure layer.

Don't rely on it as your **only** auth layer. Use it for quick checks and redirects, but also check auth close to the data (in Server Components, Route Handlers, Server Actions).

### Example: simple auth guard

```ts
// proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  // Check for a session cookie
  const token = request.cookies.get("auth-token");
  const { pathname } = request.nextUrl;

  // If trying to access /dashboard without token, redirect to /login
  if (pathname.startsWith("/dashboard") && !token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Otherwise, let the request continue as normal
  return NextResponse.next();
}

// Optional: only run on specific paths
export const config = {
  matcher: ["/dashboard/:path*"],
};
```

---

## Loading, Error and Not Found UI

Special files you can drop into any route folder, Next.js wires them up automatically:

- **`loading.js`** — instant loading UI for that segment. Next.js automatically wraps the page in a `<Suspense>` with this as the fallback, so it shows while the page's async data is loading.
- **`error.js`** — error UI for that segment. It **must be a Client Component** (`'use client'`) and gets `error` and `reset` props.
- **`not-found.js`** — shown when you call `notFound()` (from `next/navigation`) or when a URL doesn't match any route (put one in `app/` for the global 404).

```jsx
// app/dashboard/loading.js
export default function Loading() {
  return <p>Loading dashboard...</p>;
}
```

```jsx
// app/dashboard/error.js
"use client";

export default function Error({ error, reset }) {
  return (
    <div>
      <p>Something went wrong</p>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}
```

```jsx
// app/blog/[id]/page.js
import { notFound } from "next/navigation";

export default async function Post({ params }) {
  const { id } = await params;
  const post = await getPost(id);
  if (!post) notFound(); // renders the closest not-found.js
  return <h1>{post.title}</h1>;
}
```

- `error.js` catches errors from its own segment's page and children, **not** from the `layout.js` in the same folder. For that, put an `error.js` one level up
- Errors in the root layout are caught by `app/global-error.js`, which has to define its own `<html>` and `<body>`
- These same files (`loading.js`, `error.js`) are what give each parallel route slot its own independent loading/error state
