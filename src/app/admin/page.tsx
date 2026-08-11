import { isAdmin } from "@/lib/auth";
import LoginForm from "./LoginForm";
import AdminDashboard from "./AdminDashboard";

export default async function AdminPage() {
  const admin = await isAdmin();

  if (!admin) {
    return <LoginForm />;
  }

  return <AdminDashboard />;
}
