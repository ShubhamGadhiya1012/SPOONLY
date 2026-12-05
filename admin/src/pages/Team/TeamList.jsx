import ResourceList from '../../components/common/ResourceList';
import service from '../../services/teamService';
import { resources } from '../../utils/resources';

export default function TeamList() {
  return <ResourceList config={resources.team} service={service} />;
}
