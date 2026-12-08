/**
 * Download responses for the admin console's CSV exports.
 */
import type { Response } from 'express';
import { db, type Tx } from '../db';
import { csvDocument, csvRow } from './csv';
import { logger } from './logger';

// Rows fetched per query. Small enough that no page can come near the statement timeout.
const EXPORT_PAGE_SIZE = 500;

function setCsvHeaders(res: Response, name: string, total: number): void {
  const stamp = new Date().toISOString().slice(0, 10);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="kinkane-${name}-${stamp}.csv"`);
  res.setHeader('X-Total-Rows', String(total));
}

/** A small export built in one go (a list we know is at most a few hundred rows). */
export function sendCsv(res: Response, name: string, header: string[], rows: unknown[][]): void {
  setCsvHeaders(res, name, rows.length);
  res.status(200).send(csvDocument(header, rows));
}

/** Writes a chunk, waiting while the client is slow. False when the client has gone. */
async function writeChunk(res: Response, chunk: string): Promise<boolean> {
  if (res.destroyed) return false;
  if (!res.write(chunk)) {
    await new Promise<void>((resolve) => {
      const done = () => {
        res.off('drain', done);
        res.off('close', done);
        resolve();
      };
      res.on('drain', done);
      res.on('close', done);
    });
  }
  return !res.destroyed;
}

/**
 * Streams a whole export, every row, a page at a time.
 *
 * No cap: each query reads one page of rows, so the size of the list only
 * changes how many pages there are, never how long one query takes or how much
 * is held in memory.
 *
 * Every page reads from one read-only, repeatable-read snapshot. Paging by
 * offset over a live table would otherwise shift under a new order or signup
 * and repeat or skip a row; inside the snapshot the list cannot move.
 *
 * Once the first byte is sent the status is 200 and cannot become an error
 * page. A failure after that cuts the connection instead, so the browser
 * reports a failed download rather than saving a partial file as if complete.
 */
export async function streamCsv(
  res: Response,
  name: string,
  header: string[],
  page: (tx: Tx, limit: number, offset: number) => Promise<{ total: number; rows: unknown[][] }>,
  pageSize = EXPORT_PAGE_SIZE,
): Promise<void> {
  try {
    await db.transaction(
      async (tx) => {
        for (let offset = 0; ; offset += pageSize) {
          const { total, rows } = await page(tx, pageSize, offset);
          if (offset === 0) {
            setCsvHeaders(res, name, total);
            res.status(200);
            if (!(await writeChunk(res, csvDocument(header, [])))) return;
          }
          if (rows.length && !(await writeChunk(res, rows.map(csvRow).join('')))) return;
          if (rows.length < pageSize) break;
        }
      },
      { isolationLevel: 'repeatable read', accessMode: 'read only' },
    );
  } catch (err) {
    if (!res.headersSent) throw err;
    logger.error('Admin CSV export failed mid-stream', { export: name, error: err instanceof Error ? err.message : String(err) });
    res.destroy(err instanceof Error ? err : undefined);
    return;
  }
  res.end();
}
