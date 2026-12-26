import type { ComponentProps } from "react";

import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import {
    panelSizeClasses,
    textSizeClasses
} from "@root/themes/shared/sizeClasses";
import { useOverlay } from "@root/themes/shared/useOverlay";
import { useViewportShift } from "@root/themes/shared/useViewportShift";

type TProps = ComponentProps<"div"> &
    Partial<{
        content: string;
        visible: boolean;
        closeCallback: () => void;
        size: "small" | "medium" | "large";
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
    }>;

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

export const Tooltip = ({
    size = "medium",
    placement = "bottom",
    visible = false,
    children,
    className = "",
    content,
    closeCallback,
    ...rootProps
}: TProps) => {
    const { elementRef, isVisible, isClosing } = useOverlay({
        visible,
        captureClick: true,
        closeCallback
    });
    const panelRef = useViewportShift({ anchorRef: elementRef, isVisible });

    return (
        <div
            {...rootProps}
            ref={elementRef}
            className={macroJoin(["relative", "block", "z-20"])}>
            {children}
            {isVisible && (
                <div
                    className={classJoiner(
                        isClosing
                            ? ["animate-modal-hide"]
                            : ["animate-modal-show"],
                        macroJoin([
                            "absolute",
                            "size-full",
                            "top-0",
                            "left-0",
                            "opacity-0"
                        ])
                    )}>
                    <div
                        ref={panelRef}
                        className={classJoiner(
                            [
                                ...placementClasses[placement],
                                ...panelSizeClasses[size],
                                className
                            ],
                            macroJoin([
                                "border-temporary",
                                "bg-undenary",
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
                                "max-w-[calc(100vw-1rem)]",
                                "w-fit"
                            ])
                        )}
                        onClick={(e) => e.stopPropagation()}>
                        <div className="flex gap-x-2">
                            <div className="grow">
                                {content && (
                                    <p
                                        className={classJoiner(
                                            textSizeClasses[size],
                                            "text-white"
                                        )}
                                        children={content}
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                    <div
                        className={classJoiner(
                            arrowClasses[placement],
                            macroJoin([
                                "z-30",
                                "absolute",
                                "size-2",
                                "border-l",
                                "border-b",
                                "border-temporary",
                                "bg-undenary"
                            ])
                        )}
                    />
                </div>
            )}
        </div>
    );
};
