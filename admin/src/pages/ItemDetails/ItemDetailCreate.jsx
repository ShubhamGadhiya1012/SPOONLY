import ResourceForm from '../../components/forms/ResourceForm';
import service from '../../services/itemDetailService';
import { resources } from '../../utils/resources';

export default function ItemDetailCreate() {
  return <ResourceForm config={resources.itemDetails} service={service} />;
}
