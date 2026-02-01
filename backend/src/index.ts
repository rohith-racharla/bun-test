import express from "express";
import { MongoClient } from "mongodb";

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL || "mongodb://mongo:27017";
const DB_NAME = "demo";

const client = new MongoClient(MONGO_URL);
await client.connect();
const db = client.db(DB_NAME);
const messages = db.collection("messages");

// Health check (important for K8s)
app.get("/health", (_, res) => {
  res.status(200).send("ok");
});

// Get all messages
app.get("/messages", async (_, res) => {
  const data = await messages.find().toArray();
  res.json(data);
});

// Create a message
app.post("/messages", async (req, res) => {
  const { text } = req.body;
  await messages.insertOne({ text, createdAt: new Date() });
  res.status(201).send("created");
});

app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`);
});
