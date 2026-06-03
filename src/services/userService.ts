import { prisma } from "../database/prisma";

export async function getOrCreateUser(walletAddress: string, displayName?: string) {
  return prisma.user.upsert({
    where: { walletAddress },
    create: { walletAddress, displayName },
    update: displayName ? { displayName } : {}
  });
}
