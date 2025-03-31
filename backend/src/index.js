import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";

const port = process.env.PORT || 8000;
const app = express();
const prisma = new PrismaClient();

app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
    res.send("Hello World!");
});

app.get("/users", async (req, res) => {
    try {
        const users = await prisma.user.findMany();
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch users" });
    }
});

app.post("/users", async (req, res) => {
    const { name } = req.body;
    try {
        const newUser = await prisma.user.create({
            data: { name },
        });
        res.json(newUser);
    } catch (error) {
        res.status(500).json({ error: "Failed to create user" });
    }
});

app.listen(port, () => {
    console.log(`Example app listening at http://localhost:${port}`);
});