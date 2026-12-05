import SettingsForm from '../../components/forms/SettingsForm';
import service from '../../services/settingsService';
import { settingsForms } from '../../utils/resources';

export default function ContactSettings() {
  return <SettingsForm config={settingsForms.contact} service={service} />;
}
