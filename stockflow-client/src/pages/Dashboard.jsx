import useAuth from "../hooks/useAuth";
import useFetch from "../hooks/useFetch";
import { Alert, Card, Loader } from "../components/ui";

export default function Dashboard() {
  const { user } = useAuth();
  const { data, error, loading } = useFetch("/products");
  if (loading) return <Loader />;
  if (error) return <Alert>{error}</Alert>;

  const attention = data.filter((p) => p.quantity <= p.minStockLevel);
  const out = data.filter((p) => p.quantity === 0).length;
  const value = data.reduce((sum, p) => sum + p.quantity * p.purchasePrice, 0);
  const stats = [
    ["Total products", data.length],
    ["Low stock", attention.length - out],
    ["Out of stock", out],
    ...(user.role === "admin" ? [["Stock value", `$${value.toLocaleString()}`]] : []),
  ];

  return (
    <>
      <h1 className="text-xl font-semibold">{user.role === "admin" ? "Admin" : "Staff"} dashboard</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, number]) => (
          <Card key={label} className="p-4">
            <p className="text-[28px] font-bold">{number}</p>
            <p className="text-gray-500">{label}</p>
          </Card>
        ))}
      </div>
      <Card className="overflow-x-auto">
        <p className="p-4 font-semibold">Products requiring attention</p>
        {attention.length === 0 && <p className="px-4 pb-4 text-gray-500">No low stock products.</p>}
        {attention.map((p) => (
          <div key={p._id} className="flex justify-between gap-4 border-t border-line px-4 py-3">
            <span>{p.name} ({p.sku})</span>
            <span className={p.quantity ? "text-amber-600" : "text-red-600"}>{p.quantity} of minimum {p.minStockLevel}</span>
          </div>
        ))}
      </Card>
    </>
  );
}
