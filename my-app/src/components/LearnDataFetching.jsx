async function getData() {
  const response = await fetch("https://jsonplaceholder.typicode.com/posts");
  return response.json();
}

const LearnDataFetching = async () => {
  const data = await getData();
  return (
    <>
      {data.map((post, i) => (
        <div key={i}>
          <h1>{post.title}</h1>
          <p>{post.body}</p>
          <hr />
        </div>
      ))}
    </>
  );
};

export default LearnDataFetching;
