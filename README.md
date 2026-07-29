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

# Next.js 16 Data Fetching 

---

## 1. Legacy (Pages Router) — quickly, just so you see what changed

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
- `getStaticProps` → runs **once at build time**, result reused for every visitor (until rebuilt).
- `getStaticPaths` → tells Next.js *which* dynamic pages to pre-build (paired with `getStaticProps`).

Three separate exported functions, three separate mental models.

## 2. App Router — same thing, one mental model

**File:** `app/posts/[id]/page.js`

```jsx
export default async function PostPage({ params }) {
  const { id } = await params;
  const res = await fetch(`https://api.example.com/posts/${id}`);
  const post = await res.json();
  return <h1>{post.title}</h1>;
}
```

No separate function. The **component itself is `async`**, and it just returns JSX after awaiting data — there's no `props.post` handoff, you use the data directly.

Whether this behaves like the old `getServerSideProps` (every request) or `getStaticProps` (build once) depends entirely on **one thing**: the options you pass to `fetch()`. That's the whole point of the rest of this doc.

---

## 3. Fetch in Next.js isn't plain fetch — it's extended

`fetch()` is a **native browser/JS API**. On its own, it has no `cache` or `next` option — those don't exist in the spec.

**Next.js patches/extends the global `fetch` function, but only when it runs on the server** (inside Server Components, Route Handlers, Server Actions). When your code runs there and you call `fetch(...)`, you're actually calling Next.js's enhanced version, which understands two extra things bolted on:

```js
fetch(url, {
  cache: '...',      // ← Next.js added this
  next: { ... }      // ← Next.js added this too
})
```

This is **why these options only work in Server Components** — if you call `fetch()` inside a `'use client'` component, that code runs in the *browser*, where it's just plain native `fetch()` again. `cache`/`next` are silently ignored there.

---

## 4. Where is the cached result actually stored?

Answer: **on the server, never in the browser.**

- It only applies to **Server Components / Route Handlers / Server Actions** — anything running on the server.
- **Client Components never use this cache** — a `fetch` inside a `'use client'` component runs in the user's browser and only ever obeys normal browser HTTP caching (unrelated to Next.js).
- In production (e.g. on Vercel), the result is kept in what's called the **Data Cache** — a persistent store on the server/CDN layer, shared across all visitors, that survives even between deployments until it's told to expire.
- If you self-host, it's kept on your Next.js server's own cache layer (memory/disk depending on setup) — same idea, just not Vercel's managed version.
- In local dev, it's just kept in memory for that dev server process, and resets when you restart it.

One person requests a page → the server runs the fetch → the result is stored in the server's memory/Data Cache. When **another visitor** requests that same page, the server checks its cache first, sees the stored result, and just returns that — it does **not** run the fetch again. Nothing about this involves the browser at all; it's entirely a server-to-server decision (your Next.js server deciding whether to call the external API again or reuse what it already has).

---

## 5. Each caching option, shown inside a real component

### a) Default / `force-cache` — cache forever, shared across all users

```jsx
// app/blog/page.js
export default async function BlogPage() {
  const res = await fetch('https://api.example.com/posts'); // no options = force-cache
  const posts = await res.json();
  return <PostList posts={posts} />;
}
```
First visitor triggers the real fetch → result saved in the server's Data Cache → every visitor after that gets served the cached version instantly, with zero new network calls, until something explicitly invalidates it.

If User1 loads `/blog` and that fetch gets cached, then User2 loads `/blog` right after, User2 is served the exact same cached result User1 triggered. This cache has **no concept of "which user"** — it's one shared result for the URL, period.

That's exactly *why* `force-cache` is only correct for data that's the same for everyone (a public blog list, docs, pricing page). If the data is personalized — "my orders", "my dashboard" — and you accidentally leave it as `force-cache`, User2 really would see User1's personal data, because the cache doesn't know or care who's asking. That's precisely the bug `no-store` (next section) exists to prevent — for anything per-user, you deliberately turn caching off so every request is genuinely re-fetched for that specific person.

### b) `no-store` — never cache, real fetch every single time

```jsx
// app/dashboard/page.js
export default async function Dashboard() {
  const res = await fetch('https://api.example.com/me/stats', {
    cache: 'no-store', // nothing is stored server-side at all
  });
  const stats = await res.json();
  return <StatsView stats={stats} />;
}
```
Every visitor, every reload → a brand new real request. Use this for per-user or real-time data (you don't want User A's dashboard cached and shown to User B).

### c) `next: { revalidate: N }` — cached, but auto-expires after N seconds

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
For the first 60 seconds after it's cached, every visitor gets the stored version instantly. Once 60 seconds pass, the *next* visitor triggers a fresh fetch, and that new result gets stored and reused for the next 60 seconds — automatic, no code needed to trigger it.

### d) `next: { tags: [...] }` + `revalidateTag(...)` — cached until *you* say so, manually

This one needs two files, because tagging where you *read* the data is separate from where you *invalidate* it.

**Where it's used — a utility function** (`lib/posts.js`). This is written as a shared utility, not inline in the page, because more than one page/component might need the exact same posts data — you don't want to repeat the fetch+tag logic in every place that needs it:

```js
// lib/posts.js
export async function getPosts() {
  const res = await fetch('https://api.example.com/posts', {
    next: { tags: ['posts'] }, // tag this cached result as "posts"
  });
  return res.json();
}
```

**Component that reads it:**

```jsx
// app/blog/page.js
import { getPosts } from '@/lib/posts';

export default async function BlogPage() {
  const posts = await getPosts(); // uses the cached, tagged result
  return <PostList posts={posts} />;
}
```

**Where it gets invalidated — inside a Server Action, right after a mutation** (this is why `revalidateTag` almost always lives next to a `createPost`/`updatePost` function, not on its own):

```js
// app/actions/posts.js
'use server';
import { revalidateTag } from 'next/cache';

export async function createPost(formData) {
  await fetch('https://api.example.com/posts', {
    method: 'POST',
    body: JSON.stringify({ title: formData.get('title') }),
  });

  revalidateTag('posts'); // tells the server: "anything tagged 'posts' is now stale"
}
```

The moment `revalidateTag('posts')` runs, the cached result from step (a) is thrown away. The *next* time anyone visits `/blog`, `getPosts()` runs for real again and re-caches a fresh copy.

---

## 6. `"use cache"` — same idea, for database calls instead of `fetch`

**Where it applies:** same rule as everything above — **server only**. You'd write this in a function called from a Server Component (never a Client Component — DB access has no business being in the browser anyway).

**Why it exists:** the `fetch` options above only work because you're calling `fetch()`. If you're calling your database directly (Prisma, Drizzle, raw SQL), there's no `fetch()` call to attach `cache`/`next` options to — so Next.js gives you a directive instead, that does the same job:

```js
// lib/users.js
import { unstable_cacheLife as cacheLife, unstable_cacheTag as cacheTag } from 'next/cache';

export async function getUser(id) {
  'use cache';           // marks this function's result as cacheable
  cacheTag('user', id);  // same role as next:{tags} above
  cacheLife('hours');    // same role as next:{revalidate} above

  return db.user.findUnique({ where: { id } }); // a DB call, not fetch — no cache option exists for this normally
}
```

```jsx
// app/profile/[id]/page.js
import { getUser } from '@/lib/users';

export default async function ProfilePage({ params }) {
  const { id } = await params;
  const user = await getUser(id); // cached result, stored server-side, same Data Cache as fetch
  return <Profile user={user} />;
}
```

Same storage location as before (server-side Data Cache) — this directive just extends that same caching system to code that isn't `fetch`.

Whether the cache came from `fetch` options or from `"use cache"`, there is **no per-user storage anywhere** — it's not "User1 gets their own cached copy, User2 gets their own cached copy." There is exactly **one shared cache entry** per cached function + its arguments, and whoever asks next gets that same stored result, regardless of who they are.

The cache entry is keyed on the **function + the arguments passed to it**. So `getUser(5)` and `getUser(9)` are two *different* cache entries, simply because `5` and `9` are different arguments — nothing to do with "who's logged in." This is why your own profile page still shows your own data: you reach it via `/profile/5`, so `getUser(5)` runs, and only ever caches *that specific id's* result. It's not really "each user gets their own cache" — it's "each distinct argument gets its own cache entry," and your own id just happens to be a distinct argument. If someone else's profile is also viewed as `/profile/5` by a different visitor, they get the exact same cached result — same key, same data, whoever's asking.

**A broken example, and why it's broken:**

```js
export async function getMyOrders() {
  'use cache';
  const session = await getSessionFromCookies(); // reads WHO is logged in
  return db.order.findMany({ where: { userId: session.userId } });
}
```

1. `getMyOrders()` takes no arguments — the `()` is empty.
2. So Next.js has only **one storage slot** for this function's cached result. Not one slot per user — just one slot, total.
3. User1 visits their orders page. `getMyOrders()` runs, reads User1's cookie, fetches User1's orders, and Next.js saves that result in the one slot.
4. User2 visits their orders page right after. Next.js checks the slot, sees something is already there, and just returns it — **it does not run the function again.**
5. So User2 sees User1's orders. That's the bug.

**The fix:** give the function an argument — `getOrders(userId)` instead of `getMyOrders()`.
- Now `getOrders('user1-id')` and `getOrders('user2-id')` are treated as two different calls.
- Each gets its **own** slot.
- User2 no longer collides with User1.

**Same idea applies to `fetch`:**
- `fetch('/api/posts/5')` and `fetch('/api/posts/9')` are two different slots, because the URL is different.
- If instead you called `fetch('/api/my-orders')` (same URL for every user) and that endpoint secretly returned different data per user based on a cookie, you'd hit the exact same bug as above — one slot, shared by everyone, first user's result served to everyone after.

### The one general rule to remember

> **Everything is stored in the server's memory (the Data Cache). Nothing is stored per-user — it's stored per-slot, and the slot is decided by the input.**

- **For `fetch`:** the input is the **URL**. Same URL → same slot. Different URL → different slot.
- **For `"use cache"`:** the input is the **function's arguments**. Same arguments → same slot. Different arguments → different slot. No arguments at all → only one possible slot, ever, shared by everyone who calls it.

Next.js never asks "who is this for" — it only ever asks "have I already stored a result for this exact input before?"

---

## 7. Route Handlers — the actual API folder rule

**Rule:** the file must be named exactly `route.js` (or `.ts`), and it must sit inside `app/`. The `api/` folder name itself is just a convention (keeps it visually separate from your pages) — Next.js doesn't require the literal word "api", but everyone uses it so a Route Handler never accidentally collides with a page route.

**Method rule:** you export a function named exactly after the HTTP method it should handle. Next.js looks at the incoming request's method (GET, POST, etc.) and calls the matching exported function. If a method isn't exported, that method returns a 405 automatically.

**Folder:**
```
app/
└── api/
    └── posts/
        ├── route.js          → /api/posts        (GET all, POST new)
        └── [id]/
            └── route.js      → /api/posts/123     (GET one, PUT/DELETE one)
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
  const { id } = await params; // dynamic segment works exactly like page.js
  const post = await db.post.findUnique({ where: { id } });
  return Response.json(post);
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  await db.post.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
```

Hitting `GET /api/posts/123` from anywhere (Postman, a mobile app, `curl`, another website) runs that exact function. This is a real, standalone HTTP endpoint — completely separate from your pages.

**A note on `request`/`Response` vs `NextRequest`/`NextResponse`:**

- **`request`** — auto-passed to you as the handler's parameter, no import needed. It's actually already a **`NextRequest`** instance under the hood, not plain `Request` — Next.js extends the native one with extra convenience (e.g. easier cookies, `request.nextUrl` with `.searchParams` built in). You don't have to do anything to get this — it's just handed to you already upgraded.

- **`Response`** — used above (`Response.json(...)`). This is a **native Web API**, built into JS itself (same one `fetch()` returns) — globally available, zero imports, ever.

- **`NextResponse`** — the Next.js-specific version. Does the same job as `Response`, but needs an explicit import:
```js
import { NextResponse } from 'next/server';
```
and adds a few extra helpers on top (`.redirect()`, `.rewrite()`, simpler cookie setting). For a plain JSON reply like the examples above, both are interchangeable — `NextResponse.json(...)` works identically to `Response.json(...)`.

---

## 8. Server Actions — from zero

**The actual problem it solves:** normally, submitting a form needs three separate pieces wired together by hand: a `route.js` API endpoint to receive it, client-side JavaScript (`onSubmit`, `fetch(...)`) to send the form data there, and code to handle the response.

**What a Server Action is:** a Server Action is essentially an async function (marked with `'use server'`) that always executes on the server. You can call it directly from Client or Server Components like any other function, but the code runs securely server-side.

### Example 1 — plain form, Server Component (no client JS involved at all)

```jsx
// app/blog/new/page.js
// NOTE: no 'use client' at the top → this is a Server Component

export default function NewPostPage() {
  async function createPost(formData) {
    'use server'; // this function specifically always runs on the server
    const title = formData.get('title');
    await db.post.create({ data: { title } });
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
1. This is **not** a normal HTML form post to a URL. React (bundled into the page) intercepts the submit itself.
2. React collects the form's fields into a `FormData` object and sends *that* to the server, invoking `createPost` there.
3. `createPost` runs **on the server only** — it touches the database directly.
4. The page then just reflects the result (e.g. re-renders with the new post in the list) — no manual "handle the response" code from you.

You never wrote a `route.js`, never wrote `fetch`, never parsed JSON — that's the entire point of this pattern.

### Example 2 — same action, but called from a Client Component instead of a form

**Why this needs a separate file:** a Client Component (`'use client'`) is code that ships to and runs in the browser. It's **not allowed** to contain a `'use server'` function inline the way Example 1 did — the server-only function has to live somewhere the browser bundle can safely *import a reference to*, without the actual database code shipping to the browser. That "somewhere" is its own file.

**File 1 — the action itself, in its own file:**
```js
// app/actions/posts.js
'use server'; // marks every function in this file as server-only

export async function createPost(formData) {
  const title = formData.get('title');
  await db.post.create({ data: { title } });
}

export async function deletePost(id) {
  await db.post.delete({ where: { id } });
}
```
This file itself is never sent to the browser — only a small reference/pointer to each function is, so the browser knows what to call.

**File 2 — a Server Component, using `createPost` in a form (identical to Example 1, just imported instead of written inline):**
```jsx
// app/blog/new/page.js
// Server Component — no 'use client'
import { createPost } from '@/app/actions/posts';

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
'use client'; // this component's code runs in the browser
import { deletePost } from '@/app/actions/posts';

export default function DeleteButton({ postId }) {
  return (
    <button onClick={() => deletePost(postId)}>
      Delete
    </button>
  );
}
```

**What happens on click:**
1. `DeleteButton` itself runs in the browser — it's a Client Component, so it can have interactive `onClick` handlers like any normal React component.
2. When clicked, it calls `deletePost(postId)` — from the browser's point of view this looks like calling a normal imported function.
3. Because `deletePost` came from a `'use server'` file, React actually sends `postId` to the server and runs the *real* `deletePost` code (the database delete) **there**, not in the browser.
4. The browser only ever gets the result back — the actual delete logic never runs client-side, even though the click that triggered it did.

**How a Server Component gets to the browser in the first place:** a Server Component runs on the server, and Next.js converts what it returns into an HTML string. That HTML string is what's sent to the browser. So the `<form>` you see on screen was already plain HTML by the time it arrived — nothing special until you submit it.

**Two ways to attach an action to a Server Component:**
- **Inline:** write the function right inside the component, with `'use server'` as its first line (Example 1).
- **Imported:** write the function in a separate file with `'use server'` at the top, then `import` it into the component (Example 2, File 2).

Both result in the identical flow — the only difference is *where the function's code is written*, not how it behaves.

**The one restriction that only applies to Client Components:** a Client Component **cannot** write `'use server'` inline inside any of its own functions — ever. It can only `import` a server action from a separate `'use server'` file, the same way `DeleteButton` imports `deletePost`.

**The one rule this all reduces to:**
> A Server Action's code always runs on the server, no matter which of the two places it's triggered from — a Server Component's form (attached inline or via import) or a Client Component's event handler (only ever via import). The trigger point changes; where the real work executes never does.

**Summary — Server Action vs Route Handler, in one line each:**
- **Server Action:** your own form/button needs to trigger a mutation → call a server function directly, no endpoint needed.
- **Route Handler:** something outside your app (webhook, another app, a public API consumer) needs a URL to hit → build a real endpoint.

---

## 9. Client-side caching — `useEffect` vs `useSWR`

**Use case:** data that changes *after* the page is already showing — polling, live counters, anything that needs auto-refresh without a full reload.

**`useEffect`** — fully manual, no caching, you handle loading/error/refetch yourself:
```jsx
'use client';
import { useEffect, useState } from 'react';

export default function LikeCount({ postId }) {
  const [likes, setLikes] = useState(null);

  useEffect(() => {
    fetch(`/api/posts/${postId}/likes`)
      .then(res => res.json())
      .then(data => setLikes(data.count));
  }, [postId]);

  return <p>{likes ?? 'Loading...'}</p>;
}
```

**`useSWR`** — same idea, but it caches, dedupes, and can poll automatically:
```jsx
'use client';
import useSWR from 'swr';

const fetcher = async (url) => {
  const res = await fetch(url);
  return res.json();
};

export default function LiveStats() {
  const { data, error, isLoading } = useSWR('/api/stats', fetcher, {
    refreshInterval: 5000, // poll every 5s
  });

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Failed to load</p>;
  return <p>Active users: {data.activeUsers}</p>;
}
```

**Where this cache is stored:** entirely in the **browser's memory** — a global cache object the `swr` library creates once and keeps alive for as long as the tab stays open. It is **not** localStorage, not a cookie, nothing persisted to disk.

**The key (`'/api/stats'`) is the cache's storage slot name.** `useSWR` doesn't know or care that it looks like a URL — it just passes that string straight to your `fetcher` function as the argument, and separately uses that same string as the label for where to store the result. Your `fetcher` is the one that decides to treat it as a URL.

**If the browser reloads, the cache is gone.** It lived only in that page's memory — a fresh page load starts with an empty cache, same as any other JS variable.

**Cross-component sharing.** If a *different* component elsewhere on the same page also calls `useSWR('/api/stats', fetcher, ...)` — same key — React/SWR sees it's the same slot and reuses the exact same cached data and the exact same polling interval, instead of firing a second independent fetch. Two components asking for the same key collapse into one shared subscription. Change the key in either one, and they become two separate cache entries again, fetched independently.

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

## Middleware / Proxy in Next.js 16

In Next.js 16, the traditional `middleware.ts` file has been **renamed to `proxy.ts`** (the exported function is now `proxy` instead of `middleware`). The old naming still works but is deprecated; new projects should use `proxy.ts`. The behavior is otherwise the same. It runs on the **Node.js runtime by default**.

### What it does

The `proxy` function runs **before a request hits your route** (page, API route, or static file). It can read and modify the request/response, making it perfect for:

- Authentication checks (redirect unauthenticated users)
- Geolocation / locale detection
- A/B testing or feature flags
- Rewriting URLs (internal route changes)
- Adding/removing headers or cookies

### Where it lives

Create a `proxy.ts` (or `proxy.js`) file at the **root of your project** (same level as `app/` and `next.config.ts`). It applies to **all routes** unless you add a `config.matcher` to limit it.

### Does it care about SSR vs CSR?

**No.** The proxy runs purely on the server, so it intercepts **every incoming request** regardless of whether the destination page uses SSR, SSG, ISR, or CSR.

- For **SSR/SSG/ISR** pages, the proxy runs before the page is rendered, so you can redirect before any HTML is generated.
- For **CSR pages** (Client Components), the initial HTML request still passes through the proxy. If the proxy redirects to a login page, the browser never even downloads the client bundle.
- For **API routes**, the proxy can validate headers, block unwanted origins, etc., before the handler runs.

It is not something you "use inside" a component; it’s an infrastructure layer.

### Example: simple auth guard

```js
// proxy.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  // Check for a session cookie
  const token = request.cookies.get('auth-token');
  const { pathname } = request.nextUrl;

  // If trying to access /dashboard without token, redirect to /login
  if (pathname.startsWith('/dashboard') && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Otherwise, let the request continue as normal
  return NextResponse.next();
}

// Optional: only run on specific paths
export const config = {
  matcher: ['/dashboard/:path*'],
};

```