import SettingsForm from '../../components/forms/SettingsForm';
import service from '../../services/settingsService';
import { settingsForms } from '../../utils/resources';

export default function SocialSettings() {
  return <SettingsForm config={settingsForms.social} service={service} />;
}
