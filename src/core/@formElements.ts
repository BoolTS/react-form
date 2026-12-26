import type { TReferences } from "./@common";

/**
 * Lists the controls that belong to a form. It reads the native getter, because
 * a field named "elements" replaces `form.elements`.
 * @param form The form element.
 * @returns The controls, including those joined through their `form` attribute.
 */
export const getFormElements = (form: HTMLFormElement): Array<TReferences> => {
    const getter = Object.getOwnPropertyDescriptor(
        HTMLFormElement.prototype,
        "elements"
    )?.get;

    return Array.from(
        (getter?.call(form) ?? form.elements) as Iterable<TReferences>
    );
};

/**
 * Checks the native constraints of a form, even when a field is named
 * "checkValidity".
 * @param form The form element.
 * @returns `true` when every control meets its constraints.
 */
export const checkFormValidity = (form: HTMLFormElement): boolean =>
    HTMLFormElement.prototype.checkValidity.call(form);

/**
 * Captures what the user has entered in a form, to detect later changes.
 * @param form The form element.
 * @returns A flat list to compare with `isSameSnapshot`.
 */
export const takeSnapshot = (form: HTMLFormElement): Array<unknown> =>
    getFormElements(form).flatMap((element): Array<unknown> => {
        if (element instanceof HTMLSelectElement) {
            return [
                element,
                ...Array.from(element.selectedOptions, ({ value }) => value)
            ];
        }

        if (element instanceof HTMLInputElement) {
            return [
                element,
                element.value,
                element.checked,
                ...Array.from(element.files ?? [])
            ];
        }

        return [
            element,
            element instanceof HTMLTextAreaElement && element.value
        ];
    });

/**
 * Compares two form snapshots.
 * @param first A snapshot.
 * @param second Another snapshot.
 * @returns `true` when nothing has changed between them.
 */
export const isSameSnapshot = (
    first: Array<unknown>,
    second: Array<unknown>
): boolean =>
    first.length === second.length &&
    first.every((item, index) => item === second[index]);
