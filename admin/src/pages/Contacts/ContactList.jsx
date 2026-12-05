import ResourceList from '../../components/common/ResourceList';
import service from '../../services/contactService';
import { resources } from '../../utils/resources';

export default function ContactList() {
  return <ResourceList config={resources.contacts} service={service} />;
}
