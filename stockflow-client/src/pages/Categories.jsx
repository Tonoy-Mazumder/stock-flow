import CrudPage from "./CrudPage";

export default function Categories() {
  return (
    <CrudPage
      title="Categories"
      subtitle="Organize products into groups"
      url="/categories"
      singular="category"
      searchPlaceholder="Search categories"
      searchKeys={["name", "description"]}
      extraFetch={{ url: "/products" }}
      columns={[
        { key: "name", label: "Name" },
        { key: "description", label: "Description" },
        {
          key: "productCount",
          label: "Products",
          render: (row, products) =>
            (products || []).filter((p) => p.category?._id === row._id).length,
        },
        { key: "createdAt", label: "Created" },
      ]}
      fields={[
        { name: "name", label: "Name", required: true },
        { name: "description", label: "Description" },
      ]}
    />
  );
}
