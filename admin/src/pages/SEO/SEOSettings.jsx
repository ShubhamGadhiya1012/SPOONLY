import SettingsForm from '../../components/forms/SettingsForm';
import service from '../../services/seoService';
import { settingsForms } from '../../utils/resources';

function SerpPreview({ v }) {
  const t = (v.seo_title || 'Your page title appears here').slice(0, 60);
  const d = (v.seo_description || 'Your description appears here. Write 120 to 160 characters about what you offer.').slice(0, 160);
  return (
    <div className="card serp">
      <div className="preview-head"><h3>Google preview</h3><span className="preview-note">Applies after Save</span></div>
      <div className="serp-body">
        <div className="serp-url"><span className="serp-fav">S</span><div><b>Spoonly</b><small>www.spoonly.in</small></div></div>
        <h4>{t}{(v.seo_title || '').length > 60 && '…'}</h4>
        <p>{d}{(v.seo_description || '').length > 160 && '…'}</p>
      </div>
      <ul className="serp-tips">
        <li className={(v.seo_title || '').length >= 30 && (v.seo_title || '').length <= 60 ? 'ok' : ''}>Title: 30–60 characters</li>
        <li className={(v.seo_description || '').length >= 120 && (v.seo_description || '').length <= 160 ? 'ok' : ''}>Description: 120–160 characters</li>
      </ul>
    </div>
  );
}

export default function SEOSettings() {
  return <SettingsForm config={settingsForms.seo} service={service} preview={(v) => <SerpPreview v={v} />} />;
}
