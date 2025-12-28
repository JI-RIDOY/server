const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { MongoClient, ServerApiVersion } = require("mongodb");

const app = express();
const port = process.env.PORT || 5000;

// middleware
app.use(
  cors({
    origin: ["http://localhost:5173", "https://happy-new-year.web.app"],
    credentials: true,
  })
);
app.use(express.json());

// mongodb client
const client = new MongoClient(process.env.MONGO_URI, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function startServer() {
  try {
    await client.connect();
    console.log("MongoDB connected");

    const db = client.db("newyearDB");
    const usersCollection = db.collection("users");

    // root
    app.get("/", (req, res) => {
      res.send("Server is running");
    });

    // 🔥 SAVE / UPDATE USER AFTER GOOGLE LOGIN
    app.post("/users", async (req, res) => {
      try {
        const { name, email } = req.body;

        if (!email) {
          return res.status(400).send({ message: "Email is required" });
        }

        const filter = { email };
        const updateDoc = {
          $set: {
            name,
            email,
            loginAt: new Date(),
          },
          $setOnInsert: {
            isWished: false,
          },
        };

        const options = { upsert: true };
        const result = await usersCollection.updateOne(
          filter,
          updateDoc,
          options
        );

        res.send({ success: true, result });
      } catch (error) {
        console.error("User save error:", error);
        res.status(500).send({ message: "Internal server error" });
      }
    });

    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
  }
}

startServer();
