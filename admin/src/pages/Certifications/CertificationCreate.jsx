import ResourceForm from '../../components/forms/ResourceForm';
import service from '../../services/certificationService';
import { resources } from '../../utils/resources';

export default function CertificationCreate() {
  return <ResourceForm config={resources.certifications} service={service} />;
}
