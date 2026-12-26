import type { ComponentProps, SubmitEvent } from "react";
import type { TValidationResult } from "./@common";

import { useImperativeHandle, useLayoutEffect, useRef } from "react";
import { v7 as uuid7 } from "uuid";
import { FormContext } from "./@formContext";
import {
    checkFormValidity,
    isSameSnapshot,
    takeSnapshot
} from "./@formElements";
import { formMetadataStore } from "./@store";

type TProps = Omit<ComponentProps<"form">, "onSubmit"> & {
    onSubmit?: (args: {
        event: SubmitEvent<HTMLFormElement>;
        element: HTMLFormElement | null;
    }) => unknown;
    onValidationFailed?: (args: {
        results: Array<TValidationResult>;
    }) => unknown;
};

const MAX_VALIDATION_ROUNDS = 10;

/**
 * Form that calls `onSubmit` only after every field that belongs to it in the
 * DOM has passed its validations. Fields leave the form when they are removed
 * from the DOM, and can join or leave it through their `form` attribute.
 * @param props Native form props, with `onSubmit` receiving the validated form
 * and `onValidationFailed` receiving the results of a blocked submit.
 * @returns The form element.
 */
export const Form = ({
    ref,
    onSubmit,
    onValidationFailed,
    ...props
}: TProps) => {
    const uniqueIdRef = useRef(uuid7());
    const formElementRef = useRef<HTMLFormElement | null>(null);
    const isValidatingRef = useRef(false);
    const callbacksRef = useRef({ onSubmit, onValidationFailed });

    useImperativeHandle(ref, () => formElementRef.current!, []);

    useLayoutEffect(() => {
        callbacksRef.current = { onSubmit, onValidationFailed };
    });

    const setRef = (node: HTMLFormElement | null) => {
        if (node) {
            formElementRef.current = node;
            formMetadataStore.set(uniqueIdRef.current, {
                node: node
            });
        } else {
            formElementRef.current = null;
            formMetadataStore.delete(uniqueIdRef.current);
        }
    };

    /**
     * Validates the form, again if the user edits it in the meantime, so that
     * the results always describe what the form contains.
     * @param form The form element.
     * @returns The results, or `null` when the form was removed or kept changing.
     */
    const validateUntilStable = async (form: HTMLFormElement) => {
        for (let round = 0; round < MAX_VALIDATION_ROUNDS; round++) {
            const snapshot = takeSnapshot(form);
            const results = await formMetadataStore.validate(
                uniqueIdRef.current,
                { isForced: true }
            );

            if (formElementRef.current !== form) {
                return null;
            }

            if (isSameSnapshot(snapshot, takeSnapshot(form))) {
                return results;
            }
        }

        return null;
    };

    /**
     * Runs the validations and calls the matching callback. Submits of forms
     * nested through a portal, and submits during a validation, are ignored.
     * @param e The submit event.
     */
    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        const form = formElementRef.current;

        if (e.target !== e.currentTarget) {
            return;
        }

        e.preventDefault();

        if (!form || isValidatingRef.current) {
            return;
        }

        const submitter = e.nativeEvent.submitter;
        const skipsNativeValidation =
            props.noValidate || !!submitter?.hasAttribute("formnovalidate");

        if (!skipsNativeValidation && !checkFormValidity(form)) {
            return;
        }

        isValidatingRef.current = true;

        const results = await validateUntilStable(form);

        isValidatingRef.current = false;

        if (!results) {
            return;
        }

        if (results.some((result) => !result.result)) {
            callbacksRef.current.onValidationFailed?.({ results });
            return;
        }

        callbacksRef.current.onSubmit?.({ event: e, element: form });
    };

    return (
        <FormContext value={true}>
            <form {...props} ref={setRef} onSubmit={handleSubmit} />
        </FormContext>
    );
};
