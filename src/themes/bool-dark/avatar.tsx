import type { ComponentProps } from "react";

import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import {
    boxIconSizeClasses,
    boxSizeClasses
} from "@root/themes/shared/sizeClasses";
import { User } from "lucide-react";

type TProps = ComponentProps<"div"> & {
    size?: "small" | "medium" | "large";
};

export const Avatar = ({
    size = "medium",
    className = "",
    ...props
}: TProps) => {
    return (
        <div
            {...props}
            className={classJoiner(
                [...boxSizeClasses[size], className],
                macroJoin([
                    "bg-undenary",
                    "rounded-full",
                    "flex",
                    "justify-center",
                    "items-center",
                    "cursor-pointer",
                    "hover:brightness-125",
                    "transition",
                    "duration-200",
                    "ease-out"
                ])
            )}>
            <User
                strokeWidth={1.5}
                className={classJoiner(
                    boxIconSizeClasses[size],
                    "text-tertiary"
                )}
            />
        </div>
    );
};
