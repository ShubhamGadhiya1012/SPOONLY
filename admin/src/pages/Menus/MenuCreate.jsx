import ResourceForm from '../../components/forms/ResourceForm';
import service from '../../services/menuService';
import { resources } from '../../utils/resources';

export default function MenuCreate() {
  return <ResourceForm config={resources.menus} service={service} />;
}
