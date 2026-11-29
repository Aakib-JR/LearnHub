import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function migrateMongoToAtlas() {
  let localConnection: mongoose.Connection | undefined;
  let atlasConnection: mongoose.Connection | undefined;

  try {
    const localUri = process.env.MONGODB_URI;
    const atlasUri = process.env.ATLAS_MONGODB_URI;

    if (!localUri || !atlasUri) {
      throw new Error("MongoDB connection URLs are missing.");
    }

    console.log("Connecting to Local MongoDB...");

    localConnection = await mongoose
      .createConnection(localUri)
      .asPromise();

    console.log("Local MongoDB connected!");

    console.log("Connecting to MongoDB Atlas...");

    atlasConnection = await mongoose
      .createConnection(atlasUri)
      .asPromise();

    console.log("MongoDB Atlas connected!");

    const collectionName = "coursecontents";

    const localCollection =
      localConnection.collection(collectionName);

    const atlasCollection =
      atlasConnection.collection(collectionName);

    // Check Atlas is empty before copying.
    const atlasCount = await atlasCollection.countDocuments();

    if (atlasCount !== 0) {
      throw new Error(
        `Atlas collection is not empty (${atlasCount} documents). Migration stopped.`
      );
    }

    // Read all original documents from local MongoDB.
    const documents = await localCollection.find({}).toArray();

    if (documents.length === 0) {
      throw new Error("No local Course Content documents found.");
    }

    const totalLessons = documents.reduce(
      (total, course) =>
        total +
        (Array.isArray(course.lessons) ? course.lessons.length : 0),
      0
    );

    console.log("Local documents:", documents.length);
    console.log("Local lessons:", totalLessons);

    console.log("Starting MongoDB migration...");

    // Copy original documents without changing their IDs.
    const result = await atlasCollection.insertMany(documents);

    console.log("Migration completed successfully!");
    console.log("Documents copied:", result.insertedCount);

    // Verify Atlas data.
    const migratedDocuments =
      await atlasCollection.find({}).toArray();

    const migratedLessons = migratedDocuments.reduce(
      (total, course) =>
        total +
        (Array.isArray(course.lessons) ? course.lessons.length : 0),
      0
    );

    console.log("Atlas documents:", migratedDocuments.length);
    console.log("Atlas lessons:", migratedLessons);

    if (
      migratedDocuments.length !== documents.length ||
      migratedLessons !== totalLessons
    ) {
      throw new Error("Migration verification failed.");
    }

    console.log("Data verification successful!");
  } catch (error) {
    console.error("MongoDB migration failed:", error);
    process.exitCode = 1;
  } finally {
    await localConnection?.close();
    await atlasConnection?.close();
  }
}

migrateMongoToAtlas();