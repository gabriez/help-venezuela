/**
 * POST   /api/requests  — create a new help request
 * DELETE /api/requests  — delete a help request by id (query: ?id=xxx)
 *
 * Rate-limited via proxy.ts. Returns 429 when exceeded.
 */

import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";

// ─── POST — Create ────────────────────────────────────────────────────

export async function POST(request: Request) {
  try {
    const body: Record<string, unknown> = await request.json();

    if (!body.id || !body.type || !body.name || !body.lat || !body.lng) {
      return NextResponse.json(
        { error: "Missing required fields: id, type, name, lat, lng" },
        { status: 400 },
      );
    }

    const { error: dbError } = await supabase.from("help_requests").insert([
      {
        id: body.id as string,
        type: body.type as string,
        name: body.name as string,
        lat: body.lat as number,
        lng: body.lng as number,
        description: (body.description as string) ?? "",
        timestamp: (body.timestamp as string) ?? new Date().toISOString(),
        expired: false,
      },
    ]);

    if (dbError) {
      console.error("Supabase insert error:", dbError);
      return NextResponse.json(
        { error: "Failed to create request" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    console.error("POST /api/requests error:", err);
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }
}

// ─── DELETE — Delete ─────────────────────────────────────────────────

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Missing query param: id" },
        { status: 400 },
      );
    }

    const { error: dbError } = await supabase
      .from("help_requests")
      .delete()
      .eq("id", id);

    if (dbError) {
      console.error("Supabase delete error:", dbError);
      return NextResponse.json(
        { error: "Failed to delete request" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/requests error:", err);
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
