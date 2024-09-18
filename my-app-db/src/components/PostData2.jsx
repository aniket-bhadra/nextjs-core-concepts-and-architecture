import connectDB from "@/lib/connectDB";
import Post from "@/models/Post";

//how formData collected? no new FormData then how?

const create = async (formData) => {
  "use server";
  await connectDB();
  const result = await Post.create({
    title: formData.get("title"),
    body: formData.get("body"),
  });
  // console.log("result ", result);
};

const PostData2 = () => {
  return (
    <form action={create}>
      <label htmlFor="title">Title</label>
      <input
        type="text"
        name="title"
        id="title"
        className="text-black p-2"
      />{" "}
      <br />
      <br />
      <br />
      <label htmlFor="body">Body</label>
      <input
        type="text"
        name="body"
        id="body"
        className="text-black p-2"
      />{" "}
      <br />
      <br />
      <br />
      <button type="submit">Submit</button>
    </form>
  );
};

export default PostData2;
