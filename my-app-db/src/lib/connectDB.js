import mongoose from "mongoose";
import Post from "@/models/Post";

async function connectDB() {
  try {
    const connect = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("mongoDB connected");
  } catch (error) {
    console.log(error);
    process.exit();
  }
}

export default connectDB;
