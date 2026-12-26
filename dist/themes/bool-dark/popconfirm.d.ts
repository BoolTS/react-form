import type { ComponentProps } from "react";
type TProps = ComponentProps<"div"> & Partial<{
    kind: "normal" | "warning" | "danger" | "alert";
    size: "small" | "medium" | "large";
    description: string;
    visible: boolean;
    showIcon: boolean;
    showFooter: boolean;
    closeOnClickOutside: boolean;
    placement: "top" | "bottom" | "left" | "right" | "topLeft" | "topRight" | "bottomLeft" | "bottomRight" | "leftTop" | "leftBottom" | "rightTop" | "rightBottom";
    cancelText: string;
    confirmText: string;
    cancelCallback: () => void | Promise<void>;
    confirmCallback: () => void | Promise<void>;
    closeCallback: () => void;
}>;
/**
 * Confirmation popover anchored to its children. Set `closeOnClickOutside` to
 * `false` when it shows a message that must stay, such as a validation error.
 */
export declare const Popconfirm: ({ kind, size, placement, confirmText, cancelText, visible, showFooter, showIcon, closeOnClickOutside, children, className, title, description, confirmCallback, cancelCallback, closeCallback, ...rootProps }: TProps) => import("react").JSX.Element;
export {};
