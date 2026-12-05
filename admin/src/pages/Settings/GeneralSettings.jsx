import SettingsForm from '../../components/forms/SettingsForm';
import service from '../../services/settingsService';
import { settingsForms } from '../../utils/resources';

export default function GeneralSettings() {
  return <SettingsForm config={settingsForms.general} service={service} />;
}
