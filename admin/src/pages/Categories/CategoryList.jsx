import ResourceList from '../../components/common/ResourceList';
import service from '../../services/categoryService';
import { resources } from '../../utils/resources';

export default function CategoryList() {
  return <ResourceList config={resources.categories} service={service} />;
}
