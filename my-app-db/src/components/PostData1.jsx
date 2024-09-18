"use client";
import { useState } from "react";

const PostData1 = () => {
  const [formData, setFormData] = useState({
    title: "",
    body: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const submitHanlder = async (e) => {
    e.preventDefault();
    const res = await fetch("http://localhost:3000/api/posts", {
      method: "POST",
      body: JSON.stringify(formData),
    });
    const data = await res.json();
    console.log(data);
  };
  return (
    <form onSubmit={submitHanlder}>
      <label htmlFor="title">Title</label>
      <input
        type="text"
        name="title"
        id="title"
        onChange={handleChange}
        value={formData.title}
        className="text-black p-2"
      />{" "}
      <br />
      <label htmlFor="body">Body</label>
      <input
        type="text"
        name="body"
        id="body"
        className="text-black p-2"
        onChange={handleChange}
        value={formData.body}
      />{" "}
      <br />
      <button type="submit">Submit</button>
    </form>
  );
};

export default PostData1;
