import ResourceList from '../../components/common/ResourceList';
import service from '../../services/blogService';
import { resources } from '../../utils/resources';

export default function BlogList() {
  return <ResourceList config={resources.blogs} service={service} />;
}
