import ResourceForm from '../../components/forms/ResourceForm';
import service from '../../services/pageService';
import { resources } from '../../utils/resources';

export default function PageEdit() {
  return <ResourceForm config={resources.pages} service={service} />;
}
