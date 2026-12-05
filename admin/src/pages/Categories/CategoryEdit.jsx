import ResourceForm from '../../components/forms/ResourceForm';
import service from '../../services/categoryService';
import { resources } from '../../utils/resources';

export default function CategoryEdit() {
  return <ResourceForm config={resources.categories} service={service} />;
}
