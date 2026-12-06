/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
import { api } from './baseApi';
export type AnswerInput = {
  questionId: string | number;
  values: Array<string>;
};

export type QuestionInput = {
  options?: Array<string>;
  required?: boolean;
  title: string;
  type: QuestionType;
};

export type QuestionType =
  | 'CHECKBOX'
  | 'DATE'
  | 'MULTIPLE_CHOICE'
  | 'TEXT';

export type FormFieldsFragment = { id: string, title: string, description: string | null, createdAt: string, questions: Array<{ id: string, type: QuestionType, title: string, required: boolean, options: Array<string> }> };

export type FormsQueryVariables = Exact<{ [key: string]: never; }>;


export type FormsQuery = { forms: Array<{ id: string, title: string, description: string | null, createdAt: string, questions: Array<{ id: string }> }> };

export type FormQueryVariables = Exact<{
  id: string | number;
}>;


export type FormQuery = { form: { id: string, title: string, description: string | null, createdAt: string, questions: Array<{ id: string, type: QuestionType, title: string, required: boolean, options: Array<string> }> } | null };

export type ResponsesQueryVariables = Exact<{
  formId: string | number;
}>;


export type ResponsesQuery = { responses: Array<{ id: string, formId: string, submittedAt: string, answers: Array<{ questionId: string, values: Array<string> }> }> };

export type CreateFormMutationVariables = Exact<{
  title: string;
  description?: string | null | undefined;
  questions: Array<QuestionInput> | QuestionInput;
}>;


export type CreateFormMutation = { createForm: { id: string, title: string, description: string | null, createdAt: string, questions: Array<{ id: string, type: QuestionType, title: string, required: boolean, options: Array<string> }> } };

export type SubmitResponseMutationVariables = Exact<{
  formId: string | number;
  answers: Array<AnswerInput> | AnswerInput;
}>;


export type SubmitResponseMutation = { submitResponse: { id: string, formId: string, submittedAt: string, answers: Array<{ questionId: string, values: Array<string> }> } };

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}
export const FormFieldsFragmentDoc = new TypedDocumentString(`
    fragment FormFields on Form {
  id
  title
  description
  createdAt
  questions {
    id
    type
    title
    required
    options
  }
}
    `, {"fragmentName":"FormFields"});
export const FormsDocument = new TypedDocumentString(`
    query Forms {
  forms {
    id
    title
    description
    createdAt
    questions {
      id
    }
  }
}
    `);
export const FormDocument = new TypedDocumentString(`
    query Form($id: ID!) {
  form(id: $id) {
    ...FormFields
  }
}
    fragment FormFields on Form {
  id
  title
  description
  createdAt
  questions {
    id
    type
    title
    required
    options
  }
}`);
export const ResponsesDocument = new TypedDocumentString(`
    query Responses($formId: ID!) {
  responses(formId: $formId) {
    id
    formId
    submittedAt
    answers {
      questionId
      values
    }
  }
}
    `);
export const CreateFormDocument = new TypedDocumentString(`
    mutation CreateForm($title: String!, $description: String, $questions: [QuestionInput!]!) {
  createForm(title: $title, description: $description, questions: $questions) {
    ...FormFields
  }
}
    fragment FormFields on Form {
  id
  title
  description
  createdAt
  questions {
    id
    type
    title
    required
    options
  }
}`);
export const SubmitResponseDocument = new TypedDocumentString(`
    mutation SubmitResponse($formId: ID!, $answers: [AnswerInput!]!) {
  submitResponse(formId: $formId, answers: $answers) {
    id
    formId
    submittedAt
    answers {
      questionId
      values
    }
  }
}
    `);

const injectedRtkApi = api.injectEndpoints({
  endpoints: (build) => ({
    Forms: build.query<FormsQuery, FormsQueryVariables | void>({
      query: (variables) => ({ document: FormsDocument as unknown as string, variables })
    }),
    Form: build.query<FormQuery, FormQueryVariables>({
      query: (variables) => ({ document: FormDocument as unknown as string, variables })
    }),
    Responses: build.query<ResponsesQuery, ResponsesQueryVariables>({
      query: (variables) => ({ document: ResponsesDocument as unknown as string, variables })
    }),
    CreateForm: build.mutation<CreateFormMutation, CreateFormMutationVariables>({
      query: (variables) => ({ document: CreateFormDocument as unknown as string, variables })
    }),
    SubmitResponse: build.mutation<SubmitResponseMutation, SubmitResponseMutationVariables>({
      query: (variables) => ({ document: SubmitResponseDocument as unknown as string, variables })
    }),
  }),
});

export { injectedRtkApi as api };
export const { useFormsQuery, useLazyFormsQuery, useFormQuery, useLazyFormQuery, useResponsesQuery, useLazyResponsesQuery, useCreateFormMutation, useSubmitResponseMutation } = injectedRtkApi;

