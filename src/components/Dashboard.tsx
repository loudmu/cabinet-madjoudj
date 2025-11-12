import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function Dashboard() {
  const patients = useQuery(api.patients.list) || [];
  const upcomingAppointments = useQuery(api.appointments.listUpcoming) || [];

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-500 mb-2">
            Total Patients
          </div>
          <div className="text-3xl font-bold text-primary">
            {patients.length}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-500 mb-2">
            Upcoming Appointments
          </div>
          <div className="text-3xl font-bold text-primary">
            {upcomingAppointments.length}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-500 mb-2">
            This Month
          </div>
          <div className="text-3xl font-bold text-primary">
            {
              patients.filter((p) => {
                const created = new Date(p._creationTime);
                const now = new Date();
                return (
                  created.getMonth() === now.getMonth() &&
                  created.getFullYear() === now.getFullYear()
                );
              }).length
            }
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            Upcoming Appointments
          </h2>
        </div>
        <div className="p-6">
          {upcomingAppointments.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No upcoming appointments
            </p>
          ) : (
            <div className="space-y-4">
              {upcomingAppointments.slice(0, 5).map((appointment) => (
                <AppointmentCard
                  key={appointment._id}
                  appointment={appointment}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AppointmentCard({
  appointment,
}: {
  appointment: {
    _id: any;
    patientId: any;
    date: string;
    time: string;
    type: string;
    status: string;
  };
}) {
  const patient = useQuery(api.patients.get, {
    patientId: appointment.patientId,
  });

  if (!patient) return null;

  return (
    <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
      <div>
        <div className="font-medium text-gray-900">
          {patient.firstName} {patient.lastName}
        </div>
        <div className="text-sm text-gray-500">{appointment.type}</div>
      </div>
      <div className="text-right">
        <div className="font-medium text-gray-900">{appointment.date}</div>
        <div className="text-sm text-gray-500">{appointment.time}</div>
      </div>
    </div>
  );
}
