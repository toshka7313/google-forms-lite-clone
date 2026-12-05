export interface GraphQLContext {
    readonly services: Readonly<Record<string, unknown>>;
}
