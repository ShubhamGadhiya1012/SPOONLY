import SettingsForm from '../../components/forms/SettingsForm';
import service from '../../services/settingsService';
import { settingsForms } from '../../utils/resources';

export default function HomeSettings() {
  return <SettingsForm config={settingsForms.home} service={service} />;
}
