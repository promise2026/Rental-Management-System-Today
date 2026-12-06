import { useEffect, useRef } from "react";

export function Heading({ title, description, actions }) {
  return <header className="page-heading"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>
    {actions && <div className="actions">{actions}</div>}</header>;
}

export function ResourceState({ resource, children }) {
  if (resource.loading) return <p className="banner" role="status">Loading…</p>;
  if (resource.error) return <div className="banner error" role="alert">{resource.error} <button className="secondary" onClick={resource.reload}>Retry</button></div>;
  return children;
}

export function Dialog({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} onCancel={(event) => { event.preventDefault(); onClose(); }} aria-label={title}>
    <header className="panel-heading"><h2>{title}</h2><button type="button" className="secondary" onClick={onClose}>Close</button></header>
    {children}
  </dialog>;
}

export function Table({ headings, children }) {
  return <div className="table-scroll"><table><thead><tr>{headings.map((label) => <th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>{children}</tbody></table></div>;
}

export function Pagination({ page, onChange }) {
  if (!page.previous && !page.next) return null;
  return <nav aria-label="Pagination" className="actions pagination">
    <button className="secondary" disabled={!page.previous} onClick={() => onChange(page.previous)}>Previous page</button>
    <span>{page.count} results</span>
    <button className="secondary" disabled={!page.next} onClick={() => onChange(page.next)}>Next page</button>
  </nav>;
}
