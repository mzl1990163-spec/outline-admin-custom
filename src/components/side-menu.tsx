"use client";

import NextLink from "next/link";
import React from "react";
import { usePathname } from "next/navigation";
import { Button } from "@heroui/react";
import { useForm } from "react-hook-form";
import { UseDisclosureReturn } from "@heroui/use-disclosure";

import { HashtagIcon, HealthCheckIcon, Logo, ServersIcon, UserPasswordIcon } from "@/src/components/icons";
import { app } from "@/src/core/config";
import { logout } from "@/src/core/actions";
import { ThemeSwitch } from "@/src/components/theme-switch";
import { LanguageSwitch } from "@/src/components/language-switch";

const menuItems = [
    {
        label: "Servers",
        pathName: "/servers",
        icon: <ServersIcon size={24} />
    },
    {
        label: "Health Checks",
        pathName: "/health-checks",
        icon: <HealthCheckIcon size={24} />
    },
    {
        label: "Tags",
        pathName: "/tags",
        icon: <HashtagIcon size={24} />
    }
    // {
    //     label: "Settings",
    //     pathName: "#",
    //     icon: <SettingsIcon size={24} />
    // }
];

interface Props {
    drawerDisclosure?: UseDisclosureReturn;
    canManageAdmins?: boolean;
}

export const SideMenu = ({ drawerDisclosure, canManageAdmins = false }: Props) => {
    const currentPathname = usePathname();
    const logoutForm = useForm();

    const handleLogout = async () => {
        await logout();
    };

    const handleDrawerClose = () => {
        if (drawerDisclosure) {
            drawerDisclosure.onClose();
        }
    };

    return (
        <div className="flex flex-col justify-between gap-2 h-screen w-[316px] bg-default-50 dark:bg-content1 xl:fixed">
            <div className="mt-8">
                <div className="grid gap-4">
                    <NextLink
                        className="w-fit justify-self-center flex flex-col justify-start items-center gap-2"
                        href="/"
                    >
                        <Logo size={64} />
                        <p className="font-bold text-inherit">{app.name.toUpperCase()} </p>
                    </NextLink>

                    <div className="flex items-center justify-center">
                        <ThemeSwitch />
                        <LanguageSwitch />
                    </div>
                </div>

                <nav className="grid gap-6 mt-16 px-4">
                    {menuItems
                        .filter((item) => canManageAdmins || item.pathName === "/servers")
                        .map((item) => (
                            <NextLink
                                key={item.pathName}
                                className={`flex gap-2 items-center ${currentPathname.startsWith(item.pathName) ? "text-primary-500" : "text-default-500"}`}
                                href={item.pathName}
                                onClick={handleDrawerClose}
                            >
                                {item.icon}
                                <span>{item.label}</span>
                            </NextLink>
                        ))}
                    {canManageAdmins && (
                        <NextLink
                            className={`flex gap-2 items-center ${currentPathname.startsWith("/administrators") ? "text-primary-500" : "text-default-500"}`}
                            href="/administrators"
                            onClick={handleDrawerClose}
                        >
                            <UserPasswordIcon size={24} />
                            <span>Administrators</span>
                        </NextLink>
                    )}
                </nav>
            </div>

            <div className="p-2 grid gap-2">
                <form className="w-full" onSubmit={logoutForm.handleSubmit(handleLogout)}>
                    <Button
                        color="danger"
                        fullWidth={true}
                        isLoading={logoutForm.formState.isSubmitting}
                        type="submit"
                        variant="flat"
                    >
                        Logout
                    </Button>
                </form>
            </div>
        </div>
    );
};
