export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="loader-wrap">
      <div className="spinner-cms" />
      <span>{text}</span>
    </div>
  );
}

export const Spinner = () => <span className="spinner-cms spinner-sm" />;
