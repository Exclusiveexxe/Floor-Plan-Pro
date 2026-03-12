import { Router } from "express";
import { db } from "@workspace/db";
import { menuCategoriesTable, menuItemsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/categories", async (_req, res) => {
  const categories = await db.select().from(menuCategoriesTable).orderBy(menuCategoriesTable.id);
  return res.json(categories.map(c => ({
    id: c.id, name: c.name, description: c.description, emoji: c.emoji,
  })));
});

router.get("/items", async (req, res) => {
  const { categoryId } = req.query;
  const items = categoryId
    ? await db.select().from(menuItemsTable).where(eq(menuItemsTable.categoryId, parseInt(categoryId as string)))
    : await db.select().from(menuItemsTable);
  return res.json(items.map(i => ({
    id: i.id, categoryId: i.categoryId, name: i.name, description: i.description,
    price: i.price, imageUrl: i.imageUrl, isAvailable: i.isAvailable,
    isPopular: i.isPopular, allergens: i.allergens, weight: i.weight,
  })));
});

router.get("/", async (_req, res) => {
  const categories = await db.select().from(menuCategoriesTable).orderBy(menuCategoriesTable.id);
  const items = await db.select().from(menuItemsTable);
  const result = categories.map(cat => ({
    id: cat.id, name: cat.name, description: cat.description, emoji: cat.emoji,
    items: items.filter(i => i.categoryId === cat.id).map(i => ({
      id: i.id, name: i.name, description: i.description, price: i.price,
      imageUrl: i.imageUrl, isAvailable: i.isAvailable, isPopular: i.isPopular,
      allergens: i.allergens, weight: i.weight,
    })),
  }));
  return res.json(result);
});

export default router;
