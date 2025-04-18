import "./instrument.js"
import express from "express";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { isValidUsername, isValidPassword } from "./user.js";
import messageRouter from "./message.js";
import session from "express-session";
import cookieParser from "cookie-parser";
import { doubleCsrf } from "csrf-csrf";
import * as Sentry from "@sentry/node";

const port = process.env.PORT || 3000;
const app = express();
const prisma = new PrismaClient();

const { invalidCsrfTokenError, generateToken, validateRequest, doubleCsrfProtection } = doubleCsrf({
    getSecret: (req) => req.session.id,
    cookieName: "x-csrf-token",
    cookieOptions: {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production"
    },
});

function csrfErrorHandler(err, req, res, next) {
    if (err == invalidCsrfTokenError) {
        return res.status(403).json({ error: "invalid csrf token" });
    }
    next(err);
}

app.set("trust proxy", 1); // trust first proxy
app.use(session({
    secret: process.env.SESSION_KEY,
    name: "sessionId",
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

app.use(express.json({limit: "2mb"}));
app.use(cookieParser());
app.get("/csrf-token", (req, res) => {
    const csrfToken = generateToken(req, res, false, false);
    req.session.init = true;
    res.json({ csrfToken });
});
app.use(doubleCsrfProtection);
app.use(csrfErrorHandler);

/*app.use((req, res, next) => {
    let log = `Backend: ${req.method} ${req.path} ${res.statusCode}`;
    let detail = "";
    if (req.method === "POST" || req.method === "PATCH") {
        detail += `${JSON.stringify(req.body)}`;
        if (detail.length > 100) {
            detail = detail.substring(0, 100) + " (ignored)";
        }
    }
    else if (req.method === "GET") {
        detail += `${JSON.stringify(req.query)}`;
    }
    // console.log(log);
    Sentry.captureMessage(log, {
        level: "info",
        extra: {
            detail: detail
        }
    });
    next();
});*/

app.use(messageRouter);

const checkAuth = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: "未登入" });
    }
    next();
};

// app.get("/users", async (req, res) => {
//     try {
//         const users = await prisma.user.findMany({
//             select: {
//                 id: true,
//                 name: true
//             }
//         });
//         res.json(users);
//     } catch (error) {
//         console.error("Error fetching users:", error);
//         res.status(500).json({ error: "Failed to fetch users" });
//     }
// });

// 更新用戶個人資料
app.patch("/users/:id", checkAuth, async (req, res) => {
    try {
        const userId = parseInt(req.params.id);
        if (userId !== req.session.userId) {
            return res.status(403).json({ error: "無權修改此用戶資訊" });
        }

        const { displayName } = req.body;
        
        const updatedUser = await prisma.user.update({
            where: {
                id: userId
            },
            data: {
                displayName
            },
            select: {
                id: true,
                name: true,
                displayName: true,
                icon: true
            }
        });

        res.json(updatedUser);
    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).json({ error: "更新用戶資訊失敗" });
    }
});

app.post("/users", async (req, res) => {
    const { name, password } = req.body;
    if (!isValidUsername(name)) {
        return res.status(400).json({ error: "使用者名稱無效" });
    }
    if (!isValidPassword(password)) {
        return res.status(400).json({ error: "密碼無效" });
    }
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await prisma.user.create({
            data: {
                name,
                password: hashedPassword
            },
            select: {
                id: true,
                name: true
            }
        });
        res.json(newUser);
    } catch (error) {
        console.error("Error creating user:", error);
        res.status(500).json({ error: "建立使用者失敗" });
    }
});

app.post("/login", async (req, res) => {
    const { name, password } = req.body;
    if (!isValidUsername(name)) {
        return res.status(400).json({ error: "使用者名稱無效" });
    }
    if (!isValidPassword(password)) {
        return res.status(400).json({ error: "密碼無效" });
    }
    try {
        const user = await prisma.user.findUnique({
            where: {
                name: name
            }
        });
        
        if (!user) {
            return res.status(401).json({ error: "使用者名稱或密碼錯誤" });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: "使用者名稱或密碼錯誤" });
        }

        req.session.userId = user.id;
        req.session.username = user.name;

        prisma.user.update({
            where: {
                id: user.id
            },
            data: {
                lastLogin: new Date()
            }
        })
        .catch((error) => {
            console.error("Error updating last login:", error);
        });

        res.json({
            success: true,
            user: {
                id: user.id,
                name: user.name,
                displayName: user.displayName,
                icon: user.icon
            }
        });
    } catch (error) {
        console.error("Error during login:", error);
        res.status(500).json({ error: "登入失敗" });
    }
});

app.get("/me", checkAuth, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: {
                id: req.session.userId
            },
            select: {
                id: true,
                name: true,
                displayName: true,
                icon: true
            }
        });
        res.json(user);
    } catch (error) {
        console.error("Error fetching user:", error);
        res.status(500).json({ error: "獲取用戶資訊失敗" });
    }
});


app.get("/users/:id", checkAuth, async (req, res) => {
    try {
        const userId = parseInt(req.params.id);
        if (userId !== req.session.userId) {
            return res.status(403).json({ error: "permission denied" });
        }

        const user = await prisma.user.findUnique({
            where: {
                id: userId
            },
            select: {
                id: true,
                name: true,
                displayName: true,
                icon: true,
            }
        });

        if (!user) {
            return res.status(403).json({ error: "permission denied" });
        }

        res.json(user);
    } catch (error) {
        console.error("Error fetching user:", error);
        res.status(500).json({ error: "獲取用戶資訊失敗" });
    }
});

app.post("/logout", checkAuth, (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.status(500).json({ error: "登出失敗" });
        }
        res.clearCookie("sessionId", { path: "/" });
        res.clearCookie("x-csrf-token", { path: "/" });
        res.json({ success: true });
    });
});

app.post("/users/:id/avatar", checkAuth, async (req, res) => {
    try {
        const userId = parseInt(req.params.id);
        if (userId !== req.session.userId) {
            return res.status(403).json({ error: "permission denied" });
        }

        const { icon } = req.body;
        if (!icon) {
            return res.status(400).json({ error: "invalid icon" });
        }

        const base64Pattern = /^data:image\/[a-zA-Z]+;base64,/;
        if (!base64Pattern.test(icon)) {
            return res.status(400).json({ error: "invalid icon" });
        }

        const olddelhash = await prisma.user.findUnique({
            where: {
                id: userId
            },
            select: {
                delhash: true
            }
        });

        // upload to imgur
        fetch("https://api.imgur.com/3/image", {
            method: "POST",
            headers: {
                Authorization: `Client-ID ${process.env.IMGUR_CLIENT_ID}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                image: icon.split(",")[1], // remove the prefix
                type: "base64",
                title: "",
                description: "",
            }),
        })
        .then((response) => {
            if (!response.ok) {
                res.json({ error: "image upload error" });
                throw new Error("Imgur upload failed");
            }
            return response.json();
        })
        .then((data) => {
            const link = data.data.link;
            const delhash = data.data.deletehash;
            // console.log("Image uploaded to Imgur:", link);
            Sentry.captureMessage("Image uploaded to Imgur", {
                level: "info",
                extra: {
                    link: link,
                    delhash: delhash
                }
            });

            // upload successful, delete old image if exists
            if (olddelhash.delhash) {
                (async () => {
                    try {
                        const response = await fetch(`https://api.imgur.com/3/image/${olddelhash.delhash}`, {
                            method: "DELETE",
                            headers: {
                                Authorization: `Client-ID ${process.env.IMGUR_CLIENT_ID}`,
                            }
                        });
                        const data = await response.json();
                        console.log("Old image deleted:", data);
                    } catch (error) {
                        console.error("Error deleting old image:", error);
                    }
                })();
            }

            // save to the database
            prisma.user.update({
                where: {
                    id: req.session.userId
                },
                data: {
                    icon: link,
                    delhash: delhash
                },
                select: {
                    id: true,
                    name: true,
                    displayName: true,
                    icon: true,
                }
            })
            .then((user) => {
                res.json(user);
            })
            .catch((error) => {
                console.error("Error updating user avatar:", error);
                res.status(500).json({ error: "image upload error" });
            });
        })

    } catch (error) {
        console.error("Error updating user avatar:", error);
        res.status(500).json({ error: "image upload error" });
    }
});

Sentry.setupExpressErrorHandler(app);

// app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
export default app;