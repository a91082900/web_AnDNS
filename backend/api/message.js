import express from "express";
import { PrismaClient } from "@prisma/client";

const router = express.Router();
const prisma = new PrismaClient();

const checkAuth = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: "Please log in to perform this action" });
    }
    next();
};

// Get all messages
router.get("/messages", async (req, res) => {
    try {
        const messages = await prisma.message.findMany({
            where: {isDeleted: false},
            select: {
                id: true,
                content: true,
                createdAt: true,
                authorId: true,
                author: {
                    select: {
                        id: true,
                        name: true,
                        display_name: true,
                        icon: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });
        res.json(messages);
    } catch (error) {
        console.error("Error fetching messages:", error);
        res.status(500).json({ error: "Failed to fetch messages" });
    }
});

// Create a new message
router.post("/messages", checkAuth, async (req, res) => {
    const { content } = req.body;
    if (!content || content.trim().length === 0) {
        return res.status(400).json({ error: "Message content cannot be empty" });
    }

    try {
        const message = await prisma.message.create({
            data: {
                content,
                authorId: req.session.userId
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        display_name: true,
                        icon: true
                    }
                }
            }
        });
        res.json(message);
    } catch (error) {
        console.error("Error creating message:", error);
        res.status(500).json({ error: "Failed to create message" });
    }
});

// Delete a message
router.delete("/messages/:id", checkAuth, async (req, res) => {
    const messageId = parseInt(req.params.id);

    try {
        const message = await prisma.message.findUnique({
            where: { id: messageId }
        });

        if (!message) {
            return res.status(404).json({ error: "Message not found" });
        }

        if (message.authorId !== req.session.userId) {
            return res.status(403).json({ error: "You can only delete your own messages" });
        }

        // await prisma.message.delete({
        //     where: { id: messageId }
        // });
        await prisma.message.update({
            where: { id: messageId },
            data: { isDeleted: true }
        });

        res.json({ success: true });
    } catch (error) {
        console.error("Error deleting message:", error);
        res.status(500).json({ error: "Failed to delete message" });
    }
});

export default router;