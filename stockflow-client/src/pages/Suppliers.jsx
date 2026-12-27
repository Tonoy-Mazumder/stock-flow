import CrudPage from "./CrudPage";

export default function Suppliers() {
  return (
    <CrudPage
      title="Suppliers"
      subtitle="Companies and contacts you source products from"
      url="/suppliers"
      singular="supplier"
      searchPlaceholder="Search suppliers"
      searchKeys={["company", "name", "email", "phone"]}
      columns={[
        { key: "company", label: "Company" },
        { key: "name", label: "Contact name" },
        { key: "email", label: "Email" },
        { key: "phone", label: "Phone" },
        { key: "address", label: "Address" },
        { key: "createdAt", label: "Created" },
      ]}
      fields={[
        { name: "company", label: "Company" },
        { name: "name", label: "Contact name", required: true },
        { name: "email", label: "Email", type: "email" },
        { name: "phone", label: "Phone", required: true },
        { name: "address", label: "Address" },
      ]}
    />
  );
}
