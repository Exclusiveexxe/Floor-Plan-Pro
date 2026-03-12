import { Router } from "express";
import { db } from "@workspace/db";
import { reservationsTable, tablesTable } from "@workspace/db/schema";
import { eq, count, avg, sql } from "drizzle-orm";

const router = Router();

router.get("/summary", async (_req, res) => {
  const allTables = await db.select().from(tablesTable);
  const allReservations = await db.select().from(reservationsTable);

  const today = new Date().toISOString().split("T")[0];
  const todayReservations = allReservations.filter(r => r.reservationDate === today);
  const activeReservations = allReservations.filter(r => r.status === "confirmed" || r.status === "pending");
  const freeTables = allTables.filter(t => t.status === "available").length;
  const occupiedTables = allTables.filter(t => t.status === "occupied" || t.status === "reserved").length;

  const totalGuests = allReservations.reduce((sum, r) => sum + r.guestCount, 0);
  const avgGuests = allReservations.length > 0 ? totalGuests / allReservations.length : 0;

  return res.json({
    totalReservations: allReservations.length,
    activeReservations: activeReservations.length,
    freeTables,
    occupiedTables,
    totalTables: allTables.length,
    averageGuestCount: Math.round(avgGuests * 10) / 10,
    todayReservations: todayReservations.length,
  });
});

router.get("/peak-hours", async (_req, res) => {
  const reservations = await db.select().from(reservationsTable);
  const hourCounts: Record<number, number> = {};
  for (let h = 11; h <= 22; h++) hourCounts[h] = 0;

  for (const r of reservations) {
    const hour = parseInt(r.reservationTime.split(":")[0]);
    if (hourCounts[hour] !== undefined) hourCounts[hour]++;
    else hourCounts[hour] = 1;
  }

  const result = Object.entries(hourCounts).map(([hour, count]) => ({
    hour: parseInt(hour),
    reservationCount: count,
  })).sort((a, b) => a.hour - b.hour);

  return res.json(result);
});

router.get("/popular-tables", async (_req, res) => {
  const reservations = await db.select().from(reservationsTable);
  const tables = await db.select().from(tablesTable);
  const tableMap = new Map(tables.map(t => [t.id, t]));

  const countMap: Record<number, number> = {};
  for (const r of reservations) {
    countMap[r.tableId] = (countMap[r.tableId] ?? 0) + 1;
  }

  const result = Object.entries(countMap).map(([tableId, count]) => {
    const table = tableMap.get(parseInt(tableId));
    return {
      tableId: table?.tableId ?? String(tableId),
      label: table?.label ?? String(tableId),
      reservationCount: count,
    };
  }).sort((a, b) => b.reservationCount - a.reservationCount);

  return res.json(result);
});

export default router;
