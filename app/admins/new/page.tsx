import { CreateAccountForm } from "@/components/CreateAccountForm";
import { PortalShell } from "@/components/PortalShell";

export default function NewAdminAccountPage() {
  return (
    <PortalShell title="Add admin account">
      <CreateAccountForm
        role="admin"
        title="New admin account"
        submitLabel="Create admin account"
        description="Admins review reports in the mobile app. Use a temporary password and ask them to keep it private."
      />
    </PortalShell>
  );
}
