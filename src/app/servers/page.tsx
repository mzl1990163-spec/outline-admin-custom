import { Metadata } from "next";

import ServersList from "@/src/components/servers-list";
import { getServersWithTags } from "@/src/core/actions/server";
import { createPageTitle } from "@/src/core/utils";
import { currentSession } from "@/src/core/session";
import { SUPER_ADMIN_ROLE } from "@/src/core/config";

export const metadata: Metadata = {
    title: createPageTitle("Servers")
};

export default async function ServersPage() {
    const servers = await getServersWithTags({}, true);
    const session = await currentSession();

    return <ServersList canManageServers={session.role === SUPER_ADMIN_ROLE} data={servers} />;
}
