import type { TReferences } from "./@common.js";
/**
 * Lists the controls that belong to a form. It reads the native getter, because
 * a field named "elements" replaces `form.elements`.
 * @param form The form element.
 * @returns The controls, including those joined through their `form` attribute.
 */
export declare const getFormElements: (form: HTMLFormElement) => Array<TReferences>;
/**
 * Checks the native constraints of a form, even when a field is named
 * "checkValidity".
 * @param form The form element.
 * @returns `true` when every control meets its constraints.
 */
export declare const checkFormValidity: (form: HTMLFormElement) => boolean;
/**
 * Captures what the user has entered in a form, to detect later changes.
 * @param form The form element.
 * @returns A flat list to compare with `isSameSnapshot`.
 */
export declare const takeSnapshot: (form: HTMLFormElement) => Array<unknown>;
/**
 * Compares two form snapshots.
 * @param first A snapshot.
 * @param second Another snapshot.
 * @returns `true` when nothing has changed between them.
 */
export declare const isSameSnapshot: (first: Array<unknown>, second: Array<unknown>) => boolean;
