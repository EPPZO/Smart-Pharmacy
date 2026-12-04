import { useApp } from '../context/AppContext';
import PatientsTable from '../components/patients/PatientsTable';
import { LoadingState } from '../components/ui/StateViews';

export default function PatientsPage() {
  const { doctor, patients, loadingData } = useApp();

  if (loadingData) {
    return <LoadingState label="Loading assigned patients..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-gray-900">My Patients</h1>
        <p className="mt-1 text-[14px] text-gray-500">
          Directory of elderly patients assigned to {doctor?.name}. Access is restricted to your assigned caseload.
        </p>
      </div>

      <PatientsTable
        patients={patients}
        title={`Assigned Patients (${patients.length})`}
        defaultPageSize={5}
        showBloodFilter
      />
    </div>
  );
}
