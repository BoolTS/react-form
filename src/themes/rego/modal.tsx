import type { ReactNode } from "react";

import { classJoiner } from "@root/themes/shared/functions";
import { macroJoin } from "@root/themes/shared/macro" with { type: "macro" };
import { modalSizeClasses } from "@root/themes/shared/sizeClasses";
import {
    isTopModal,
    trapTabKey,
    useModalFocus
} from "@root/themes/shared/useModalFocus";
import { X } from "lucide-react";
import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "./button";

type TModalState = "default" | "closing";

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

const modalContainerStateClasses = Object.freeze({
    default: ["animate-fade-in"],
    closing: ["animate-fade-out"]
});

const modalStateClasses = Object.freeze({
    default: ["animate-modal-show"],
    closing: ["animate-modal-hide"]
});

export const Modal = ({
    size = "medium",
    okText = "OK",
    cancelText = "Cancel",
    closeText = "Close",
    visible = false,
    preventClose = false,
    hideFooter = false,
    title,
    children,
    footerNode,
    closeCallback,
    cancelCallback,
    okCallback
}: TProps) => {
    const titleId = useId();
    const modalRef = useRef<HTMLDivElement | null>(null);
    const timeoutRef = useRef<number | undefined>(undefined);

    const [isVisible, setIsVisible] = useState<boolean>(visible);
    const [modalState, setModalState] = useState<TModalState>("default");

    const closeModalHandler = ({
        bypass,
        execCancel = false,
        execClose = false
    }: {
        bypass: boolean;
        execClose?: boolean;
        execCancel?: boolean;
    }) => {
        if (
            !isVisible ||
            modalState === "closing" ||
            (!bypass && preventClose)
        ) {
            return;
        }

        setModalState("closing");

        timeoutRef.current = window.setTimeout(() => {
            setIsVisible(false);
            setModalState("default");
            execClose && closeCallback?.();
            execCancel && cancelCallback?.();
        }, 100);
    };

    const keydownEvent = useEffectEvent((event: KeyboardEvent) => {
        if (!modalRef.current || !isTopModal(modalRef.current)) {
            return;
        }

        if (event.key === "Tab") {
            trapTabKey(modalRef.current, event);
        }

        if (event.key === "Escape") {
            closeModalHandler({
                bypass: false,
                execClose: true,
                execCancel: true
            });
        }
    });

    useModalFocus(modalRef, isVisible);

    const visibleChangeEvent = useEffectEvent((nextVisible: boolean) => {
        if (!nextVisible) {
            closeModalHandler({ bypass: true });
            return;
        }

        window.clearTimeout(timeoutRef.current);
        setModalState("default");
        setIsVisible(true);
    });

    useEffect(() => {
        if (!isVisible) {
            return;
        }

        const keydownListener = (event: KeyboardEvent) => keydownEvent(event);

        window.addEventListener("keydown", keydownListener);

        return () => window.removeEventListener("keydown", keydownListener);
    }, [isVisible]);

    useEffect(() => {
        visibleChangeEvent(visible);
    }, [visible]);

    useEffect(() => () => window.clearTimeout(timeoutRef.current), []);

    return (
        isVisible &&
        createPortal(
            <div
                ref={modalRef}
                role="dialog"
                aria-modal={true}
                aria-labelledby={!title ? undefined : titleId}
                tabIndex={-1}
                className={classJoiner(
                    modalContainerStateClasses[modalState],
                    macroJoin([
                        "fixed",
                        "outline-none",
                        "size-full",
                        "bg-black/50",
                        "z-100",
                        "top-0",
                        "left-0",
                        "overflow-x-hidden",
                        "overflow-y-auto",
                        "overscroll-none"
                    ])
                )}>
                <div className={macroJoin(["container", "m-auto", "px-4"])}>
                    <div
                        className={macroJoin([
                            "min-h-dvh",
                            "flex",
                            "justify-center",
                            "items-center"
                        ])}>
                        <div
                            className={classJoiner(
                                modalSizeClasses[size],
                                "w-full"
                            )}>
                            <div
                                className={classJoiner(
                                    modalStateClasses[modalState],
                                    macroJoin([
                                        "flex",
                                        "flex-col",
                                        "my-6",
                                        "sm:my-24",
                                        "text-slate-900"
                                    ])
                                )}>
                                <div
                                    className={macroJoin([
                                        "border-slate-200",
                                        "bg-white",
                                        "rounded-t-2xl",
                                        "border-b",
                                        "px-4",
                                        "py-4",
                                        "sm:px-6"
                                    ])}>
                                    <div
                                        className={macroJoin([
                                            "flex",
                                            "items-center"
                                        ])}>
                                        <div id={titleId} className="grow">
                                            {[
                                                "string",
                                                "number",
                                                "bigint"
                                            ].includes(typeof title) ? (
                                                <h3
                                                    className={macroJoin([
                                                        "text-xl",
                                                        "font-normal"
                                                    ])}
                                                    children={title}
                                                />
                                            ) : (
                                                title
                                            )}
                                        </div>
                                        <div className="grow-0">
                                            <button
                                                type="button"
                                                aria-label={closeText}
                                                className={macroJoin([
                                                    "cursor-pointer",
                                                    "rounded-sm",
                                                    "text-slate-500",
                                                    "transition-colors",
                                                    "hover:text-slate-900",
                                                    "outline-none",
                                                    "focus-visible:shadow-blue-500",
                                                    "focus-visible:shadow-[0_0_0_2px]"
                                                ])}
                                                onClick={() =>
                                                    closeModalHandler({
                                                        bypass: false,
                                                        execClose: true
                                                    })
                                                }>
                                                <X strokeWidth={1.5} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <div
                                    className={classJoiner(
                                        !hideFooter ? [] : ["rounded-b-2xl"],
                                        macroJoin([
                                            "bg-white",
                                            "px-4",
                                            "sm:px-6",
                                            "py-4",
                                            "sm:py-6",
                                            "transition-all"
                                        ])
                                    )}
                                    children={children}
                                />
                                {!hideFooter && (
                                    <div
                                        className={macroJoin([
                                            "border-slate-200",
                                            "bg-white",
                                            "rounded-b-2xl",
                                            "border-t",
                                            "px-4",
                                            "sm:px-6",
                                            "py-4"
                                        ])}>
                                        {footerNode === undefined ||
                                        footerNode === null ? (
                                            <div
                                                className={macroJoin([
                                                    "flex",
                                                    "justify-end",
                                                    "gap-x-4"
                                                ])}>
                                                <Button
                                                    type="button"
                                                    kind="normal"
                                                    className="font-medium"
                                                    children={cancelText}
                                                    onClick={() =>
                                                        closeModalHandler({
                                                            bypass: false,
                                                            execClose: true,
                                                            execCancel: true
                                                        })
                                                    }
                                                />
                                                <Button
                                                    type="button"
                                                    kind="primary"
                                                    className="font-medium"
                                                    children={okText}
                                                    onClick={() =>
                                                        okCallback?.()
                                                    }
                                                />
                                            </div>
                                        ) : (
                                            footerNode
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>,
            document.body
        )
    );
};
