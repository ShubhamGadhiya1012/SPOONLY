import { useEffect, useRef, useState } from 'react';
import Container from '../../components/common/Container';
import PageHero from '../../components/common/PageHero';
import CountUp from '../../components/common/CountUp';
import PrimaryButton from '../../components/buttons/PrimaryButton';
import { useReveal } from '../../animations/gsap/ScrollAnimations';
import settingsService from '../../services/settingsService';
import { AboutBlock, MissionVision } from '../../components/sections/AboutSections';
import { useSite } from '../../context/SiteContext';
import { assetUrl, initials } from '../../utils/helpers';

const WHY = [
  { title: 'Eco friendly', text: 'Paper cutlery that is compostable and biodegradable, so you can replace plastic without compromise.', c: 'var(--green)' },
  { title: 'Food safe', text: 'BPA free and made from FSC certified paper. Clean, hygienic and safe for hot and cold food.', c: 'var(--blue)' },
  { title: 'Reliable supply', text: 'Steady stock and on-time delivery for caterers, restaurants, hotels and events.', c: 'var(--orange)' },
  { title: 'Fair pricing', text: 'Quality products at honest prices, with bulk packs and custom bundles on request.', c: 'var(--blue)' },
];

export default function About() {
  const root = useRef(null);
  const { settings: s, waLink } = useSite();
  const [team, setTeam] = useState([]);

  useEffect(() => {
    document.title = 'About | Spoonly';
    settingsService.getTeam().then(setTeam).catch(() => {});
  }, []);
  useReveal(root, [team.length]);

  const badges = String(s.about_badges).split(',').map((b) => b.trim()).filter(Boolean);
  const stats = [1, 2, 3, 4].map((n) => ({ value: s[`stat_${n}_value`], label: s[`stat_${n}_label`] })).filter((x) => x.value);

  return (
    <div ref={root}>
      <PageHero title={s.about_heading} subtitle={s.about_text_1} />

      <section className="page-body">
        <Container className="about-grid" >
          <div>
            <p className="prose" style={{ whiteSpace: 'normal' }}>{s.about_text_2}</p>
            <p className="prose" style={{ marginTop: 14 }}>Manufactured by <b style={{ color: 'var(--text)' }}>{s.company_name}</b>{s.contact_address ? `, ${s.contact_address}` : ''}.</p>
            {badges.length > 0 && <div className="badges">{badges.map((b) => <span className="badge" key={b}>{b}</span>)}</div>}
          </div>
          <div className="stats">
            {stats.map((x, i) => <div className="stat" key={x.label} ><b><CountUp value={x.value} delay={i * 120} /></b><span>{x.label}</span></div>)}
          </div>
        </Container>
      </section>

      <section className="page-body">
        <Container>
          <AboutBlock />
        </Container>
      </section>

      <section className="mv-band">
        <Container>
          <MissionVision />
        </Container>
      </section>

      <section className="page-body">
        <Container>
          <h2 style={{ marginBottom: 28 }} data-reveal>Why {s.site_name}</h2>
          <div className="grid grid-4">
            {WHY.map((w) => (
              <div className="glass why-card" key={w.title} style={{ '--c': w.c }} data-reveal>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {team.length > 0 && (
        <section className="page-body">
          <Container>
            <h2 style={{ marginBottom: 28 }} data-reveal>Our team</h2>
            <div className="grid grid-3">
              {team.map((m) => (
                <div className="glass team-card" key={m.id} data-reveal>
                  {m.image ? <img src={assetUrl(m.image)} alt={m.name} /> : <div className="ph-sm">{initials(m.name)}</div>}
                  <h3>{m.name}</h3>
                  <span className="tag">{m.designation}</span>
                  {m.bio && <p>{m.bio}</p>}
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      <section className="page-body">
        <Container>
          <div className="quote-band">
            <h3>{s.cta_heading}</h3>
            <div className="btns">
              <PrimaryButton to="/products">Explore products</PrimaryButton>
              <PrimaryButton href={waLink('Hi SPOONLY, I would like to know more.')} variant="wa">WhatsApp Inquiry</PrimaryButton>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
