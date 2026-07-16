import React from "react";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentSession } from "@/src/core/session";
import { SUPER_ADMIN_ROLE } from "@/src/core/config";

import { createPageTitle } from "@/src/core/utils";
import ServerAddForm from "@/src/components/server-add-form";

export const metadata: Metadata = {
    title: createPageTitle("Add Server")
};

export default async function AddServerPage() {
    const session = await currentSession();
    if (session.role !== SUPER_ADMIN_ROLE) redirect("/servers");
    return <ServerAddForm />;
}
