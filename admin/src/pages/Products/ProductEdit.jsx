import ResourceForm from '../../components/forms/ResourceForm';
import service from '../../services/productService';
import { resources } from '../../utils/resources';

export default function ProductEdit() {
  return <ResourceForm config={resources.products} service={service} />;
}
