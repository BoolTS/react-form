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
    normal: ["bg-slate-50", "text-slate-600", "ring-slate-500/20"],
    primary: ["bg-blue-50", "text-blue-700", "ring-blue-700/10"],
    success: ["bg-green-50", "text-green-700", "ring-green-600/20"],
    warning: ["bg-yellow-50", "text-yellow-800", "ring-yellow-600/20"],
    danger: ["bg-red-50", "text-red-700", "ring-red-600/10"],
    info: ["bg-sky-50", "text-sky-700", "ring-sky-700/10"],
    indigo: ["bg-indigo-50", "text-indigo-700", "ring-indigo-700/10"],
    purple: ["bg-purple-50", "text-purple-700", "ring-purple-700/10"],
    pink: ["bg-pink-50", "text-pink-700", "ring-pink-700/10"],
    orange: ["bg-orange-50", "text-orange-800", "ring-orange-600/20"]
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
                    "rounded-md",
                    "ring-1",
                    "ring-inset"
                ])
            )}
            children={children}
        />
    );
};
