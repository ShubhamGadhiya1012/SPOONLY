import ResourceList from '../../components/common/ResourceList';
import service from '../../services/pageService';
import { resources } from '../../utils/resources';

export default function PagesList() {
  return <ResourceList config={resources.pages} service={service} />;
}
