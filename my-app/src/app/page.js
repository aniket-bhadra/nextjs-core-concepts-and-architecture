import Image from "next/image";
import Home2 from "./page2";
import Home3 from "./page3/page";
import Home4 from "../../page4/page";

export default function Home() {
  return (
    <div>
      <h1>hello from page.js</h1>
      <Home2 />
      <Home3 />
      <Home4 />
    </div>
  );
}
