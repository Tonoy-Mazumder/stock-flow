import { Link } from "react-router-dom";
import { FiBox, FiTag, FiDollarSign, FiAlertTriangle, FiPackage } from "react-icons/fi";
import useAuth from "../hooks/useAuth";
import useFetch from "../hooks/useFetch";
import StatCard from "../components/StatCard";
import TrendChart from "../components/TrendChart";
import {
  Alert,
  Card,
  CardHeader,
  EmptyState,
  Loader,
  PageHeader,
  StatusBadge,
} from "../components/ui";
import { money, shortDate } from "../utils/format";

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const products = useFetch("/products");
  const categories = useFetch("/categories");
  const transactions = useFetch("/transactions?limit=100");

  if (products.loading || categories.loading || transactions.loading) return <Loader />;
  if (products.error || categories.error || transactions.error) {
    return <Alert>{products.error || categories.error || transactions.error}</Alert>;
  }

  const list = products.data || [];
  const out = list.filter((p) => p.quantity === 0);
  const low = list.filter((p) => p.quantity > 0 && p.quantity <= p.minStockLevel);
  const attention = [...low, ...out];
  const value = list.reduce((sum, p) => sum + p.quantity * p.purchasePrice, 0);
  const movements = (transactions.data || []).slice(0, 6);

  const stats = [
    { label: "Total products", value: list.length, icon: FiBox },
    { label: "Categories", value: (categories.data || []).length, icon: FiTag },
    ...(isAdmin ? [{ label: "Stock value", value: money(value), icon: FiDollarSign }] : []),
    { label: "Low stock", value: low.length, icon: FiAlertTriangle, tone: "warning" },
    { label: "Out of stock", value: out.length, icon: FiPackage, tone: "danger" },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title={isAdmin ? "Admin dashboard" : "Staff dashboard"}
        subtitle="A live view of your inventory and recent stock activity"
        actions={
          isAdmin && (
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-lg border border-primary bg-primary px-3.5 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
            >
              + Add product
            </Link>
          )
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <TrendChart transactions={transactions.data} />

        <Card>
          <CardHeader title="Recent stock movements" subtitle="Latest recorded changes" />
          {movements.length === 0 ? (
            <EmptyState>No stock movements yet.</EmptyState>
          ) : (
            <ul className="divide-y divide-line">
              {movements.map((tx) => {
                const positive = ["Stock In", "Return"].includes(tx.type);
                return (
                  <li key={tx._id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-ink">
                        {tx.product?.name || "Product"}
                      </p>
                      <p className="text-[11px] text-muted">
                        {tx.type}, {shortDate(tx.createdAt)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-[13px] font-semibold ${
                        positive ? "text-success" : "text-danger"
                      }`}
                    >
                      {positive ? "+" : "-"}
                      {tx.quantity}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader
          title="Products requiring attention"
          subtitle="Stock at or below the minimum level"
          action={
            <Link to="/products?stock=lowStock" className="text-[12px] font-semibold text-primary hover:underline">
              View all products
            </Link>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead className="border-b border-line bg-bg/60 text-[12px] font-medium text-muted">
              <tr>
                <th className="px-4 py-2.5">SKU</th>
                <th className="px-4 py-2.5">Product</th>
                <th className="px-4 py-2.5">Category</th>
                <th className="px-4 py-2.5">Current stock</th>
                <th className="px-4 py-2.5">Minimum</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {attention.map((p) => (
                <tr key={p._id} className="hover:bg-bg/50">
                  <td className="px-4 py-3 font-medium text-muted">{p.sku}</td>
                  <td className="px-4 py-3 font-medium text-ink">
                    <Link to={`/products/${p._id}`} className="hover:text-primary">
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted">{p.category?.name || "—"}</td>
                  <td className="px-4 py-3 font-semibold text-ink">{p.quantity}</td>
                  <td className="px-4 py-3 text-muted">{p.minStockLevel}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.status} quantity={p.quantity} minStockLevel={p.minStockLevel} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/transactions/new?product=${p._id}`}
                      className="text-[12px] font-semibold text-primary hover:underline"
                    >
                      Restock
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {attention.length === 0 && <EmptyState>No low stock products.</EmptyState>}
        </div>
      </Card>
    </div>
  );
}
