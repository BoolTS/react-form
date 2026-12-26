import type { FocusEvent, Ref } from "react";
import type {
    TFieldElement,
    TFieldValidation,
    TValidateOptions
} from "./@common";

import {
    useContext,
    useEffect,
    useEffectEvent,
    useImperativeHandle,
    useRef,
    useState
} from "react";
import { v7 as uuid7 } from "uuid";
import { calculateValidations } from "./@common";
import { FormContext } from "./@formContext";
import { formMetadataStore } from "./@store";

declare const process: { env: { NODE_ENV?: string } };

type TProps<TElement extends TFieldElement> = {
    ref?: Ref<TElement>;
    validation?: TFieldValidation;
    controlledValue: unknown;
    reportsPassing: boolean;
    readValue: (element: TElement) => unknown;
    onFocus?: (event: FocusEvent<TElement>) => void;
    onBlur?: (event: FocusEvent<TElement>) => void;
};

/**
 * Registers a field in the metadata store while it is mounted, and validates it
 * on submit and on the events named in `validation.behaviors`.
 * @param props The `ref` and `validation` props of the field, plus how to read its value:
 * `controlledValue` is the prop React controls the field with, `undefined` when
 * uncontrolled; `readValue` returns the value to validate; `reportsPassing`
 * also hands passing results to `callback`.
 * @returns The ref and the event handlers to put on the element.
 */
export const useFieldValidation = <TElement extends TFieldElement>({
    ref,
    validation: {
        rules = [],
        prevent = true,
        delayInMs,
        behaviors,
        deps,
        callback
    } = {},
    controlledValue,
    reportsPassing,
    readValue,
    onFocus,
    onBlur
}: TProps<TElement>) => {
    const isInsideForm = useContext(FormContext);
    const [uniqueId] = useState(() => uuid7());
    const elementRef = useRef<TElement | null>(null);
    const isFirstValidationRef = useRef(true);
    const latestRunRef = useRef(0);
    const controlledValueRef = useRef<unknown>(undefined);
    const depsRef = useRef(deps);
    const timeoutRef = useRef<number | undefined>(undefined);
    const hasRules = rules.length > 0;

    useImperativeHandle(ref, () => elementRef.current!, []);

    /**
     * Validates the current value and reports it to `callback`, unless
     * a newer validation has started in the meantime.
     * @param options Set `isForced` to validate even when `prevent`
     * would skip the first run, as a form submit does.
     * @returns The validation results, whether or not a callback is given.
     */
    const validationHandler = async (options?: TValidateOptions) => {
        const isFirstValidation = isFirstValidationRef.current;

        isFirstValidationRef.current = false;

        if (prevent && isFirstValidation && !options?.isForced) {
            return [];
        }

        const run = ++latestRunRef.current;

        window.clearTimeout(timeoutRef.current);

        const allResults =
            !hasRules || !elementRef.current
                ? []
                : await calculateValidations(
                      readValue(elementRef.current),
                      rules
                  );
        const results = allResults.filter(
            ({ result }) => reportsPassing || !result
        );

        if (run === latestRunRef.current) {
            callback?.({
                finalResult: allResults.every(({ result }) => !!result),
                results
            });
        }

        return results;
    };

    const runValidationEvent = useEffectEvent((options?: TValidateOptions) =>
        validationHandler(options)
    );

    /**
     * Validates now, or after `delayInMs` when it is positive. A new
     * call replaces the one still waiting.
     * @param options Options passed on to the validation.
     */
    const scheduleValidation = (options?: TValidateOptions) => {
        window.clearTimeout(timeoutRef.current);

        if (!delayInMs || delayInMs <= 0) {
            validationHandler(options);
            return;
        }

        timeoutRef.current = window.setTimeout(
            () => validationHandler(options),
            delayInMs
        );
    };

    const controlledValueChangeEvent = useEffectEvent(() => {
        const isEqual = controlledValueRef.current === controlledValue;

        controlledValueRef.current = controlledValue;

        if (!isEqual && behaviors?.includes("change")) {
            scheduleValidation();
        }
    });

    const depsChangeEvent = useEffectEvent(() => {
        const previousDeps = depsRef.current ?? [];
        const currentDeps = deps ?? [];
        const isEqual =
            previousDeps.length === currentDeps.length &&
            currentDeps.every((dep, index) =>
                Object.is(dep, previousDeps[index])
            );

        depsRef.current = deps;

        if (!isEqual) {
            scheduleValidation();
        }
    });

    useEffect(() => {
        controlledValueChangeEvent();
    }, [controlledValue]);

    useEffect(() => {
        if (!elementRef.current) {
            return;
        }

        formMetadataStore.set(uniqueId, {
            node: elementRef.current,
            validationHandler: (options) => runValidationEvent(options)
        });

        return () => formMetadataStore.delete(uniqueId);
    }, [uniqueId]);

    useEffect(() => {
        depsChangeEvent();
    }, [deps]);

    useEffect(() => () => window.clearTimeout(timeoutRef.current), []);

    useEffect(() => {
        const element = elementRef.current;

        if (
            process.env.NODE_ENV !== "production" &&
            isInsideForm &&
            hasRules &&
            element &&
            !element.form &&
            element.getAttribute("form") !== ""
        ) {
            console.warn(
                "[@bool-ts/react-form] A field with `validation` rules is rendered inside a <Form>, but outside of its DOM element (in a portal such as a modal), so the form does not validate it. Set `form` to the id of the form to include it, or to an empty string to leave it out.",
                element
            );
        }
    }, [isInsideForm, hasRules]);

    /**
     * Validates an uncontrolled field when the user changes it. Controlled ones
     * are validated once React has rendered their new value.
     */
    const handleChange = () => {
        if (controlledValue === undefined && behaviors?.includes("change")) {
            scheduleValidation({ isForced: true });
        }
    };

    /**
     * Calls the field's own handler, then validates if asked to on focus.
     * @param event The focus event.
     */
    const handleFocus = async (event: FocusEvent<TElement>) => {
        onFocus?.(event);

        if (behaviors?.includes("focus")) {
            await formMetadataStore.validate(uniqueId);
        }
    };

    /**
     * Calls the field's own handler, then validates if asked to on blur.
     * @param event The blur event.
     */
    const handleBlur = async (event: FocusEvent<TElement>) => {
        onBlur?.(event);

        if (behaviors?.includes("blur")) {
            await formMetadataStore.validate(uniqueId);
        }
    };

    return { elementRef, handleChange, handleFocus, handleBlur };
};
