import AdminHeader from "@/components/AdminHeader";
export default function Adminlayout({ children }) {
  return (
    <section>
      <AdminHeader />
      {children}
    </section>
  );
}
