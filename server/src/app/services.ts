import type { RuntimeOverrides } from '../common/runtime.js';
import { createRuntime } from '../common/runtime.js';
import {
    InMemoryFormRepository,
    type FormRepository,
} from '../modules/forms/form.repository.js';
import {
    createFormService,
    type FormService,
} from '../modules/forms/form.service.js';
import {
    InMemoryResponseRepository,
    type ResponseRepository,
} from '../modules/responses/response.repository.js';
import {
    createResponseService,
    type ResponseService,
} from '../modules/responses/response.service.js';

export interface GraphQLServices {
    forms: FormService;
    responses: ResponseService;
}

export interface AppDependencies extends RuntimeOverrides {
    formRepository?: FormRepository;
    responseRepository?: ResponseRepository;
}

export function createServices(
    dependencies: AppDependencies = {},
): GraphQLServices {
    const formRepository =
        dependencies.formRepository ?? new InMemoryFormRepository();
    const responseRepository =
        dependencies.responseRepository ?? new InMemoryResponseRepository();
    const runtime = createRuntime(dependencies);

    return {
        forms: createFormService(formRepository, runtime),
        responses: createResponseService(
            formRepository,
            responseRepository,
            runtime,
        ),
    };
}
