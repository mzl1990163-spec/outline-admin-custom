"use client";

import { useForm } from "react-hook-form";
import { Button, Input } from "@heroui/react";

import { checkCredentials, login } from "@/src/core/actions";
import { Logo } from "@/src/components/icons";

interface FormProps {
    username: string;
    password: string;
}

export default function LoginForm() {
    const form = useForm<FormProps>();

    const actualSubmit = async (data: FormProps) => {
        const user = await checkCredentials(data.username, data.password);

        if (user) {
            await login(user);
        } else {
            form.setError("password", { type: "custom", message: "Incorrect username or password." });
        }
    };

    return (
        <form
            className="flex flex-col items-center justify-center gap-2 min-h-[64vh]"
            onSubmit={form.handleSubmit(actualSubmit)}
        >
            <div className="mb-8">
                <Logo size={86} />
            </div>

            <Input
                className="w-[264px]"
                color="primary"
                errorMessage={form.formState.errors.username?.message}
                isInvalid={!!form.formState.errors.username}
                label="Username"
                placeholder="Enter your username"
                variant="underlined"
                {...form.register("username", {
                    required: true,
                    maxLength: 32
                })}
            />

            <Input
                className="w-[264px]"
                color="primary"
                errorMessage={form.formState.errors.password?.message}
                isInvalid={!!form.formState.errors.password}
                label="Password"
                placeholder="Enter your password"
                type="password"
                variant="underlined"
                {...form.register("password", {
                    required: true,
                    maxLength: 64
                })}
            />

            <Button
                className="w-[264px]"
                color="primary"
                isLoading={form.formState.isSubmitting || form.formState.isSubmitSuccessful}
                type="submit"
                variant="shadow"
            >
                Login
            </Button>
        </form>
    );
}
