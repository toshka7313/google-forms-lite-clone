import type { FormsQuery } from '../../shared/api/generated';

export type FormListItem = FormsQuery['forms'][number];

export type FormsListState =
    | {
          status: 'loading';
          refetch: () => void;
      }
    | {
          status: 'error';
          message: string;
          refetch: () => void;
      }
    | {
          status: 'empty';
          refetch: () => void;
      }
    | {
          status: 'ready';
          forms: FormListItem[];
          refetch: () => void;
      };
