import type { Resolvers } from '../../generated/resolvers.js';
import type { GraphQLContext } from '../context.js';

export const resolvers: Resolvers<GraphQLContext> = {
    Query: {
        forms: (_parent, _args, { services }) => services.forms.listForms(),
        form: (_parent, { id }, { services }) => services.forms.getForm(id),
        responses: (_parent, { formId }, { services }) =>
            services.responses.listResponses(formId),
    },
    Mutation: {
        createForm: (_parent, args, { services }) =>
            services.forms.createForm(args),
        submitResponse: (_parent, { formId, answers }, { services }) =>
            services.responses.submitResponse(formId, answers),
    },
};
