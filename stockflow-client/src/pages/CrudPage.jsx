import { useMemo, useState } from "react";
import { FiEdit2, FiSearch, FiTrash2 } from "react-icons/fi";
import useAuth from "../hooks/useAuth";
import useFetch from "../hooks/useFetch";
import api, { errorText } from "../api/axios";
import {
  Alert,
  Button,
  Card,
  EmptyState,
  IconButton,
  Input,
  Loader,
  Modal,
  PageHeader,
} from "../components/ui";
import { shortDate } from "../utils/format";

// One reusable list + modal page for Categories, Suppliers and Staff.
// The `columns` and `fields` props describe what differs between them.
export default function CrudPage({
  title,
  subtitle,
  url,
  columns,
  fields,
  searchKeys = ["name"],
  searchPlaceholder = "Search",
  singular = "item",
  canUpdate = true,
  extraFetch,
}) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { data, error, loading, reload } = useFetch(url);
  const extra = useFetch(extraFetch?.url);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null); // null = closed, {} = add new
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const rows = useMemo(() => {
    const list = data || [];
    const term = search.trim().toLowerCase();
    if (!term) return list;
    return list.filter((row) =>
      searchKeys.some((key) => String(row[key] || "").toLowerCase().includes(term))
    );
  }, [data, search, searchKeys]);

  const save = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    setBusy(true);
    setFormError("");
    try {
      if (editing._id && canUpdate) await api.patch(`${url}/${editing._id}`, body);
      else await api.post(url, body);
      setEditing(null);
      setMessage(`${singular} saved successfully.`);
      reload();
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (row) => {
    if (!window.confirm(`Delete ${row.name || row.company || singular}?`)) return;
    setMessage("");
    try {
      await api.delete(`${url}/${row._id}`);
      setMessage(`${singular} deleted.`);
      reload();
    } catch (err) {
      setMessage(errorText(err));
    }
  };

  const renderCell = (row, column) => {
    if (column.render) return column.render(row, extra?.data);
    const value = row[column.key];
    if (column.key === "createdAt") return shortDate(value);
    return value || "—";
  };

  if (loading) return <Loader />;
  if (error) return <Alert>{error}</Alert>;

  return (
    <div className="space-y-4">
      <PageHeader
        title={title}
        subtitle={subtitle || `${rows.length} ${title.toLowerCase()}`}
        actions={
          isAdmin && (
            <Button onClick={() => { setEditing({}); setFormError(""); }}>+ Add {singular}</Button>
          )
        }
      />

      <Card className="p-3">
        <div className="relative max-w-xs">
          <FiSearch size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-lg border border-line bg-surface py-2 pl-9 pr-3 text-sm focus:border-primary focus:outline-none"
          />
        </div>
      </Card>

      <Alert tone="success">{message}</Alert>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-[13px]">
            <thead className="border-b border-line bg-bg/60 text-[12px] font-medium text-muted">
              <tr>
                {columns.map((col) => (
                  <th key={col.key} className="px-4 py-2.5">{col.label}</th>
                ))}
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => (
                <tr key={row._id} className="hover:bg-bg/50">
                  {columns.map((col, i) => (
                    <td key={col.key} className={`px-4 py-3 ${i === 0 ? "font-medium text-ink" : "text-muted"}`}>
                      {renderCell(row, col)}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {isAdmin && canUpdate && (
                      <IconButton label={`Edit ${singular}`} onClick={() => { setEditing(row); setFormError(""); }}>
                        <FiEdit2 size={15} />
                      </IconButton>
                    )}
                    {isAdmin && (
                      <IconButton label={`Delete ${singular}`} className="hover:text-danger" onClick={() => remove(row)}>
                        <FiTrash2 size={15} />
                      </IconButton>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <EmptyState>Nothing here yet.</EmptyState>}
        </div>
      </Card>

      {editing && (
        <Modal title={editing._id ? `Edit ${singular}` : `Add ${singular}`} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-3">
            <Alert>{formError}</Alert>
            {fields.map((field) =>
              field.type === "password" ? (
                <Input
                  key={field.name}
                  label={field.label}
                  name={field.name}
                  type="password"
                  required={editing._id ? false : field.required}
                  minLength={field.minLength}
                  placeholder={field.placeholder}
                  hint={field.hint}
                />
              ) : (
                <Input
                  key={field.name}
                  label={field.label}
                  name={field.name}
                  type={field.type || "text"}
                  required={field.required}
                  min={field.min}
                  step={field.step}
                  defaultValue={editing[field.name] ?? ""}
                  placeholder={field.placeholder}
                  hint={field.hint}
                />
              )
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
              <Button disabled={busy}>{busy ? "Saving…" : `Save ${singular}`}</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
