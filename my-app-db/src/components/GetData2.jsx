import connectDB from "@/lib/connectDB";
import Post from "@/models/Post";


//normal way--create api route-inside requst method (GET,POST) call DB, fetched data and retunrs it, inside the compoent function file create a funciton which will call the api with fetch/axios, get the data, server will populated the html from that, that html goes to browser.

//another way--no api, directly call the DB from the component itself (since it is server-side-component, all the code will exucted in server,then pupulated the html from the data, that data only that data goes to browser, so here no need of extra layer of api)


const GetData2 = async () => {
  await connectDB();
  const allPosts = await Post.find({});
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      {allPosts.map((post) => (
        <div key={post._id}>
          <h1 className="text-red-700">{post.title}</h1>
          <p>{post.body}</p>
          <hr />
        </div>
      ))}
    </main>
  );
};

export default GetData2;
