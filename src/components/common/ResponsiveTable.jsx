export function ResponsiveTable({ columns, data, keyField = 'id', emptyComponent = null }) {
  if (!data || data.length === 0) return emptyComponent;

  return (
    <div className="w-full overflow-x-auto border border-line bg-surface">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line bg-raised">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 font-mono text-[9px] font-medium uppercase tracking-label text-muted ${
                  col.headerClassName || ''
                }`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {data.map((row) => (
            <tr
              key={row[keyField]}
              className="transition-colors hover:bg-raised/70"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-4 align-top text-[13px] text-ink ${col.cellClassName || ''}`}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
