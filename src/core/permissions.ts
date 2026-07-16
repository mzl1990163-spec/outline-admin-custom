import prisma from "@/prisma/db";
import { SUPER_ADMIN_ROLE } from "@/src/core/config";

export async function requireUser() {
    const { currentSession } = await import("@/src/core/session");
    const session = await currentSession();
    if (!session.userId) throw new Error("Authentication required.");
    const user = await prisma.user.findUnique({ where: { id: session.userId } });
    if (!user || !user.enabled) throw new Error("Authentication required.");
    return user;
}
export async function requireSuperAdmin() {
    const user = await requireUser();
    if (user.role !== SUPER_ADMIN_ROLE) throw new Error("Super administrator permission is required.");
    return user;
}
export async function getAccessibleServerIds(): Promise<number[] | null> {
    const user = await requireUser();
    if (user.role === SUPER_ADMIN_ROLE) return null;
    const rows = await prisma.userServerAccess.findMany({ where: { userId: user.id }, select: { serverId: true } });
    return rows.map((row) => row.serverId);
}
export async function requireServerAccess(serverId: number) {
    const user = await requireUser();
    if (user.role === SUPER_ADMIN_ROLE) return user;
    const access = await prisma.userServerAccess.findUnique({
        where: { userId_serverId: { userId: user.id, serverId } }
    });
    if (!access) throw new Error("You do not have permission to access this server.");
    return user;
}
