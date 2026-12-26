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
        "border-undenary",
        "bg-octonary",
        "text-white",
        "enabled:hover:border-temporary",
        "enabled:hover:bg-undenary"
    ],
    primary: [
        "border-quinary",
        "bg-quinary",
        "text-white",
        "enabled:hover:brightness-90"
    ],
    warning: [
        "border-warning",
        "bg-warning",
        "text-nonary",
        "enabled:hover:brightness-90"
    ],
    danger: [
        "border-error",
        "bg-error/10",
        "text-error",
        "enabled:hover:bg-error/20"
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
                "enabled:active:scale-[0.97]",
                "border",
                "rounded-xl",
                "font-semibold",
                "transition",
                "ease-out",
                "duration-200",
                "w-fit",
                "outline-hidden",
                "focus-visible:shadow-[0_0_0_3px]",
                "focus-visible:shadow-secondary/50",
                "focus-visible:border-secondary",
                "opacity-100",
                "disabled:opacity-60"
            ])
        )}
        children={
            !isValidElement(children) ? (
                <div className={macroJoin(["flex", "items-center", "w-full"])}>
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
