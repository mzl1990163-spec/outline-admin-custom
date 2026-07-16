"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/src/core/permissions";

import prisma from "@/prisma/db";
import { HealthCheckWithServerAndChannel, UpdateHealthCheckRequest } from "@/src/core/definitions";

export async function getHealthChecks(filters?: {
    term?: string;
    skip?: number;
    take?: number;
}): Promise<HealthCheckWithServerAndChannel[]> {
    await requireSuperAdmin();
    const { term, skip = 0, take = 10 } = filters || {};

    return prisma.healthCheck.findMany({
        where: {
            server: term
                ? {
                      OR: [{ name: { contains: term } }, { hostnameOrIp: { contains: term } }]
                  }
                : undefined
        },
        skip,
        take,
        orderBy: { isAvailable: "asc" },
        include: {
            server: { include: { tags: { include: { tag: true } } } },
            notificationChannel: true
        }
    });
}

export async function getHealthChecksCount(filters?: { term?: string }): Promise<number> {
    await requireSuperAdmin();
    const { term } = filters || {};

    if (term) {
        return prisma.healthCheck.count({
            where: {
                AND: [
                    {
                        server: {
                            OR: [{ name: { contains: term } }, { hostnameOrIp: { contains: term } }]
                        }
                    }
                ]
            }
        });
    }

    return prisma.healthCheck.count();
}

export async function getHealthCheckById(id: number) {
    await requireSuperAdmin();
    return prisma.healthCheck.findUnique({
        where: { id },
        include: { server: true }
    });
}

export async function updateHealthCheck(data: UpdateHealthCheckRequest): Promise<void> {
    await requireSuperAdmin();
    const { id, ...updateData } = data; // remove id

    await prisma.healthCheck.update({
        where: { id },
        data: updateData
    });

    revalidatePath("/health-checks");
    revalidatePath(`/health-checks/${id}`);
}
