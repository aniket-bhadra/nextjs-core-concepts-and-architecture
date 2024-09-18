import { NextResponse } from "next/server";

export function middleware(request) {
  console.log(request.url);
  console.log("middleware running!!!");
  //   return NextResponse.redirect(new URL("/home", request.url));
}

export const config = {
  matcher: "/products/",
};
