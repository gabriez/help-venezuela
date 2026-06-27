/**
 * POST /api/reports — create a new report
 *
 * Rate-limited via proxy.ts. Returns 429 when exceeded.
 */

import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const report = body as Record<string, unknown>;

    if (
      !report.id ||
      !report.targetType ||
      !report.targetId ||
      !report.targetName ||
      !report.reason
    ) {
      return NextResponse.json(
        {
          error:
            "Missing required fields: id, targetType, targetId, targetName, reason",
        },
        { status: 400 },
      );
    }

    const { error: dbError } = await supabase.from("reports").insert([
      {
        id: report.id as string,
        target_type: report.targetType as string,
        target_id: report.targetId as string,
        target_name: report.targetName as string,
        reason: report.reason as string,
        reported_at: (report.reportedAt as string) ?? new Date().toISOString(),
        status: (report.status as string) ?? "pending",
      },
    ]);

    if (dbError) {
      console.error("Supabase insert error:", dbError);
      return NextResponse.json(
        { error: "Failed to create report" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reports error:", err);
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }
}
