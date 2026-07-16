"use server";

import bcrypt from "bcrypt";
import { redirect } from "next/navigation";

import prisma from "@/prisma/db";
import { createSession, currentSession, deleteSession } from "@/src/core/session";
import { ADMIN_ROLE, HOME_ROUTE, LOGIN_ROUTE, SUPER_ADMIN_ROLE } from "@/src/core/config";
import { requireSuperAdmin } from "@/src/core/permissions";

const normalizeUsername = (username: string) => username.trim().toLowerCase();

const validateUsername = (username: string) => {
    if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
        throw new Error("Username must be 3-32 characters and use only letters, numbers, dot, underscore or dash.");
    }
};

const validatePassword = (password: string) => {
    if (password.length < 10 || password.length > 64) {
        throw new Error("Password must be between 10 and 64 characters.");
    }
};

export async function createInitialAdmin(username: string, password: string): Promise<void> {
    if (await prisma.user.count()) throw new Error("The initial administrator already exists.");

    const normalizedUsername = normalizeUsername(username);
    validateUsername(normalizedUsername);
    validatePassword(password);

    await prisma.user.create({
        data: {
            username: normalizedUsername,
            password: await bcrypt.hash(password, 12),
            role: SUPER_ADMIN_ROLE,
            enabled: true
        }
    });
}

export async function checkCredentials(username: string, password: string) {
    const user = await prisma.user.findUnique({ where: { username: normalizeUsername(username) } });

    if (!user || !user.enabled || !(await bcrypt.compare(password, user.password))) return null;

    return { id: user.id, username: user.username, role: user.role };
}

export async function login(user: { id: number; username: string; role: string }, redirectTo?: string): Promise<void> {
    await createSession(user.id, user.username, user.role);
    redirect(redirectTo ?? HOME_ROUTE);
}

export async function logout(): Promise<void> {
    await deleteSession();
    redirect(LOGIN_ROUTE);
}

export async function getAdminUsers() {
    await requireSuperAdmin();

    return prisma.user.findMany({
        orderBy: [{ role: "desc" }, { username: "asc" }],
        select: {
            id: true,
            username: true,
            role: true,
            enabled: true,
            createdAt: true,
            updatedAt: true,
            serverAccess: { select: { serverId: true } }
        }
    });
}

export async function createAdminUser(input: { username: string; password: string; role: string }): Promise<void> {
    await requireSuperAdmin();

    const username = normalizeUsername(input.username);
    validateUsername(username);
    validatePassword(input.password);
    const role = input.role === SUPER_ADMIN_ROLE ? SUPER_ADMIN_ROLE : ADMIN_ROLE;

    await prisma.user.create({
        data: { username, password: await bcrypt.hash(input.password, 12), role, enabled: true }
    });
}

export async function changeAdminPassword(id: number, password: string): Promise<void> {
    await requireSuperAdmin();
    validatePassword(password);

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) throw new Error("Administrator not found.");

    await prisma.user.update({
        where: { id },
        data: { password: await bcrypt.hash(password, 12) }
    });
}

export async function updateAdminUser(input: {
    id: number;
    username: string;
    password?: string;
    role: string;
    enabled: boolean;
}): Promise<void> {
    const currentUser = await requireSuperAdmin();
    const target = await prisma.user.findUnique({ where: { id: input.id } });
    if (!target) throw new Error("Administrator not found.");

    const username = normalizeUsername(input.username);
    validateUsername(username);
    const role = input.role === SUPER_ADMIN_ROLE ? SUPER_ADMIN_ROLE : ADMIN_ROLE;

    if (target.role === SUPER_ADMIN_ROLE && (role !== SUPER_ADMIN_ROLE || !input.enabled)) {
        const activeSuperAdmins = await prisma.user.count({
            where: { role: SUPER_ADMIN_ROLE, enabled: true }
        });
        if (activeSuperAdmins <= 1) throw new Error("At least one enabled super administrator is required.");
    }

    if (currentUser.id === target.id && !input.enabled) {
        throw new Error("You cannot disable your own account.");
    }

    const data: { username: string; role: string; enabled: boolean; password?: string } = {
        username,
        role,
        enabled: input.enabled
    };

    if (input.password) {
        validatePassword(input.password);
        data.password = await bcrypt.hash(input.password, 12);
    }

    await prisma.user.update({ where: { id: input.id }, data });
}

export async function deleteAdminUser(id: number): Promise<void> {
    const currentUser = await requireSuperAdmin();
    if (currentUser.id === id) throw new Error("You cannot delete your own account.");

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) return;

    if (target.role === SUPER_ADMIN_ROLE && target.enabled) {
        const activeSuperAdmins = await prisma.user.count({
            where: { role: SUPER_ADMIN_ROLE, enabled: true }
        });
        if (activeSuperAdmins <= 1) throw new Error("At least one enabled super administrator is required.");
    }

    await prisma.user.delete({ where: { id } });
}

export async function getAllServersForAdministration() {
    await requireSuperAdmin();
    return prisma.server.findMany({ orderBy: [{ name: "asc" }], select: { id: true, name: true, hostnameOrIp: true } });
}
export async function setAdminServerAccess(userId: number, serverIds: number[]): Promise<void> {
    await requireSuperAdmin();
    const target = await prisma.user.findUnique({ where: { id: userId } });
    if (!target) throw new Error("Administrator not found.");
    if (target.role === SUPER_ADMIN_ROLE)
        throw new Error("Super administrators automatically have access to all servers.");
    const valid = await prisma.server.findMany({ where: { id: { in: serverIds } }, select: { id: true } });
    await prisma.$transaction(async (tx) => {
        await tx.userServerAccess.deleteMany({ where: { userId } });
        if (valid.length)
            await tx.userServerAccess.createMany({ data: valid.map(({ id }) => ({ userId, serverId: id })) });
    });
}
