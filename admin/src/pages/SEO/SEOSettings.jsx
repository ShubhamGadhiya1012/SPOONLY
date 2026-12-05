import SettingsForm from '../../components/forms/SettingsForm';
import service from '../../services/seoService';
import { settingsForms } from '../../utils/resources';

export default function SEOSettings() {
  return <SettingsForm config={settingsForms.seo} service={service} />;
}
