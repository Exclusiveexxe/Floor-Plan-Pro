import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const tablesTable = pgTable("tables", {
  id: serial("id").primaryKey(),
  tableId: text("table_id").notNull().unique(),
  label: text("label").notNull(),
  type: text("type").notNull().default("table"),
  capacity: integer("capacity").notNull().default(4),
  status: text("status").notNull().default("available"),
  posX: real("pos_x").notNull().default(0),
  posY: real("pos_y").notNull().default(0),
  pos3dX: real("pos3d_x").notNull().default(0),
  pos3dY: real("pos3d_y").notNull().default(0),
  pos3dZ: real("pos3d_z").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTableSchema = createInsertSchema(tablesTable).omit({ id: true, createdAt: true });
export type InsertTable = z.infer<typeof insertTableSchema>;
export type TableRow = typeof tablesTable.$inferSelect;
