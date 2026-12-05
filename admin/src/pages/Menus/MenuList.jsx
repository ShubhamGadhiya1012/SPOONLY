import ResourceList from '../../components/common/ResourceList';
import service from '../../services/menuService';
import { resources } from '../../utils/resources';

export default function MenuList() {
  return <ResourceList config={resources.menus} service={service} />;
}
