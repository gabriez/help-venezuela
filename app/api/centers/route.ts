/**
 * POST   /api/centers — create a new center
 * PUT    /api/centers — update a center (resources, etc.)
 * DELETE /api/centers — delete a center by id (query: ?id=xxx)
 *
 * Rate-limited via proxy.ts. Returns 429 when exceeded.
 */

import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import type { ResourceItem } from "@/types/entity";

// ─── POST — Create ────────────────────────────────────────────────────

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const center = body as Record<string, unknown>;

    // Basic validation
    if (
      !center.id ||
      !center.type ||
      !center.name ||
      !center.lat ||
      !center.lng
    ) {
      return NextResponse.json(
        { error: "Missing required fields: id, type, name, lat, lng" },
        { status: 400 },
      );
    }

    const { error: dbError } = await supabase.from("centers").insert([
      {
        id: center.id as string,
        type: center.type as string,
        name: center.name as string,
        lat: center.lat as number,
        lng: center.lng as number,
        phone: (center.phone as string) ?? null,
        address: (center.address as string) ?? null,
        description: (center.description as string) ?? null,
        timestamp: (center.timestamp as string) ?? new Date().toISOString(),
        resources: (center.resources as ResourceItem[]) ?? null,
        injured_count: (center.injuredCount as number) ?? null,
        available_beds: (center.availableBeds as number) ?? null,
        person_name: (center.personName as string) ?? null,
        vehicle_model: (center.vehicleModel as string) ?? null,
        vehicle_type: (center.vehicleType as string) ?? null,
        action_type: (center.actionType as string) ?? null,
      },
    ]);

    if (dbError) {
      console.error("Supabase insert error:", dbError);
      return NextResponse.json(
        { error: "Failed to create center" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    console.error("POST /api/centers error:", err);
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }
}

// ─── PUT — Update ─────────────────────────────────────────────────────

export async function PUT(request: Request) {
  try {
    const body: Record<string, unknown> = await request.json();
    const { id, ...updates } = body;

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { error: "Missing required field: id" },
        { status: 400 },
      );
    }

    // Map EmergencyEntity fields → DB column names
    const dbUpdates: Record<string, unknown> = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.type !== undefined) dbUpdates.type = updates.type;
    if (updates.phone !== undefined) dbUpdates.phone = updates.phone;
    if (updates.address !== undefined) dbUpdates.address = updates.address;
    if (updates.description !== undefined)
      dbUpdates.description = updates.description;
    if (updates.lat !== undefined) dbUpdates.lat = updates.lat;
    if (updates.lng !== undefined) dbUpdates.lng = updates.lng;
    if (updates.resources !== undefined)
      dbUpdates.resources = updates.resources;
    if (updates.injuredCount !== undefined)
      dbUpdates.injured_count = updates.injuredCount;
    if (updates.availableBeds !== undefined)
      dbUpdates.available_beds = updates.availableBeds;
    if (updates.personName !== undefined)
      dbUpdates.person_name = updates.personName;
    if (updates.vehicleModel !== undefined)
      dbUpdates.vehicle_model = updates.vehicleModel;
    if (updates.vehicleType !== undefined)
      dbUpdates.vehicle_type = updates.vehicleType;
    if (updates.actionType !== undefined)
      dbUpdates.action_type = updates.actionType;

    const { error: dbError } = await supabase
      .from("centers")
      .update(dbUpdates)
      .eq("id", id);

    if (dbError) {
      console.error("Supabase update error:", dbError);
      return NextResponse.json(
        { error: "Failed to update center" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("PUT /api/centers error:", err);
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
      .from("centers")
      .delete()
      .eq("id", id);

    if (dbError) {
      console.error("Supabase delete error:", dbError);
      return NextResponse.json(
        { error: "Failed to delete center" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/centers error:", err);
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
