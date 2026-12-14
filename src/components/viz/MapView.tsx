/** Hash map drawn as key → value rows. New rows slide in; a found key glows green. */
export function MapView({
  label,
  rows,
  hit,
  fresh,
}: {
  label: string;
  rows: [string, string][];
  hit?: string;
  fresh?: string;
}) {
  return (
    <div className="map">
      <div className="map-h">{label}</div>
      {rows.length === 0 ? (
        <div className="map-empty">empty</div>
      ) : (
        <ul>
          {rows.map(([k, v]) => (
            <li key={k} className={k === hit ? "hit" : k === fresh ? "new" : ""}>
              <b>{k}</b>
              <span aria-hidden="true">→</span>
              <span className="sr">maps to</span>
              {v}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
