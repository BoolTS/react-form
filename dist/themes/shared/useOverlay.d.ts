type TProps = {
    visible: boolean;
    closeOnClickOutside?: boolean;
    captureClick?: boolean;
    onBeforeOpen?: (element: HTMLDivElement) => void;
    closeCallback?: () => void;
};
/**
 * Open and close state shared by dropdowns, popconfirms and tooltips. Closing
 * keeps the overlay mounted until its animation ends. The click listener exists
 * only while the overlay is open. `closeCallback` runs when the overlay closes by
 * itself, so that the parent can update `visible`; otherwise it can not reopen.
 */
export declare const useOverlay: ({ visible, closeOnClickOutside, captureClick, onBeforeOpen, closeCallback }: TProps) => {
    elementRef: import("react").RefObject<HTMLDivElement | null>;
    isVisible: boolean;
    isClosing: boolean;
    close: () => void;
};
export {};
