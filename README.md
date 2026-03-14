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
5. [SSR Data Fetching in Next.js](#ssr-data-fetching-in-nextjs)
   - [Next.js 13 vs Next.js 14 Data Fetching](#nextjs-13-vs-nextjs-14-data-fetching)
6. [Why SSR is Better for SEO than CSR](#why-ssr-is-better-for-seo-than-csr)
7. [Use Cases: Server-Side vs Client-Side Components](#use-cases-server-side-vs-client-side-components)
8. ["use client"](#use-client)
   - [Server Actions](#server-actions)
9. [Building APIs with Next.js](#building-apis-with-nextjs)
10. [Metadata](#metadata)
11. [Middleware](#middleware)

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
- `next.config.mjs` — Used to configure and customize the behavior of your Next.js app, such as settings for performance, environment variables, or custom webpack configurations.

### How layout.js Works

In Next.js, you only need to export your pages or components from their respective files. The `RootLayout` (`layout.js`) automatically wraps all these pages and components without you needing to manually import them. You define the layout once in `layout.js`, and Next.js handles everything behind the scenes. Just make sure each page has an export statement, and `RootLayout` will take care of including them. You don't need to manually import or wrap anything in `layout.js` — Next.js does that for you automatically.

If you define a `layout.js`, it wraps all the pages within that directory. The way Next.js determines the hierarchy is based on folder structure. If you have a `layout.js` in the root of your `app/` folder, it will wrap all your pages. You can also have layouts inside subdirectories, which will wrap only the pages within those directories.

- If you put `layout.js` inside the root of the `app/` folder, it will wrap all the pages inside that directory.
- Deeply nested pages (like `app/new/new2/new3/new4/About.js`) will still be wrapped by the root `layout.js`.
- `layout.js` only wraps pages inside the `app/` directory, not components or pages outside of it. So any page or component outside that `app/` directory will not be wrapped by `layout.js`.

So just put the `layout.js` file inside the `app/` directory, and you'll see the layout applied across all the pages in that folder.

**Pages inside the app directory:**

Each page (like `page.js`, `page2.js`, `page3.js`) is treated as a separate route or endpoint in Next.js. They are automatically wrapped by `layout.js`, but they are not displayed all at once. Each page corresponds to a different URL path (e.g., `/page2`, `/page3`), and you need to navigate to that path for it to be rendered.

**The children concept:**

The `children` prop means that the **current page** being rendered is passed as a child to `layout.js`. Only one page at a time is rendered as the child, depending on the active route.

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

### Dynamic Routes

```
app/user/profile/[id]/page.jsx
```
Dynamic route — navigate to: `localhost:3000/user/profile/anything`

That `anything` can be captured inside `page.jsx` to render content dynamically.

### Catch-All Routes

```
app/blog/[...posts]/page.jsx
```

Navigate to: `localhost:3000/blog/` — whatever path you add after `/blog/`, that `page.jsx` will be rendered. Note that just `localhost:3000/blog` (without the trailing slash) will cause a 404. You need at least `localhost:3000/blog/` at the beginning, then whatever you add like `localhost:3000/blog/user/fav/2020/main` will render that `page.jsx`. Whatever you add after `/blog/` can be captured with `params` inside the page as an array.

Example — for `http://localhost:3000/blog/detective-movies/best/2024` you get:

```js
{ posts: [ 'detective-movies', 'best', '2024' ] }
```

### Optional Catch-All Routes

```
app/blog/[[...posts]]/page.jsx
```

Everything is the same as the regular catch-all route, except hitting `http://localhost:3000/blog` alone will also render that `page.jsx`. Everything else remains the same.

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

### Parallel Routes

- **Step 1:** Create folders for parallel routes, e.g., `@left` and `@right`, each containing a `page.jsx`.
- **Step 2:** In the parent folder (e.g., `sidebar`), add `layout.js`. Here, `children` refers to the root `page.jsx` of that folder, and `left` / `right` refer to the `page.jsx` files inside the `@left` and `@right` folders.
- **Step 3:** Use conditional rendering inside `layout.js` to display the routes based on conditions, like `{showLeft && <Left />}` and `{showRight && <Right />}`.

Parallel routes let you display multiple routes simultaneously (e.g., left/right panels). They help create consistent layouts without manually managing imports. You define a layout once in `layout.js` and then focus on creating pages.

**Manual import vs parallel routes:**
Parallel routes are cleaner and more scalable. Manual imports can make your code repetitive and harder to maintain.

Next.js implicitly uses a layout structure behind the scenes. If you add a `layout.js`, you take control; otherwise, it's handled by the root layout.

By default, each folder's `page.jsx` is handled by the root layout. When you create a `layout.js` inside that folder, it takes control, and you can customize the layout for that folder's routes.

**Common questions:**

**Q: If I create `layout.js` in `app/admin/`, can I control what is shown in both `app/admin/dashboard/page.jsx` and `app/admin/profile/page.jsx`?**

Yes. If you create `layout.js` inside the `admin/` folder, it controls the layout for both `dashboard` and `profile` routes, and you can show whatever you want.

**Q: What does `{children}` in `layout.js` refer to?**

In `layout.js`, `{children}` refers to the content of the specific `page.jsx` being rendered in that route, such as `dashboard` or `profile`.

**Q: What is the difference between normal routing and parallel routes in terms of `{children}`?**

- In normal routing, `{children}` refers to the current route's `page.jsx`, rendering only one route at a time.
- In parallel routes (using `@folder`), you can render multiple routes simultaneously (e.g., left and right panels), in addition to the main route, and make them more flexible using conditional rendering.

Parallel routes help when you need to display multiple sections at once, while normal routing only handles one route's `page.jsx` as `{children}`.

---

## Server-Side Components and SSR

### How SSR Works Step by Step

1. The user navigates to a page (e.g., `/button`).
2. The browser sends a request to the server asking for the content.
3. The server (running Next.js) reads the `Button.jsx` code.
4. The server does the following:
   - Compiles the JSX into plain HTML. For example, `<button onClick={handleClick} style={{ backgroundColor: 'blue', color: 'white' }}>Click Me</button>` becomes `<button style="background-color:blue; color:white;" onclick="handleClick()">Click Me</button>`.
   - Any code **outside event handlers** (like `console.log()`) is **executed by the server** during this rendering step.
   - Inline styles are added directly into the HTML.
   - The server links to the external CSS file (`buttonStyles.css`) but does not apply the styles yet.
   - The server doesn't send the function body yet. It just adds `onclick="handleClick()"` in the HTML, but the actual JavaScript code is downloaded by the browser after the HTML is rendered.
5. The server sends the pre-rendered HTML and a link to the external CSS file to the browser.
6. The external CSS file is loaded by the browser, applying further styles.
7. **Browser displays pre-rendered HTML/CSS immediately.** The page is static at this point — no JavaScript is running yet.
8. **Hydration phase begins.** Once the pre-rendered HTML is displayed, the browser downloads the JavaScript (including `handleClick` and any other logic). During hydration, the browser attaches the JavaScript functionality to the HTML. The `handleClick` event listener is attached to the button, making it interactive.

**Who attaches the event listener?**

The **browser** attaches the event listener. After the HTML is displayed and JavaScript is downloaded, the browser executes and attaches `handleClick` as the event listener, making the button interactive.

**Full summary of SSR:**

The user navigates to `/button`, so the browser sends a request to the server. The server reads the corresponding `component.jsx` / `page.jsx` code and converts it to plain HTML. During this phase, inline styles are attached directly to each element, the external CSS is linked to the HTML, and the event handler is added only as an attribute like `onclick="handleClick()"`. Any JavaScript code outside of an event handler function is executed on the server during this phase.

The server then sends this HTML, along with the external CSS reference, to the browser. No JavaScript code is sent yet — the function body of `handleClick` is not sent to the browser at this point. The browser receives the HTML, renders each element, downloads and applies the external CSS. Once the content is rendered, the browser downloads the JavaScript and attaches the `handleClick` function as an event listener, making the button interactive.

The button is now functional, and the event handler will execute only when triggered by user interaction (e.g., a button click). No other JavaScript runs in the browser unless an event occurs, because all JavaScript outside of event handlers was already executed on the server. JavaScript only executes in the browser in response to user actions like clicks, form submissions, or API calls triggered by events.

> Even in a server-side component, the server only handles rendering the initial content, while the browser manages all event-driven actions.

### Client-Side Rendering (React/Vue Components)

The user navigates to the page, and the browser sends a request for the React/Vue app. The server sends a mostly empty HTML file with a `div` (like `<div id="root"></div>`). No content is present in the HTML at this point. The browser receives this empty HTML and starts downloading the JavaScript bundle, which includes both the React/Vue library and the app's component logic. As the browser downloads and executes the JavaScript, it builds the DOM dynamically — creating elements like `button`, `h1`, `div`, and `main`, applying both inline and external CSS after the JavaScript is fully executed. During this process, any code outside of an event handler (e.g., `console.log`) is executed immediately by the browser. Once the DOM is fully rendered, the browser attaches the event handlers (like `onClick`) to the elements, making them interactive.

When a Next.js client-side component renders, it follows the same approach as React/Vue — the initial HTML sent to the browser is mostly empty with a placeholder div (e.g., `<div id="__next"></div>`). The browser then downloads the JavaScript bundle (which includes React and your component logic), builds the DOM dynamically, and attaches event listeners to make it interactive.

> After the initial DOM is rendered (without JavaScript), `useEffect` (React) or `onMounted` (Vue) callbacks are called. These callbacks might trigger a state update, which can modify the DOM. If a state update occurs, the component re-renders with the updated content. Once the final DOM is fully rendered (whether right away or after multiple re-renders due to state updates), only then does the browser attach event listeners, making the elements interactive.

For more on streaming: [Streaming in Next.js](https://nextjs.org/docs/app/building-your-application/routing/loading-ui-and-streaming#what-is-streaming)

### Plain HTML, CSS, and JavaScript

The user navigates to a page (e.g., `/button`), and the browser sends a request to the server. The server sends back a complete HTML document with all the content already present, including inline and external CSS references. JavaScript, if any, is directly linked or embedded in `<script>` tags within the HTML file. The browser parses the HTML, downloads and applies the external CSS, and renders the content. Once the JavaScript is downloaded, any event handlers (like `onclick="handleClick()"`) are immediately attached to elements, making the page interactive as soon as the JavaScript is fully executed.

### CSR vs Plain HTML/CSS/JS

- **CSR:** Server sends `<div id="root"></div>`. Browser downloads JS, then creates `<button>Click Me</button>`.
- **Plain HTML:** Server sends `<button style="background-color:blue;">Click Me</button>`, and the browser shows it immediately.

CSR builds the page later; plain HTML shows it right away.

### SSR vs Plain HTML/CSS/JS

In SSR, content is generated on the server based on API calls, inline styles, and attached external CSS references. In plain HTML/CSS/JS, a static file is sent directly to the browser. In SSR, the content is processed by the server first, but when the final HTML is sent to the browser, it's no different from the HTML sent by a plain HTML/CSS/JS website. The final product is the same HTML.

### Which is Faster?

**Plain HTML/CSS/JS** generally has faster reloads since the browser gets the entire content upfront without needing to process or download additional JavaScript. SSR can also be fast, but CSR is usually slower because it waits for JavaScript to build the page.

### Key Differences

- **Plain HTML/CSS/JS:** Server sends everything upfront (HTML, CSS, JS), so the browser displays it immediately.
- **SSR (Server-Side Rendering):** Server sends pre-rendered HTML, and JavaScript is downloaded afterward to make it interactive (hydration phase).
- **CSR (Client-Side Rendering):** Server sends an empty HTML shell, and the browser builds everything dynamically after downloading JavaScript.

In both SSR and plain HTML, the HTML is sent to the browser and rendered. But in SSR, the content is **dynamic** (changes based on server-side logic), while in plain HTML, the content is **static** (always the same).

### Event Listeners in SSR, CSR, and Plain HTML/CSS/JS

In all three methods, attaching event listeners happens **after** the content is rendered by the browser:

- **SSR:** The HTML is pre-rendered, and then the browser downloads the JavaScript to attach event listeners.
- **CSR:** The browser first creates the elements from the JavaScript bundle, renders them, and then attaches the event listeners.
- **Plain HTML/CSS/JS:** The HTML and CSS are rendered first, and then JavaScript attaches the event listeners.

In all cases, interactivity (via event listeners) is added **after** the HTML and CSS content has been rendered.

### Summary of API Calling Execution

- **SSR:** Data fetching during render happens on the server. Submit handler API calls happen in the browser.
- **CSR:** All API calls (both on render and in submit handlers) happen in the browser.
- **Plain HTML/CSS/JS:** API calls (like in a submit handler) happen in the browser. Automatic data fetching on page render isn't possible unless you manually add JavaScript logic to trigger it (e.g., using `window.onload` or directly embedding a script).

---

## SSR Data Fetching in Next.js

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

The server automatically calls the API when rendering the component and injects the fetched data into the HTML before sending it to the browser.

**Step-by-step execution:**

1. When a user requests the `/products` page, the server starts processing the request.
2. The server runs `getServerSideProps` before rendering the component.
3. It fetches data from `https://api.example.com/products` using the `fetch` API.
4. The server waits for the response, then processes the data by calling `res.json()`.
5. The data from the API is returned as `props` and passed to the `Products` component.
6. The server uses the `products` data to render the HTML, iterating through each product and creating `<div>` elements.
7. The server sends the fully rendered HTML with the product list to the browser, where it is displayed.

The server always executes `getServerSideProps` first. While the `fetch` call is awaiting a response, the server does not move on to process the component code. Only when the full data is received and the function returns does the server proceed to process the component and render plain HTML using that data.

However, if an API call happens inside a submit handler (triggered by a user action like a button click), that API call will always execute in the browser, even if the component is a server-side component. This is because the event handler runs on the client side after the page has been rendered.

### Next.js 13 vs Next.js 14 Data Fetching

**In Next.js 13**, the function name had to be `getServerSideProps`. It automatically passed the `props` object, and the server automatically executed `getServerSideProps`.

**In Next.js 14**, the function name can be anything. You achieve the same result by using `await` directly inside the component without needing `props`. The server first goes to the component function, and from there, calls your data-fetching function.

In Next.js 14, since server components run on the server, you can call the API directly in the component function. However, for readability and modularity, it's better to separate the API call into its own function, even though placing it directly in the component would work. Keeping it modular makes the code cleaner and easier to maintain.

---

## Why SSR is Better for SEO than CSR

SSR sends fully rendered HTML to the browser, so search engines can easily access and index the content. In CSR, the content is built dynamically by JavaScript after the page loads — the browser first receives an empty shell like `<div id="root"></div>`, and the content is then built by JavaScript after that initial load. Some search engines might not wait for JavaScript to execute, or may struggle with indexing JavaScript-rendered content. This is why SSR is often considered better for SEO.

---

## Use Cases: Server-Side vs Client-Side Components

**Use server-side components:**
- When you need data fetching at render time (e.g., product pages with dynamic content).
- For SEO purposes (e.g., blog posts, landing pages).
- For large data sets that require filtering or sorting before rendering, allowing the server to handle heavy processing and reduce client load.

**Use client-side components:**
- For interactive elements (e.g., forms, buttons).
- When the UI changes based on user actions (e.g., filters, live search).
- For client-specific data (e.g., user preferences, real-time updates).

> Keep server-side for content, client-side for interactivity.

---

## "use client"

In Next.js, by default, every component is server-side, meaning it's rendered on the server. When you declare `"use client"` at the top of a file, it converts that component and any imported modules or child components into client-side components. Client-side components are needed when handling interactivity, state management, or browser-specific APIs.

However, even inside a client component, you can use Server Actions (like `submitForm`) to handle tasks such as secure data fetching or API interactions on the server. This allows you to reduce client bundle size and improve security by offloading sensitive operations to the server.

### Server Actions

To call a Server Action in a Client Component, create a new file and add the `"use server"` directive at the top. All exported functions within that file will be marked as Server Actions that can be reused in both Client and Server Components:

```js
'use server'

export async function create() {}
```

This can then be used directly or passed as a prop:

```jsx
<button onClick={create}>Create</button>
<ClientComponent createItemAction={create} />
```

Even when you import this function into a client component or pass it as a prop, the function marked with `"use server"` will always run on the server — not in the browser — ensuring that server-side logic like data fetching or secure operations stays on the server.

So, in a server-side component, event handlers generally run in the browser. However, if you pass a function from a file with `"use server"` at the top, that function (even when triggered by an event handler on the client) will **run on the server**, not in the browser. The browser sends the request to the server, and the function executes there.

If you rely entirely on SSR in Next.js, the whole page would need to reload for any update, even for small changes. To avoid this, it's better to use client-side rendering (CSR) with AJAX or API calls for specific updates after the initial SSR load, which allows dynamic updates without full-page reloads.

So Next.js combines SSR for the initial page load (which improves speed and SEO) and AJAX for dynamically updating specific parts of the page without reloading the whole site. This creates a balance of performance and interactivity.

Both Django and Express use SSR for full-page rendering but can integrate AJAX or JavaScript frameworks (e.g., React, Vue.js) for partial updates without reloading the whole page, but they require more setup.

---

## Building APIs with Next.js

If you rename the `api/` folder or move the API files outside `app/api/`, Next.js will not recognize them as API routes, and you'll likely encounter errors. The `app/api/` structure is required for Next.js to locate and handle your API routes correctly.

When the API route is hit, the server automatically calls the function (`GET`, `POST`, etc.) based on the request method and passes a `req` object containing request details.

- **`NextResponse`** — A Next.js utility to build responses in a structured way (e.g., JSON). Similar to Express's `res.json()`, `NextResponse.json()` formats and returns JSON data.
- **`req.headers`** — Should be wrapped in `new Headers()` to ensure consistent and convenient access across different environments, as it standardizes header manipulation.
- **`new URL(req.url)`** — The `URL` constructor takes a URL string and returns an instance with methods and properties to access and manipulate different parts of the URL, including search parameters.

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

## Middleware

Middleware allows you to run code before a request is completed. It will be invoked for every route in your project by default.

To include middleware only for specific routes, add this inside `middleware.js`:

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

Now middleware will execute only for the included paths, not for every path.