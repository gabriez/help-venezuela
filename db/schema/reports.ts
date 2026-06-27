import {
  pgTable,
  uuid,
  text,
  timestamp,
  index,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const reports = pgTable(
  "reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    targetType: text("target_type").notNull(),
    targetId: text("target_id").notNull(),
    targetName: text("target_name").notNull(),
    reason: text("reason").notNull(),
    reportedAt: timestamp("reported_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    status: text("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    targetTypeCheck: check(
      "reports_target_type_check",
      sql`${table.targetType} in ('center', 'request')`,
    ),
    statusCheck: check(
      "reports_status_check",
      sql`${table.status} in ('pending', 'resolved', 'dismissed')`,
    ),
    statusIdx: index("reports_status_idx").on(table.status),
  }),
);
