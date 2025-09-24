import { UnauthorizedAccess } from "@/components/auth/unauthorized-access";

export default function UnauthorizedPage() {
  return (
    <UnauthorizedAccess
      message="You don't have permission to access this page."
      showBackButton={true}
      title="Access Denied"
    />
  );
}
