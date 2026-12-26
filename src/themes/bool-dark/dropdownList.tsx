import type { ComponentProps, ReactNode } from "react";

import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import {
    panelSizeClasses,
    textSizeClasses
} from "@root/themes/shared/sizeClasses";
import { useOverlay } from "@root/themes/shared/useOverlay";
import { useViewportShift } from "@root/themes/shared/useViewportShift";
import { useEffect, useEffectEvent, useState } from "react";

type TMaxSizes = { maxWidth: number; maxHeight: number };

type TProps = ComponentProps<"div"> &
    Partial<{
        kind: "normal" | "warning" | "danger" | "alert";
        size: "small" | "medium" | "large";
        description: string;
        visible: boolean;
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
        header?: ReactNode;
        body?: ReactNode;
        maxHeight?: number;
        maxWidth?: number;
        closeCallback: () => void;
    }>;

const kindClasses = Object.freeze({
    normal: ["border-undenary"],
    warning: ["border-warning"],
    danger: ["border-error"],
    alert: ["border-temporary"]
});

const placementClasses = Object.freeze({
    top: ["bottom-[calc(100%+0.5rem)]", "left-1/2", "-translate-x-1/2"],
    topLeft: ["bottom-[calc(100%+0.5rem)]", "left-0"],
    topRight: ["bottom-[calc(100%+0.5rem)]", "right-0"],
    bottom: ["top-[calc(100%+0.5rem)]", "left-1/2", "-translate-x-1/2"],
    bottomLeft: ["top-[calc(100%+0.5rem)]", "left-0"],
    bottomRight: ["top-[calc(100%+0.5rem)]", "right-0"],
    left: ["right-[calc(100%+0.5rem)]", "top-1/2", "-translate-y-1/2"],
    leftTop: ["right-[calc(100%+0.5rem)]", "top-0"],
    leftBottom: ["right-[calc(100%+0.5rem)]", "bottom-0"],
    right: ["left-[calc(100%+0.5rem)]", "top-1/2", "-translate-y-1/2"],
    rightTop: ["left-[calc(100%+0.5rem)]", "top-0"],
    rightBottom: ["left-[calc(100%+0.5rem)]", "bottom-0"]
});

const arrowClasses = Object.freeze({
    top: ["-top-3", "left-1/2", "-translate-x-1/2", "-rotate-45"],
    topLeft: ["-top-3", "left-3.5", "-rotate-45"],
    topRight: ["-top-3", "right-3.5", "-rotate-45"],
    bottom: ["-bottom-3", "left-1/2", "-translate-x-1/2", "rotate-135"],
    bottomLeft: ["-bottom-3", "left-3.5", "rotate-135"],
    bottomRight: ["-bottom-3", "right-3.5", "rotate-135"],
    left: ["-left-3", "top-1/2", "-translate-y-1/2", "-rotate-135"],
    leftTop: ["-left-3", "top-3.5", "-rotate-135"],
    leftBottom: ["-left-3", "bottom-3.5", "-rotate-135"],
    right: ["-right-3", "top-1/2", "-translate-y-1/2", "rotate-45"],
    rightTop: ["-right-3", "top-3.5", "rotate-45"],
    rightBottom: ["-right-3", "bottom-3.5", "rotate-45"]
});

const defaultMaxSizes: TMaxSizes = Object.freeze({ maxWidth: 0, maxHeight: 0 });

/** Measures how large the dropdown may be on each side of its anchor. */
const measureMaxSizes = (
    element: HTMLDivElement,
    placement: NonNullable<TProps["placement"]>
): TMaxSizes => {
    const ratio = 0.85;

    const { pageXOffset, pageYOffset } = window;
    const { clientWidth, clientHeight } = element;
    const { top, left, bottom, right } = element.getBoundingClientRect();
    const { scrollHeight, scrollWidth } = document.body;
    const distanceFromTop = top + pageYOffset;
    const distanceFromLeft = left + pageXOffset;
    const distanceFromBottom = scrollHeight - (bottom + pageYOffset);
    const distanceFromRight = scrollWidth - (right + pageXOffset);

    const calculated = {
        top: {
            maxWidth: scrollWidth * ratio,
            maxHeight: distanceFromTop * ratio
        },
        topLeft: {
            maxWidth: (distanceFromRight + clientWidth) * ratio,
            maxHeight: distanceFromTop * ratio
        },
        topRight: {
            maxWidth: (distanceFromLeft + clientWidth) * ratio,
            maxHeight: distanceFromTop * ratio
        },
        bottom: {
            maxWidth: scrollWidth * ratio,
            maxHeight: distanceFromBottom * ratio
        },
        bottomLeft: {
            maxWidth: (distanceFromRight + clientWidth) * ratio,
            maxHeight: distanceFromBottom * ratio
        },
        bottomRight: {
            maxWidth: (distanceFromLeft + clientWidth) * ratio,
            maxHeight: distanceFromBottom * ratio
        },
        left: {
            maxWidth: distanceFromLeft * ratio,
            maxHeight: scrollHeight * ratio
        },
        leftTop: {
            maxWidth: distanceFromLeft * ratio,
            maxHeight: (distanceFromBottom + clientHeight) * ratio
        },
        leftBottom: {
            maxWidth: distanceFromLeft * ratio,
            maxHeight: (distanceFromTop + clientHeight) * ratio
        },
        right: {
            maxWidth: distanceFromRight * ratio,
            maxHeight: scrollHeight * ratio
        },
        rightTop: {
            maxWidth: distanceFromRight * ratio,
            maxHeight: (distanceFromBottom + clientHeight) * ratio
        },
        rightBottom: {
            maxWidth: distanceFromRight * ratio,
            maxHeight: (distanceFromTop + clientHeight) * ratio
        }
    };

    return calculated[placement];
};

/**
 * Dropdown anchored to its children. The available space is measured right before
 * it opens and when the page resizes while it is open, never while it is closed.
 */
export const DropdownList = ({
    kind = "normal",
    size = "medium",
    placement = "bottom",
    visible = false,
    maxWidth = Infinity,
    maxHeight = Infinity,
    header,
    children,
    body,
    className = "",
    closeCallback,
    ...rootProps
}: TProps) => {
    const [maxSizes, setMaxSizes] = useState<TMaxSizes>(defaultMaxSizes);

    const measure = (element: HTMLDivElement) => {
        const next = measureMaxSizes(element, placement);

        setMaxSizes((prev) =>
            prev.maxWidth === next.maxWidth && prev.maxHeight === next.maxHeight
                ? prev
                : next
        );
    };

    const { elementRef, isVisible, isClosing } = useOverlay({
        visible,
        onBeforeOpen: measure,
        closeCallback
    });
    const panelRef = useViewportShift({ anchorRef: elementRef, isVisible });

    const measureEvent = useEffectEvent(() => {
        if (elementRef.current) {
            measure(elementRef.current);
        }
    });

    useEffect(() => {
        if (!isVisible) {
            return;
        }

        let isInitialCall = true;

        const observer = new ResizeObserver(() => {
            if (isInitialCall) {
                isInitialCall = false;
                return;
            }

            measureEvent();
        });

        observer.observe(document.body);

        return () => observer.disconnect();
    }, [isVisible]);

    return (
        <div
            {...rootProps}
            ref={elementRef}
            className={classJoiner(
                [!isVisible ? "z-40" : "z-50"],
                macroJoin(["relative", "block"])
            )}>
            {children}
            {isVisible && (
                <div
                    className={classJoiner(
                        isClosing
                            ? ["animate-modal-hide"]
                            : ["animate-modal-show"],
                        macroJoin(["absolute", "top-0", "left-0", "size-full"])
                    )}>
                    <div
                        ref={panelRef}
                        className={classJoiner(
                            [
                                ...kindClasses[kind],
                                ...placementClasses[placement],
                                ...textSizeClasses[size],
                                className
                            ],
                            macroJoin([
                                "bg-octonary",
                                "text-septenary",
                                "z-20",
                                "border",
                                "absolute",
                                "border",
                                "rounded-lg",
                                "shadow-lg",
                                "transition-colors",
                                "duration-200",
                                "ease-out",
                                "min-w-48",
                                "scheme-dark",
                                "w-fit",
                                "overflow-y-auto",
                                "overscroll-none"
                            ])
                        )}
                        style={{
                            maxWidth: Math.min(maxWidth, maxSizes.maxWidth),
                            maxHeight: Math.min(maxHeight, maxSizes.maxHeight)
                        }}
                        onClick={(e) => e.stopPropagation()}>
                        <div className={macroJoin(["flex", "flex-col"])}>
                            {header && (
                                <div
                                    className={classJoiner(
                                        panelSizeClasses[size],
                                        macroJoin([
                                            "border-b",
                                            "border-undenary"
                                        ])
                                    )}
                                    children={header}
                                />
                            )}
                            <div
                                className={classJoiner(panelSizeClasses[size])}
                                children={body}
                            />
                        </div>
                    </div>
                    <div
                        className={classJoiner(
                            [...kindClasses[kind], ...arrowClasses[placement]],
                            macroJoin([
                                "z-20",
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
        </div>
    );
};
