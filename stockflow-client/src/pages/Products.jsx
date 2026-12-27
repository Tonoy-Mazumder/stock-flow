import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FiEdit2, FiTrash2, FiEye, FiSearch } from "react-icons/fi";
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
  Pagination,
  Select,
  StatusBadge,
} from "../components/ui";
import { money, shortDate } from "../utils/format";

const PAGE_SIZE = 10;

export default function Products() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState(() => params.get("keyword") || "");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const query = new URLSearchParams();
  ["keyword", "category", "status", "supplier", "stock", "minPrice", "maxPrice"].forEach((k) => {
    if (params.get(k)) query.set(k, params.get(k));
  });
  const products = useFetch(`/products?${query.toString()}`);
  const categories = useFetch("/categories");
  const suppliers = useFetch("/suppliers");

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
    setPage(1);
  };

  if (products.loading) return <Loader />;
  if (products.error) return <Alert>{products.error}</Alert>;

  let rows = products.data || [];
  if (params.get("sort") === "oldest") rows = [...rows].reverse();
  if (params.get("sort") === "name") rows = [...rows].sort((a, b) => a.name.localeCompare(b.name));

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const save = async (e) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    let imageUrl = editing.image || "";

    // Non-admin users (Staff) are not allowed to upload images
    if (!isAdmin) {
      setFormError("Only admin users can upload product images");
      setBusy(false);
      return;
    }

    if (imageFile) {
      setUploadingImage(true);
      try {
        const formData = new FormData();
        formData.append("image", imageFile);
        const { data } = await api.post("/uploads/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        imageUrl = data.url;
      } catch (err) {
        setFormError(errorText(err));
        setUploadingImage(false);
        setBusy(false);
        return;
      }
      setUploadingImage(false);
    }

    const body = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      category: form.category,
      supplier: form.supplier,
      purchasePrice: Number(form.purchasePrice),
      sellingPrice: Number(form.sellingPrice),
      minStockLevel: Number(form.minStockLevel),
      unit: form.unit || "pcs",
      status: form.status || "active",
      description: form.description || "",
      image: imageUrl,
    };
    if (!editing._id && form.quantity !== "") body.quantity = Number(form.quantity);

    setBusy(true);
    setFormError("");
    try {
      if (editing._id) await api.patch(`/products/${editing._id}`, body);
      else await api.post("/products", body);
      setEditing(null);
      setNotice("Product saved successfully.");
      products.reload();
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (product) => {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    try {
      await api.delete(`/products/${product._id}`);
      setNotice("Product deleted.");
      products.reload();
    } catch (err) {
      setNotice(errorText(err));
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Products"
        subtitle={`${rows.length} product${rows.length === 1 ? "" : "s"} in inventory`}
        actions={
          isAdmin && (
            <Button onClick={() => { setEditing({}); setFormError(""); setImageFile(null); setImagePreview(""); }}>+ Add product</Button>
          )
        }
      />

      <Card className="p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setFilter("keyword", keyword.trim());
          }}
          className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6"
        >
          <div className="relative lg:col-span-2">
            <FiSearch size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search name or SKU"
              className="w-full rounded-lg border border-line bg-surface py-2 pl-9 pr-3 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <select
            aria-label="Filter by category"
            value={params.get("category") || ""}
            onChange={(e) => setFilter("category", e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
          >
            <option value="">All categories</option>
            {(categories.data || []).map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          <select
            aria-label="Filter by status"
            value={params.get("status") || ""}
            onChange={(e) => setFilter("status", e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <select
            aria-label="Filter by supplier"
            value={params.get("supplier") || ""}
            onChange={(e) => setFilter("supplier", e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
          >
            <option value="">All suppliers</option>
            {(suppliers.data || []).map((s) => (
              <option key={s._id} value={s._id}>{s.company || s.name}</option>
            ))}
          </select>
          <select
            aria-label="Sort products"
            value={params.get("sort") || "newest"}
            onChange={(e) => setFilter("sort", e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="name">Name A–Z</option>
          </select>
          <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-6">
            <select
              aria-label="Filter by stock level"
              value={params.get("stock") || ""}
              onChange={(e) => setFilter("stock", e.target.value)}
              className="rounded-lg border border-line bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            >
              <option value="">All stock levels</option>
              <option value="inStock">In stock</option>
              <option value="lowStock">Low stock</option>
              <option value="outOfStock">Out of stock</option>
            </select>
            <input
              type="number"
              min="0"
              aria-label="Maximum price"
              placeholder="Max price"
              defaultValue={params.get("maxPrice") || ""}
              onBlur={(e) => setFilter("maxPrice", e.target.value)}
              className="w-32 rounded-lg border border-line bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
            {[...params.keys()].some((k) => k !== "sort") && (
              <button
                type="button"
                onClick={() => setParams({})}
                className="text-[12px] font-medium text-primary hover:underline"
              >
                Clear filters
              </button>
            )}
            <Button type="submit" variant="secondary" className="ml-auto">
              Search
            </Button>
          </div>
        </form>
      </Card>

      <Alert tone="success">{notice}</Alert>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-[13px]">
            <thead className="border-b border-line bg-bg/60 text-[12px] font-medium text-muted">
              <tr>
                <th className="px-4 py-2.5">Product</th>
                <th className="px-4 py-2.5">SKU</th>
                <th className="px-4 py-2.5">Category</th>
                <th className="px-4 py-2.5">Supplier</th>
                <th className="px-4 py-2.5">Cost</th>
                <th className="px-4 py-2.5">Price</th>
                <th className="px-4 py-2.5">Qty</th>
                <th className="px-4 py-2.5">Min</th>
                <th className="px-4 py-2.5">Created</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visible.map((p) => (
                <tr key={p._id} className="hover:bg-bg/50">
                  <td className="px-4 py-3 font-medium text-ink">
                    <Link to={`/products/${p._id}`} className="hover:text-primary">{p.name}</Link>
                  </td>
                  <td className="px-4 py-3 text-muted">{p.sku}</td>
                  <td className="px-4 py-3 text-muted">{p.category?.name || "—"}</td>
                  <td className="px-4 py-3 text-muted">{p.supplier?.company || p.supplier?.name || "—"}</td>
                  <td className="px-4 py-3 text-muted">{money(p.purchasePrice)}</td>
                  <td className="px-4 py-3 font-medium text-ink">{money(p.sellingPrice)}</td>
                  <td className="px-4 py-3 font-semibold text-ink">{p.quantity}</td>
                  <td className="px-4 py-3 text-muted">{p.minStockLevel}</td>
                  <td className="px-4 py-3 text-muted">{shortDate(p.createdAt)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.status} quantity={p.quantity} minStockLevel={p.minStockLevel} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <IconButton label="View details" onClick={() => navigate(`/products/${p._id}`)}>
                      <FiEye size={15} />
                    </IconButton>
                    {isAdmin && (
                      <>
                        <IconButton label="Edit product" onClick={() => { setEditing(p); setFormError(""); }}>
                          <FiEdit2 size={15} />
                        </IconButton>
                        <IconButton label="Delete product" className="hover:text-danger" onClick={() => remove(p)}>
                          <FiTrash2 size={15} />
                        </IconButton>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visible.length === 0 && <EmptyState>No products match your filters.</EmptyState>}
        </div>
        <Pagination page={currentPage} pages={totalPages} onPage={setPage} />
      </Card>

      {editing && (
        <Modal title={editing._id ? "Edit product" : "Add product"} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-3">
            <Alert>{formError}</Alert>
            <div className="space-y-1">
              <span className="block text-[13px] font-medium text-ink">Product Image</span>
              <div className="flex items-center gap-3">
                <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-bg">
                  {imagePreview
                    ? (
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                    )
                    : editing.image
                    ? (
                      <img
                        src={editing.image}
                        alt="Product image"
                        className="h-full w-full object-cover"
                      />
                    )
                    : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-8 w-8 text-muted mx-2"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-3 14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2m0 2.5c-1.38 0-2.5 1.12-2.5 2.5S16.62 7.5 18 7.5s2.5-1.12 2.5-2.5S21.38 2.5 20 2.5Zm-5.5 2.105-2.19 3.658 3.648-2.19.998 2.105L9 9.305l-1.63 2.605ZM9 15.5l2.19 3.658-3.648 2.19.998-2.105L9 13.695l1.63-2.605Z" />
                      </svg>
                    )}
                </div>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={!isAdmin}
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file && isAdmin) {
                      setImageFile(file);
                      setImagePreview(URL.createObjectURL(file));
                    }
                  }}
                  className="text-xs text-muted file:mr-2 file:rounded-md file:border-0 file:bg-primary-soft file:px-2.5 file:py-1.5 file:text-xs file:font-semibold file:text-primary hover:file:bg-orange-100"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Product name" name="name" required defaultValue={editing.name || ""} />
              <Input label="SKU" name="sku" required defaultValue={editing.sku || ""} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Select label="Category" name="category" required defaultValue={editing.category?._id || ""}>
                <option value="">Select a category</option>
                {(categories.data || []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </Select>
              <Select label="Supplier" name="supplier" required defaultValue={editing.supplier?._id || ""}>
                <option value="">Select a supplier</option>
                {(suppliers.data || []).map((s) => <option key={s._id} value={s._id}>{s.company || s.name}</option>)}
              </Select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Purchase price" name="purchasePrice" type="number" step="0.01" min="0" required defaultValue={editing.purchasePrice ?? ""} />
              <Input label="Selling price" name="sellingPrice" type="number" step="0.01" min="0" required defaultValue={editing.sellingPrice ?? ""} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {!editing._id ? (
                <Input label="Current stock" name="quantity" type="number" min="0" defaultValue="0" />
              ) : (
                <div className="rounded-lg border border-line bg-bg px-3 py-2 text-[12px] text-muted">
                  Current stock: <span className="font-semibold text-ink">{editing.quantity}</span>.
                  Use Stock management to move inventory.
                </div>
              )}
              <Input label="Minimum stock" name="minStockLevel" type="number" min="0" required defaultValue={editing.minStockLevel ?? 5} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Unit" name="unit" defaultValue={editing.unit || "pcs"} />
              <Select label="Status" name="status" defaultValue={editing.status || "active"}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </Select>
            </div>
            <Input label="Description" name="description" defaultValue={editing.description || ""} />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
              <Button disabled={busy || uploadingImage}>
                {uploadingImage ? "Uploading image…" : busy ? "Saving…" : "Save product"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
