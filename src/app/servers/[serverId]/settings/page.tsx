import React from "react";
import { notFound, redirect } from "next/navigation";
import { currentSession } from "@/src/core/session";
import { SUPER_ADMIN_ROLE } from "@/src/core/config";
import { Metadata } from "next";

import { getServerByIdWithTags } from "@/src/core/actions/server";
import ServerEditForm from "@/src/components/server-edit-form";
import { createPageTitle } from "@/src/core/utils";
import { getTags } from "@/src/core/actions/tags";

interface Props {
    params: { serverId: string };
}

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: createPageTitle("Server Settings")
};

export default async function ServerSettingsPage({ params }: Props) {
    const session = await currentSession();
    if (session.role !== SUPER_ADMIN_ROLE) redirect("/servers");
    const server = await getServerByIdWithTags(parseInt(params.serverId));

    if (!server) {
        notFound();
    }

    const tags = await getTags({ take: 1000 });

    return <ServerEditForm server={server} tags={tags} />;
}
