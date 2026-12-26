import type { ComponentProps } from "react";

import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import { boxSizeClasses } from "@root/themes/shared/sizeClasses";

type TProps = ComponentProps<"div"> & {
    kind?: "normal" | "highlight" | "info" | "orange";
    size?: "small" | "medium" | "large";
};

const kindClasses = Object.freeze({
    normal: ["bg-undenary", "text-septenary"],
    highlight: [
        "bg-linear-to-br",
        "from-quinary",
        "to-rose-900",
        "text-white",
        "shadow-lg"
    ],
    info: ["bg-info/10", "border", "border-info/30", "text-info"],
    orange: [
        "bg-orange-400/10",
        "border",
        "border-orange-400/30",
        "text-orange-300"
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
            macroJoin([
                "p-2",
                "transition-colors",
                "duration-200",
                "ease-out",
                "flex",
                "items-center",
                "justify-center"
            ])
        )}
    />
);
