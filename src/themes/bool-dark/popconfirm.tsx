import type { ComponentProps } from "react";

import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import {
    panelIconSizeClasses,
    panelSizeClasses,
    panelTitleSizeClasses,
    textSizeClasses
} from "@root/themes/shared/sizeClasses";
import { useOverlay } from "@root/themes/shared/useOverlay";
import { useViewportShift } from "@root/themes/shared/useViewportShift";
import { AlertTriangle, CircleAlert, Info } from "lucide-react";
import { useState } from "react";
import { Button } from "./button";

type TProps = ComponentProps<"div"> &
    Partial<{
        kind: "normal" | "warning" | "danger" | "alert";
        size: "small" | "medium" | "large";
        description: string;
        visible: boolean;
        showIcon: boolean;
        showFooter: boolean;
        closeOnClickOutside: boolean;
        placement:
            | "top"
            | "bottom"
            | "left"
            | "right"
            | "topLeft"
            | "topRight"
            | "bottomLeft"
            | "bottomRight"
            | "leftTop"
            | "leftBottom"
            | "rightTop"
            | "rightBottom";
        cancelText: string;
        confirmText: string;
        cancelCallback: () => void | Promise<void>;
        confirmCallback: () => void | Promise<void>;
        closeCallback: () => void;
    }>;

const kindClasses = Object.freeze({
    normal: ["border-undenary"],
    warning: ["border-warning"],
    danger: ["border-error"],
    alert: ["border-temporary"]
});

const placementContainerClasses = Object.freeze({
    top: ["w-full", "h-0", "top-0", "left-0"],
    topLeft: ["w-full", "h-0", "top-0", "left-0"],
    topRight: ["w-full", "h-0", "top-0", "right-0"],
    bottom: ["w-full", "h-0", "bottom-0", "left-0"],
    bottomLeft: ["w-full", "h-0", "bottom-0", "left-0"],
    bottomRight: ["w-full", "h-0", "bottom-0", "right-0"],
    left: ["w-0", "h-full", "top-0", "left-0"],
    leftTop: ["w-0", "h-full", "top-0", "left-0"],
    leftBottom: ["w-0", "h-full", "bottom-0", "left-0"],
    right: ["w-0", "h-full", "top-0", "right-0"],
    rightTop: ["w-0", "h-full", "top-0", "right-0"],
    rightBottom: ["w-0", "h-full", "top-0", "bottom-0"]
});

const placementClasses = Object.freeze({
    top: ["bottom-[calc(100%+0.5rem)]", "left-1/2", "-translate-x-1/2"],
    topLeft: ["bottom-[calc(100%+0.5rem)]", "-left-3"],
    topRight: ["bottom-[calc(100%+0.5rem)]", "-right-3"],
    bottom: ["top-[calc(100%+0.5rem)]", "left-1/2", "-translate-x-1/2"],
    bottomLeft: ["top-[calc(100%+0.5rem)]", "-left-3"],
    bottomRight: ["top-[calc(100%+0.5rem)]", "-right-3"],
    left: ["right-[calc(100%+0.5rem)]", "top-1/2", "-translate-y-1/2"],
    leftTop: ["right-[calc(100%+0.5rem)]", "-top-3"],
    leftBottom: ["right-[calc(100%+0.5rem)]", "-bottom-3"],
    right: ["left-[calc(100%+0.5rem)]", "top-1/2", "-translate-y-1/2"],
    rightTop: ["left-[calc(100%+0.5rem)]", "-top-3"],
    rightBottom: ["left-[calc(100%+0.5rem)]", "-bottom-3"]
});

const arrowClasses = Object.freeze({
    top: ["-top-3", "left-1/2", "-translate-x-1/2", "-rotate-45"],
    topLeft: ["-top-3", "left-[35%]", "-rotate-45"],
    topRight: ["-top-3", "right-[35%]", "-rotate-45"],
    bottom: ["-bottom-3", "left-1/2", "-translate-x-1/2", "rotate-135"],
    bottomLeft: ["-bottom-3", "left-[35%]", "rotate-135"],
    bottomRight: ["-bottom-3", "right-[35%]", "rotate-135"],
    left: ["-left-3", "top-1/2", "-translate-y-1/2", "-rotate-135"],
    leftTop: ["-left-3", "top-[35%]", "-rotate-135"],
    leftBottom: ["-left-3", "bottom-3", "-rotate-135"],
    right: ["-right-3", "top-1/2", "-translate-y-1/2", "rotate-45"],
    rightTop: ["-right-3", "top-[35%]", "rotate-45"],
    rightBottom: ["-right-3", "bottom-[35%]", "rotate-45"]
});

const icons = Object.freeze({
    normal: Info,
    warning: CircleAlert,
    danger: AlertTriangle,
    alert: AlertTriangle
});

const iconClasses = Object.freeze({
    normal: ["text-info"],
    warning: ["text-warning"],
    danger: ["text-error"],
    alert: ["text-tertiary"]
});

/**
 * Confirmation popover anchored to its children. Set `closeOnClickOutside` to
 * `false` when it shows a message that must stay, such as a validation error.
 */
export const Popconfirm = ({
    kind = "normal",
    size = "medium",
    placement = "bottom",
    confirmText = "Confirm",
    cancelText = "Cancel",
    visible = false,
    showFooter = true,
    showIcon = true,
    closeOnClickOutside = true,
    children,
    className = "",
    title,
    description,
    confirmCallback,
    cancelCallback,
    closeCallback,
    ...rootProps
}: TProps) => {
    const Icon = icons[kind];
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const { elementRef, isVisible, isClosing, close } = useOverlay({
        visible,
        closeOnClickOutside,
        closeCallback
    });
    const panelRef = useViewportShift({ anchorRef: elementRef, isVisible });

    /**
     * Closes after a successful confirmation. When the callback fails, the
     * popover stays open and usable, and the error is reported to the browser.
     */
    const handleConfirmClick = async () => {
        const result = confirmCallback?.();

        if (result instanceof Promise) {
            setIsLoading(true);

            const isConfirmed = await result.then(
                () => true,
                (error: unknown) => {
                    reportError(error);
                    return false;
                }
            );

            setIsLoading(false);

            if (!isConfirmed) {
                return;
            }
        }

        close();
    };

    const handleCancelClick = () => {
        close();
        cancelCallback?.();
    };

    return (
        <div
            {...rootProps}
            ref={elementRef}
            className={classJoiner([
                "relative",
                "block",
                !isVisible ? "z-40" : "z-50"
            ])}>
            {isVisible && (
                <div
                    className={classJoiner(
                        isClosing
                            ? [
                                  "animate-modal-hide",
                                  ...placementContainerClasses[placement]
                              ]
                            : [
                                  "animate-modal-show",
                                  ...placementContainerClasses[placement]
                              ],
                        macroJoin(["absolute", "opacity-0"])
                    )}>
                    <div
                        ref={panelRef}
                        className={classJoiner(
                            [
                                ...kindClasses[kind],
                                ...placementClasses[placement],
                                ...panelSizeClasses[size],
                                className
                            ],
                            macroJoin([
                                "z-40",
                                "border",
                                "absolute",
                                "bg-octonary",
                                "text-septenary",
                                "border",

                                "rounded-lg",
                                "shadow-lg",
                                "transition-colors",
                                "duration-200",
                                "ease-out",
                                "min-w-48",
                                "max-w-[calc(100vw-1rem)]",
                                "w-fit"
                            ])
                        )}
                        onClick={(e) => e.stopPropagation()}>
                        <div
                            className={classJoiner(
                                !showFooter ? [] : ["mb-3"],
                                macroJoin(["flex", "gap-x-2"])
                            )}>
                            {showIcon && (
                                <div
                                    className="grow-0"
                                    children={
                                        <Icon
                                            strokeWidth={1.25}
                                            className={classJoiner([
                                                ...iconClasses[kind],
                                                ...panelIconSizeClasses[size]
                                            ])}
                                        />
                                    }
                                />
                            )}
                            <div className="grow">
                                {title && (
                                    <h5
                                        className={classJoiner(
                                            [
                                                ...panelTitleSizeClasses[size],
                                                ...(!description
                                                    ? []
                                                    : ["mb-1"])
                                            ],
                                            macroJoin([
                                                "font-heading",
                                                "font-medium",
                                                "text-white",
                                                "sm:whitespace-nowrap"
                                            ])
                                        )}
                                        children={title}
                                    />
                                )}
                                {description && (
                                    <p
                                        className={classJoiner(
                                            textSizeClasses[size]
                                        )}
                                        children={description}
                                    />
                                )}
                            </div>
                        </div>
                        {showFooter && (
                            <div
                                className={macroJoin([
                                    "flex",
                                    "gap-x-2",
                                    "items-center",
                                    "justify-end"
                                ])}>
                                <div className="grow-0">
                                    <Button
                                        type="button"
                                        kind="normal"
                                        size={
                                            size === "large"
                                                ? "medium"
                                                : "small"
                                        }
                                        children={cancelText}
                                        onClick={handleCancelClick}
                                        disabled={isLoading}
                                    />
                                </div>
                                <div className="grow-0">
                                    <Button
                                        type="button"
                                        kind="primary"
                                        size={
                                            size === "large"
                                                ? "medium"
                                                : "small"
                                        }
                                        children={confirmText}
                                        onClick={handleConfirmClick}
                                        disabled={isLoading}
                                        loading={isLoading}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                    <div
                        className={classJoiner(
                            [...kindClasses[kind], ...arrowClasses[placement]],
                            macroJoin([
                                "z-50",
                                "absolute",
                                "size-2",
                                "border-l",
                                "border-b",
                                "bg-[linear-gradient(45deg,var(--color-octonary)_70%,transparent_30%)]"
                            ])
                        )}
                    />
                </div>
            )}
            {children}
        </div>
    );
};
