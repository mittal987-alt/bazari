
import mongoose from "mongoose";
import dns from "node:dns";

// Fix Node.js MongoDB SRV DNS resolution
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/bazzari";

declare global {
  var mongooseCache: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  } | undefined;
}

let cached = global.mongooseCache;

if (!cached) {
  cached = global.mongooseCache = {
    conn: null,
    promise: null,
  };
}

export async function connectDB(): Promise<typeof mongoose> {
  if (cached!.conn && mongoose.connection.readyState === 1) {
    return cached!.conn;
  }

  if (!cached!.promise) {
    const opts: mongoose.ConnectOptions = {
      dbName: "bazzari",
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    };

    cached!.promise = mongoose.connect(MONGO_URI, opts);
  }

  try {
    cached!.conn = await cached!.promise;
  } catch (error) {
    cached!.promise = null;
    console.error("MongoDB connection failed:", error);
    throw error;
  }

  return cached!.conn;
}

export function isDbConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
