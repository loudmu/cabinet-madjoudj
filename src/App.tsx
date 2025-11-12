import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { PatientList } from "./components/PatientList";
import { Dashboard } from "./components/Dashboard";
import { useState } from "react";
import { Id } from "../convex/_generated/dataModel";

export default function App() {
  const [selectedPatientId, setSelectedPatientId] = useState<Id<"patients"> | null>(null);
  const [view, setView] = useState<"dashboard" | "patients">("dashboard");

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="sticky top-0 z-10 bg-white backdrop-blur-sm h-16 flex justify-between items-center border-b shadow-sm px-6">
        <div className="flex items-center gap-6">
          <h2 className="text-xl font-semibold text-primary">MedCabinet CRM</h2>
          <Authenticated>
            <nav className="flex gap-4">
              <button
                onClick={() => {
                  setView("dashboard");
                  setSelectedPatientId(null);
                }}
                className={`px-3 py-1 rounded ${
                  view === "dashboard"
                    ? "bg-primary text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => {
                  setView("patients");
                  setSelectedPatientId(null);
                }}
                className={`px-3 py-1 rounded ${
                  view === "patients"
                    ? "bg-primary text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                Patients
              </button>
            </nav>
          </Authenticated>
        </div>
        <SignOutButton />
      </header>
      <main className="flex-1 p-6">
        <Content
          view={view}
          selectedPatientId={selectedPatientId}
          setSelectedPatientId={setSelectedPatientId}
        />
      </main>
      <Toaster />
    </div>
  );
}

function Content({
  view,
  selectedPatientId,
  setSelectedPatientId,
}: {
  view: "dashboard" | "patients";
  selectedPatientId: Id<"patients"> | null;
  setSelectedPatientId: (id: Id<"patients"> | null) => void;
}) {
  const loggedInUser = useQuery(api.auth.loggedInUser);

  if (loggedInUser === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <>
      <Authenticated>
        {view === "dashboard" ? (
          <Dashboard />
        ) : (
          <PatientList
            selectedPatientId={selectedPatientId}
            setSelectedPatientId={setSelectedPatientId}
          />
        )}
      </Authenticated>
      <Unauthenticated>
        <div className="max-w-md mx-auto mt-20">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-primary mb-4">
              Medical Cabinet CRM
            </h1>
            <p className="text-xl text-gray-600">
              Patient management for plastic surgeons
            </p>
          </div>
          <SignInForm />
        </div>
      </Unauthenticated>
    </>
  );
}
