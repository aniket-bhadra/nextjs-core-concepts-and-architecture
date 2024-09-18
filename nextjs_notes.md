### Why use Next.js over React?

Next.js offers more features than React alone.

- **Server-Side Rendering (SSR):** Next.js provides built-in SSR, improving SEO and initial page load times.
- **File-based Routing:** It simplifies routing by creating pages based on file structure, making project organization easier.
- **Built-in Features:** Next.js offers features like API routes, data fetching, and static site generation, streamlining development.

### breakdown of the Next.js files and folders:

- **.next** – Automatically created when you build or run Next.js, stores compiled output.
- **node_modules** – Contains all dependencies installed for your project.
- **public** – Holds files like images, audio, etc., which are accessible publicly.
- **globals.css** – Applies global CSS styles to all components and pages.
- **layout.js** – Wraps components/pages as children; define global layout,, SEO meta tags, and ensure only this file uses the root `<html>` and `<body>` tags.
- In Next.js, you only need to export your pages or components from their respective files. The `RootLayout` (layout.js) automatically wraps all these pages and components without you needing to manually import them. You define the layout once in `layout.js`, and Next.js handles everything behind the scenes. Just make sure each page has an export statement, and `RootLayout` will take care of including them. You don't need to manually import or wrap anything in `layout.js`—Next.js does that for you automatically.

In Next.js, if you define a layout.js, it wraps all the pages within that directory.
The way Next.js determines the hierarchy is based on folder structure. If you have a layout.js in the root of your app folder, it will wrap all your pages. You can also have layouts inside subdirectories, which will wrap only the pages within those directories.

- so, if you put `layout.js` inside the root of the `app` folder, it will wrap all the pages inside that directory..
- & deeply nested pages (like `app/new/new2/new3/new4/About.js`) will still be wrapped by the root `layout.js`.
- but `layout.js` only wraps pages inside the `app` directory, not components/pages outside of it.so page/compoent outside of that app direcorty will not be wrapped in layout.js.

so, just put the layout.js file inside app directory, and you'll see the layout applied across all the pages in the app folder.

but--

- **Pages inside app directory**: Each page (like `page.js`, `page2.js`, `page3.js`) is treated as a separate route or endpoint in Next.js. They are automatically wrapped by `layout.js`, but they are not displayed all at once. Each page corresponds to a different URL path (e.g., `/page2`, `/page3`), and you need to **navigate to that path** for it to be rendered.

- **Children concept**: The "children" concept means that the **current page** being rendered is passed as a child to the `layout.js`. Only one page at a time is rendered as the child, depending on the route.

### How it works:

1. **layout.js wraps the current page**: For example, when you navigate to `/`, `layout.js` wraps `page.js`. When you go to `/page2`, `layout.js` wraps `page2.js`.
2. **You don't need to import page.js in layout.js**: The current page (depending on the URL) is automatically wrapped as a child in `layout.js`.

### Your experiment explained:

- You created `page2.js` and `page3.js`. They won’t automatically display unless you navigate to `/page2` or `/page3`.

- Components created **outside the app directory** and imported into pages still work because they are manually included in the page files (like `page.js`). `layout.js` doesn’t affect this.

### Key takeaway:

- **layout.js wraps only the current page**, not all pages at once. To display a specific page, you must navigate to its route. Other components used in a page need to be manually imported into the page where you want to use them.

- **page.js** – Acts as the index or entry point for the homepage when visiting your domain.(it is going to open whenver someone hits your domain.)
- **jsconfig.json** – Helps configure absolute imports and module paths.
- **next.config.mjs** - this file is used to configure and customize the behavior of your Next.js app, such as settings for performance, environment variables, or custom webpack configurations.

### next.js routing

app/(courses)/Java/page.jsx --->route group---navigate-->localhost:3000/Java/

app/user/profile/[id]/page.jsx-->dynamic route--naviagate-->localhost:3000/user/profile/anything
that<anything> can be captured inside that page.jsx to render content dynamically

app/blog/[...posts]/page.jsx-->catch all route-->
localhost:3000/blog/after that whatever path i put here, that page.jsx will be rendered, but for that i need to put this at begining `localhost:3000/blog/`, unless 404 error will come, even `localhost:3000/blog` only this cause 404, so at the beginning `localhost:3000/blog/` put this then whatever you put like `localhost:3000/blog/user/fav/2020/main` that page.jsx will rendeed and whatever you put after `localhost:3000/blog/` that can be captured with params inside that page.jsx, inside an array.

ex-for this `http://localhost:3000/blog/detective-movies/best/2024` we get-
{ posts: [ 'detective-movies', 'best', '2024' ] }

app/blog/[[...posts]]/page.jsx-->catch all route optional--> everything same, just if i hit- `http://localhost:3000/blog` still that page.jsx will render, rest eveything same.

#### Parallel routes

- **Step 1:** Create folders for parallel routes, e.g., `@left` and `@right`, each containing `page.js(x)`.
- **Step 2:** In the parent folder (`sidebar`), add `layout.js`, there children refers to the root page.jsx of that folder & left,right refers to those pages.jsx (@left,@right folder's page.jsx)
- **Step 3:** can conditional rendering inside `layout.js` to display the routes based on conditions, like `{showLeft && <Left />}` and `{showRight && <Right />}`.

parallel routes let you display multiple routes simultaneously (e.g., left/right panels),
it helps create consistent layouts without manually managing imports. You define a layout once in layout.js and then focus on creating pages.

Manual import vs. parallel routes:
Parallel routes are cleaner and more scalable. Manual imports can make your code repetitive and harder to maintain.

Next.js implicitly uses a layout structure behind the scenes. If you add a layout.js, you take control; otherwise, it's handled by the root layout.

- By default, each folder's `page.jsx` is handled by the root layout. When you create a `layout.js` inside that folder, it takes control, and you can customize the layout for that folder's routes.and you can show whatever you want on those path.

- **Q2: If I create `layout.js` in `app/admin/`, can I control what is shown in both `app/admin/dashboard/page.jsx` and `app/admin/profile/page.jsx`?**

  - Yes, if you create `layout.js` inside the `admin` folder, it controls the layout for both `dashboard` and `profile` routes, and you can show whatever you want.

- **Q3: What does `{children}` in `layout.js` refer to?**

  - In `layout.js`, `{children}` refers to the content of the specific `page.jsx` being rendered in that route, such as `dashboard` or `profile`.

- **Q4: What is the difference between normal routing and parallel routes in terms of `{children}`?**

  - In normal routing, `{children}` refers to the current route's `page.jsx`, rendering only one route at a time.
  - In parallel routes (using `@folder`), you can render multiple routes simultaneously (e.g., left and right panels), in addition to the main route. & we making them more flexible by using conditional rendering.

  Parallel routes help when you need to display multiple sections at once, while normal routing only handles one route's page.jsx as {children}.

### server side components & SSR

The user navigates to a page (e.g., /button).
The browser sends a request to the server asking for the content.
The server (running Next.js) reads the Button.jsx code.
The server does the following:
Compiles the JSX into plain HTML: The server converts
`<button onClick={handleClick} style={{ backgroundColor: 'blue', color: 'white' }} > Click Me </button>` into plain HTML like `<button style="background-color:blue; color:white;" onclick="handleClick()">`.
any code **outside event handlers** (like `console.log()`) is executed by the **server** when rendering the component, in this step.

so,
The inline styles (blue background, white text) are added directly into the HTML.
& The server links to the external CSS file (buttonStyles.css), but does not apply the styles yet.

the server doesn’t send the function body yet. It just adds `onclick="handleClick()"` in the HTML, but the actual **JavaScript code** is downloaded by the **browser** after the HTML is rendered.

so, The server sends the pre-rendered HTML and a link to the external CSS file (buttonStyles.css) to the browser.

The external CSS file (buttonStyles.css) is loaded by the browser, styling the button further (if needed).

- Browser Displays Pre-rendered HTML/CSS Immediately
  The browser shows the page with the HTML and CSS immediately (no need to run JavaScript to see the layout or styling).
  The page is static at this point—no JavaScript is running yet (like the handleClick function or console.log()).
- Hydration Phase Begins
  Once the pre-rendered HTML is displayed, the browser downloads the JavaScript (this includes the handleClick function and any other JavaScript logic).
  During the hydration phase, the browser attaches the JavaScript functionality to the HTML.
  JavaScript becomes "active": The handleClick event listener is attached to the button element. Now, the button can trigger the handleClick function when clicked.

Now, the button is fully functional.

**so, Who attaches the event listener?**

- The **browser** attaches the **event listener**. After the HTML is displayed and the JavaScript is downloaded, the **browser executes** and attaches `handleClick` as the event listener, making the button interactive.

### Server Side Component (SSR)

User navigates to the page "/button", so the browser sends a request to the server. The server reads the corresponding component.jsx/page.jsx code and converts that code to plain HTML. In this phase, inline styles are attached as inline CSS directly to each element,The external CSS is linked to the HTML, and the event handler is added only as an attribute, like this: `<button style="background-color:blue; color:white;" onclick="handleClick()">`. and during this phase, any JavaScript code outside of an event handler function is executed on the server.

Now, the server sends this HTML, along with the external CSS reference, to the browser (but no JavaScript code is sent yet, so the function body of `handleClick` is not sent to the browser yet). The browser receives the HTML, renders each element, and while downloading the external CSS, applies it as needed. Once the content is rendered, the browser downloads the JavaScript and attaches the `handleClick` function as an event listener, making the button interactive.

The button is now functional, and the event handler will execute only when triggered by user interaction (e.g., a button click). No other JavaScript runs in the browser unless an event occurs because all the JavaScript outside of event handlers was already executed on the server. Now, JavaScript only executes in the browser in response to user actions like clicks, form submissions, or API calls triggered by events.
(so, Even in a server-side component, The server only handles rendering the initial content, while the browser manages all event-driven actions.)

### Client-Side Rendering (React/Vue Components):

User navigates to the page, and the browser sends a request for the React/Vue app. The server sends a mostly empty HTML file with a `div` (like `<div id="root"></div>`). No content is present in the HTML at this point. The browser receives this empty HTML and starts downloading the JavaScript bundle, which includes both the React/Vue library and the app's component logic. As the browser downloads and executes the JavaScript, it builds the DOM dynamically. means browser creates the elements like `button`, `h1`, `div`, and `main`, applying both inline and external CSS after the JavaScript is fully executed. This way browser builds the DOM and renders the content. During this process, any code outside of an event handler (e.g., `console.log`) is executed immediately by the browser. Once the DOM is fully rendered, the browser attaches the event handlers (like `onClick`) to the elements, making them interactive.

Now, the components are fully functional.

when a Next.js client-side component renders, it follows the same approach as React/Vue, means the initial HTML sent to the browser is mostly empty with a placeholder div (e.g., `<div id="__next"></div>`). then the browser downloads JavaScript bundle (which includes React and your component logic),
builds the DOM dynamically, and then attaches event listeners to make it interactive.

(

After the initial DOM is rendered (without JavaScript), the `useEffect` (React) or `onMounted` (Vue) callbacks are called. These callbacks might trigger a state update, which can modify the DOM. If a state update occurs, the component re-renders with the updated content. Once the final DOM is fully rendered (whether right away or after multiple re-renders due to state updates), only then does the browser attach event listeners, making the elements interactive.

)

with this--- streaming--[straming](https://nextjs.org/docs/app/building-your-application/routing/loading-ui-and-streaming#what-is-streaming)

### Plain HTML, CSS, and JavaScript:

User navigates to a page (e.g., "/button"), and the browser sends a request to the server. The server sends back a complete HTML document with all the content already there, including inline and external CSS references. JavaScript, if any, is directly linked or embedded in the `<script>` tags within the HTML file. The browser parses the HTML, downloads and applies the external CSS, and renders the content. Once the JavaScript is downloaded, any event handlers (like `onclick="handleClick()"`) are immediately attached to elements, making the page interactive as soon as the JavaScript is fully executed.

Now, the content is fully functional.

### CSR vs plain html,css,js

- CSR: Server sends `<div id="root"></div>`. Browser downloads JS, then creates `<button>Click Me</button>`.
- Plain HTML: Server sends `<button style="background-color:blue;">Click Me</button>`, and the browser shows it immediately.

CSR builds the page later, plain HTML shows it right away.

### SSR vs plain html,css,js

In SSR, content is generated on the server based on API calls, inline styles, and attaching external CSS references. In plain HTML/CSS/JS, a static file is sent directly to the browser. Yes, in SSR, the content is processed by the server first, but when the final HTML is sent to the browser, it’s no different from the HTML sent by a plain HTML/CSS/JS website. The final product is the same HTML.

### Which is Faster?

**Plain HTML/CSS/JS** generally has faster reloads since the browser gets the entire content upfront without needing to process or download additional JavaScript. SSR can also be fast, but CSR is usually slower because it waits for JavaScript to build the page.

### Key Differences:

- **Plain HTML/CSS/JS:** Server sends everything upfront (HTML, CSS, JS), so the browser displays it immediately.
- **SSR (Server-Side Rendering):** Server sends pre-rendered HTML, and JavaScript is downloaded afterward to make it interactive (hydration phase).
- **CSR (Client-Side Rendering):** Server sends an empty HTML shell, and the browser builds everything dynamically after downloading JavaScript.

#### Q3: Is attaching event listeners done similarly in SSR, CSR, and plain HTML/CSS/JS?

- **Answer:** Yes, in all three methods (SSR, CSR, and plain HTML/CSS/JS), attaching event listeners happens **after** the content is rendered by the browser:
  - **SSR:** The HTML is pre-rendered, and then the browser downloads the JavaScript to attach event listeners.
  - **CSR:** The browser first creates the elements from the JavaScript bundle, renders them, and then attaches the event listeners.
  - **Plain HTML/CSS/JS:** The HTML and CSS are rendered first, and then JavaScript attaches the event listeners.

In all cases, interactivity (via event listeners) is added **after** the HTML and CSS content has been rendered.

In both cases, the HTML is sent to the browser and rendered, but in **SSR**, the content is **dynamic** (changes based on server-side logic), while in **plain HTML**, the content is **static** (always the same).

### Summary of Execution in API calling:

- **SSR**: Data fetching during render happens on the server, while submit handler API calls happen in the browser.
- **CSR**: All API calls (both render and submit) happen in the browser.
- **Plain HTML/CSS/JS**: API calls (like in a submit handler) happen in the browser, automatic data fetching on page render isn’t possible unless you manually add JavaScript logic to trigger it.(e.g., using `window.onload` or directly embedding a script).

5. **Example of SSR Data Fetching in Next.js**:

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

   - The server automatically calls the API when rendering the component and injects the fetched data into the HTML before sending it to the browser.

6. **Server Receives Request**:

   - When a user requests the `/products` page, the server starts processing the request.

7. **Server Runs `getServerSideProps`**:

   - The server runs the `getServerSideProps` function before rendering the component.
   - It fetches data from `https://api.example.com/products` using the `fetch` API.

8. **Server Waits for API Response**:

   - The server waits for the response from the API, then processes the data by calling `res.json()`.

9. **Return Data as Props**:

   - The data from the API is returned as `props` and passed to the `Products` component.

10. **Server Renders Component with Fetched Data**:

    - The server uses the `products` data to render the HTML, iterating through each product and creating `<div>` elements.

11. **Server Sends Fully Rendered HTML**:

    - The server sends the fully rendered HTML with the product list to the browser, where it is displayed.

The server always executes `getServerSideProps`. Until the `getServerSideProps` function reaches the end of `}`, the server does not execute or read the component code. When the `fetch` API is awaiting inside `getServerSideProps`, the server pauses and does not process the component code. Only when the full data is received and the function returns does the server proceed to process the component and render the plain HTML using that data.

However, if an API call happens inside a submit handler (which is triggered by a user action like a button click), that API call will always execute in the browser, even if the component is a server-side component. This is because the event handler runs on the client-side after the page has been rendered.

The server always runs `getServerSideProps` first. While the `fetch` call is waiting for data, the server doesn't move on to the component code. Once the data is fully received, the server runs the component and turns it into plain HTML using that data.

in Next.js 14, the function name can be anything.
But in Next.js 13, the function name had to be getServerSideProps. `getServerSideProps` automatically passed the `props` object. the server automatically executed `getServerSideProps`.

In Next.js 14, you achieve the same by using `await` inside the component without needing `props`.
in Next.js 14, the server first goes to the component function, and from there, it calls `getData`.
In Next.js 14, since server components run on the server, you can call the API directly in the component function. However, for readability and modularity, it's better to separate the API call into its own function, even though placing it directly in the component would work. Keeping it modular makes the code cleaner and easier to maintain.

## Why SSR is Better for SEO than CSR?

SSR sends fully rendered HTML to the browser, so search engines can easily access and index the content. In CSR, the content is built dynamically by JavaScript after the page loads (when the browser receives the empty shell (like <div id="root"></div>.The content is then built dynamically by JavaScript after that initial load) from the server.), and some search engines might not wait for the JavaScript to execute or may struggle with indexing JavaScript-rendered content. This is why SSR is often considered better for SEO.

### usecases: Server side component vs Client side component

**Use Server-Side Components**:

- When you need **data fetching at render time** (e.g., product pages with dynamic content).
- For **SEO** purposes (e.g., blog posts, landing pages).
- Use server-side components in Next.js for large data sets that require filtering or sorting before rendering, allowing the server to handle heavy processing and lighten the client load.

**Use Client-Side Components**:

- For **interactive elements** (e.g., forms, buttons).
- When the **UI changes based on user actions** (e.g., filters, live search).
- For **client-specific data** (e.g., user preferences, real-time updates).

Keep server-side for content, client-side for interactivity.

### "use client"

In Next.js, by default, every component is server-side, meaning it's rendered on the server. When you declare "use client" at the top of a file, it converts that component and any imported modules or child components into client-side components. Client-side components are needed when handling interactivity, state management, or browser-specific APIs.

However, even inside a client component, you can use Server Actions (like submitForm) to handle tasks such as secure data fetching or API interactions on the server. This allows you to reduce client bundle size and improve security by offloading sensitive operations to the server.

To call a Server Action in a Client Component, create a new file and add the "use server" directive at the top of it. All exported functions within the file will be marked as Server Actions that can be reused in both Client and Server Components

'use server'

export async function create() {}

now this can be used directly or as a prop as well--
<button onClick={create}>Create</button>
<ClientComponent createItemAction={create} />

Even when you import this function into a client component or pass it as a prop, the function marked with "use server" will always run on the server, not in the client.not in the browser, ensuring that server-side logic like data fetching or secure operations stay on the server.

so, In a **server-side component**, event handlers generally run in the browser. However, if you pass a function from a file with `"use server"` at the top, that function (even when triggered by an event handler in the client) will **run on the server**, not in the browser. The browser sends the request to the server, and the function executes there.

if you rely entirely on SSR in Next.js, the whole page would need to reload for any update, even for small changes. To avoid this, it's better to use client-side rendering (CSR) with AJAX or API calls for specific updates after the initial SSR load, which allows dynamic updates without full-page reloads. in Next.js, client-side rendering (CSR) handles this dynamic updates through AJAX or API calls after the initial SSR load.
so Next.js combines SSR for the initial page load, which improves speed and SEO, and AJAX for dynamically updating specific parts of the page without reloading the whole site. This creates a balance of performance and interactivity.
Both Django and Express use SSR for full-page rendering but can integrate AJAX or JavaScript frameworks (e.g., React, Vue.js) for partial updates without reloading the whole page,but requires more setup

### building APIs with Next.js

if you rename the `api` folder or move the API files outside `app/api`, Next.js will not recognize them as API routes, and you'll likely encounter errors. The `app/api` structure is required for Next.js to locate and handle your API routes correctly.

when the API route is hit, the server automatically calls the function (GET, POST, etc.) based on the request method and passes a req object containing request details.

NextResponse: It's a Next.js utility to build responses in a structured way (e.g., JSON). Similar to Express's res.json(), NextResponse.json() formats and returns JSON data.

`req.headers` should be wrapped in `new Headers()` to ensure consistent and convenient access across different environments, as it standardizes header manipulation.

new URL(req.url);---- The `URL` constructor takes a URL string and returns an instance with methods and properties to access and manipulate different parts of the URL, including search parameters.

### meta data

in every page's at top, outside of the component funcition, i can put this --
export const metadata = {
title: "page 2",
description: "this is the page 2",
};

and can change that respective page's title and description

### middleware

Middleware allows you to run code before a request is completed.
Middleware will be invoked for every route in your project, so to exculde specific routes, put this inside middleware.js--

- match a single path
  export const config = {
  matcher: '/about/:path\*',
  }

- multiple paths
  export const config = {
  matcher: ['/about/:path*', '/dashboard/:path*'],
  }
- now middleware will exucte only for these included paths not for everypaths.
