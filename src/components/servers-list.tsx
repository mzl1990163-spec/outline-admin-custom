"use client";

import {
    Button,
    ButtonGroup,
    Card,
    CardBody,
    CardFooter,
    CardHeader,
    Chip,
    Input,
    Link,
    useDisclosure
} from "@heroui/react";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import ConfirmModal from "@/src/components/modals/confirm-modal";
import { PlusIcon } from "@/src/components/icons";
import { getServersWithTags, removeServer } from "@/src/core/actions/server";
import { ServerWithAccessKeysCountAndTags } from "@/src/core/definitions";
import { formatBytes } from "@/src/core/utils";
import { app } from "@/src/core/config";

interface Props {
    data: ServerWithAccessKeysCountAndTags[];
    canManageServers: boolean;
}

interface SearchFormProps {
    term: string;
}

export default function ServersList({ data, canManageServers }: Props) {
    const [servers, setServers] = useState<ServerWithAccessKeysCountAndTags[]>(data);
    const [serverToRemove, setServerToRemove] = useState<number | null>(null);
    const [selectedTag, setSelectedTag] = useState<string>("all");
    const removeServerConfirmModalDisclosure = useDisclosure();

    const searchForm = useForm<SearchFormProps>();
    const handleSearch = async (data: SearchFormProps) => {
        const filteredServers = await getServersWithTags(
            {
                term: data.term
            },
            true
        );

        setServers(filteredServers);
    };

    const handleRemoveServer = async () => {
        if (!serverToRemove) return;

        await removeServer(serverToRemove);
    };

    useEffect(() => {
        setServers(data);
    }, [data]);

    const availableTags = Array.from(
        new Map(data.flatMap((server) => server.tags.map(({ tag }) => [tag.id, tag]))).values()
    ).sort((a, b) => a.name.localeCompare(b.name));
    const visibleServers =
        selectedTag === "all"
            ? servers
            : servers.filter((server) => server.tags.some(({ tag }) => tag.id.toString() === selectedTag));

    return (
        <>
            <ConfirmModal
                body={
                    <div className="grid gap-2">
                        <span>Are you sure you want to remove this server?</span>
                        <p className="text-default-500 text-sm">
                            Please note that this action will only remove the server from the {app.name}
                            &apos;s database. The server itself will not be affected.
                        </p>
                    </div>
                }
                confirmLabel="Remove"
                disclosure={removeServerConfirmModalDisclosure}
                title="Remove Server"
                onConfirm={handleRemoveServer}
            />

            <div className="grid gap-4">
                <h1 className="text-xl">Servers</h1>

                <div className="flex justify-between items-center gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <form onSubmit={searchForm.handleSubmit(handleSearch)}>
                            <Input
                                className="w-fit"
                                placeholder="Name or Hostname [+Enter]"
                                startContent={<>🔍</>}
                                variant="faded"
                                {...searchForm.register("term")}
                            />
                        </form>
                        <label className="flex items-center gap-2 rounded-xl bg-default-100 px-3 py-2 text-sm">
                            <span className="text-default-500">Tag</span>
                            <select
                                aria-label="Filter servers by tag"
                                className="bg-transparent outline-none"
                                value={selectedTag}
                                onChange={(event) => setSelectedTag(event.target.value)}
                            >
                                <option value="all">All servers</option>
                                {availableTags.map((tag) => (
                                    <option key={tag.id} value={tag.id.toString()}>
                                        {tag.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    {canManageServers && (
                        <Button
                            as={Link}
                            color="primary"
                            href="/servers/add"
                            startContent={<PlusIcon size={20} />}
                            variant="shadow"
                        >
                            Add
                        </Button>
                    )}
                </div>

                {visibleServers.length === 0 && (
                    <div className="rounded-xl border border-default-200 bg-default-50 p-8 text-center text-default-500">
                        No servers match the selected tag.
                    </div>
                )}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {visibleServers.map((item) => (
                        <Card key={item.id} className="w-full min-w-0">
                            <CardHeader>
                                <div className="grid gap-1">
                                    <span className="max-w-[360px] truncate">{item.name}</span>
                                </div>
                            </CardHeader>
                            <CardBody className="text-sm grid gap-2">
                                <div className="flex gap-1 justify-between items-center">
                                    <span>ID</span>
                                    <Chip radius="sm" size="sm" variant="flat">
                                        {item.id}
                                    </Chip>
                                </div>

                                <div className="flex gap-1 justify-between items-center">
                                    <span>Host/IP</span>
                                    <Chip radius="sm" size="sm" variant="flat">
                                        {item.hostnameOrIp}
                                    </Chip>
                                </div>

                                <div className="flex gap-1 justify-between items-center">
                                    <span>Host/IP for new access keys</span>
                                    <Chip radius="sm" size="sm" variant="flat">
                                        {item.hostnameForNewAccessKeys}
                                    </Chip>
                                </div>

                                <div className="flex gap-1 justify-between items-center">
                                    <span>Port for new access keys</span>
                                    <Chip radius="sm" size="sm" variant="flat">
                                        {item.portForNewAccessKeys}
                                    </Chip>
                                </div>

                                <div className="flex gap-1 justify-between items-center">
                                    <span>Number of keys</span>
                                    <Chip color="default" radius="sm" size="sm" variant="flat">
                                        {item._count?.accessKeys}
                                    </Chip>
                                </div>

                                <div className="flex gap-1 justify-between items-center">
                                    <span>Total data usage</span>
                                    <Chip color="default" radius="sm" size="sm" variant="flat">
                                        {formatBytes(Number(item.totalDataUsage))}
                                    </Chip>
                                </div>

                                <div className="flex gap-1 justify-between items-center">
                                    <span>Status</span>
                                    <Chip
                                        color={item.isAvailable ? "success" : "danger"}
                                        radius="sm"
                                        size="sm"
                                        variant="flat"
                                    >
                                        {item.isAvailable ? "Available" : "Not Available"}
                                    </Chip>
                                </div>

                                <div className="flex gap-1 justify-between items-center">
                                    <span>Tags</span>

                                    {item.tags.length > 0 ? (
                                        <div className="flex gap-2 justify-end items-center flex-wrap">
                                            {item.tags.map((t) => (
                                                <Chip
                                                    key={t.tag.id}
                                                    color="default"
                                                    radius="sm"
                                                    size="sm"
                                                    variant="flat"
                                                >
                                                    {t.tag.name}
                                                </Chip>
                                            ))}
                                        </div>
                                    ) : (
                                        <span className="text-foreground-400">¯\_(ツ)_/¯</span>
                                    )}
                                </div>
                            </CardBody>
                            <CardFooter>
                                <ButtonGroup color="default" fullWidth={true} size="sm" variant="flat">
                                    <Button as={Link} href={`/servers/${item.id}/access-keys`}>
                                        Access Keys
                                    </Button>

                                    {canManageServers && (
                                        <Button as={Link} href={`/servers/${item.id}/settings`}>
                                            Settings
                                        </Button>
                                    )}

                                    <Button as={Link} href={`/servers/${item.id}/metrics`}>
                                        Metrics
                                    </Button>

                                    {canManageServers && (
                                        <Button
                                            color="danger"
                                            onPress={() => {
                                                setServerToRemove(item.id);
                                                removeServerConfirmModalDisclosure.onOpen();
                                            }}
                                        >
                                            Delete
                                        </Button>
                                    )}
                                </ButtonGroup>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </div>
        </>
    );
}
