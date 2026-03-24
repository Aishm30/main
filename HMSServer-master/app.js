const express = require('express');
const app = express();
require('dotenv').config();
require('./db/connection'); 
const cors = require('cors');
const path=require("path");
const authRoutes = require('./routes/authRT'); 
const HospitalProfile = require('./routes/hospitalProfileRT');
const subscriptionRoutes = require('./routes/subscriptionRT');
const staffRoutes = require('./routes/staffRT');
const appointmentRoutes = require('./routes/appointmentRT'); 
const patientRoutes = require('./routes/patientRegistrationRT');
const opdRoutes = require('./routes/opdRT')
const Modules=require("./routes/moduleRT");
const prescriptionRoutes = require('./routes/prescriptionRT');
const diagnosisRoutes = require('./routes/diagnosisRT');
const labTestRoutes = require('./routes/labtestRT');
const HospitalExpenseRoute = require('./routes/hospitalExpenseRT');
const ConsultationRoutes = require('./routes/ConsultationRT');
const verifyTokenRoute=require('./routes/VerifyTokenRoute');
const DepartmentRoutes = require('./routes/departmentRT');
const RoleRoutes = require('./routes/roleRT');
const ipdRoutes = require('./routes/ipdRT');

//const patientListRoutes = require('./routes/patientListRT');



// Middleware
//app.use(cors({ credentials: true, origin: "http://localhost:5173" })); 
app.use(cors({ credentials: true, origin: "*" }));
app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); 



// Routes
app.use('/api', authRoutes);
app.use('/profile', HospitalProfile)
app.use('/subscriptions', subscriptionRoutes);
app.use('/staff', staffRoutes);
app.use('/appointments', appointmentRoutes);
app.use('/patients', patientRoutes);
app.use('/opd', opdRoutes);
app.use("/module",Modules);
app.use('/prescriptions', prescriptionRoutes);
app.use('/diagnosis', diagnosisRoutes);
app.use('/labtests', labTestRoutes);
app.use('/expenses', HospitalExpenseRoute);
app.use("/verify",verifyTokenRoute)
app.use("/consultations",ConsultationRoutes);
app.use("/department",DepartmentRoutes);
app.use("/role",RoleRoutes);
app.use('/ipd', ipdRoutes);

  

// Serve static files
//app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.use("/uploads/staffPhoto", express.static(path.join(__dirname, "uploads/staffPhoto")));
app.use("/uploads/hospitallogo", express.static(path.join(__dirname, "uploads/hospitallogo")));
app.use('/uploads/expenses', express.static(path.join(__dirname, 'uploads/expenses')));


// Test route to check if server receives data
app.get('/api', (req, res) => {
     console.log(req.body); // Log request body to console
     res.send('Data received');
});

app.get('/profile', (req, res) => {
    console.log(req.body); // Log request body to console
    res.send('Profile Data received');
});

// Start server
app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`);
});
