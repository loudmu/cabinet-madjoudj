import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";

export function PatientDetail({
  patientId,
  onBack,
}: {
  patientId: Id<"patients">;
  onBack: () => void;
}) {
  const patient = useQuery(api.patients.get, { patientId });
  const appointments = useQuery(api.appointments.listByPatient, { patientId });
  const procedures = useQuery(api.procedures.listByPatient, { patientId });
  const notes = useQuery(api.notes.listByPatient, { patientId });

  const [activeTab, setActiveTab] = useState<
    "overview" | "appointments" | "procedures" | "notes"
  >("overview");

  if (!patient) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <button
        onClick={onBack}
        className="mb-6 text-primary hover:text-primary-hover flex items-center gap-2"
      >
        ← Back to Patients
      </button>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {patient.firstName} {patient.lastName}
            </h1>
            <div className="space-y-1 text-gray-600">
              <p>📧 {patient.email}</p>
              <p>📱 {patient.phone}</p>
              <p>🎂 {patient.dateOfBirth}</p>
              {patient.address && <p>📍 {patient.address}</p>}
            </div>
          </div>
        </div>

        {(patient.medicalHistory || patient.allergies) && (
          <div className="mt-6 pt-6 border-t space-y-3">
            {patient.medicalHistory && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Medical History
                </h3>
                <p className="text-gray-600">{patient.medicalHistory}</p>
              </div>
            )}
            {patient.allergies && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Allergies</h3>
                <p className="text-red-600">{patient.allergies}</p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="border-b">
          <nav className="flex">
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-6 py-3 font-medium ${
                activeTab === "overview"
                  ? "border-b-2 border-primary text-primary"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab("appointments")}
              className={`px-6 py-3 font-medium ${
                activeTab === "appointments"
                  ? "border-b-2 border-primary text-primary"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Appointments
            </button>
            <button
              onClick={() => setActiveTab("procedures")}
              className={`px-6 py-3 font-medium ${
                activeTab === "procedures"
                  ? "border-b-2 border-primary text-primary"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Procedures
            </button>
            <button
              onClick={() => setActiveTab("notes")}
              className={`px-6 py-3 font-medium ${
                activeTab === "notes"
                  ? "border-b-2 border-primary text-primary"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Notes
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === "overview" && (
            <OverviewTab
              appointments={appointments || []}
              procedures={procedures || []}
              notes={notes || []}
            />
          )}
          {activeTab === "appointments" && (
            <AppointmentsTab patientId={patientId} appointments={appointments || []} />
          )}
          {activeTab === "procedures" && (
            <ProceduresTab patientId={patientId} procedures={procedures || []} />
          )}
          {activeTab === "notes" && (
            <NotesTab patientId={patientId} notes={notes || []} />
          )}
        </div>
      </div>
    </div>
  );
}

function OverviewTab({
  appointments,
  procedures,
  notes,
}: {
  appointments: any[];
  procedures: any[];
  notes: any[];
}) {
  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="text-center p-6 bg-gray-50 rounded-lg">
        <div className="text-3xl font-bold text-primary mb-2">
          {appointments.length}
        </div>
        <div className="text-gray-600">Total Appointments</div>
      </div>
      <div className="text-center p-6 bg-gray-50 rounded-lg">
        <div className="text-3xl font-bold text-primary mb-2">
          {procedures.length}
        </div>
        <div className="text-gray-600">Procedures</div>
      </div>
      <div className="text-center p-6 bg-gray-50 rounded-lg">
        <div className="text-3xl font-bold text-primary mb-2">
          {notes.length}
        </div>
        <div className="text-gray-600">Notes</div>
      </div>
    </div>
  );
}

function AppointmentsTab({
  patientId,
  appointments,
}: {
  patientId: Id<"patients">;
  appointments: any[];
}) {
  const [showForm, setShowForm] = useState(false);
  const createAppointment = useMutation(api.appointments.create);
  const updateStatus = useMutation(api.appointments.updateStatus);
  const removeAppointment = useMutation(api.appointments.remove);

  const [formData, setFormData] = useState({
    date: "",
    time: "",
    type: "",
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createAppointment({ patientId, ...formData });
      setShowForm(false);
      setFormData({ date: "", time: "", type: "", notes: "" });
      toast.success("Appointment created");
    } catch (error) {
      toast.error("Failed to create appointment");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold">Appointments</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover"
        >
          {showForm ? "Cancel" : "+ Add Appointment"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded-lg space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date *
              </label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Time *
              </label>
              <input
                type="time"
                required
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type *
            </label>
            <select
              required
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">Select type</option>
              <option value="Consultation">Consultation</option>
              <option value="Follow-up">Follow-up</option>
              <option value="Procedure">Procedure</option>
              <option value="Check-up">Check-up</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover"
          >
            Create Appointment
          </button>
        </form>
      )}

      <div className="space-y-3">
        {appointments.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No appointments yet</p>
        ) : (
          appointments.map((apt) => (
            <div key={apt._id} className="p-4 border rounded-lg">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium text-gray-900">{apt.type}</div>
                  <div className="text-sm text-gray-500">
                    {apt.date} at {apt.time}
                  </div>
                  {apt.notes && (
                    <div className="text-sm text-gray-600 mt-2">{apt.notes}</div>
                  )}
                </div>
                <div className="flex gap-2">
                  <select
                    value={apt.status}
                    onChange={(e) =>
                      updateStatus({
                        appointmentId: apt._id,
                        status: e.target.value,
                      })
                    }
                    className="px-2 py-1 text-sm border rounded"
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <button
                    onClick={() => removeAppointment({ appointmentId: apt._id })}
                    className="text-red-600 hover:text-red-900 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function ProceduresTab({
  patientId,
  procedures,
}: {
  patientId: Id<"patients">;
  procedures: any[];
}) {
  const [showForm, setShowForm] = useState(false);
  const createProcedure = useMutation(api.procedures.create);
  const removeProcedure = useMutation(api.procedures.remove);

  const [formData, setFormData] = useState({
    name: "",
    date: "",
    status: "planned",
    cost: "",
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createProcedure({
        patientId,
        name: formData.name,
        date: formData.date,
        status: formData.status,
        cost: formData.cost ? parseFloat(formData.cost) : undefined,
        notes: formData.notes || undefined,
      });
      setShowForm(false);
      setFormData({ name: "", date: "", status: "planned", cost: "", notes: "" });
      toast.success("Procedure created");
    } catch (error) {
      toast.error("Failed to create procedure");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold">Procedures</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover"
        >
          {showForm ? "Cancel" : "+ Add Procedure"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded-lg space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Procedure Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              placeholder="e.g., Rhinoplasty, Facelift"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date *
              </label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status *
              </label>
              <select
                required
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="planned">Planned</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cost
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.cost}
              onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover"
          >
            Create Procedure
          </button>
        </form>
      )}

      <div className="space-y-3">
        {procedures.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No procedures yet</p>
        ) : (
          procedures.map((proc) => (
            <div key={proc._id} className="p-4 border rounded-lg">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{proc.name}</div>
                  <div className="text-sm text-gray-500 mt-1">
                    Date: {proc.date} • Status: {proc.status}
                  </div>
                  {proc.cost && (
                    <div className="text-sm text-gray-600 mt-1">
                      Cost: ${proc.cost.toFixed(2)}
                    </div>
                  )}
                  {proc.notes && (
                    <div className="text-sm text-gray-600 mt-2">{proc.notes}</div>
                  )}
                </div>
                <button
                  onClick={() => removeProcedure({ procedureId: proc._id })}
                  className="text-red-600 hover:text-red-900 text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function NotesTab({
  patientId,
  notes,
}: {
  patientId: Id<"patients">;
  notes: any[];
}) {
  const [showForm, setShowForm] = useState(false);
  const createNote = useMutation(api.notes.create);
  const removeNote = useMutation(api.notes.remove);

  const [formData, setFormData] = useState({
    content: "",
    type: "general",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createNote({ patientId, ...formData });
      setShowForm(false);
      setFormData({ content: "", type: "general" });
      toast.success("Note created");
    } catch (error) {
      toast.error("Failed to create note");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold">Notes</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover"
        >
          {showForm ? "Cancel" : "+ Add Note"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded-lg space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type *
            </label>
            <select
              required
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="general">General</option>
              <option value="consultation">Consultation</option>
              <option value="follow-up">Follow-up</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Note *
            </label>
            <textarea
              required
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              placeholder="Enter your note here..."
            />
          </div>
          <button
            type="submit"
            className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover"
          >
            Create Note
          </button>
        </form>
      )}

      <div className="space-y-3">
        {notes.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No notes yet</p>
        ) : (
          notes.map((note) => (
            <div key={note._id} className="p-4 border rounded-lg">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                      {note.type}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(note._creationTime).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="text-gray-700">{note.content}</div>
                </div>
                <button
                  onClick={() => removeNote({ noteId: note._id })}
                  className="text-red-600 hover:text-red-900 text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
