import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";
import { isValidUsername } from "./user.js";

const port = process.env.PORT || 3000;
const app = express();
const prisma = new PrismaClient();

app.use(express.json());
app.use(cors());

// app.get("/", (req, res) => {
//     res.send("Hello World!");
// });

app.get("/users", async (req, res) => {
    try {
        const users = await prisma.user.findMany();
        res.json(users);
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ error: "Failed to fetch users" });
    }
});

app.post("/users", async (req, res) => {
    const { name } = req.body;
    if (!isValidUsername(name)) {
        return res.status(400).json({ error: "Invalid username" });
    }
    try {
        const newUser = await prisma.user.create({
            data: { name },
        });
        res.json(newUser);
    } catch (error) {
        res.status(500).json({ error: "Failed to create user" });
    }
});

// app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
export default app;