import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, pgEnum, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const rolesEnum = pgEnum("user_role", ["ADMIN", "MANAGER", "CASHIER"]);

export const companies = pgTable("companies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  vertical: text("vertical").notNull(), // Retail, Restaurant, etc.
  licenseKey: varchar("license_key", { length: 20 }),
  licenseActive: boolean("license_active").default(false),
  onboardingCompleted: boolean("onboarding_completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const stores = pgTable("stores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: varchar("company_id").references(() => companies.id).notNull(),
  name: text("name").notNull(),
  address: text("address"),
  gstNumber: varchar("gst_number", { length: 15 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: varchar("company_id").references(() => companies.id),
  username: text("username").notNull().unique(),
  password: text("password"), // For Admin/Manager
  pin: varchar("pin", { length: 4 }), // For Staff/PIN login
  role: rolesEnum("role").default("CASHIER").notNull(),
  phone: varchar("phone", { length: 15 }),
  name: text("name"),
});

export const shifts = pgTable("shifts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: varchar("store_id").references(() => stores.id).notNull(),
  staffId: varchar("staff_id").references(() => users.id).notNull(),
  startTime: timestamp("start_time").defaultNow().notNull(),
  endTime: timestamp("end_time"),
  openingBalance: decimal("opening_balance", { precision: 12, scale: 2 }).notNull(),
  closingBalance: decimal("closing_balance", { precision: 12, scale: 2 }),
  status: text("status").default("OPEN").notNull(), // OPEN, CLOSED
});

export const insertCompanySchema = createInsertSchema(companies);
export const insertStoreSchema = createInsertSchema(stores);
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertShiftSchema = createInsertSchema(shifts);

export type Company = typeof companies.$inferSelect;
export type Store = typeof stores.$inferSelect;
export type User = typeof users.$inferSelect;
export type Shift = typeof shifts.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertCompany = z.infer<typeof insertCompanySchema>;
export type InsertStore = z.infer<typeof insertStoreSchema>;
export type InsertShift = z.infer<typeof insertShiftSchema>;
