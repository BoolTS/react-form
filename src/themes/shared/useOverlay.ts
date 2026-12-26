import { useEffect, useEffectEvent, useRef, useState } from "react";

type TProps = {
    visible: boolean;
    closeOnClickOutside?: boolean;
    captureClick?: boolean;
    onBeforeOpen?: (element: HTMLDivElement) => void;
    closeCallback?: () => void;
};

const CLOSE_DURATION = 100;

/**
 * Open and close state shared by dropdowns, popconfirms and tooltips. Closing
 * keeps the overlay mounted until its animation ends. The click listener exists
 * only while the overlay is open. `closeCallback` runs when the overlay closes by
 * itself, so that the parent can update `visible`; otherwise it can not reopen.
 */
export const useOverlay = ({
    visible,
    closeOnClickOutside = true,
    captureClick = false,
    onBeforeOpen,
    closeCallback
}: TProps) => {
    const elementRef = useRef<HTMLDivElement | null>(null);
    const timeoutRef = useRef<number | undefined>(undefined);

    const [isVisible, setIsVisible] = useState<boolean>(visible);
    const [isClosing, setIsClosing] = useState<boolean>(false);

    /**
     * Plays the closing animation, then unmounts the overlay.
     * @param isRequestedByParent Whether `visible` became `false`, in which case
     * the parent already knows.
     */
    const startClosing = (isRequestedByParent: boolean) => {
        if (!isVisible || isClosing) {
            return;
        }

        setIsClosing(true);

        timeoutRef.current = window.setTimeout(() => {
            setIsVisible(false);
            setIsClosing(false);

            if (!isRequestedByParent) {
                closeCallback?.();
            }
        }, CLOSE_DURATION);
    };

    const close = () => startClosing(false);

    const closeEvent = useEffectEvent(startClosing);

    const openEvent = useEffectEvent(() => {
        window.clearTimeout(timeoutRef.current);

        if (elementRef.current) {
            onBeforeOpen?.(elementRef.current);
        }

        setIsClosing(false);
        setIsVisible(true);
    });

    useEffect(() => {
        if (visible) {
            openEvent();
        } else {
            closeEvent(true);
        }
    }, [visible]);

    useEffect(() => {
        if (!isVisible || !closeOnClickOutside) {
            return;
        }

        const clickHandler = (event: PointerEvent) => {
            if (
                event.target instanceof Node &&
                !elementRef.current?.contains(event.target)
            ) {
                closeEvent(false);
            }
        };

        window.addEventListener("click", clickHandler, captureClick);

        return () =>
            window.removeEventListener("click", clickHandler, captureClick);
    }, [isVisible, closeOnClickOutside, captureClick]);

    useEffect(() => () => window.clearTimeout(timeoutRef.current), []);

    return { elementRef, isVisible, isClosing, close };
};
