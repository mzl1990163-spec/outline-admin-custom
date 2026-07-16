"use client";

import { Input, Pagination } from "@heroui/react";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { range } from "@heroui/shared-utils";

import { HealthCheckWithServerAndChannel } from "@/src/core/definitions";
import { PAGE_SIZE } from "@/src/core/config";
import { getHealthChecks, getHealthChecksCount } from "@/src/core/actions/health-check";
import HealthCheckListItem from "@/src/components/health-check-list-item";
import HealthCheckListItemSkeleton from "@/src/components/health-check-list-item-skeleton";

interface SearchFormProps {
    term: string;
}

export default function HealthCheckList() {
    const [healthChecks, setHealthChecks] = useState<HealthCheckWithServerAndChannel[]>([]);
    const [page, setPage] = useState<number>(1);
    const [totalItems, setTotalItems] = useState<number>(1);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [selectedTag, setSelectedTag] = useState<string>("all");

    const totalPage = Math.ceil(totalItems / PAGE_SIZE);

    const searchForm = useForm<SearchFormProps>();
    const handleSearch = async (data: SearchFormProps) => {
        const params = {
            term: data.term
        };

        const filteredServers = await getHealthChecks(params);
        const total = await getHealthChecksCount(params);

        setTotalItems(total);
        setHealthChecks(filteredServers);
        setPage(1);
    };

    const updateData = async (quietly: boolean = false) => {
        const params = { skip: (page - 1) * PAGE_SIZE, term: searchForm.getValues("term") };

        if (!quietly) {
            setIsLoading(true);
        }

        try {
            const data = await getHealthChecks(params);

            setHealthChecks(data);

            const count = await getHealthChecksCount(params);

            setTotalItems(count);
        } finally {
            if (!quietly) {
                setIsLoading(false);
            }
        }
    };

    useEffect(() => {
        updateData();

        const interval = setInterval(() => updateData(true), 30 * 1000);

        return () => clearInterval(interval);
    }, [page]);

    const availableTags = Array.from(
        new Map(healthChecks.flatMap((check) => check.server.tags.map(({ tag }) => [tag.id, tag] as const))).values()
    ).sort((a, b) => a.name.localeCompare(b.name));
    const visibleHealthChecks =
        selectedTag === "all"
            ? healthChecks
            : healthChecks.filter((check) => check.server.tags.some(({ tag }) => tag.id.toString() === selectedTag));

    return (
        <>
            <div className="grid gap-4">
                <div className="flex gap-2 items-center">
                    <h1 className="text-xl">Your Health Checks</h1>
                </div>

                <div className="flex justify-between items-center gap-2">
                    <form onSubmit={searchForm.handleSubmit(handleSearch)}>
                        <Input
                            className="w-fit"
                            placeholder="Name [+Enter]"
                            startContent={<>🔍</>}
                            variant="faded"
                            {...searchForm.register("term")}
                        />
                    </form>
                    <label className="flex items-center gap-2 rounded-xl bg-default-100 px-3 py-2 text-sm">
                        <span className="text-default-500">Tag</span>
                        <select
                            aria-label="Filter health checks by tag"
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

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {isLoading && range(1, 6).map((item) => <HealthCheckListItemSkeleton key={item} />)}
                    {!isLoading && visibleHealthChecks.length === 0 && (
                        <div className="w-full rounded-xl border border-default-200 bg-default-50 p-8 text-center">
                            <p className="font-medium">No health checks yet</p>
                            <p className="mt-2 text-sm text-default-500">
                                Add an Outline server first. Its health check will appear after the background check
                                runs.
                            </p>
                        </div>
                    )}
                    {!isLoading && visibleHealthChecks.map((item) => <HealthCheckListItem key={item.id} item={item} />)}
                </div>

                {!isLoading && totalPage > 1 && healthChecks.length > 0 && (
                    <div className="flex justify-center">
                        <Pagination initialPage={page} total={totalPage} variant="light" onChange={setPage} />
                    </div>
                )}
            </div>
        </>
    );
}
