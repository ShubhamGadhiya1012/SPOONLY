export default function Loader({ fullscreen = false, text = '' }) {
  return (
    <div className={fullscreen ? 'loader-full' : 'loader-inline'}>
      <span className="spinner" />
      {text && <p>{text}</p>}
    </div>
  );
}
