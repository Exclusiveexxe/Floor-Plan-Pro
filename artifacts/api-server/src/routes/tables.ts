import { Router } from "express";
import { db } from "@workspace/db";
import { tablesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

function tableToResponse(t: typeof tablesTable.$inferSelect) {
  return {
    id: t.id,
    tableId: t.tableId,
    label: t.label,
    type: t.type,
    capacity: t.capacity,
    status: t.status,
    posX: t.posX,
    posY: t.posY,
    pos3dX: t.pos3dX,
    pos3dY: t.pos3dY,
    pos3dZ: t.pos3dZ,
    createdAt: t.createdAt.toISOString(),
  };
}

router.get("/", async (_req, res) => {
  const tables = await db.select().from(tablesTable).orderBy(tablesTable.id);
  return res.json(tables.map(tableToResponse));
});

router.post("/", async (req, res) => {
  const { tableId, label, type, capacity, posX, posY, pos3dX, pos3dY, pos3dZ } = req.body;
  const [table] = await db.insert(tablesTable).values({
    tableId, label, type, capacity,
    posX: posX ?? 0, posY: posY ?? 0,
    pos3dX: pos3dX ?? 0, pos3dY: pos3dY ?? 0, pos3dZ: pos3dZ ?? 0,
    status: "available",
  }).returning();
  return res.status(201).json(tableToResponse(table));
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: "bad_request", message: "Invalid table ID" });
  const tables = await db.select().from(tablesTable).where(eq(tablesTable.id, id)).limit(1);
  if (!tables[0]) return res.status(404).json({ error: "not_found", message: "Table not found" });
  return res.json(tableToResponse(tables[0]));
});

router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: "bad_request", message: "Invalid table ID" });
  const { status } = req.body;
  const [updated] = await db.update(tablesTable).set({ status }).where(eq(tablesTable.id, id)).returning();
  if (!updated) return res.status(404).json({ error: "not_found", message: "Table not found" });
  
  // Broadcast via WebSocket
  const { broadcast } = await import("../websocket.js");
  broadcast({ type: "TABLE_STATUS_CHANGED", tableId: updated.tableId, status: updated.status });
  
  return res.json(tableToResponse(updated));
});

router.get("/:id/qr", async (req, res) => {
  const id = parseInt(req.params.id);
  const tables = await db.select().from(tablesTable).where(eq(tablesTable.id, id)).limit(1);
  if (!tables[0]) return res.status(404).json({ error: "not_found", message: "Table not found" });
  const table = tables[0];
  const bookingUrl = `/booking?table=${table.tableId}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(bookingUrl)}`;
  return res.json({ tableId: table.tableId, qrUrl, bookingUrl });
});

export default router;
