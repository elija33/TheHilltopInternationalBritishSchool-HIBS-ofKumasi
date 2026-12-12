import React from "react";
import LoginForm from "./LoginForm";

const AdminLogin = () => {
  return (
    <div className="login-page container">
      <h2>Admin Login</h2>
      {/* roleKey/resolveAccountId intentionally omitted for now — this
          disables password checking and "Forgot password" for Admin, same
          as Student/Parent, while the other four roles keep it. Re-add
          roleKey="admin" resolveAccountId={() => "school-office"} to turn
          it back on. */}
      <LoginForm role="Admin" redirectTo="/portal/admin/home" />
    </div>
  );
};

export default AdminLogin;
