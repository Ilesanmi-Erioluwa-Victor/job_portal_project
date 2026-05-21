/*
  Reusable loading spinner with an optional message.
*/
export default function Spinner({ message = 'Loading...' }) {
  return (
    <div className="spinnerWrap">
      <div className="spinner" />
      <p>{message}</p>
    </div>
  );
}
