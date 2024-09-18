const { NextResponse } = require("next/server");

export const GET = async (req, context) => {
  console.log("context ", context.params.id);
  return NextResponse.json(
    {
      msg: "hello nextjs",
    },
    {
      status: 200,
    }
  );
};
