import ResourceForm from '../../components/forms/ResourceForm';
import service from '../../services/pageService';
import { resources } from '../../utils/resources';

export default function PageCreate() {
  return <ResourceForm config={resources.pages} service={service} />;
}
