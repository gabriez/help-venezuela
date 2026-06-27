import {
  pgTable,
  uuid,
  text,
  doublePrecision,
  jsonb,
  integer,
  timestamp,
  index,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import type { ResourceItem } from "@/types/entity";

export const centers = pgTable(
  "centers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    type: text("type").notNull(),
    name: text("name").notNull(),
    lat: doublePrecision("lat").notNull(),
    lng: doublePrecision("lng").notNull(),
    phone: text("phone"),
    address: text("address"),
    description: text("description"),
    timestamp: timestamp("timestamp", { withTimezone: true })
      .notNull()
      .defaultNow(),
    resources: jsonb("resources").$type<ResourceItem[]>(),
    injuredCount: integer("injured_count"),
    availableBeds: integer("available_beds"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    typeCheck: check(
      "centers_type_check",
      sql`${table.type} in ('shelter','hospital','acopio')`,
    ),
    typeIdx: index("centers_type_idx").on(table.type),
  }),
);
