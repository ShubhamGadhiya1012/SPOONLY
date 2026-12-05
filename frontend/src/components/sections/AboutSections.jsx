import { useSite } from '../../context/SiteContext';
import { toLines } from '../../utils/helpers';

const ico = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' };

export const TrustIcon = {
  'Plastic Free': <svg viewBox="0 0 32 32" {...ico}><circle cx="16" cy="16" r="12" /><path d="M10 20c0-7 5-10 12-10 0 7-3 12-10 12M10 22l7-7" /></svg>,
  Recyclable: <svg viewBox="0 0 32 32" {...ico}><path d="M8 18l-3-5 3-5M5 13h11M24 14l3 5-3 5M27 19H16M14 6l5-1 3 5M19 5l-4 8M18 27l-5 1-3-5M13 28l4-8" /></svg>,
  'Food Safe': <svg viewBox="0 0 32 32" {...ico}><path d="M8 5v9a4 4 0 0 0 8 0V5M12 5v22M24 5c-3 2-4 6-4 10h4v12" /></svg>,
};

export function TrustMarks({ className = '' }) {
  return (
    <ul className={`trust ${className}`}>
      {Object.keys(TrustIcon).map((k) => <li key={k}>{TrustIcon[k]}<span>{k}</span></li>)}
    </ul>
  );
}

// "About us" copy from the catalogue (Admin -> Settings -> Home Page)
export function AboutBlock({ className = '' }) {
  const { settings: s } = useSite();
  return (
    <div className={`about-block ${className}`}>
      <p className="ab-tag">{s.about_us_tagline}</p>
      <h2>About us</h2>
      <div className="ab-copy">
        <p className="ab-lead">{s.about_us_1}</p>
        <p>{s.about_us_2}</p>
        <p>{s.about_us_3}</p>
      </div>
    </div>
  );
}

export function MissionVision({ className = '' }) {
  const { settings: s } = useSite();
  const points = toLines(s.mission_points);
  return (
    <div className={`mv ${className}`}>
      <div className="mv-col">
        <svg className="mv-ico" viewBox="0 0 32 32" {...ico}><circle cx="14" cy="18" r="10" /><circle cx="14" cy="18" r="5.5" /><circle cx="14" cy="18" r="1.2" /><path d="M14 18L26 6M22 5v5h5" /></svg>
        <h3>Our mission</h3>
        <p>{s.mission_text}</p>
        {points.length > 0 && (
          <>
            <p className="mv-sub">We are committed to</p>
            <ul>{points.map((p) => <li key={p}>{p}</li>)}</ul>
          </>
        )}
      </div>
      <div className="mv-col">
        <svg className="mv-ico" viewBox="0 0 32 32" {...ico}><path d="M2 16s5-9 14-9 14 9 14 9-5 9-14 9S2 16 2 16z" /><circle cx="16" cy="16" r="4.5" /></svg>
        <h3>Our vision</h3>
        <p>{s.vision_text_1}</p>
        <p>{s.vision_text_2}</p>
        <TrustMarks className="mv-trust" />
      </div>
    </div>
  );
}
