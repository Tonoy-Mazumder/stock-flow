import { Badge } from "../components/ui";
import CrudPage from "./CrudPage";

export default function Staff() {
  return (
    <CrudPage
      title="Staff"
      subtitle="Manage staff accounts and their sign-in credentials"
      url="/users"
      singular="staff member"
      searchPlaceholder="Search staff"
      searchKeys={["name", "email"]}
      canUpdate={false}
      columns={[
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
        { key: "role", label: "Role", render: () => <Badge tone="primary">Staff</Badge> },
        { key: "createdAt", label: "Created" },
      ]}
      fields={[
        { name: "name", label: "Name", required: true },
        { name: "email", label: "Email", type: "email", required: true },
        {
          name: "password",
          label: "Password",
          type: "password",
          required: true,
          minLength: 6,
          hint: "Minimum 6 characters",
        },
      ]}
    />
  );
}
