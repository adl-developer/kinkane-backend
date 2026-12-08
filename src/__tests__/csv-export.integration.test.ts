import { readFileSync } from 'fs';
import * as dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';

/**
 * The streamed admin CSV export, against a real Postgres: every row across
 * many pages, one snapshot for all of them, and a cut connection (not a
 * complete-looking file) when a page fails after the download has started.
 *
 * WHERE IT RUNS. TEST_DATABASE_URL, never DATABASE_URL — this suite creates and
 * drops a table. Skips itself when unset; refuses to run when it names the same
 * database as `.env`.
 */

const testUrl = process.env.TEST_DATABASE_URL;

function configuredUrl(): string | undefined {
  try {
    return dotenv.parse(readFileSync('.env')).DATABASE_URL;
  } catch {
    return undefined;
  }
}

function targetOf(url: string): string {
  try {
    const u = new URL(url);
    return `${u.host}${u.pathname}`;
  } catch {
    return url;
  }
}

if (testUrl) {
  const configured = configuredUrl();
  if (configured && targetOf(configured) === targetOf(testUrl)) {
    throw new Error(
      `TEST_DATABASE_URL points at the same database as .env (${targetOf(testUrl)}). ` +
        'These tests drop a table — point them at a scratch database.',
    );
  }
  process.env.DATABASE_URL = testUrl;
}

const describeIfDb = testUrl ? describe : describe.skip;
const TABLE = 'csv_export_stream_test';

describeIfDb('streamed admin CSV exports', () => {
  let db: typeof import('../db').db;
  let sql: typeof import('drizzle-orm').sql;
  let server: Server;
  let base: string;

  beforeAll(async () => {
    ({ sql } = await import('drizzle-orm'));
    ({ db } = await import('../db'));
    const { streamCsv } = await import('../lib/csv-export');

    await db.execute(sql.raw(`DROP TABLE IF EXISTS ${TABLE}`));
    await db.execute(sql.raw(`CREATE TABLE ${TABLE} (id serial PRIMARY KEY, label text NOT NULL)`));
    await db.execute(sql.raw(`INSERT INTO ${TABLE} (label) SELECT 'row ' || n FROM generate_series(1, 7) n`));

    const app = express();
    // Newest first, like the real lists, so a row added mid-export would shift
    // every later page by one if the pages did not share a snapshot.
    app.get('/export', (req: Request, res: Response, next: NextFunction) => {
      const failAt = req.query.failAt === undefined ? null : Number(req.query.failAt);
      const insertAfterFirst = req.query.insert === 'true';
      streamCsv(
        res,
        'test',
        ['Id', 'Label'],
        async (tx, limit, offset) => {
          if (failAt !== null && offset >= failAt) throw new Error('page failed');
          const rows = await tx.execute<{ id: number; label: string }>(
            sql.raw(`SELECT id, label FROM ${TABLE} ORDER BY id DESC LIMIT ${limit} OFFSET ${offset}`),
          );
          const [{ n }] = await tx.execute<{ n: number }>(sql.raw(`SELECT count(*)::int AS n FROM ${TABLE}`));
          // Outside the export's transaction, as a new order would be.
          if (insertAfterFirst && offset === 0) await db.execute(sql.raw(`INSERT INTO ${TABLE} (label) VALUES ('late')`));
          return { total: n, rows: [...rows].map((r) => [r.id, r.label]) };
        },
        2,
      ).catch(next);
    });
    app.use((_err: unknown, _req: Request, res: Response, _next: NextFunction) => {
      res.status(500).json({ error: 'failed' });
    });
    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    await new Promise((resolve) => server?.close(resolve));
    if (db) await db.execute(sql.raw(`DROP TABLE IF EXISTS ${TABLE}`));
  });

  function lines(text: string): string[] {
    return text.replace(/^﻿/, '').trim().split('\r\n');
  }

  it('sends every row across pages, with no cap', async () => {
    const res = await fetch(`${base}/export`);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/csv');
    expect(res.headers.get('content-disposition')).toMatch(/kinkane-test-\d{4}-\d{2}-\d{2}\.csv/);
    const body = lines(await res.text());
    expect(body[0]).toBe('Id,Label');
    expect(body.slice(1).map((l) => l.split(',')[1])).toEqual([7, 6, 5, 4, 3, 2, 1].map((n) => `row ${n}`));
    expect(Number(res.headers.get('x-total-rows'))).toBe(body.length - 1);
  });

  it('reads every page from one snapshot, so a row added mid-export neither shifts nor repeats a row', async () => {
    const [{ before }] = await db.execute<{ before: number }>(sql.raw(`SELECT count(*)::int AS before FROM ${TABLE}`));
    const res = await fetch(`${base}/export?insert=true`);
    const ids = lines(await res.text()).slice(1).map((l) => l.split(',')[0]);
    expect(ids).toHaveLength(before);
    expect(new Set(ids).size).toBe(ids.length);
    expect(Number(res.headers.get('x-total-rows'))).toBe(before);
  });

  it('answers 500 when the first page fails', async () => {
    const res = await fetch(`${base}/export?failAt=0`);
    expect(res.status).toBe(500);
  });

  it('cuts the connection when a later page fails, rather than ending a partial file cleanly', async () => {
    const res = await fetch(`${base}/export?failAt=2`);
    expect(res.status).toBe(200);
    await expect(res.text()).rejects.toThrow();
  });
});
