import { readFileSync } from 'fs';
import * as dotenv from 'dotenv';
import express from 'express';
import jwt from 'jsonwebtoken';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';

/**
 * The admin console's referral analytics and Travellers list, against a real
 * Postgres.
 *
 * Nearly everything here is SQL — correlated subqueries, an array containment
 * scan, a distinct over a row tuple — so a unit test with a mocked db would
 * prove nothing. The fixture is one small tree with each awkward case in it: a
 * grandchild in another country (network reach), an unverified signup
 * (pending), a voided referral (must not count or make anyone a Traveller), a
 * Traveller with nothing yet, and a user who never took part.
 *
 * WHERE IT RUNS. TEST_DATABASE_URL, never DATABASE_URL — this suite deletes
 * users. Skips itself when unset; refuses to run when it names the same
 * database as `.env`. Setup as in nielsen-budget.integration.test.ts.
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
        'These tests delete rows — point them at a scratch database.',
    );
  }
  process.env.DATABASE_URL = testUrl;
}

// The analytics service imports the Redis client for its public cache. The
// admin path never reads it, and a test should not need Redis running.
vi.mock('../lib/redis', () => ({ redis: { get: vi.fn(), set: vi.fn() } }));

let db: typeof import('../db').db;
let sql: typeof import('drizzle-orm').sql;
let service: typeof import('../services/admin/referrals.service').adminReferralsService;

const describeIfDb = testUrl ? describe : describe.skip;
const EMAIL_PREFIX = 'admin-referrals-test-';

type Totals = Awaited<ReturnType<typeof service.analytics>>['totals'];

describeIfDb('admin referral analytics and Travellers', () => {
  const ids: Record<string, number> = {};
  let before: Totals;

  async function cleanUp(): Promise<void> {
    // Cascades through codes, clicks, invites, referrals and points.
    await db.execute(sql`DELETE FROM users WHERE email LIKE ${EMAIL_PREFIX + '%'}`);
    await db.execute(sql`DELETE FROM admins WHERE email LIKE ${EMAIL_PREFIX + '%'}`);
  }

  async function user(key: string, name: string, country: string | null): Promise<number> {
    const rows = await db.execute<{ id: number }>(sql`
      INSERT INTO users (name, email, country_code)
      VALUES (${name}, ${`${EMAIL_PREFIX}${key}@example.com`}, ${country})
      RETURNING id
    `);
    ids[key] = rows[0].id;
    return rows[0].id;
  }

  async function code(userKey: string): Promise<number> {
    const rows = await db.execute<{ id: number }>(sql`
      INSERT INTO referral_codes (user_id, code, slug)
      VALUES (${ids[userKey]}, ${`T${ids[userKey]}${Date.now() % 100000}`.slice(0, 32)}, ${userKey})
      RETURNING id
    `);
    return rows[0].id;
  }

  async function refer(
    referrer: string,
    referred: string,
    path: string[],
    country: string | null,
    opts: { credited?: boolean; voided?: boolean; signedUpAt?: string } = {},
  ): Promise<number> {
    const ancestorPath = `{${path.map((k) => ids[k]).join(',')}}`;
    const rows = await db.execute<{ id: number }>(sql`
      INSERT INTO referrals (
        referrer_user_id, referred_user_id, depth, root_referrer_id, ancestor_path,
        redeemer_country, credited_at, status, signed_up_at
      ) VALUES (
        ${ids[referrer]}, ${ids[referred]}, ${path.length}, ${ids[path[0]]}, ${ancestorPath}::integer[],
        ${country}, ${opts.credited ? sql`now()` : null}, ${opts.voided ? 'voided' : 'active'},
        ${opts.signedUpAt ?? sql`now()`}
      )
      RETURNING id
    `);
    return rows[0].id;
  }

  beforeAll(async () => {
    ({ sql } = await import('drizzle-orm'));
    ({ db } = await import('../db'));
    ({ adminReferralsService: service } = await import('../services/admin/referrals.service'));

    await cleanUp();
    before = (await service.analytics()).totals;

    // Ama (GH) → Bayo (NG, verified) → Claire (FR, verified)
    //          → Dede (GH, unverified)
    // Efua has a link and nothing else. Yaw arrived through Efua, but that
    // referral was voided. Xavier never took part.
    await user('ama', 'Ama Owusu', 'GH');
    await user('bayo', 'Bayo Adeyemi', 'NG');
    await user('claire', 'Claire Martin', 'FR');
    await user('dede', 'Dede Mensah', 'GH');
    await user('efua', 'Efua Boateng', 'GH');
    await user('yaw', 'Yaw Asante', 'GH');
    await user('xavier', 'Xavier Dupont', 'FR');

    const amaCode = await code('ama');
    await code('bayo');
    await code('efua');

    const amaToBayo = await refer('ama', 'bayo', ['ama'], 'NG', { credited: true });
    await refer('bayo', 'claire', ['ama', 'bayo'], 'FR', { credited: true });
    // Years before any campaign window, so it can only reach the cumulative
    // line through the before-the-window starting total.
    await refer('ama', 'dede', ['ama'], 'GH', { signedUpAt: '2020-01-06T12:00:00Z' });
    await refer('efua', 'yaw', ['efua'], 'GH', { voided: true });

    await db.execute(sql`
      INSERT INTO referral_points (user_id, referral_id, kind, points, state) VALUES
        (${ids.ama}, ${amaToBayo}, 'same_continent', 10, 'counted'),
        (${ids.ama}, null, 'same_continent', 5, 'voided')
    `);

    await db.execute(sql`
      INSERT INTO referral_invites (user_id, channel) VALUES
        (${ids.ama}, 'whatsapp'), (${ids.ama}, 'copy'), (${ids.bayo}, 'sms')
    `);

    // Two people and one repeat tap, plus a link-preview bot: two clicks.
    await db.execute(sql`
      INSERT INTO referral_clicks (code_id, ip_hash, user_agent, is_bot) VALUES
        (${amaCode}, 'ip-1', 'ua', false),
        (${amaCode}, 'ip-1', 'ua', false),
        (${amaCode}, 'ip-2', 'ua', false),
        (${amaCode}, 'ip-3', 'WhatsApp/2', true)
    `);
  });

  afterAll(async () => {
    if (db) await cleanUp();
  });

  it("scopes the public Analytics screen to the signed-in referrer", async () => {
    const { referralAnalyticsService } = await import('../services/referral-analytics.service');
    const mine = await referralAnalyticsService.forUser(ids.ama);

    expect(mine.totals).toMatchObject({
      sent: 2,
      clicks: 2,
      // Bayo verified, Dede not; Claire is Bayo's, not Ama's.
      signups: 2,
      successful: 1,
      conversionRate: 50,
      // Whole network, as /me/stats: NG and GH directly, FR through Bayo.
      countries: 3,
    });
    const last = mine.weekly[mine.weekly.length - 1];
    expect(last.cumulative).toBe(2);
    expect(mine.weekly.reduce((n, w) => n + w.sent, 0)).toBe(2);

    const nobody = await referralAnalyticsService.forUser(ids.xavier);
    expect(nobody.totals).toMatchObject({ sent: 0, clicks: 0, signups: 0, successful: 0, countries: 0 });
    expect(nobody.weekly.every((w) => w.sent === 0 && w.cumulative === 0)).toBe(true);
  });

  it('never reports Sent below the people referred', async () => {
    const { referralAnalyticsService } = await import('../services/referral-analytics.service');
    const { referralsService } = await import('../services/referrals.service');
    // Bayo referred Claire; drop Bayo's only send so the link reads as forwarded.
    await db.execute(sql`DELETE FROM referral_invites WHERE user_id = ${ids.bayo}`);
    try {
      expect((await referralsService.statsFor(ids.bayo)).sent).toBe(1);
      const bayo = await referralAnalyticsService.forUser(ids.bayo);
      expect(bayo.totals.sent).toBe(1);
      expect(bayo.weekly.every((w) => w.sent >= w.converted)).toBe(true);
      const { travellers } = await service.travellers({ q: 'Bayo Adeyemi', sort: 'points', limit: 5, offset: 0 });
      expect(travellers.find((t) => t.id === ids.bayo)?.invitesSent).toBe(1);
    } finally {
      await db.execute(sql`INSERT INTO referral_invites (user_id, channel) VALUES (${ids.bayo}, 'sms')`);
    }
  });

  async function all() {
    return service.travellers({ q: EMAIL_PREFIX, sort: 'points', limit: 100, offset: 0 });
  }

  it('lists everyone with a link or a live referral, and nobody else', async () => {
    const { travellers, total } = await all();
    const names = travellers.map((t) => t.name.split(' ')[0]).sort();

    // Yaw's only referral was voided; Xavier never took part.
    expect(names).toEqual(['Ama', 'Bayo', 'Claire', 'Dede', 'Efua']);
    expect(total).toBe(5);
  });

  it('gives each Traveller the same figures their own invite screen shows', async () => {
    const { travellers } = await all();
    const byName = Object.fromEntries(travellers.map((t) => [t.name.split(' ')[0], t]));

    expect(byName.Ama).toMatchObject({
      invitesSent: 2,
      clicks: 2,
      signups: 2,
      successful: 1,
      pending: 1,
      // NG and GH directly, FR through Bayo.
      countriesReached: 3,
      // The voided 5 does not count.
      points: 10,
      referredBy: null,
    });
    expect(byName.Bayo).toMatchObject({
      invitesSent: 1,
      signups: 1,
      successful: 1,
      countriesReached: 1,
      referredBy: { id: ids.ama, name: 'Ama Owusu' },
    });
    expect(byName.Efua).toMatchObject({ signups: 0, successful: 0, countriesReached: 0, points: 0 });
    expect(byName.Claire.referredBy).toEqual({ id: ids.bayo, name: 'Bayo Adeyemi' });
  });

  it('sorts by points by default and by verified signups on request', async () => {
    const { travellers } = await all();
    expect(travellers[0].id).toBe(ids.ama);

    const bySignups = await service.travellers({ q: EMAIL_PREFIX, sort: 'signups', limit: 2, offset: 0 });
    // Ama and Bayo each have one verified signup; Ama wins on total signups.
    expect(bySignups.travellers.map((t) => t.id)).toEqual([ids.ama, ids.bayo]);
  });

  it('pages through every Traveller exactly once', async () => {
    const seen: number[] = [];
    for (let offset = 0; offset < 5; offset += 2) {
      const page = await service.travellers({ q: EMAIL_PREFIX, sort: 'points', limit: 2, offset });
      seen.push(...page.travellers.map((t) => t.id));
    }
    expect(seen).toHaveLength(5);
    expect(new Set(seen).size).toBe(5);
  });

  it('treats LIKE wildcards in a search as literal characters', async () => {
    // Unescaped, `_` matches the `-` in every fixture email.
    const { total } = await service.travellers({ q: 'admin_referrals_test', sort: 'points', limit: 20, offset: 0 });
    expect(total).toBe(0);
  });

  it('searches by name', async () => {
    const { travellers } = await service.travellers({ q: 'Claire Martin', sort: 'points', limit: 20, offset: 0 });
    expect(travellers.map((t) => t.id)).toContain(ids.claire);
    expect(travellers.map((t) => t.id)).not.toContain(ids.ama);
  });

  it('adds the fixture to the campaign totals, and each cumulative line ends at its total', async () => {
    const { totals, weekly } = await service.analytics();

    expect(totals.travellers - before.travellers).toBe(5);
    expect(totals.sent - before.sent).toBe(3);
    // Voided referral excluded; Dede is a signup but not successful.
    expect(totals.signups - before.signups).toBe(3);
    expect(totals.successful - before.successful).toBe(2);
    expect(totals.countries).toBeGreaterThanOrEqual(3);

    // Each cumulative line ends at the card it sits beside, even though Dede
    // signed up before the first week the chart draws.
    const last = weekly[weekly.length - 1];
    expect(last.cumulative).toBe(totals.signups);
    expect(last.cumulativeSuccessful).toBe(totals.successful);
    expect(weekly.every((w) => w.successful <= w.converted)).toBe(true);
  });

  it('lists each referral with sender, receiver and both countries by full name', async () => {
    const { referrals, total } = await service.referrals({ q: EMAIL_PREFIX, limit: 100, offset: 0 });

    // Voided Efua → Yaw excluded; unverified Dede included.
    expect(total).toBe(3);
    const byReceiver = Object.fromEntries(referrals.map((r) => [r.receiver.name.split(' ')[0], r]));
    expect(Object.keys(byReceiver).sort()).toEqual(['Bayo', 'Claire', 'Dede']);
    expect(byReceiver.Claire).toMatchObject({
      verified: true,
      sender: { id: ids.bayo, name: 'Bayo Adeyemi', countryCode: 'NG', country: 'Nigeria' },
      receiver: { id: ids.claire, countryCode: 'FR', country: 'France' },
    });
    expect(byReceiver.Dede.verified).toBe(false);
    // Newest first: Dede signed up in 2020.
    expect(referrals[referrals.length - 1].receiver.id).toBe(ids.dede);
  });

  it('finds a referral by either side', async () => {
    const { referrals } = await service.referrals({ q: 'Claire Martin', limit: 20, offset: 0 });
    expect(referrals.map((r) => r.receiver.id)).toEqual([ids.claire]);
  });

  it('names every country and continent the tiles count', async () => {
    const [{ totals }, reach] = await Promise.all([service.analytics(), service.reach()]);

    expect(reach.countries).toHaveLength(totals.countries);
    expect(reach.continents).toHaveLength(totals.continents);
    expect(reach.countries.map((c) => c.name)).toEqual(expect.arrayContaining(['Ghana', 'Nigeria', 'France']));
    expect(reach.continents.map((c) => c.name)).toEqual(expect.arrayContaining(['Africa', 'Europe']));
  });

  it('filters Customers to verified referral signups, matching the Successful tile', async () => {
    const { adminCustomersService } = await import('../services/admin/customers.service');
    const { customers } = await adminCustomersService.list({ q: EMAIL_PREFIX, referred: 'successful', limit: 50, offset: 0 });
    // Bayo and Claire verified; Dede unverified, Yaw voided.
    expect(customers.map((c) => c.id).sort()).toEqual([ids.bayo, ids.claire].sort());

    const [{ totals }, all] = await Promise.all([
      service.analytics(),
      adminCustomersService.list({ referred: 'successful', limit: 1, offset: 0 }),
    ]);
    expect(all.total).toBe(totals.successful);
  });

  describe('CSV exports, over HTTP', () => {
    let server: Server;
    let base: string;
    let token: string;

    beforeAll(async () => {
      const { default: adminRoutes } = await import('../routes/admin');
      const { config } = await import('../config');
      const [admin] = await db.execute<{ id: number }>(sql`
        INSERT INTO admins (name, email, password_hash) VALUES ('Ama', ${EMAIL_PREFIX + 'admin@example.com'}, 'x')
        RETURNING id
      `);
      const app = express();
      app.use('/admin/console', adminRoutes);
      server = app.listen(0);
      await new Promise((resolve) => server.once('listening', resolve));
      base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
      token = jwt.sign(
        { sub: admin.id, email: EMAIL_PREFIX + 'admin@example.com', kind: 'admin', iat: Math.floor(Date.now() / 1000) - 60 },
        config.jwt.adminSecret!,
        { expiresIn: 3600 },
      );
    });

    afterAll(async () => {
      await new Promise((resolve) => server?.close(resolve));
    });

    /** Rows of fields, honouring quotes, so a comma or newline inside a name cannot skew the checks. */
    function parseCsv(text: string): string[][] {
      const rows: string[][] = [];
      let row: string[] = [];
      let field = '';
      let quoted = false;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (quoted) {
          if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
          else if (ch === '"') quoted = false;
          else field += ch;
        } else if (ch === '"') quoted = true;
        else if (ch === ',') { row.push(field); field = ''; }
        else if (ch === '\n') { row.push(field.replace(/\r$/, '')); rows.push(row); row = []; field = ''; }
        else field += ch;
      }
      if (field || row.length) rows.push([...row, field]);
      return rows;
    }

    async function csv(path: string, bearer: string | null = token) {
      const res = await fetch(`${base}/admin/console${path}`, { headers: bearer ? { authorization: `Bearer ${bearer}` } : {} });
      const rows = res.status === 200 ? parseCsv((await res.text()).replace(/^\uFEFF/, '')) : [];
      return { res, header: rows[0]?.join(','), rows: rows.slice(1) };
    }

    it('parses quoted commas, quotes and newlines', () => {
      expect(parseCsv('a,"b, c","d ""e""\r\nf"\r\n1,2,3\r\n')).toEqual([['a', 'b, c', 'd "e"\r\nf'], ['1', '2', '3']]);
    });

    it('needs an admin session', async () => {
      expect((await csv('/referrals/travellers/export', null)).res.status).toBe(401);
    });

    it('exports the Travellers table with the same search and sort', async () => {
      const { res, header, rows } = await csv(`/referrals/travellers/export?q=${EMAIL_PREFIX}`);
      expect(res.status).toBe(200);
      expect(res.headers.get('content-type')).toContain('text/csv');
      expect(header).toBe('Name,Username,Email,Country,Referred by,Sent,Link clicks,Signed up,Verified,Not verified,Countries reached,Points,Joined');
      const { total } = await service.travellers({ q: EMAIL_PREFIX, sort: 'points', limit: 100, offset: 0 });
      expect(rows).toHaveLength(total);
      // Full country name, as the screen shows.
      expect(rows.find((r) => r[0] === 'Bayo Adeyemi')?.[3]).toBe('Nigeria');

      // A non-default sort reaches the query: each order matches the listing's.
      for (const sort of ['points', 'recent'] as const) {
        const { rows: sorted } = await csv(`/referrals/travellers/export?q=${EMAIL_PREFIX}&sort=${sort}`);
        const { travellers } = await service.travellers({ q: EMAIL_PREFIX, sort, limit: 100, offset: 0 });
        expect(sorted.map((r) => r[2])).toEqual(travellers.map((t) => t.email));
      }
      const byPoints = (await csv(`/referrals/travellers/export?q=${EMAIL_PREFIX}&sort=points`)).rows.map((r) => r[2]);
      const byRecent = (await csv(`/referrals/travellers/export?q=${EMAIL_PREFIX}&sort=recent`)).rows.map((r) => r[2]);
      expect(byRecent).not.toEqual(byPoints);

      expect((await csv('/referrals/travellers/export?sort=nope')).res.status).toBe(400);
    });

    it('exports every referral sent, by full country name', async () => {
      const { res, header, rows } = await csv(`/referrals/list/export?q=${EMAIL_PREFIX}`);
      expect(res.status).toBe(200);
      expect(header).toBe('Sender,Sender username,Sender email,Sender country,Receiver,Receiver username,Receiver email,Receiver country,Signed up,Verified');
      expect(rows).toHaveLength(3);
      const claire = rows.find((r) => r[4] === 'Claire Martin')!;
      expect(claire[3]).toBe('Nigeria');
      expect(claire[7]).toBe('France');
      expect(claire[9]).toBe('Yes');
    });

    it('exports countries and continents as separate files that sum to the same signups', async () => {
      const { totals } = await service.analytics();
      const countries = await csv('/referrals/countries/export');
      expect(countries.header).toBe('Country,Code,Continent,Signups');
      expect(countries.rows).toHaveLength(totals.countries);

      const continents = await csv('/referrals/countries/export?view=continents');
      expect(continents.header).toBe('Continent,Countries,Signups');
      expect(continents.res.headers.get('content-disposition')).toContain('referral-continents');
      // Placed continents match the tile; an Unknown row may follow for the rest.
      const placed = continents.rows.filter((r) => r[0] !== 'Unknown');
      expect(placed).toHaveLength(totals.continents);
      const sum = (rows: string[][], col: number) => rows.reduce((n, r) => n + Number(r[col]), 0);
      expect(sum(continents.rows, 2)).toBe(sum(countries.rows, 3));
      expect(sum(continents.rows, 1)).toBe(countries.rows.length);

      expect((await csv('/referrals/countries/export?view=cities')).res.status).toBe(400);
    });
  });
});
