// The audit log writer: the single helper every mutation calls so a
// write without an audit entry is a bug by construction. Append-only —
// this module only ever inserts; the database-level rule that refuses
// updates and deletes arrives with the audit task. before/after are
// stored as JSON snapshots; requestId ties the entry to the API log
// line of the request that caused it.
import { Prisma } from '@prisma/client';
import { prisma } from './database';

export interface AuditEntry {
  /** Null for system actions (e.g. the admin bootstrap). */
  actorId?: string | null;
  /** Dot-namespaced action, e.g. 'user.created'. */
  action: string;
  entityType: string;
  entityId: string;
  before?: unknown;
  after?: unknown;
  /** x-request-id of the causing request; null for system actions. */
  requestId?: string | null;
}

export async function recordAuditEvent(entry: AuditEntry): Promise<void> {
  await prisma().auditEvent.create({
    data: {
      actorId: entry.actorId ?? null,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      before:
        entry.before === undefined
          ? Prisma.DbNull
          : (entry.before as Prisma.InputJsonValue),
      after:
        entry.after === undefined
          ? Prisma.DbNull
          : (entry.after as Prisma.InputJsonValue),
      requestId: entry.requestId ?? null,
    },
  });
}
