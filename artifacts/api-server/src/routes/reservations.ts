import { Router } from "express";
import { db } from "@workspace/db";
import { reservationsTable, tablesTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router = Router();

async function reservationToResponse(r: typeof reservationsTable.$inferSelect) {
  const tables = await db.select().from(tablesTable).where(eq(tablesTable.id, r.tableId)).limit(1);
  const table = tables[0];
  return {
    id: r.id,
    tableId: r.tableId,
    tableLabel: table?.label ?? "",
    guestName: r.guestName,
    phone: r.phone,
    email: r.email,
    guestCount: r.guestCount,
    reservationDate: r.reservationDate,
    reservationTime: r.reservationTime,
    notes: r.notes ?? "",
    status: r.status,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/", async (req, res) => {
  const { date, tableId, status } = req.query;
  let conditions: any[] = [];
  if (date) conditions.push(eq(reservationsTable.reservationDate, date as string));
  if (tableId) conditions.push(eq(reservationsTable.tableId, parseInt(tableId as string)));
  if (status) conditions.push(eq(reservationsTable.status, status as string));

  const reservations = conditions.length > 0
    ? await db.select().from(reservationsTable).where(and(...conditions)).orderBy(reservationsTable.reservationDate, reservationsTable.reservationTime)
    : await db.select().from(reservationsTable).orderBy(reservationsTable.reservationDate, reservationsTable.reservationTime);

  const result = await Promise.all(reservations.map(reservationToResponse));
  return res.json(result);
});

router.post("/", async (req, res) => {
  const { tableId, guestName, phone, email, guestCount, reservationDate, reservationTime, notes } = req.body;
  const [reservation] = await db.insert(reservationsTable).values({
    tableId, guestName, phone, email, guestCount,
    reservationDate, reservationTime,
    notes: notes ?? "",
    status: "confirmed",
  }).returning();

  // Mark table as reserved
  await db.update(tablesTable).set({ status: "reserved" }).where(eq(tablesTable.id, tableId));

  const { broadcast } = await import("../websocket.js");
  broadcast({ type: "RESERVATION_CREATED", reservationId: reservation.id, tableId });

  return res.status(201).json(await reservationToResponse(reservation));
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const reservations = await db.select().from(reservationsTable).where(eq(reservationsTable.id, id)).limit(1);
  if (!reservations[0]) return res.status(404).json({ error: "not_found", message: "Reservation not found" });
  return res.json(await reservationToResponse(reservations[0]));
});

router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const updates: Partial<typeof reservationsTable.$inferInsert> = {};
  if (req.body.guestName !== undefined) updates.guestName = req.body.guestName;
  if (req.body.phone !== undefined) updates.phone = req.body.phone;
  if (req.body.email !== undefined) updates.email = req.body.email;
  if (req.body.guestCount !== undefined) updates.guestCount = req.body.guestCount;
  if (req.body.reservationDate !== undefined) updates.reservationDate = req.body.reservationDate;
  if (req.body.reservationTime !== undefined) updates.reservationTime = req.body.reservationTime;
  if (req.body.notes !== undefined) updates.notes = req.body.notes;
  if (req.body.status !== undefined) updates.status = req.body.status;

  const [updated] = await db.update(reservationsTable).set(updates).where(eq(reservationsTable.id, id)).returning();
  if (!updated) return res.status(404).json({ error: "not_found", message: "Reservation not found" });

  const { broadcast } = await import("../websocket.js");
  broadcast({ type: "RESERVATION_UPDATED", reservationId: id });

  return res.json(await reservationToResponse(updated));
});

router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const reservations = await db.select().from(reservationsTable).where(eq(reservationsTable.id, id)).limit(1);
  if (!reservations[0]) return res.status(404).json({ error: "not_found", message: "Reservation not found" });
  
  await db.delete(reservationsTable).where(eq(reservationsTable.id, id));

  const { broadcast } = await import("../websocket.js");
  broadcast({ type: "RESERVATION_DELETED", reservationId: id });

  return res.json({ success: true, message: "Reservation deleted" });
});

export default router;
