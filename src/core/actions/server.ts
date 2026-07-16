"use server";

import { revalidatePath } from "next/cache";
import { Server } from "@prisma/client";
import { notFound } from "next/navigation";

import prisma from "@/prisma/db";
import {
    EditServerRequest,
    NewServerRequest,
    Outline,
    ServerWithAccessKeysAndTags,
    ServerWithAccessKeysCount,
    ServerWithAccessKeysCountAndTags,
    ServerWithTags
} from "@/src/core/definitions";
import OutlineClient from "@/src/core/outline/outline-client";
import { OutlineSyncService } from "@/src/core/outline/outline-sync-service";
import { getAccessibleServerIds, requireServerAccess, requireSuperAdmin } from "@/src/core/permissions";

export async function getServers(
    filters?: { term?: string; status?: boolean },
    withKeysCount: boolean = false
): Promise<ServerWithAccessKeysCount[]> {
    const { term, status } = filters || {};
    const accessibleIds = await getAccessibleServerIds();

    return prisma.server.findMany({
        where: {
            AND: [
                accessibleIds ? { id: { in: accessibleIds } } : {},
                term
                    ? {
                          OR: [{ hostnameOrIp: { contains: term } }, { name: { contains: term } }]
                      }
                    : {},
                status !== undefined ? { isAvailable: status } : {}
            ]
        },
        orderBy: [{ id: "desc" }],
        include: {
            _count: withKeysCount ? { select: { accessKeys: true } } : undefined
        }
    });
}

export async function getServersWithTags(
    filters?: { term?: string },
    withKeysCount: boolean = false,
    excludeSelfManagedKeys: boolean = true
): Promise<ServerWithAccessKeysCountAndTags[]> {
    const { term } = filters || {};
    const accessibleIds = await getAccessibleServerIds();

    return prisma.server.findMany({
        where: {
            AND: [accessibleIds ? { id: { in: accessibleIds } } : {}],
            OR: term
                ? [
                      { hostnameOrIp: { contains: term } },
                      { name: { contains: term } },
                      {
                          tags: {
                              some: {
                                  tag: { name: { contains: term } }
                              }
                          }
                      }
                  ]
                : undefined
        },
        orderBy: [{ id: "desc" }],
        include: {
            _count: withKeysCount
                ? {
                      select: {
                          accessKeys: excludeSelfManagedKeys
                              ? {
                                    where: {
                                        NOT: {
                                            name: { startsWith: "self-managed-dak-access-key-" }
                                        }
                                    }
                                }
                              : true
                      }
                  }
                : undefined,
            tags: { include: { tag: true } }
        }
    });
}

export async function getServersWithAccessKeysAndTags(
    filters?: {
        term?: string;
        skip?: number;
        take?: number;
    },
    excludeSelfManagedKeys: boolean = true
): Promise<ServerWithAccessKeysAndTags[]> {
    const { term, skip = 0, take = 10 } = filters || {};
    const accessibleIds = await getAccessibleServerIds();

    return prisma.server.findMany({
        where: {
            AND: [accessibleIds ? { id: { in: accessibleIds } } : {}],
            OR: term ? [{ hostnameOrIp: { contains: term } }, { name: { contains: term } }] : undefined
        },
        skip,
        take,
        orderBy: [{ id: "desc" }],
        include: {
            accessKeys: excludeSelfManagedKeys
                ? {
                      where: {
                          NOT: {
                              name: { startsWith: "self-managed-dak-access-key-" }
                          }
                      }
                  }
                : true,
            tags: {
                include: {
                    tag: true
                }
            }
        }
    });
}

export async function getServerById(id: number, withKeys: boolean = false): Promise<Server | null> {
    await requireServerAccess(id);
    return prisma.server.findFirst({
        where: {
            id
        },
        include: {
            accessKeys: withKeys
        }
    });
}

export async function getServerByIdWithTags(id: number): Promise<ServerWithTags | null> {
    await requireServerAccess(id);
    return prisma.server.findFirst({
        where: {
            id
        },
        include: {
            tags: {
                include: {
                    tag: true
                }
            }
        }
    });
}

export async function createServer(data: NewServerRequest): Promise<void> {
    await requireSuperAdmin();
    const outlineClient = OutlineClient.fromConfig(data.managementJson);
    const outlineServer = await outlineClient.server();

    const server = await prisma.server.create({
        data: {
            managementJson: data.managementJson,
            apiUrl: outlineClient.apiUrl,
            apiCertSha256: outlineClient.certSha256,
            apiId: outlineServer.serverId,
            name: outlineServer.name,
            version: outlineServer.version,
            hostnameOrIp: outlineServer.hostnameForAccessKeys,
            hostnameForNewAccessKeys: outlineServer.hostnameForAccessKeys,
            portForNewAccessKeys: outlineServer.portForNewAccessKeys,
            isMetricsEnabled: outlineServer.metricsEnabled,
            isAvailable: true,
            apiCreatedAt: new Date(outlineServer.createdTimestampMs)
        }
    });

    await syncServer(server.id);

    revalidatePath("/servers");
}

export async function updateServer(id: number, data: EditServerRequest): Promise<void> {
    await requireSuperAdmin();
    const server = await getServerById(id);

    if (!server) {
        notFound();
    }

    const outlineClient = OutlineClient.fromConfig(server.managementJson);

    await outlineClient.setServerName(data.name);
    await outlineClient.setHostNameForNewKeys(data.hostnameForNewAccessKeys);
    await outlineClient.setPortForNewKeys(data.portForNewAccessKeys);

    const tagIds = data.tags?.map((t) => Number(t)) ?? [];

    await prisma.server.update({
        where: { id },
        data: {
            name: data.name,
            hostnameForNewAccessKeys: data.hostnameForNewAccessKeys,
            portForNewAccessKeys: data.portForNewAccessKeys,

            tags: {
                deleteMany: {},
                create: tagIds.map((tagId) => ({ tagId }))
            }
        }
    });

    revalidatePath("/servers");
}

export async function removeServer(id: number): Promise<void> {
    await requireSuperAdmin();
    await prisma.server.delete({
        where: {
            id: id
        }
    });

    revalidatePath("/servers");
}

export async function syncServer(serverId: number): Promise<void> {
    await requireServerAccess(serverId);
    const serverToSync = await prisma.server.findUnique({ where: { id: serverId } });
    if (!serverToSync) return;
    const syncService = new OutlineSyncService(serverToSync);
    await syncService.sync();
    revalidatePath("/servers");
    revalidatePath(`/servers/${serverToSync.id}/access-keys`);
}

export async function getServerMetrics(serverId: number): Promise<Outline.Experimental.Metrics | null> {
    await requireServerAccess(serverId);
    const serverData = await prisma.server.findUnique({ where: { id: serverId } });
    if (!serverData) return null;
    try {
        return await OutlineClient.fromConfig(serverData.managementJson).serverMetrics();
    } catch (error) {
        console.error(error);
        return null;
    }
}
