import ResourceForm from '../../components/forms/ResourceForm';
import service from '../../services/testimonialService';
import { resources } from '../../utils/resources';

export default function TestimonialCreate() {
  return <ResourceForm config={resources.testimonials} service={service} />;
}
