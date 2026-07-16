"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button, Input, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, useDisclosure } from "@heroui/react";
import { useRouter } from "next/navigation";

import ConfirmModal from "@/src/components/modals/confirm-modal";
import { changeAdminPassword, createAdminUser, deleteAdminUser, setAdminServerAccess } from "@/src/core/actions/user";
import { ADMIN_ROLE, SUPER_ADMIN_ROLE } from "@/src/core/config";

type AdminUser = {
    id: number;
    username: string;
    role: string;
    enabled: boolean;
    createdAt: Date;
    updatedAt: Date | null;
    serverAccess: { serverId: number }[];
};
type ManagedServer = { id: number; name: string; hostnameOrIp: string };

type CreateFields = { username: string; password: string; role: string };
type PasswordFields = { password: string; confirmPassword: string };

function ErrorMessage({ message }: { message?: string }) {
    if (!message) return null;
    return <p className="text-danger text-sm whitespace-pre-wrap">{message}</p>;
}

function AdminUserRow({
    user,
    currentUserId,
    servers
}: {
    user: AdminUser;
    currentUserId: number;
    servers: ManagedServer[];
}) {
    const router = useRouter();
    const deleteDisclosure = useDisclosure();
    const passwordDisclosure = useDisclosure();
    const accessDisclosure = useDisclosure();
    const [selectedServers, setSelectedServers] = useState<number[]>(user.serverAccess.map((item) => item.serverId));
    const [accessSaving, setAccessSaving] = useState(false);
    const [deleteError, setDeleteError] = useState<string>();
    const [passwordError, setPasswordError] = useState<string>();
    const passwordForm = useForm<PasswordFields>();

    const remove = async () => {
        setDeleteError(undefined);
        try {
            await deleteAdminUser(user.id);
            router.refresh();
        } catch (error) {
            setDeleteError(String(error));
            throw error;
        }
    };

    const changePassword = async (data: PasswordFields) => {
        setPasswordError(undefined);

        if (data.password !== data.confirmPassword) {
            passwordForm.setError("confirmPassword", { message: "Passwords do not match." });
            return;
        }

        try {
            await changeAdminPassword(user.id, data.password);
            passwordForm.reset();
            passwordDisclosure.onClose();
        } catch (error) {
            setPasswordError(String(error));
        }
    };

    return (
        <>
            <ConfirmModal
                body={
                    <div className="grid gap-3">
                        <p>
                            Are you sure you want to delete <strong>{user.username}</strong>?
                        </p>
                        <p className="text-sm text-default-500">This action cannot be undone.</p>
                        <ErrorMessage message={deleteError} />
                    </div>
                }
                confirmLabel="Delete administrator"
                disclosure={deleteDisclosure}
                isDismissable={true}
                title="Confirm deletion"
                onConfirm={remove}
            />

            <Modal
                isDismissable={false}
                isKeyboardDismissDisabled={true}
                isOpen={passwordDisclosure.isOpen}
                onOpenChange={passwordDisclosure.onOpenChange}
            >
                <ModalContent>
                    <form onSubmit={passwordForm.handleSubmit(changePassword)}>
                        <ModalHeader>Change password for {user.username}</ModalHeader>
                        <ModalBody className="grid gap-3">
                            <Input
                                errorMessage={passwordForm.formState.errors.password?.message}
                                isInvalid={!!passwordForm.formState.errors.password}
                                label="New password"
                                type="password"
                                {...passwordForm.register("password", {
                                    required: "New password is required.",
                                    minLength: { value: 10, message: "Password must be at least 10 characters." }
                                })}
                            />
                            <Input
                                errorMessage={passwordForm.formState.errors.confirmPassword?.message}
                                isInvalid={!!passwordForm.formState.errors.confirmPassword}
                                label="Confirm new password"
                                type="password"
                                {...passwordForm.register("confirmPassword", {
                                    required: "Please confirm the new password."
                                })}
                            />
                            <ErrorMessage message={passwordError} />
                        </ModalBody>
                        <ModalFooter>
                            <Button
                                isDisabled={passwordForm.formState.isSubmitting}
                                variant="flat"
                                onPress={() => {
                                    passwordForm.reset();
                                    setPasswordError(undefined);
                                    passwordDisclosure.onClose();
                                }}
                            >
                                Cancel
                            </Button>
                            <Button color="primary" isLoading={passwordForm.formState.isSubmitting} type="submit">
                                Confirm change
                            </Button>
                        </ModalFooter>
                    </form>
                </ModalContent>
            </Modal>

            <Modal isOpen={accessDisclosure.isOpen} onOpenChange={accessDisclosure.onOpenChange}>
                <ModalContent>
                    <ModalHeader>Assign servers to {user.username}</ModalHeader>
                    <ModalBody>
                        <p className="text-sm text-default-500">
                            This administrator will only see and manage keys on selected servers.
                        </p>
                        <div className="grid gap-2 max-h-80 overflow-y-auto">
                            {servers.map((server) => (
                                <label key={server.id} className="flex items-center gap-3 rounded-lg bg-default-50 p-3">
                                    <input
                                        type="checkbox"
                                        checked={selectedServers.includes(server.id)}
                                        onChange={(event) =>
                                            setSelectedServers((current) =>
                                                event.target.checked
                                                    ? [...current, server.id]
                                                    : current.filter((id) => id !== server.id)
                                            )
                                        }
                                    />
                                    <span>
                                        {server.name}{" "}
                                        <small className="text-default-500">({server.hostnameOrIp})</small>
                                    </span>
                                </label>
                            ))}
                        </div>
                    </ModalBody>
                    <ModalFooter>
                        <Button variant="flat" onPress={accessDisclosure.onClose}>
                            Cancel
                        </Button>
                        <Button
                            color="primary"
                            isLoading={accessSaving}
                            onPress={async () => {
                                setAccessSaving(true);
                                try {
                                    await setAdminServerAccess(user.id, selectedServers);
                                    accessDisclosure.onClose();
                                    router.refresh();
                                } finally {
                                    setAccessSaving(false);
                                }
                            }}
                        >
                            Save access
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            <tr className="border-b border-default-200 last:border-0">
                <td className="px-4 py-4 font-medium">
                    <div className="flex flex-wrap items-center gap-2">
                        <span>{user.username}</span>
                        {user.id === currentUserId && (
                            <span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs text-primary-700">
                                You
                            </span>
                        )}
                    </div>
                </td>
                <td className="px-4 py-4 text-default-600">
                    {user.role === SUPER_ADMIN_ROLE ? "Super administrator" : "Administrator"}
                </td>
                <td className="px-4 py-4">
                    <span
                        className={`rounded-full px-2 py-1 text-xs ${
                            user.enabled ? "bg-success-100 text-success-700" : "bg-default-100 text-default-500"
                        }`}
                    >
                        {user.enabled ? "Enabled" : "Disabled"}
                    </span>
                </td>
                <td className="px-4 py-4">
                    <div className="flex flex-wrap justify-end gap-2">
                        {user.role !== SUPER_ADMIN_ROLE && (
                            <Button size="sm" variant="flat" onPress={accessDisclosure.onOpen}>
                                Assign servers
                            </Button>
                        )}
                        <Button size="sm" variant="flat" onPress={passwordDisclosure.onOpen}>
                            Change password
                        </Button>
                        <Button
                            color="danger"
                            isDisabled={user.id === currentUserId}
                            size="sm"
                            variant="flat"
                            onPress={deleteDisclosure.onOpen}
                        >
                            Delete
                        </Button>
                    </div>
                </td>
            </tr>
        </>
    );
}

export default function AdminUsersManager({
    users,
    currentUserId,
    servers
}: {
    users: AdminUser[];
    currentUserId: number;
    servers: ManagedServer[];
}) {
    const router = useRouter();
    const [error, setError] = useState<string>();
    const form = useForm<CreateFields>({ defaultValues: { role: ADMIN_ROLE } });

    const create = async (data: CreateFields) => {
        setError(undefined);
        try {
            await createAdminUser(data);
            form.reset({ username: "", password: "", role: ADMIN_ROLE });
            router.refresh();
        } catch (createError) {
            setError(String(createError));
        }
    };

    return (
        <div className="grid gap-8 max-w-5xl mx-auto pb-10">
            <div>
                <h1 className="text-2xl font-semibold">Administrators</h1>
                <p className="text-default-500 mt-1">Create accounts and manage administrator access.</p>
            </div>

            <form className="grid gap-4 rounded-xl bg-default-50 p-5" onSubmit={form.handleSubmit(create)}>
                <h2 className="text-lg font-semibold">Create administrator</h2>
                <div className="grid md:grid-cols-3 gap-4">
                    <Input label="Username" variant="underlined" {...form.register("username", { required: true })} />
                    <Input
                        label="Initial password"
                        minLength={10}
                        type="password"
                        variant="underlined"
                        {...form.register("password", { required: true })}
                    />
                    <label className="grid gap-1 text-sm">
                        <span>Role</span>
                        <select className="rounded-lg bg-default-100 p-2" {...form.register("role")}>
                            <option value={ADMIN_ROLE}>Administrator</option>
                            <option value={SUPER_ADMIN_ROLE}>Super administrator</option>
                        </select>
                    </label>
                </div>
                <ErrorMessage message={error} />
                <Button
                    className="justify-self-end"
                    color="primary"
                    isLoading={form.formState.isSubmitting}
                    type="submit"
                >
                    Create administrator
                </Button>
            </form>

            <section className="overflow-hidden rounded-xl border border-default-200 bg-content1">
                <div className="border-b border-default-200 px-4 py-4">
                    <h2 className="text-lg font-semibold">Existing administrators</h2>
                    <p className="text-sm text-default-500">{users.length} administrator account(s)</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left">
                        <thead className="bg-default-50 text-sm text-default-500">
                            <tr>
                                <th className="px-4 py-3 font-medium">Username</th>
                                <th className="px-4 py-3 font-medium">Role</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                                <th className="px-4 py-3 text-right font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <AdminUserRow
                                    key={user.id}
                                    currentUserId={currentUserId}
                                    servers={servers}
                                    user={user}
                                />
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}
