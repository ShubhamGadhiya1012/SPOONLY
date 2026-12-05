import ResourceForm from '../../components/forms/ResourceForm';
import service from '../../services/blogService';
import { resources } from '../../utils/resources';

export default function BlogCreate() {
  return <ResourceForm config={resources.blogs} service={service} />;
}
