import ResourceForm from '../../components/forms/ResourceForm';
import service from '../../services/menuService';
import { resources } from '../../utils/resources';

export default function MenuEdit() {
  return <ResourceForm config={resources.menus} service={service} />;
}
