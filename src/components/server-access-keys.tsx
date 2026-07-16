"use client";

import { Button, Link, Pagination, Tooltip, useDisclosure } from "@heroui/react";
import React, { useEffect, useState } from "react";
import { AccessKey } from "@prisma/client";

import AccessKeyModal from "@/src/components/modals/access-key-modal";
import ConfirmModal from "@/src/components/modals/confirm-modal";
import { ArrowLeftIcon, PlusIcon } from "@/src/components/icons";
import AccessKeyServerInfo from "@/src/components/access-key-server-info";
import { getAccessKeys, removeAccessKey } from "@/src/core/actions/access-key";
import { ServerWithTags } from "@/src/core/definitions";
import AccessKeyValidityChip from "@/src/components/access-key-validity-chip";
import MessageModal from "@/src/components/modals/message-modal";
import { AccessKeyPrefixes } from "@/src/core/outline/access-key-prefix";
import { syncServer } from "@/src/core/actions/server";
import { PAGE_SIZE } from "@/src/core/config";
import AccessKeyDataUsageChip from "@/src/components/access-key-data-usage-chip";

interface Props {
    server: ServerWithTags;
    total: number;
}

export default function ServerAccessKeys({ server, total }: Props) {
    const accessKeyModalDisclosure = useDisclosure();
    const removeAccessKeyConfirmModalDisclosure = useDisclosure();
    const apiErrorModalDisclosure = useDisclosure();

    const totalPage = Math.ceil(total / PAGE_SIZE);

    const [accessKeys, setAccessKeys] = useState<AccessKey[]>([]);
    const [serverError, setServerError] = useState<string>();
    const [formattedAccessKey, setFormattedAccessKey] = useState<string>();
    const [currentAccessKey, setCurrentAccessKey] = useState<AccessKey>();
    const [page, setPage] = useState<number>(1);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const handleRemoveAccessKey = async () => {
        if (!currentAccessKey) return;
        try {
            await removeAccessKey(server.id, currentAccessKey.id, currentAccessKey.apiId);
            await updateData();
        } catch (error) {
            setServerError((error as object).toString());
            apiErrorModalDisclosure.onOpen();
        } finally {
            await syncServer(server.id);
        }
    };

    const updateData = async () => {
        setIsLoading(true);

        try {
            const data = await getAccessKeys(server.id, { skip: (page - 1) * PAGE_SIZE });

            setAccessKeys(data);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (!currentAccessKey) return;

        let prefixUrlValue = "";

        if (currentAccessKey.prefix) {
            const prefix = AccessKeyPrefixes.find((x) => x.type === currentAccessKey.prefix);

            if (prefix) {
                if (currentAccessKey.accessUrl.endsWith("?outline=1")) {
                    prefixUrlValue = `&prefix=${prefix.urlEncodedValue}`;
                } else {
                    prefixUrlValue = `?prefix=${prefix.urlEncodedValue}`;
                }
            }
        }

        setFormattedAccessKey(
            `${currentAccessKey.accessUrl}${prefixUrlValue}#${encodeURIComponent(currentAccessKey.name)}`
        );
    }, [currentAccessKey]);

    useEffect(() => {
        updateData();
    }, [page]);

    return (
        <>
            <AccessKeyModal disclosure={accessKeyModalDisclosure} value={formattedAccessKey} />

            <MessageModal
                body={
                    <div className="grid gap-2">
                        <span>Could not delete the access key. Something went wrong.</span>
                        <pre className="text-sm break-words whitespace-pre-wrap text-danger-500">{serverError}</pre>
                    </div>
                }
                disclosure={apiErrorModalDisclosure}
                title="Server Error!"
            />

            <ConfirmModal
                body={
                    <div className="grid gap-2">
                        <span>Are you sure you want to remove this access key?</span>
                        <p className="text-default-500 text-sm whitespace-pre-wrap break-all">{formattedAccessKey}</p>
                    </div>
                }
                confirmLabel="Remove"
                disclosure={removeAccessKeyConfirmModalDisclosure}
                title="Remove Access Key"
                onConfirm={handleRemoveAccessKey}
            />

            <div className="grid gap-6">
                <section className="flex justify-between items-center gap-2">
                    <section className="flex items-center gap-2">
                        <Tooltip closeDelay={100} color="default" content="Servers" delay={600} size="sm">
                            <Button as={Link} href="/servers" isIconOnly={true} size="sm" variant="light">
                                <ArrowLeftIcon size={20} />
                            </Button>
                        </Tooltip>

                        <h1 className="text-xl">{server.name}</h1>
                    </section>

                    <Button
                        as={Link}
                        color="primary"
                        href={`/servers/${server.id}/settings?return=/servers/${server.id}/access-keys`}
                        variant="light"
                    >
                        Settings
                    </Button>
                </section>

                <AccessKeyServerInfo numberOfKeys={accessKeys.length} server={server} />

                <section className="grid gap-6">
                    <div className="flex justify-between items-center gap-2">
                        <h1 className="text-xl">🗝️ Access Keys</h1>

                        <Button
                            as={Link}
                            color="primary"
                            href={`/servers/${server.id}/access-keys/create`}
                            startContent={<PlusIcon size={20} />}
                            variant="shadow"
                        >
                            Create
                        </Button>
                    </div>

                    <section className="overflow-hidden rounded-xl border border-default-200 bg-content1">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[900px] text-left text-sm">
                                <thead className="bg-default-50 text-default-500">
                                    <tr>
                                        <th className="px-4 py-3 font-medium">Name</th>
                                        <th className="px-4 py-3 font-medium">ID</th>
                                        <th className="px-4 py-3 font-medium">Data usage</th>
                                        <th className="px-4 py-3 font-medium">Validity</th>
                                        <th className="px-4 py-3 font-medium">Prefix</th>
                                        <th className="px-4 py-3 text-right font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {isLoading && (
                                        <tr>
                                            <td className="px-4 py-8 text-center text-default-500" colSpan={6}>
                                                Loading...
                                            </td>
                                        </tr>
                                    )}
                                    {!isLoading && accessKeys.length === 0 && (
                                        <tr>
                                            <td className="px-4 py-8 text-center text-default-500" colSpan={6}>
                                                No access keys yet.
                                            </td>
                                        </tr>
                                    )}
                                    {!isLoading &&
                                        accessKeys.map((item) => (
                                            <tr
                                                key={item.id}
                                                className="border-t border-default-200 hover:bg-default-50/60"
                                            >
                                                <td className="max-w-[260px] truncate px-4 py-4 font-medium">
                                                    {item.name}
                                                </td>
                                                <td className="px-4 py-4 text-default-500">{item.id}</td>
                                                <td className="px-4 py-4">
                                                    <AccessKeyDataUsageChip item={item} />
                                                </td>
                                                <td className="px-4 py-4">
                                                    <AccessKeyValidityChip value={item.expiresAt} />
                                                </td>
                                                <td className="px-4 py-4">{item.prefix || "None"}</td>
                                                <td className="px-4 py-4">
                                                    <div className="flex justify-end gap-2">
                                                        <Button
                                                            size="sm"
                                                            variant="flat"
                                                            onPress={() => {
                                                                setCurrentAccessKey(item);
                                                                accessKeyModalDisclosure.onOpen();
                                                            }}
                                                        >
                                                            Share
                                                        </Button>
                                                        <Button
                                                            as={Link}
                                                            href={`/servers/${server.id}/access-keys/${item.id}/edit`}
                                                            size="sm"
                                                            variant="flat"
                                                        >
                                                            Edit
                                                        </Button>
                                                        <Button
                                                            color="danger"
                                                            size="sm"
                                                            variant="flat"
                                                            onPress={() => {
                                                                setCurrentAccessKey(item);
                                                                removeAccessKeyConfirmModalDisclosure.onOpen();
                                                            }}
                                                        >
                                                            Delete
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {totalPage > 1 && (
                        <div className="flex justify-center">
                            <Pagination initialPage={page} total={totalPage} variant="light" onChange={setPage} />
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}
