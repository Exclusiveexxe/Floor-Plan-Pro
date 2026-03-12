import { Router } from "express";
import { db } from "@workspace/db";
import { reservationsTable, tablesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/reservations", async (req, res) => {
  const format = req.query.format as string;
  if (!format || !["csv", "json"].includes(format)) {
    return res.status(400).json({ error: "bad_request", message: "format must be csv or json" });
  }

  const reservations = await db.select().from(reservationsTable).orderBy(reservationsTable.reservationDate);
  const tables = await db.select().from(tablesTable);
  const tableMap = new Map(tables.map(t => [t.id, t]));

  const enriched = reservations.map(r => ({
    id: r.id,
    tableId: r.tableId,
    tableLabel: tableMap.get(r.tableId)?.label ?? "",
    guestName: r.guestName,
    phone: r.phone,
    email: r.email,
    guestCount: r.guestCount,
    reservationDate: r.reservationDate,
    reservationTime: r.reservationTime,
    notes: r.notes ?? "",
    status: r.status,
    createdAt: r.createdAt.toISOString(),
  }));

  if (format === "json") {
    const data = JSON.stringify(enriched, null, 2);
    return res.json({ format: "json", data, filename: "reservations.json" });
  }

  if (format === "csv") {
    const headers = ["id", "tableLabel", "guestName", "phone", "email", "guestCount", "reservationDate", "reservationTime", "notes", "status", "createdAt"];
    const rows = enriched.map(r =>
      headers.map(h => {
        const val = (r as any)[h] ?? "";
        return `"${String(val).replace(/"/g, '""')}"`;
      }).join(",")
    );
    const data = [headers.join(","), ...rows].join("\n");
    return res.json({ format: "csv", data, filename: "reservations.csv" });
  }
});

export default router;
