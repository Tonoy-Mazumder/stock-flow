import { useState } from "react";
import api, { errorText } from "../api/axios";
import useAuth from "../hooks/useAuth";
import useFetch from "../hooks/useFetch";
import { Alert, Button, Card, Input, Loader, Modal } from "../components/ui";

// One page for categories, suppliers and staff. The props say what differs.
export default function CrudPage({ title, url, fields, canUpdate = true }) {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";
  const { data, error, loading, reload } = useFetch(url);
  const [editing, setEditing] = useState(null); // null = closed, {} = new item
  const [message, setMessage] = useState("");

  const run = async (request) => {
    setMessage("");
    try {
      await request();
      setEditing(null);
      reload();
    } catch (e) {
      setMessage(errorText(e));
    }
  };

  const save = (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    run(() => (editing._id ? api.patch(`${url}/${editing._id}`, body) : api.post(url, body)));
  };

  const remove = (row) => window.confirm(`Delete ${row.name}?`) && run(() => api.delete(`${url}/${row._id}`));
  const open = (row) => { setMessage(""); setEditing(row); };

  if (loading) return <Loader />;

  return (
    <>
      <div className="flex justify-between">
        <h1 className="text-xl font-semibold">{title}</h1>
        {isAdmin && <Button onClick={() => open({})}>Add new</Button>}
      </div>
      <Alert>{error || (!editing && message)}</Alert>
      <Card className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="text-gray-500">
            <tr>{fields.filter((f) => f.name !== "password").map((f) => <th key={f.name} className="p-3">{f.label}</th>)}<th /></tr>
          </thead>
          <tbody>
            {data?.map((row) => (
              <tr key={row._id} className="border-t border-line">
                {fields.filter((f) => f.name !== "password").map((f) => <td key={f.name} className="p-3">{row[f.name] || "Not provided"}</td>)}
                <td className="p-3 whitespace-nowrap">
                  {isAdmin && canUpdate && <button className="mr-3" onClick={() => open(row)}>Edit</button>}
                  {isAdmin && <button className="text-red-600" onClick={() => remove(row)}>Delete</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data?.length === 0 && <p className="p-3 text-gray-500">Nothing here yet.</p>}
      </Card>
      {editing && (
        <Modal title={editing._id ? "Edit" : "Add new"} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-3">
            <Alert>{message}</Alert>
            {fields.map(({ name, label, ...rest }) => (
              <Input key={name} name={name} label={label} defaultValue={editing[name]} {...rest} />
            ))}
            <Button>Save</Button>
          </form>
        </Modal>
      )}
    </>
  );
}
