import {
  boolean,
  customType,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer }>({ dataType: () => "bytea" });

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  weight: text("weight"),
  categoryId: integer("category_id").references(() => categories.id),
  description: text("description"),
  brand: text("brand"),
  imageUrl: text("image_url"),
  packaging: text("packaging"),
  // unidade de venda: caixa, fardo, pacote...
  unit: text("unit").notNull().default("unidade"),
  unitsPerPack: integer("units_per_pack"),
  minQty: integer("min_qty").notNull().default(1),
  reference: text("reference"),
  ean: text("ean"),
  priceCents: integer("price_cents"),
  // public | consult | clients
  pricePolicy: text("price_policy").notNull().default("consult"),
  available: boolean("available").notNull().default(true),
  featured: boolean("featured").notNull().default(false),
  isDemo: boolean("is_demo").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// Fotos enviadas pelo painel, já convertidas para WebP.
export const productImages = pgTable("product_images", {
  id: serial("id").primaryKey(),
  data: bytea("data").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const orderRequests = pgTable("order_requests", {
  id: serial("id").primaryKey(),
  buyerName: text("buyer_name").notNull(),
  businessName: text("business_name").notNull(),
  city: text("city").notNull(),
  contact: text("contact").notNull(),
  notes: text("notes"),
  items: jsonb("items").notNull(),
  totalCents: integer("total_cents"),
  message: text("message").notNull(),
  status: text("status").notNull().default("nova"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});
