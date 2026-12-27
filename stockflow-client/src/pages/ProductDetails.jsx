import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useFetch from "../hooks/useFetch";
import api, { errorText } from "../api/axios";
import {
  Alert,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Input,
  Loader,
  Modal,
  PageHeader,
  Select,
  StatusBadge,
} from "../components/ui";
import { money, shortDate } from "../utils/format";

export default function ProductDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const product = useFetch(`/products/${id}`);
  const movements = useFetch(`/transactions?product=${id}&limit=100`);
  const categories = useFetch("/categories");
  const suppliers = useFetch("/suppliers");
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  if (product.loading) return <Loader />;
  if (product.error) return <Alert>{product.error}</Alert>;
  const p = product.data;

  const save = async (e) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    setBusy(true);
    setError("");
    try {
      await api.patch(`/products/${id}`, {
        name: form.name.trim(),
        sku: form.sku.trim().toUpperCase(),
        category: form.category,
        supplier: form.supplier,
        purchasePrice: Number(form.purchasePrice),
        sellingPrice: Number(form.sellingPrice),
        minStockLevel: Number(form.minStockLevel),
        unit: form.unit || "pcs",
        status: form.status,
        description: form.description || "",
      });
      setEditing(false);
      setNotice("Product updated.");
      product.reload();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const facts = [
    ["SKU", p.sku],
    ["Category", p.category?.name || "—"],
    ["Supplier", p.supplier?.company || p.supplier?.name || "—"],
    ["Purchase price", money(p.purchasePrice)],
    ["Selling price", money(p.sellingPrice)],
    ["Current stock", `${p.quantity} ${p.unit || "pcs"} (minimum ${p.minStockLevel})`],
    ["Created", shortDate(p.createdAt)],
    ["Status", <StatusBadge key="s" status={p.status} quantity={p.quantity} minStockLevel={p.minStockLevel} />],
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title={p.name}
        subtitle="Product details and stock history"
        actions={
          <>
            <Link to="/transactions/new" className="rounded-lg border border-line bg-surface px-3.5 py-2 text-sm font-semibold text-ink hover:bg-bg">
              Stock management
            </Link>
            {isAdmin && <Button onClick={() => setEditing(true)}>Edit product</Button>}
          </>
        }
      />

      <Alert tone="success">{notice}</Alert>

      <Card>
        <CardHeader title="Product information" action={<StatusBadge status={p.status} quantity={p.quantity} minStockLevel={p.minStockLevel} />} />
        <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label}>
              <p className="text-[12px] text-muted">{label}</p>
              <p className="mt-1 text-[14px] font-medium text-ink">{value}</p>
            </div>
          ))}
        </div>
        {p.description && <p className="border-t border-line px-4 py-3 text-[13px] text-muted">{p.description}</p>}
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title="Movements" subtitle="Stock transactions for this product" />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-[13px]">
            <thead className="border-b border-line bg-bg/60 text-[12px] font-medium text-muted">
              <tr>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5">Type</th>
                <th className="px-4 py-2.5">Qty</th>
                <th className="px-4 py-2.5">Previous</th>
                <th className="px-4 py-2.5">New</th>
                <th className="px-4 py-2.5">By</th>
                <th className="px-4 py-2.5">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {(movements.data || []).map((tx) => (
                <tr key={tx._id} className="hover:bg-bg/50">
                  <td className="px-4 py-3 text-muted">{shortDate(tx.createdAt)}</td>
                  <td className="px-4 py-3"><StatusBadge status={tx.type} /></td>
                  <td className="px-4 py-3 font-semibold text-ink">{tx.quantity}</td>
                  <td className="px-4 py-3 text-muted">{tx.previousQuantity}</td>
                  <td className="px-4 py-3 font-medium text-ink">{tx.newQuantity}</td>
                  <td className="px-4 py-3 text-muted">{tx.createdBy?.name || "—"}</td>
                  <td className="px-4 py-3 text-muted">{tx.note || tx.reference || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {movements.loading && <Loader />}
          {!movements.loading && (movements.data || []).length === 0 && (
            <EmptyState>No movements recorded for this product.</EmptyState>
          )}
        </div>
      </Card>

      {editing && (
        <Modal title="Edit product" onClose={() => setEditing(false)}>
          <form onSubmit={save} className="space-y-3">
            <Alert>{error}</Alert>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Product name" name="name" required defaultValue={p.name} />
              <Input label="SKU" name="sku" required defaultValue={p.sku} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Select label="Category" name="category" required defaultValue={p.category?._id || ""}>
                <option value="">Select a category</option>
                {(categories.data || []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </Select>
              <Select label="Supplier" name="supplier" required defaultValue={p.supplier?._id || ""}>
                <option value="">Select a supplier</option>
                {(suppliers.data || []).map((s) => <option key={s._id} value={s._id}>{s.company || s.name}</option>)}
              </Select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Purchase price" name="purchasePrice" type="number" step="0.01" min="0" required defaultValue={p.purchasePrice} />
              <Input label="Selling price" name="sellingPrice" type="number" step="0.01" min="0" required defaultValue={p.sellingPrice} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Minimum stock" name="minStockLevel" type="number" min="0" required defaultValue={p.minStockLevel} />
              <Input label="Unit" name="unit" defaultValue={p.unit} />
            </div>
            <Select label="Status" name="status" defaultValue={p.status}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
            <Input label="Description" name="description" defaultValue={p.description || ""} />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
              <Button disabled={busy}>{busy ? "Saving…" : "Save product"}</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
