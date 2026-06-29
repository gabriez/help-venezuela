import { sql } from "drizzle-orm";
import {
  check,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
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
    personName: text("person_name"),
    vehicleModel: text("vehicle_model"),
    vehicleType: text("vehicle_type"),
    actionType: text("action_type"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    typeCheck: check(
      "centers_type_check",
      sql`${table.type} in ('shelter','hospital','acopio','vehicle','personnel')`,
    ),
    typeIdx: index("centers_type_idx").on(table.type),
  }),
);
