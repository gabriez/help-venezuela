import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sql } from 'drizzle-orm';

/**
 * RNF-05: Expiración de solicitudes
 *
 * Marks help_requests older than 24 hours as expired.
 * Runs via cron job (Vercel Cron, cron-job.org, etc.) every hour.
 *
 * Protected by CRON_SECRET env var — pass as ?secret= or Authorization: Bearer header.
 */

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const secret =
    searchParams.get('secret') ??
    request.headers.get('authorization')?.replace('Bearer ', '');

  if (!secret || secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const result = await db.execute(
      sql`
        UPDATE help_requests
        SET expired = true
        WHERE expired = false
          AND timestamp < now() - interval '24 hours'
      `,
    );

    const count = result.length ?? 0;

    return NextResponse.json({
      ok: true,
      expired: count,
      message: count > 0
        ? `${count} requests expired`
        : 'No requests to expire',
    });
  } catch (error) {
    console.error('RNF-05 cron failed:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
