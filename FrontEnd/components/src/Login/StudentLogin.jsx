import React from "react";
import LoginForm from "./LoginForm";
import { students } from "../AdminPortal/mockData";
import { setLoggedInStudentName } from "../StudentPortal/session";

const StudentLogin = () => {
  // Matches by Student ID (for a student created through the New Student
  // wizard) or by name (seed students have no id). Returns the student's
  // *name* — not an id, since not every student has one — which is what
  // useCurrentStudent.js resolves against. roleKey is intentionally not
  // passed: that would turn on the password-reset flow, and students have
  // no account/contact list to look one up against (see LoginForm.jsx).
  const resolveStudent = (username) => {
    const eligibleStudents = students.filter((s) => s.status === "active");
    const typed = username.trim().toLowerCase();
    const match = eligibleStudents.find(
      (s) => (s.id && s.id.toLowerCase() === typed) || s.name.toLowerCase().includes(typed),
    );
    return (match || eligibleStudents[0])?.name;
  };

  return (
    <div className="login-page container">
      <h2>Student Login</h2>
      <LoginForm
        role="Student"
        redirectTo="/portal/student/home"
        resolveAccountId={resolveStudent}
        onBeforeNavigate={(username, accountId) => setLoggedInStudentName(accountId)}
      />
    </div>
  );
};

export default StudentLogin;
