import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

router.post("/", async (req, res) => {
  const { username, password, name, role } = req.body;
  if (!username || !password || !name) {
    return res.status(400).json({ error: "bad_request", message: "Name, username and password required" });
  }

  const existing = await db.select().from(usersTable).where(eq(usersTable.username, username)).limit(1);
  if (existing[0]) {
    return res.status(409).json({ error: "conflict", message: "Username already taken" });
  }

  const allowedRoles = ["admin", "manager", "staff"];
  const userRole = allowedRoles.includes(role) ? role : "staff";

  const [user] = await db.insert(usersTable).values({
    username, password, name, role: userRole,
  }).returning();

  const token = Buffer.from(`${user.id}:${user.username}:${user.role}`).toString("base64");
  return res.status(201).json({
    user: { id: user.id, username: user.username, name: user.name, role: user.role, createdAt: user.createdAt.toISOString() },
    token,
  });
});

export default router;
