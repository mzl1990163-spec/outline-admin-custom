import { Metadata } from "next";
import { redirect } from "next/navigation";

import { createPageTitle } from "@/src/core/utils";
import { currentSession } from "@/src/core/session";
import { getAdminUsers, getAllServersForAdministration } from "@/src/core/actions/user";
import { SUPER_ADMIN_ROLE } from "@/src/core/config";
import AdminUsersManager from "@/src/components/admin-users-manager";

export const metadata: Metadata = {
    title: createPageTitle("Administrators")
};

export default async function AdministratorsPage() {
    const session = await currentSession();
    if (session.role !== SUPER_ADMIN_ROLE) redirect("/servers");

    const [users, servers] = await Promise.all([getAdminUsers(), getAllServersForAdministration()]);
    return <AdminUsersManager currentUserId={session.userId!} servers={servers} users={users} />;
}
