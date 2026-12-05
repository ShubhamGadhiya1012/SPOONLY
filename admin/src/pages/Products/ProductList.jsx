import ResourceList from '../../components/common/ResourceList';
import service from '../../services/productService';
import { resources } from '../../utils/resources';

export default function ProductList() {
  return <ResourceList config={resources.products} service={service} />;
}
