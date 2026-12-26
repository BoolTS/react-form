import type { RefObject } from "react";

import { useEffect } from "react";

const FOCUSABLE_SELECTOR = [
    "a[href]",
    "button:not(:disabled)",
    "input:not(:disabled)",
    "select:not(:disabled)",
    "textarea:not(:disabled)",
    "[tabindex]"
].join(",");

const openModals = new Set<HTMLElement>();

/**
 * Tells whether a modal is the one shown above all the others, which is the
 * last one in the document.
 * @param modal Element of an open modal.
 * @returns `true` when no other open modal covers it.
 */
export const isTopModal = (modal: HTMLElement | null) =>
    !!modal &&
    [...openModals].every(
        (other) =>
            other === modal ||
            !!(
                modal.compareDocumentPosition(other) &
                Node.DOCUMENT_POSITION_PRECEDING
            )
    );

/**
 * Keeps the Tab key inside a modal, by moving from its last control to its
 * first one and back.
 * @param modal Element of the modal.
 * @param event The keydown event of a Tab key.
 */
export const trapTabKey = (modal: HTMLElement, event: KeyboardEvent) => {
    const controls = [
        ...modal.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
    ].filter((control) => control.tabIndex >= 0 && control.checkVisibility());
    const first = controls[0];
    const last = controls.at(-1);
    const { activeElement } = document;
    const isInside = modal.contains(activeElement) && activeElement !== modal;
    const edge = event.shiftKey ? first : last;
    const target = event.shiftKey ? last : first;

    if (!target) {
        event.preventDefault();
        modal.focus();
        return;
    }

    if (!isInside || activeElement === edge) {
        event.preventDefault();
        target.focus();
    }
};

/**
 * Moves the focus into a modal when it opens, unless a control inside already
 * has it, and gives it back to the previous element when the modal closes.
 * @param modalRef Ref of the modal element, which must be focusable.
 * @param isVisible Whether the modal is rendered.
 */
export const useModalFocus = (
    modalRef: RefObject<HTMLElement | null>,
    isVisible: boolean
) => {
    useEffect(() => {
        const modal = modalRef.current;

        if (!isVisible || !modal) {
            return;
        }

        const previousElement = document.activeElement;

        openModals.add(modal);

        if (!modal.contains(previousElement)) {
            modal.focus({ preventScroll: true });
        }

        return () => {
            openModals.delete(modal);

            const isFocusLost =
                !document.activeElement ||
                document.activeElement === document.body ||
                modal.contains(document.activeElement);

            if (
                isFocusLost &&
                previousElement instanceof HTMLElement &&
                previousElement.isConnected
            ) {
                previousElement.focus({ preventScroll: true });
            }
        };
    }, [modalRef, isVisible]);
};
