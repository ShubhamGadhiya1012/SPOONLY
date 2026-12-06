import SettingsForm from '../../components/forms/SettingsForm';
import service from '../../services/settingsService';
import { settingsForms } from '../../utils/resources';
import { THEME_DEFAULTS } from '../../utils/theme';

// Live preview: follows every change straight away (nothing reaches the website until Save)
function Preview({ values: v = {} }) {
  const btn = Number(v.theme_radius_btn ?? 12);
  const card = Number(v.theme_radius ?? 18);
  const wa = Number(v.theme_radius_wa ?? 50);
  return (
    <div className="theme-preview">
      <h3 style={{ fontFamily: v.theme_font_heading ? `'${v.theme_font_heading}', var(--font-display)` : undefined }}>Smart Way to Eat.</h3>
      <p style={{ fontFamily: v.theme_font_body ? `'${v.theme_font_body}', var(--font-body)` : undefined }}>This is how your colours, fonts and corners look together. Click Save to publish to the website.</p>
      <div className="tp-grid">
        <div className="row">
          <span className="chip" style={{ background: 'var(--blue)', color: 'var(--on-blue)', borderRadius: btn }}>Blue</span>
          <span className="chip" style={{ background: 'var(--green)', color: 'var(--on-green)', borderRadius: btn }}>Green</span>
          <span className="chip" style={{ background: 'var(--orange)', color: 'var(--on-orange)', borderRadius: btn }}>Orange</span>
        </div>
        <div className="tp-card" style={{ borderRadius: card }}><b>Card</b>Text on the paper colour.<div className="tp-wa" style={{ borderRadius: wa }}>WA</div></div>
      </div>
    </div>
  );
}

export default function ThemeSettings() {
  return <SettingsForm config={settingsForms.theme} service={service} live defaults={THEME_DEFAULTS} preview={(values) => <Preview values={values} />} />;
}
