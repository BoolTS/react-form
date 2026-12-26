import type { ComponentProps, ReactNode } from "react";

import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import {
    buttonSizeClasses,
    iconSizeClasses
} from "@root/themes/shared/sizeClasses";
import { RotateCw } from "lucide-react";
import { isValidElement } from "react";

type TProps = Omit<ComponentProps<"button">, "className"> & {
    kind?: "normal" | "primary" | "warning" | "danger";
    size?: "small" | "medium" | "large";
    className?: string | Array<string>;
    labelClassName?: string;
    content?: ReactNode;
    startIcon?: ReactNode;
    endIcon?: ReactNode;
    loading?: boolean;
};

const kindClasses = Object.freeze({
    normal: [
        "bg-white",
        "border",
        "border-slate-300",
        "text-slate-900",
        "enabled:hover:bg-slate-50"
    ],
    primary: [
        "bg-blue-600",
        "border",
        "border-blue-600",
        "text-white",
        "enabled:hover:border-blue-700",
        "enabled:hover:bg-blue-700"
    ],
    warning: [
        "bg-yellow-400",
        "border",
        "border-yellow-400",
        "text-slate-900",
        "enabled:hover:border-yellow-500",
        "enabled:hover:bg-yellow-500"
    ],
    danger: [
        "bg-red-600",
        "border",
        "border-red-600",
        "text-white",
        "enabled:hover:border-red-700",
        "enabled:hover:bg-red-700"
    ]
});

export const Button = ({
    kind = "normal",
    size = "medium",
    className = [],
    labelClassName = "",
    startIcon,
    endIcon,
    loading,
    disabled = false,
    children,
    ...rootProps
}: TProps) => (
    <button
        {...rootProps}
        disabled={disabled || loading}
        aria-busy={loading}
        className={classJoiner(
            [
                ...kindClasses[kind],
                ...buttonSizeClasses[size],
                ...[className].flat()
            ],
            macroJoin([
                "enabled:cursor-pointer",
                "rounded-lg",
                "transition-all",
                "ease-linear",
                "duration-200",
                "w-fit",
                "outline-none",
                "focus-visible:shadow-blue-500",
                "focus-visible:shadow-[0_0_0_2px]",
                "opacity-100",
                "disabled:opacity-60"
            ])
        )}
        children={
            !isValidElement(children) ? (
                <div
                    className={macroJoin([
                        "flex",
                        "items-center",
                        "size-full"
                    ])}>
                    <div
                        className={macroJoin([
                            "grow",
                            "flex",
                            "items-center",
                            "transition-all",
                            "duration-150",
                            "ease-linear",
                            "gap-x-2"
                        ])}>
                        {startIcon && (
                            <div className="grow-0" children={startIcon} />
                        )}
                        {children && (
                            <div
                                className={classJoiner(
                                    labelClassName,
                                    macroJoin(["grow", "truncate"])
                                )}
                                children={children}
                            />
                        )}
                        {endIcon && (
                            <div className="grow-0" children={endIcon} />
                        )}
                    </div>
                    {loading !== undefined && (
                        <div
                            className={classJoiner(
                                !loading ? [] : ["max-w-8!"],
                                macroJoin([
                                    "overflow-hidden",
                                    "transition-all",
                                    "ease-linear",
                                    "duration-150",
                                    "max-w-0"
                                ])
                            )}>
                            <RotateCw
                                strokeWidth={1.5}
                                className={classJoiner(
                                    iconSizeClasses[size],
                                    macroJoin([
                                        "shrink-0",
                                        "animate-spin",
                                        "ms-2"
                                    ])
                                )}
                            />
                        </div>
                    )}
                </div>
            ) : (
                children
            )
        }
    />
);
