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
            "mb-2"
        ])}>
        <span
            children={children}
            className={classJoiner(
                [...textSizeClasses[size], className],
                macroJoin(["text-slate-700", "font-normal"])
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
