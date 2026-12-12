import ResourceList from '../../components/common/ResourceList';
import service from '../../services/itemDetailService';
import { resources } from '../../utils/resources';

export default function ItemDetailList() {
  return <ResourceList config={resources.itemDetails} service={service} />;
}
