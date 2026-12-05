import ResourceForm from '../../components/forms/ResourceForm';
import service from '../../services/productService';
import { resources } from '../../utils/resources';

export default function ProductCreate() {
  return <ResourceForm config={resources.products} service={service} />;
}
