import type { ComponentProps } from "react";

import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import { boxSizeClasses } from "@root/themes/shared/sizeClasses";

type TProps = ComponentProps<"div"> & {
    kind?: "normal" | "highlight" | "info" | "orange";
    size?: "small" | "medium" | "large";
};

const kindClasses = Object.freeze({
    normal: ["bg-slate-100", "text-slate-700"],
    highlight: [
        "bg-linear-to-br",
        "from-purple-600",
        "via-blue-600",
        "to-cyan-700",
        "text-white",
        "shadow-lg"
    ],
    info: [
        "bg-blue-50",
        "border",
        "border-blue-200",
        "text-blue-700",
        "shadow-md"
    ],
    orange: [
        "bg-orange-50",
        "border",
        "border-orange-200",
        "text-orange-700",
        "shadow-md"
    ]
});

const radiusClasses = Object.freeze({
    small: ["rounded-sm"],
    medium: ["rounded-md"],
    large: ["rounded-lg"]
});

export const IconBadge = ({
    size = "medium",
    kind = "normal",
    className = "",
    ...rootProps
}: TProps) => (
    <div
        {...rootProps}
        className={classJoiner(
            [
                ...kindClasses[kind],
                ...boxSizeClasses[size],
                ...radiusClasses[size],
                className
            ],
            macroJoin(["p-2", "flex", "items-center", "justify-center"])
        )}
    />
);
