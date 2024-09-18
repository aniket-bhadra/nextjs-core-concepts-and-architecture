const GetData = async () => {
  const res = await fetch("http://localhost:3000/api/posts", {
    method: "GET",
    headers: {
      "Content-type": "application/json",
    },
  });
  const posts = await res.json();
  return posts;
};

const GetData1 = async () => {
  const allPosts = await GetData();
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      {allPosts.result.map((post) => (
        <div key={post._id}>
          <h1>{post.title}</h1>
          <p>{post.body}</p>
          <hr />
        </div>
      ))}
    </main>
  );
};

export default GetData1;
