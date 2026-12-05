import ResourceForm from '../../components/forms/ResourceForm';
import service from '../../services/teamService';
import { resources } from '../../utils/resources';

export default function TeamEdit() {
  return <ResourceForm config={resources.team} service={service} />;
}
