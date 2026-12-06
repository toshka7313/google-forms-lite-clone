import { useParams } from 'react-router-dom';
import { FormFiller } from '../components/FormFiller';
import { useFormFiller } from '../hooks/useFormFiller';

export function FormFillerPage() {
    const { id } = useParams();
    const state = useFormFiller(id);

    return <FormFiller state={state} />;
}
