import { useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ScrollStory from '../../animations/story/ScrollStory';
import Footer from '../../components/footer/Footer';
import CertificationsSection from '../../components/sections/CertificationsSection';
import ReachSection from '../../components/sections/ReachSection';
import TestimonialsSection from '../../components/sections/TestimonialsSection';
import { useSite } from '../../context/SiteContext';
import { assetUrl, toLines } from '../../utils/helpers';
import '../../styles/home.css';

// Every text on this page comes from Admin -> Settings -> Home Page (defaults are in utils/constants.js).
// Scroll story: hero photo, about, then paper cutlery, paper cups and bagasse - each with its photos.

const RANGE = ['cutlery', 'cups', 'bagasse']; // Admin -> Home Page -> Paper cutlery / Paper cups / Bagasse products
const COLORS = ['var(--green)', 'var(--blue)', 'var(--orange)'];
const list = (t) => String(t || '').split(',').map((x) => x.trim()).filter(Boolean);

export default function Home() {
  const navigate = useNavigate();
  const { settings: s, logo, waLink } = useSite();
  useEffect(() => {
    document.title = `${s.site_name} - ${s.site_tagline}`;
  }, []); // eslint-disable-line

  const scenes = useMemo(() => [
    { title: s.hero_title, text: s.hero_subtitle },
    { title: s.scene_about_title, text: s.about_text_1, chips: list(s.about_badges), images: toLines(s.scene_about_images).map(assetUrl) },
    ...RANGE.map((k, i) => ({
      title: s[`range_${k}_title`],
      text: s[`range_${k}_text`],
      points: toLines(s[`range_${k}_points`]),
      images: toLines(s[`range_${k}_images`]).map(assetUrl),
      link: s[`range_${k}_link`] || '/products',
      color: COLORS[i],
    })),
  ], [s]);

  const words = [String(s.site_name).toUpperCase(), ...RANGE.map((k) => s[`range_${k}_word`])];

  return (
    <ScrollStory
      scenes={scenes}
      words={words}
      heroImage={s.hero_bg_image ? assetUrl(s.hero_bg_image) : ''}
      heroImageMobile={s.hero_bg_image_mobile ? assetUrl(s.hero_bg_image_mobile) : ''}
      heroCta={s.hero_cta_text}
      onContact={() => navigate('/contact')}
      onOpen={(link) => navigate(link || '/products')}
    >
      {/* certificate logos (Admin -> Certifications) */}
      <CertificationsSection text="Every SPOONLY product is made under a certified quality management system, so each batch meets the same standard." />

      {/* counters, then the business orbit + world map with export routes India -> USA / Canada (Admin -> Settings -> Home Page) */}
      <ReachSection
        eyebrow="Our reach"
        title={s.trust_title}
        text={s.trust_text}
        items1={list(s.trust_items_1)}
        items2={list(s.trust_items_2)}
        logo={logo}
        siteName={s.site_name}
        stats={[1, 2, 3, 4].map((n) => ({ value: s[`stat_${n}_value`], label: s[`stat_${n}_label`] }))}
        actions={(
          <>
            <Link to="/products" className="hbtn hbtn-p">{s.home_view_all_text}</Link>
            <Link to="/contact" className="hbtn">Contact Us</Link>
            <a className="hbtn hbtn-g" href={waLink('Hello SPOONLY, I would like to enquire about your tableware.')} target="_blank" rel="noopener noreferrer">WhatsApp Inquiry</a>
          </>
        )}
      />

      {/* client reviews (Admin -> Testimonials, active ones only) */}
      <TestimonialsSection />

      <Footer home />
    </ScrollStory>
  );
}