require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.CLIENT_ORIGIN
    ? process.env.CLIENT_ORIGIN.split(",").map((x) => x.trim())
    : true
}));
app.use(express.json());

const personSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, required: true, trim: true }
}, { timestamps: true });

personSchema.index({ email: 1 }, { unique: true });
const Person = mongoose.model("Person", personSchema);

app.get("/", (_req, res) => {
  res.json({ message: "Person Registration API is running" });
});

app.get("/api/people", async (_req, res) => {
  try {
    res.json(await Person.find().sort({ createdAt: -1 }));
  } catch {
    res.status(500).json({ message: "Could not fetch people" });
  }
});

app.post("/api/people", async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    if ([name, email, phone].some((v) => typeof v !== "string" || !v.trim())) {
      return res.status(400).json({ message: "Name, email and phone are required." });
    }
    const person = await Person.create({
      name: name.trim(), email: email.trim(), phone: phone.trim()
    });
    res.status(201).json(person);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This email is already registered." });
    }
    res.status(500).json({ message: "Could not register person" });
  }
});

app.delete("/api/people/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid person ID" });
    }
    const person = await Person.findByIdAndDelete(req.params.id);
    if (!person) return res.status(404).json({ message: "Person not found" });
    res.json({ message: "Person deleted successfully" });
  } catch {
    res.status(500).json({ message: "Could not delete person" });
  }
});

async function start() {
  if (!process.env.MONGODB_URI) {
    console.error("Missing MONGODB_URI environment variable.");
    process.exit(1);
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB Atlas");
    app.listen(PORT, "0.0.0.0", () => console.log(`API listening on ${PORT}`));
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}
start();
