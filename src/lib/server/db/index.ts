import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

/** Postgres via Neon's HTTP driver. Unset `POSTGRES_URL` means the built-in preview catalog. */
const url = process.env.POSTGRES_URL?.trim();

export const db = url ? drizzle(neon(url), { schema }) : null;
