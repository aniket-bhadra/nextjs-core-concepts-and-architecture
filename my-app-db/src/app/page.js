import GetData1 from "@/components/GetData1";
import GetData2 from "@/components/GetData2";
import PostData1 from "@/components/PostData1";
import PostData2 from "@/components/PostData2";
import Link from "next/link";

export const metadata = {
  title: "blog posts",
};

export default function Home() {
  return (
    <>
      {/* <GetData1 />
      <PostData1 /> */}
      <GetData2 />
      <PostData2 />
      <Link href="/products/">page 2</Link>
    </>
  );
}
