import { cookies } from "next/headers";

const { NextResponse } = require("next/server");

export async function GET(req) {
  //Headers
  // console.log(new Headers(req.headers));

  //url Query Params
  // const { searchParams } = new URL(req.url);
  // console.log(searchParams.get("name"));
  // const searchParams = req.nextUrl.searchParams

  //Cookies
  const cook1 = req.cookies;
  const cook2 = cookies();
  console.log("cook2 ", cook2);

  return NextResponse.json({
    msg: "Hello NextJS API",
  });
}
