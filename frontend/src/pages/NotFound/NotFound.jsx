import PrimaryButton from '../../components/buttons/PrimaryButton';

export default function NotFound() {
  return (
    <section className="not-found">
      <div>
        <h1>Page not found</h1>
        <p>The page you are looking for does not exist or has been moved.</p>
        <PrimaryButton to="/">Back to home</PrimaryButton>
      </div>
    </section>
  );
}
