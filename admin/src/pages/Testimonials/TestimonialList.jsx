import ResourceList from '../../components/common/ResourceList';
import service from '../../services/testimonialService';
import { resources } from '../../utils/resources';

export default function TestimonialList() {
  return <ResourceList config={resources.testimonials} service={service} />;
}
