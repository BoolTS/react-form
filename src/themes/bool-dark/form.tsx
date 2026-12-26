import type { ComponentProps } from "react";

import { Form as CoreForm } from "@root/core";

type TProps = ComponentProps<typeof CoreForm>;

export const Form = ({ onSubmit, ...props }: TProps) => {
    const handleSubmit = (
        args: Parameters<NonNullable<TProps["onSubmit"]>>[number]
    ) => {
        args.event.preventDefault();

        onSubmit?.(args);
    };

    return <CoreForm {...props} onSubmit={handleSubmit} />;
};
