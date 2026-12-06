import { useParams } from 'react-router-dom';
import { ResponsesView } from '../components/ResponsesView';
import { useFormResponses } from '../hooks/useFormResponses';

export function FormResponsesPage() {
    const { id } = useParams();
    const state = useFormResponses(id);

    return <ResponsesView state={state} />;
}
