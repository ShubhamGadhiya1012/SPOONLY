import SettingsForm from '../../components/forms/SettingsForm';
import service from '../../services/settingsService';
import { settingsForms } from '../../utils/resources';
import { THEME_DEFAULTS } from '../../utils/theme';

function Preview() {
  return (
    <div className="theme-preview">
      <h3>Smart Way to Eat.</h3>
      <p>This is how your colours, fonts and corners look together. Everything on this admin panel and on your website follows these settings.</p>
      <div className="row">
        <span className="chip" style={{ background: 'var(--blue)', color: 'var(--on-blue)' }}>Blue</span>
        <span className="chip" style={{ background: 'var(--green)', color: 'var(--on-green)' }}>Green</span>
        <span className="chip" style={{ background: 'var(--orange)', color: 'var(--on-orange)' }}>Orange</span>
      </div>
      <div className="paper">Light section text on the paper colour, in the body font.</div>
    </div>
  );
}

export default function ThemeSettings() {
  return <SettingsForm config={settingsForms.theme} service={service} live defaults={THEME_DEFAULTS} preview={<Preview />} />;
}
