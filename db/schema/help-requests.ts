import {
  pgTable,
  uuid,
  text,
  doublePrecision,
  boolean,
  timestamp,
  index,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const helpRequests = pgTable(
  "help_requests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    type: text("type").notNull(),
    name: text("name").notNull(),
    phone: text("phone"),
    lat: doublePrecision("lat").notNull(),
    lng: doublePrecision("lng").notNull(),
    description: text("description").notNull(),
    timestamp: timestamp("timestamp", { withTimezone: true })
      .notNull()
      .defaultNow(),
    expired: boolean("expired").notNull().default(false),
  },
  (table) => ({
    typeCheck: check(
      "help_requests_type_check",
      sql`${table.type} in ('rescue','food','water','meds')`,
    ),
    typeIdx: index("help_requests_type_idx").on(table.type),
    expiredIdx: index("help_requests_expired_idx").on(table.expired),
  }),
);
