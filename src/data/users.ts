// User account persistence: the only module that reads or writes the
// credentials columns (passwordHash, emailVerifiedAt) so no other
// layer ever sees a hash it does not need. Functions take and return
// plain values — Prisma types never leave data/.
import { prisma } from './database';
import type { Locale, UserRole } from '@/domain/types/user';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  emailVerifiedAt: Date | null;
  role: UserRole;
  locale: Locale;
}

const ACCOUNT_SELECT = {
  id: true,
  name: true,
  email: true,
  passwordHash: true,
  emailVerifiedAt: true,
  role: true,
  locale: true,
} as const;

export async function createUserAccount(input: {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  locale: Locale;
}): Promise<UserAccount> {
  return prisma().user.create({ data: input, select: ACCOUNT_SELECT });
}

export async function findUserAccountByEmail(
  email: string,
): Promise<UserAccount | null> {
  return prisma().user.findUnique({
    where: { email: email.toLowerCase() },
    select: ACCOUNT_SELECT,
  });
}

export async function findUserAccountById(
  id: string,
): Promise<UserAccount | null> {
  return prisma().user.findUnique({ where: { id }, select: ACCOUNT_SELECT });
}

export async function markEmailVerified(userId: string): Promise<void> {
  await prisma().user.update({
    where: { id: userId },
    data: { emailVerifiedAt: new Date() },
  });
}
