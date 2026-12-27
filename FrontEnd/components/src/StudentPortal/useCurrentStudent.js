import { students } from "../AdminPortal/mockData";
import { getLoggedInStudentName } from "./session";

// No real backend/session exists, so "who's logged in" comes from whatever
// the Student Login page saved. Falls back to the first active student so
// direct navigation to /portal/student without logging in doesn't crash.
export const getCurrentStudent = () => {
  const name = getLoggedInStudentName();
  const found = name && students.find((s) => s.name === name && s.status === "active");
  return found || students.find((s) => s.status === "active") || students[0];
};
