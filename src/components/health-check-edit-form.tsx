"use client";

import React, { useState } from "react";
import { HealthCheck } from "@prisma/client";
import { useForm } from "react-hook-form";
import { Button, Input, Link, Tooltip, useDisclosure } from "@heroui/react";
import { useRouter } from "next/navigation";

import { updateHealthCheck } from "@/src/core/actions/health-check";
import MessageModal from "@/src/components/modals/message-modal";
import { ArrowLeftIcon } from "@/src/components/icons";

interface Props {
    healthCheck: HealthCheck;
}

type FormFields = {
    interval: number;
};

export default function HealthCheckEditForm({ healthCheck }: Props) {
    const router = useRouter();

    const form = useForm<FormFields>({
        defaultValues: {
            interval: healthCheck.interval
        },
        shouldUnregister: false
    });

    const { register, handleSubmit, formState } = form;

    const errorModalDisclosure = useDisclosure();
    const [errorMessage, setErrorMessage] = useState<string>();

    const actualSubmit = async (data: FormFields) => {
        try {
            await updateHealthCheck({
                id: healthCheck.id,
                notificationChannelId: null,
                notificationCooldown: healthCheck.notificationCooldown,
                interval: data.interval
            });

            router.push("/health-checks");
        } catch (error) {
            setErrorMessage((error as object).toString());
            errorModalDisclosure.onOpen();
        }
    };

    return (
        <>
            <MessageModal
                body={
                    <div className="grid gap-2">
                        <pre className="text-sm break-words whitespace-pre-wrap text-danger-500">{errorMessage}</pre>
                    </div>
                }
                disclosure={errorModalDisclosure}
                title="Error!"
            />
            <div className="grid gap-6">
                <section className="flex justify-start items-center gap-2">
                    <Tooltip closeDelay={100} color="default" content="Health checks" delay={600} size="sm">
                        <Button isIconOnly as={Link} href="/health-checks" size="sm" variant="light">
                            <ArrowLeftIcon size={20} />
                        </Button>
                    </Tooltip>

                    <h1 className="text-xl">Health Check Details</h1>
                </section>

                <form className="w-full max-w-[464px] grid gap-4" onSubmit={handleSubmit(actualSubmit)}>
                    <Input
                        color="primary"
                        description="Time (in minutes) between each server status check"
                        errorMessage={formState.errors.interval?.message}
                        isInvalid={!!formState.errors.interval}
                        label="Interval"
                        max={10000}
                        min={1}
                        placeholder="e.g. 5"
                        type="number"
                        variant="underlined"
                        {...register("interval", { valueAsNumber: true, required: "Interval is required" })}
                    />

                    <Button
                        color="primary"
                        isLoading={formState.isSubmitting || formState.isSubmitSuccessful}
                        type="submit"
                        variant="shadow"
                    >
                        Save
                    </Button>
                </form>
            </div>
        </>
    );
}
