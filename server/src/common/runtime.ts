import { createId } from './ids.js';

export interface Runtime {
    idGenerator: () => string;
    clock: () => Date;
}

export interface RuntimeOverrides {
    idGenerator?: () => string;
    clock?: () => Date;
}

export function createRuntime(overrides: RuntimeOverrides = {}): Runtime {
    return {
        idGenerator: overrides.idGenerator ?? createId,
        clock: overrides.clock ?? (() => new Date()),
    };
}
