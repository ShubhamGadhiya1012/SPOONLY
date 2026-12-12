import ResourceForm from '../../components/forms/ResourceForm';
import service from '../../services/certificationService';
import { resources } from '../../utils/resources';

export default function CertificationEdit() {
  return <ResourceForm config={resources.certifications} service={service} />;
}
