// src/App.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Login from './components/Login';
import Dashboard from './components/Dashboard';
import AddModules from './components/AddModules';
import ModuleList from './components/ModuleList';
import HospitalProfile from './components/HospitalProfile';
import AddDepartment from './components/AddDepartment';
import DepartmentList from './components/DepartmentList';
import RoleList from './components/RoleList';
import AddExpenses from './components/AddExpenses';
import EditExpense from './components/EditExpense';
import Subscription from './components/Subscription';
import HealthManagement from './components/HealthManagement';

import HealthManagementList from './components/HealthManagementList';
import EditDiagnosis from './components/EditDiagnosis';
import EditLabTest from './components/EditLabTest';
import EditPrescription from './components/EditPrescription';
import WalkInAppointment from './components/WalkInAppointment';

import CreateStaff from './components/CreateStaff';
import EditStaff from './components/EditStaff';
import StaffList from './components/StaffList';
import StaffCard from './components/StaffCard';

import AppointmentList from './components/AppointmentList';
import PatientReg from './components/PatientReg';
import ExpensesList from './components/ExpensesList';
import DeptRoleList from './components/DeptRoleList';
import Consultation from './components/Consultation';
import AppointmentmentRecords from './components/AppointmentRecords';

import PatientList from './components/PatientList';
import ChangePassword from './components/ChangePassword';
import EditPatient from './components/EditPatient';
import AddMediciens from './components/AddMediciens';
import MedicinesList from './components/MedicinesList';
import EditPharmaPrescription from './components/EditPharmaPrescription';
import MedicinesQuantity from './components/MediciensQuantity';


import Reports from './components/Reports';
import AddWardAndRoom from './components/AddWardAndRoom';
import WardAndRoomList from './components/WardAndRoomList';
import IPDAdmissions from './components/IPDAdmissions';
import CombinedPendingIpd from './components/CombinedPendingIpd';
import CombinedDispensedIpd from './components/CombinedDispensedIpd';

export default function App() {
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const role = useSelector((state) => state.auth.role);

  const PrivateRoute = ({ children, allowedRoles }) => {
    
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  if (!allowedRoles.includes(role)) {
    return <Navigate to="/login" />; // Or a custom page
  }
  return children;
};


  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute allowedRoles={['Super Admin', 'Admin', 'Doctor', 'Pharmacist']}>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/AddModules"
          element={
            <PrivateRoute allowedRoles={['Super Admin']}>
              <AddModules  />
            </PrivateRoute>
          }
        />
        <Route
          path="/ModuleList"
          element={
            <PrivateRoute allowedRoles={['Super Admin']}>
              <ModuleList />
            </PrivateRoute>
          }
        />
        <Route
          path="/subscription"
          element={
            <PrivateRoute allowedRoles={['Super Admin']}>
              <Subscription />
            </PrivateRoute>
          }
        />
        <Route
          path="/AddDepartment"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <AddDepartment />
            </PrivateRoute>
          }
        />
        <Route
          path="/DeptRoleList"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <DeptRoleList />
            </PrivateRoute>
          }
        />
        {/* <Route
          path="/RoleList"
          element={
            <PrivateRoute>
              <RoleList />
            </PrivateRoute>
          }
        /> */}
        <Route
          path="/HospitalProfile"
          element={
            <PrivateRoute allowedRoles={['Super Admin']}>
              <HospitalProfile  />
            </PrivateRoute>
          }
        />
        <Route
          path="/AddExpenses"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <AddExpenses />
            </PrivateRoute>
          }
        />
        <Route
          path="/editExpenses/:expensesID"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <EditExpense />
            </PrivateRoute>
          }
        />
        <Route
          path="/HealthManagement"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <HealthManagement />
            </PrivateRoute>
          }
        />
        <Route
          path="/HealthManagementList"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <HealthManagementList />
            </PrivateRoute>
          }
        />
        <Route
          path="/editDiagnosis/:diagnosisId"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <EditDiagnosis />
            </PrivateRoute>
          }
        />
        <Route
          path="/editLabTest/:labTestId"
          element={
            <PrivateRoute   allowedRoles={['Admin']}>
              <EditLabTest />
            </PrivateRoute>
          }
        />
        <Route
          path="/editPrescription/:prescriptionId"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <EditPrescription />
            </PrivateRoute>
          }
        />
        <Route
          path="/WalkInAppointment"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <WalkInAppointment />
            </PrivateRoute>
          }
        />
        <Route
          path="/Createstaff"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <CreateStaff />
            </PrivateRoute>
          }
        />
        <Route
          path="/editStaff/:staffID"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <EditStaff />
            </PrivateRoute>
          }
        />
        <Route
          path="/StaffList"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <StaffList />
            </PrivateRoute>
          }
        />
        <Route
          path="/StaffCard/:staffId"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <StaffCard />
            </PrivateRoute>
          }
        />
        <Route
          path="/appointmentList"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <AppointmentList />
            </PrivateRoute>
          }
        />
        <Route
          path="/PatientRegistration"
          element={
            <PrivateRoute allowedRoles={['Admin']}>

              <PatientReg />
            </PrivateRoute>
          }
        />


        <Route
          path="/ExpensesList"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <ExpensesList />
            </PrivateRoute>
          }
        />


        <Route
          path="/consultation"
          element={
            <PrivateRoute allowedRoles={['Doctor']}>
              <Consultation />
            </PrivateRoute>
          }
        />

        <Route

          path="/PatientList"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <PatientList />
            </PrivateRoute>
          }
            />

         <Route
          path="/AppointmentRecords"
          element={
            <PrivateRoute allowedRoles={['Doctor']}>
              <AppointmentmentRecords />
            </PrivateRoute>
          }
        />

        <Route
          path="/ChangePassword"
          element={
            <PrivateRoute allowedRoles={['Super Admin', 'Admin', 'Doctor', 'Pharmacist']}>
              <ChangePassword />
            </PrivateRoute>
          }
        />

        <Route
          path="/editPatient/:id"
          element={
            <PrivateRoute allowedRoles={['Admin']}>

              <EditPatient />
            </PrivateRoute>
          }
        />

        <Route
          path="/Medicines"
          element={
            <PrivateRoute allowedRoles={['Pharmacist']}>
              <AddMediciens />
            </PrivateRoute>
          }
        />

        <Route
          path="/MedicinesList"
          element={
            <PrivateRoute allowedRoles={['Pharmacist']}>
              <MedicinesList />
            </PrivateRoute>
          }
        />

        <Route
          path="/editPharmaPrescription/:prescriptionId"
          element={
            <PrivateRoute allowedRoles={['Pharmacist']}>
              <EditPharmaPrescription />
            </PrivateRoute>
          }
        />



        <Route
          path="/MedicinesQuantity"
          element={
            <PrivateRoute allowedRoles={['Pharmacist']}>
              <MedicinesQuantity />
            </PrivateRoute>
          }
        />

        <Route 
        path="/reports" 
        element={
            <PrivateRoute allowedRoles={['Pharmacist']}>
              <Reports />
              </PrivateRoute>} 
              />

              <Route
          path="/AddWardAndRoom"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <AddWardAndRoom />
            </PrivateRoute>
          }
        />

        <Route
          path="/WardAndRoomList"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <WardAndRoomList />
            </PrivateRoute>
          }
        />


          <Route
          path="/IPDAdmissions"
          element={
            <PrivateRoute allowedRoles={['Admin']}>
              <IPDAdmissions />
            </PrivateRoute>
          }
        />

      <Route
          path="/CombinedPendingIpd"
          element={
            <PrivateRoute allowedRoles={['Pharmacist']}>
              <CombinedPendingIpd />
            </PrivateRoute>
          }
        />

        <Route
          path="/CombinedDispensedIpd"
          element={
            <PrivateRoute allowedRoles={['Pharmacist']}>
              <CombinedDispensedIpd />
            </PrivateRoute>
          }
        />
        

      </Routes>

      
    </>
  );
}