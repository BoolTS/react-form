import type { TArguments, TMetadata, TValidateOptions, TValidationResult } from "./@common.js";
import { EventBus } from "@bool-ts/event-bus";
declare class FormMetadataStore extends EventBus<TArguments> {
    #private;
    get(id: string): TMetadata | undefined;
    set(id: string, metadata: TMetadata): void;
    delete(id: string): void;
    /**
     * Validates a registered element, or every registered field of a form.
     * @param id Id the element was registered with.
     * @param options Set `isForced` to also validate fields whose first
     * validation would be skipped by `validation.prevent`.
     * @returns The collected validation results, empty if the id is unknown.
     */
    validate(id: string, options?: TValidateOptions): Promise<Array<TValidationResult>>;
}
export declare const formMetadataStore: FormMetadataStore;
export default formMetadataStore;
