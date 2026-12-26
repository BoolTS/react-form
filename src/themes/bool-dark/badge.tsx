import type { ReactNode } from "react";

import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import { badgeSizeClasses } from "@root/themes/shared/sizeClasses";

type TProps = {
    kind?: keyof typeof kindClasses;
    size?: "small" | "medium" | "large";
    title?: string;
    className?: string | Array<string>;
    children?: ReactNode;
};

const kindClasses = Object.freeze({
    normal: ["bg-nonary", "text-septenary", "ring-undenary"],
    primary: ["bg-primary/10", "text-secondary", "ring-primary/30"],
    success: ["bg-success/10", "text-success", "ring-success/30"],
    warning: ["bg-warning/10", "text-warning", "ring-warning/30"],
    danger: ["bg-error/10", "text-error", "ring-error/30"],
    info: ["bg-info/10", "text-info", "ring-info/30"],
    indigo: ["bg-indigo-400/10", "text-indigo-300", "ring-indigo-400/30"],
    purple: ["bg-purple-400/10", "text-purple-300", "ring-purple-400/30"],
    pink: ["bg-pink-400/10", "text-pink-300", "ring-pink-400/30"],
    orange: ["bg-orange-400/10", "text-orange-300", "ring-orange-400/30"]
});

export const Badge = ({
    kind = "normal",
    size = "medium",
    className = [],
    children,
    title
}: TProps) => {
    return (
        <span
            title={title}
            className={classJoiner(
                [
                    ...kindClasses[kind],
                    ...badgeSizeClasses[size],
                    ...[className].flat()
                ],
                macroJoin([
                    "inline-block",
                    "rounded-full",
                    "ring-1",
                    "ring-inset",
                    "transition-colors",
                    "duration-200",
                    "ease-out"
                ])
            )}
            children={children}
        />
    );
};
