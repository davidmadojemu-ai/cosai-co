import { sql } from "drizzle-orm";
import { date, integer, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

export const waitlistSignups = pgTable("waitlist_signups", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull(),
  fullName: text("full_name").notNull().default(""),
  source: text("source").notNull().default("website"),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).notNull().defaultNow(),
});

export const contactMessages = pgTable("contact_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).notNull().defaultNow(),
});

export const scripts = pgTable("scripts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  topic: text("topic").notNull(),
  platform: text("platform").notNull(),
  contentFormat: text("content_format").notNull(),
  audience: text("audience").notNull(),
  duration: text("duration").notNull(),
  tone: text("tone").notNull(),
  language: text("language").notNull(),
  additionalInstructions: text("additional_instructions").notNull().default(""),
  titleSuggestions: jsonb("title_suggestions").$type<string[]>().notNull().default([]),
  hooks: jsonb("hooks").$type<string[]>().notNull().default([]),
  introduction: text("introduction").notNull().default(""),
  script: text("script").notNull(),
  conclusion: text("conclusion").notNull().default(""),
  callToAction: text("call_to_action").notNull().default(""),
  humanizedScript: text("humanized_script"),
  translations: jsonb("translations").$type<Record<string, string>>().notNull().default(sql`'{}'::jsonb`),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true }).notNull().defaultNow(),
});

export const scriptUsage = pgTable(
  "script_usage",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id").notNull(),
    usageMonth: date("usage_month", { mode: "string" }).notNull(),
    generations: integer("generations").notNull().default(0),
    updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("script_usage_user_month_key").on(table.userId, table.usageMonth)],
);
