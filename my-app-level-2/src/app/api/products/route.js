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
  // console.log("cook2 ", cook2);

  return NextResponse.json({
    msg: "Hello NextJS API",
  });
}

export async function POST(req) {
  // console.log(req);

  // If JSON data is sent in the request body
  const res = await req.json();
  console.log("mydata ", res.name);

  // If the request body is sent in FormData format
  // const formData = await req.formData();
  // console.log("Form Data: ", formData.get("name"));
  return NextResponse.json(
    {
      msg: "Post request",
    },
    {
      status: 201,
    }
  );
}
