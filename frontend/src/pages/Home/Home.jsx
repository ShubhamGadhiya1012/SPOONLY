import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Scene3D from '../../animations/three/Scene3D';
import Footer from '../../components/footer/Footer';
import ReachSection from '../../components/sections/ReachSection';
import TestimonialsSection from '../../components/sections/TestimonialsSection';
import productService from '../../services/productService';
import { useSite } from '../../context/SiteContext';
import { toLines } from '../../utils/helpers';
import '../../styles/home.css';

// Every text on this page comes from Admin -> Settings -> Home Page (defaults are in utils/constants.js).
// The 4 product scenes link to the category that uses the same 3D object (Admin -> Categories).
// The sub text under each product scene = category "Highlights" (Admin -> Categories), else the default points.
const CAT_MODELS = [['plate', 'compartment'], ['cutlery'], ['bowl', 'dona'], ['cup', 'ripple', 'double']];
const CAT_KEYS = ['plates', 'cutlery', 'bowls', 'cups'];
const CAT_COLORS = ['var(--blue)', 'var(--green)', 'var(--orange)', 'var(--blue)'];

const list = (t) => String(t || '').split(',').map((x) => x.trim()).filter(Boolean);

export default function Home() {
  const navigate = useNavigate();
  const { settings: s, logo, waLink } = useSite();
  const [cats, setCats] = useState([]);

  useEffect(() => {
    document.title = `${s.site_name} - ${s.site_tagline}`;
    productService.getCategories().then(setCats).catch(() => setCats([]));
  }, []); // eslint-disable-line

  const scenes = useMemo(() => {
    const product = CAT_KEYS.map((k, i) => {
      const cat = cats.find((c) => CAT_MODELS[i].includes(c.model_3d));
      const own = toLines(cat?.highlights);
      return {
        title: s[`scene_${k}_title`],
        text: s[`scene_${k}_text`],
        points: own.length ? own : toLines(s[`scene_${k}_points`]),
        color: CAT_COLORS[i],
        slug: cat?.slug || '',
      };
    });
    return [
      { title: s.hero_title, text: s.hero_subtitle },
      { title: s.scene_about_title, text: s.about_text_1, chips: list(s.about_badges) },
      ...product,
      { title: s.why_title, items: [1, 2, 3].map((n) => ({ title: s[`why_${n}_title`], text: s[`why_${n}_text`] })).filter((x) => x.title) },
    ];
  }, [cats, s]);

  const words = [String(s.site_name).toUpperCase(), s.scene_plates_word, s.scene_cutlery_word, s.scene_bowls_word, s.scene_cups_word, s.scene_why_word];

  return (
    <Scene3D
      scenes={scenes}
      words={words}
      heroCta={s.hero_cta_text}
      viewAllText={s.home_view_all_text}
      onExplore={() => navigate('/products')}
      onContact={() => navigate('/contact')}
      onCategory={(slug) => navigate(slug ? `/products?category=${slug}` : '/products')}
    >
      {/* where Spoonly is used: a 3D orbit of businesses round your logo, plus the counters (Admin -> Settings -> Home Page) */}
      <ReachSection
        eyebrow="Our reach"
        title={s.trust_title}
        text={s.trust_text}
        items1={list(s.trust_items_1)}
        items2={list(s.trust_items_2)}
        stats={[1, 2, 3, 4].map((n) => ({ value: s[`stat_${n}_value`], label: s[`stat_${n}_label`] }))}
        logo={logo}
        siteName={s.site_name}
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
    </Scene3D>
  );
}