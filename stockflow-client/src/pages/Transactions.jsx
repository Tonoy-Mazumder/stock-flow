import { useState } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { FiSearch } from "react-icons/fi";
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
  PageHeader,
  Pagination,
  Select,
  StatusBadge,
  Textarea,
} from "../components/ui";
import { shortDate } from "../utils/format";

const PAGE_SIZE = 10;
const TYPES = ["Stock In", "Stock Out", "Return", "Adjustment"];

export default function Transactions() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  // Derive showForm from the current URL pathname.
  // /transactions/new -> showForm=true (Stock Management)
  // /transactions -> showForm=false (Transaction History)
  const showForm = location.pathname === "/transactions/new";

  const query = new URLSearchParams({ limit: "100" });
  ["type", "startDate", "endDate"].forEach((key) => {
    if (params.get(key)) query.set(key, params.get(key));
  });
  const transactions = useFetch(`/transactions?${query.toString()}`);
  const products = useFetch("/products");
  const activeProducts = (products.data || []).filter((p) => p.status === "active");

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
    setPage(1);
  };

  const rows = (transactions.data || []).filter((tx) => {
    const term = keyword.trim().toLowerCase();
    if (!term) return true;
    return (
      tx._id.toLowerCase().includes(term) ||
      (tx.product?.name || "").toLowerCase().includes(term) ||
      (tx.product?.sku || "").toLowerCase().includes(term)
    );
  });

  // If no filtered rows found but we have transactions, show all transactions
  const effectiveRows = rows.length > 0 ? rows : (transactions.data || []);
  const totalPages = Math.max(1, Math.ceil(effectiveRows.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = effectiveRows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const submit = async (e) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    const body = {
      product: form.product,
      type: form.type,
      note: form.note || "",
      reference: form.reference || "",
    };
    if (body.type === "Adjustment") body.newQuantity = Number(form.newQuantity);
    else body.quantity = Number(form.quantity);

    setBusy(true);
    setFormError("");
    setNotice("");
    try {
      await api.post("/transactions", body);
      setNotice("Stock movement recorded.");
      e.target.reset();
      transactions.reload();
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={showForm ? "Stock management" : "Transactions"}
        subtitle="Record stock movements and review the audit trail"
        actions={
          <Button variant="secondary" onClick={() => navigate(showForm ? "/transactions" : "/transactions/new")}>
            {showForm ? "View history" : "+ Stock movement"}
          </Button>
        }
      />

      <Alert tone="success">{notice}</Alert>

      {showForm && (
        <Card>
          <CardHeader title="Record stock movement" subtitle="Stock quantity changes only through transactions" />
          <form onSubmit={submit} className="space-y-4 p-4">
            <Alert>{formError}</Alert>
            <div>
              <span className="mb-2 block text-[13px] font-medium text-ink">Movement type</span>
              <div className="flex flex-wrap gap-2">
                {TYPES.filter((t) => t !== "Adjustment" || isAdmin).map((t) => (
                  <label
                    key={t}
                    className="cursor-pointer rounded-lg border border-line bg-surface px-3.5 py-2 text-[13px] font-medium text-ink has-[:checked]:border-primary has-[:checked]:bg-primary-soft has-[:checked]:text-primary"
                  >
                    <input
                      type="radio"
                      name="type"
                      value={t}
                      defaultChecked={t === "Stock In"}
                      className="sr-only"
                    />
                    {t}
                  </label>
                ))}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Select label="Product" name="product" required defaultValue={params.get("product") || ""}>
                <option value="">Select a product</option>
                {activeProducts.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.sku}) — {p.quantity} in stock
                  </option>
                ))}
              </Select>
              <Input
                label="Reference"
                name="reference"
                placeholder="PO-881, dispatch note…"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Quantity" name="quantity" type="number" min="1" defaultValue="1" />
              {isAdmin && (
                <Input
                  label="New quantity (Adjustment only)"
                  name="newQuantity"
                  type="number"
                  min="0"
                  hint="Used when the movement type is Adjustment"
                />
              )}
            </div>
            <Textarea label="Notes" name="note" placeholder="Optional note about this movement" />
            <div className="flex justify-end">
              <Button disabled={busy}>{busy ? "Saving…" : "Save movement"}</Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="p-3">
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <FiSearch size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search ID or product"
              className="w-full rounded-lg border border-line bg-surface py-2 pl-9 pr-3 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <select
            aria-label="Filter by type"
            value={params.get("type") || ""}
            onChange={(e) => setFilter("type", e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
          >
            <option value="">All types</option>
            {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <input
            type="date"
            aria-label="Start date"
            value={params.get("startDate") || ""}
            onChange={(e) => setFilter("startDate", e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
          <input
            type="date"
            aria-label="End date"
            value={params.get("endDate") || ""}
            onChange={(e) => setFilter("endDate", e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title="Transaction history" subtitle={`${rows.length} movements`} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-[13px]">
            <thead className="border-b border-line bg-bg/60 text-[12px] font-medium text-muted">
              <tr>
                <th className="px-4 py-2.5">ID</th>
                <th className="px-4 py-2.5">Product</th>
                <th className="px-4 py-2.5">Type</th>
                <th className="px-4 py-2.5">Qty</th>
                <th className="px-4 py-2.5">Previous</th>
                <th className="px-4 py-2.5">New</th>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5">By</th>
                <th className="px-4 py-2.5">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visible.map((tx) => (
                <tr key={tx._id} className="hover:bg-bg/50">
                  <td className="px-4 py-3 font-medium text-muted">TX-{tx._id.slice(-4).toUpperCase()}</td>
                  <td className="px-4 py-3 font-medium text-ink">{tx.product?.name || "—"}</td>
                  <td className="px-4 py-3"><StatusBadge status={tx.type} /></td>
                  <td className="px-4 py-3 font-semibold text-ink">{tx.quantity}</td>
                  <td className="px-4 py-3 text-muted">{tx.previousQuantity}</td>
                  <td className="px-4 py-3 font-medium text-ink">{tx.newQuantity}</td>
                  <td className="px-4 py-3 text-muted">{shortDate(tx.createdAt)}</td>
                  <td className="px-4 py-3 text-muted">{tx.createdBy?.name || "—"}</td>
                  <td className="px-4 py-3 text-muted">{tx.note || tx.reference || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {transactions.loading && <Loader />}
          {!transactions.loading && rows.length === 0 && <EmptyState>No transactions found.</EmptyState>}
        </div>
        <Pagination page={currentPage} pages={totalPages} onPage={setPage} />
      </Card>
    </div>
  );
}