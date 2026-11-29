import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function checkAtlasMongo() {
  try {
    const uri = process.env.ATLAS_MONGODB_URI;

    if (!uri) {
      throw new Error("ATLAS_MONGODB_URI is missing.");
    }

    await mongoose.connect(uri);

    console.log("MongoDB Atlas connected!");

    const collection = mongoose.connection.collection("coursecontents");

    const documents = await collection.find({}).toArray();

    console.log("Atlas Course Content:", documents.length);

    let totalLessons = 0;

    for (const course of documents) {
      const lessons = Array.isArray(course.lessons)
        ? course.lessons.length
        : 0;

      totalLessons += lessons;

      console.log(`Course ID: ${course.courseId} | Lessons: ${lessons}`);
    }

    console.log("Atlas Total Lessons:", totalLessons);
  } catch (error) {
    console.error("Atlas MongoDB check failed:", error);
  } finally {
    await mongoose.disconnect();
  }
}

checkAtlasMongo();