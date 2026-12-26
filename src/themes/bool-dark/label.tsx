import type { ComponentProps, ReactNode } from "react";

import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import { textSizeClasses } from "@root/themes/shared/sizeClasses";
import { Star } from "lucide-react";

type TProps = ComponentProps<"label"> & {
    size?: "small" | "medium" | "large";
    required?: boolean;
    subChildren?: ReactNode;
};

export const Label = ({
    size = "medium",
    required = false,
    className = "",
    children,
    subChildren,
    ...rootProps
}: TProps) => (
    <label
        {...rootProps}
        className={macroJoin([
            "inline-flex",
            "flex-nowrap",
            "cursor-pointer",
            "select-none",
            "justify-start",
            "items-center",
            "gap-x-1",
            "mb-1.5"
        ])}>
        <span
            children={children}
            className={classJoiner(
                [...textSizeClasses[size], className],
                macroJoin([
                    "text-septenary",
                    "font-medium",
                    "transition-colors",
                    "duration-200",
                    "ease-out"
                ])
            )}
        />
        {required && (
            <Star
                size={8}
                className={macroJoin([
                    "text-error",
                    "fill-error",
                    "-translate-y-1"
                ])}
            />
        )}
        {subChildren}
    </label>
);
