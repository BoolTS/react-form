import type { ReactNode } from "react";
type TProps = {
    title?: ReactNode;
    size?: "small" | "medium" | "large";
    okText?: string;
    cancelText?: string;
    closeText?: string;
    children?: ReactNode;
    visible?: boolean;
    footerNode?: ReactNode;
    preventClose?: boolean;
    hideFooter?: boolean;
    closeCallback?: () => void | Promise<void>;
    cancelCallback?: () => void | Promise<void>;
    okCallback?: () => void | Promise<void>;
};
export declare const Modal: ({ size, okText, cancelText, closeText, visible, preventClose, hideFooter, title, children, footerNode, closeCallback, cancelCallback, okCallback }: TProps) => false | import("react").ReactPortal;
export {};
