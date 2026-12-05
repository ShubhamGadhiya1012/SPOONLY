import Container from './Container';

export default function PageHero({ title, subtitle }) {
  return (
    <section className="page-hero">
      <Container>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </Container>
    </section>
  );
}
