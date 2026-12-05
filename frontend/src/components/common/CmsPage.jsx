import { useEffect, useState } from 'react';
import Container from './Container';
import PageHero from './PageHero';
import settingsService from '../../services/settingsService';

// Loads a page written in the admin panel (Pages) by its slug. Falls back to default text.
export default function CmsPage({ slug, title, fallback }) {
  const [page, setPage] = useState(null);

  useEffect(() => {
    document.title = `${title} | Spoonly`;
    settingsService.getPage(slug).then(setPage).catch(() => setPage(null));
  }, [slug, title]);

  return (
    <>
      <PageHero title={page?.title || title} />
      <section className="page-body">
        <Container narrow>
          <div className="prose">{page?.content || fallback}</div>
        </Container>
      </section>
    </>
  );
}
