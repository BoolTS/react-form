import type { RefObject } from "react";
/**
 * Tells whether a modal is the one shown above all the others, which is the
 * last one in the document.
 * @param modal Element of an open modal.
 * @returns `true` when no other open modal covers it.
 */
export declare const isTopModal: (modal: HTMLElement | null) => boolean;
/**
 * Keeps the Tab key inside a modal, by moving from its last control to its
 * first one and back.
 * @param modal Element of the modal.
 * @param event The keydown event of a Tab key.
 */
export declare const trapTabKey: (modal: HTMLElement, event: KeyboardEvent) => void;
/**
 * Moves the focus into a modal when it opens, unless a control inside already
 * has it, and gives it back to the previous element when the modal closes.
 * @param modalRef Ref of the modal element, which must be focusable.
 * @param isVisible Whether the modal is rendered.
 */
export declare const useModalFocus: (modalRef: RefObject<HTMLElement | null>, isVisible: boolean) => void;
