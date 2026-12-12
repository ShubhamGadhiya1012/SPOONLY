import ResourceList from '../../components/common/ResourceList';
import service from '../../services/certificationService';
import { resources } from '../../utils/resources';

export default function CertificationList() {
  return <ResourceList config={resources.certifications} service={service} />;
}
