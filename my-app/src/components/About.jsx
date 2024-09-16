"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
// import { useRouter } from "next/router";

const About = () => {
  const id = 2;

  const router = useRouter();
  // console.log(router);
  const onchangeHandler = (e) => {
    if (e.target.value === "harry") {
      router.push("/admin/profile");
    }
  };
  return (
    <div>
      <Link href="/admin/dashboard">admin dashboard</Link>
      <br />
      <Link href={`/user/profile/${id}`}>Profile</Link>
      <br />
      <input type="text" onChange={onchangeHandler} />
    </div>
  );
};
export default About;
