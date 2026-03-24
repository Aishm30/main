import React, { useState } from 'react';
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Typography,
  Box,
  IconButton,
  Divider,
} from '@mui/material';
import {
  ExpandLess,
  ExpandMore,
  Menu as MenuIcon,
  Close as CloseIcon,
  Home as HomeIcon,
  Settings as SettingsIcon,
  CreditCard as CreditCardIcon,
  People as UsersIcon,
  BarChart as ChartBarIcon,
  Help as LifebuoyIcon,
  AccountBalance as BuildingOfficeIcon,
  Extension as PuzzlePieceIcon,
  LocalHospital as HospitalIcon,
  GroupAdd as GroupAddIcon,
  Assignment as AssignmentIcon,
  AccountCircle as AccountCircleIcon,
  MonetizationOn as MonetizationIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const drawerWidth = 250;

const Sidebar = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeItem, setActiveItem] = useState("Dashboard");
  const [collapsedMenu, setCollapsedMenu] = useState({});
  const user = useSelector((state) => state.auth.user);
  const userRole = user?.role;

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  const toggleCollapse = (menu) => {
    setCollapsedMenu((prev) => ({
      ...prev,
      [menu]: !prev[menu],
    }));
  };

  const superAdminMenu = [
    {
      name: "Dashboard Overview",
      icon: <HomeIcon color="primary" />,
      submenu: [],
      path: "/dashboard",
    },
    {
      name: "Hospital Profile",
      icon: <HospitalIcon color="primary" />,
      submenu: [],
      path: "/HospitalProfile",
    },
    {
      name: "Module Management",
      icon: <PuzzlePieceIcon color="primary" />,
      submenu: [
        { name: "Add Modules", path: "/AddModules" },
        { name: "Module List", path: "/moduleList" },
      ],
    },
    {
      name: "Subscription Management",
      icon: <CreditCardIcon color="primary" />,
      submenu: [],
      path: "/subscription",
    },
    {
      name: "User Management",
      icon: <UsersIcon color="primary" />,
      submenu: [
        { name: "Manage Super Admins", path: "/manage-super-admins" },
        { name: "Manage Hospital Admins", path: "/manage-hospital-admins" },
      ],
    },
    {
      name: "Settings",
      icon: <SettingsIcon color="primary" />,
      submenu: [
        { name: "Default Module Settings", path: "/default-settings" },
        { name: "Payment Gateway Setup", path: "/payment-setup" },
        { name: "Custom Branding", path: "/custom-branding" },
      ],
    },
    {
      name: "Reports & Analytics",
      icon: <ChartBarIcon color="primary" />,
      submenu: [
        { name: "Module Usage", path: "/module-usage" },
        { name: "Revenue by Hospital/Module", path: "/revenue" },
        { name: "Subscription Trends", path: "/subscription-trends" },
      ],
    },
    {
      name: "Support & Logs",
      icon: <LifebuoyIcon color="primary" />,
      submenu: [
        { name: "Support Requests", path: "/support-requests" },
        { name: "Activity Logs", path: "/activity-logs" },
      ],
    },
  ];

  const adminMenu = [
    {
      name: "Dashboard Overview",
      icon: <HomeIcon color="primary" />,
      submenu: [],
      path: "/dashboard",
    },
    {
      name: "Masters",
      icon: <SettingsIcon color="primary" />,
      submenu: [
        { name: "Add Department & Role", path: "/addDepartment" },
        { name: "Dept & Role List", path: "/DeptRoleList" },
      //  { name: "Role List", path: "/roleList" },
        { name: "Health Management", path: "/healthManagement" },
        { name: "Health Management List", path: "/healthManagementList" },
      ],
    },
    {
      name: "Staff",
      icon: <GroupAddIcon color="primary" />,
      submenu: [
        { name: "Staff Registration", path: "/Createstaff" },
        { name: "Staff List", path: "/StaffList" },
      ],
    },
    {
      name: "Admissions",
      icon: <AssignmentIcon color="primary" />,
      submenu: [
        { name: "Appointment List", path: "/appointmentList" },
        { name: "Walk-In Appointment", path: "/walkInAppointment" },
        { name: "Call Appointment", path: "/callAppointment" },
        { name: "Mobile Appointment", path: "/mobileAppointment" },
      ],
    },

    {
      name: "IPD Management",
      icon: <AssignmentIcon color="primary" />,
      submenu: [
        { name: "IPD admissions", path: "/IPDAdmissions" },
        { name: "Add Ward,Room & Bed", path: "/AddWardAndRoom" },
        { name: "Ward,Room & Bed List", path: "/WardAndRoomList" },
       

      ],
    },
    {
      name: "Patient",
      icon: <AccountCircleIcon color="primary" />,
      submenu: [
        { name :"Patient Registration",path: "/patientRegistration"},
        { name :"Patient List",path: "/patientList"},
      ],
      
    },

    {
      name: "Hospital Expenses",
      icon: <MonetizationIcon color="primary" />,
      submenu: [
        { name: "Add Expenses", path: "/addExpenses" },
        { name: "Expenses List", path: "/ExpensesList" },
      ],
    },
  ];

  const doctorMenu = [
  {
    name: "Dashboard Overview",
    icon: <HomeIcon color="primary" />,
    submenu: [],
    path: "/dashboard",
  },
  {
    name: "Consultation",
    icon: <UsersIcon color="primary" />,
    submenu: [],
    path: "/consultation",
  },
  {
    name: "Appointment Records",
    icon: <GroupAddIcon color="primary" />,
    submenu: [],
    path: "/appointmentRecords",
  },
];

const pharmacistMenu = [
  {
    name: "Dashboard",
    icon: <HomeIcon color="primary" />,
    submenu: [],
    path: "/dashboard",
  },
  {
    name: "Medicines Master",
    icon: <SettingsIcon color="primary" />,
    submenu: [
      { name: "Purchase Medicines", path: "/medicines" },
      { name: "Purchased Medicines List", path: "/medicinesList" },
      { name: "Stock Details", path: "/medicinesQuantity" },
    ],
  },
  {
    name: "Prescription-Medicine",
    icon: <AssignmentIcon color="primary" />,
    submenu: [
      {name:"CombinedMedicine/Ipd ", path:"/CombinedPendingIpd"},
      {name:" CombinedDispensed/Ipd", path:"/CombinedDispensedIpd"}
    ],
  },
  {
    name: "Reports",
    icon: <ChartBarIcon color="primary" />,
    submenu: [],
    path: "/reports",
  },
];



  const menuItems =
  userRole === "Super Admin"
    ? superAdminMenu
    : userRole === "Admin"
    ? adminMenu
    : userRole === "Pharmacist"
    ? pharmacistMenu
    :  doctorMenu;
    



  return (
    <>
      <IconButton
        onClick={toggleSidebar}
        sx={{
          position: 'fixed',
          top: 16,
          left: 16,
          zIndex: 1301,
          backgroundColor: '#fff',
          boxShadow: 2,
        }}
      >
        <MenuIcon />
      </IconButton>

      <Drawer
        variant="temporary"
        anchor="left"
        open={isSidebarOpen}
        onClose={toggleSidebar}
        ModalProps={{ keepMounted: true }}
        sx={{
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            backgroundColor: '#f4f6f8',
            zIndex: 1302,
          },
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
          <Typography variant="h6" fontWeight="bold">
            {userRole || "User"}
          </Typography>
          <IconButton onClick={toggleSidebar}>
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider />
        <List>
          {menuItems.map((item) => (
            <Box key={item.name}>
              <ListItemButton
                onClick={() => {
                  if (item.submenu.length === 0) {
                    setActiveItem(item.name);
                    navigate(item.path);
                    toggleSidebar();
                  } else {
                    toggleCollapse(item.name);
                  }
                }}
                selected={activeItem === item.name}
                sx={{ py: 1.2 }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.name} />
                {item.submenu.length > 0 &&
                  (collapsedMenu[item.name] ? <ExpandLess /> : <ExpandMore />)}
              </ListItemButton>

              {item.submenu.length > 0 && (
                <Collapse in={collapsedMenu[item.name]} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding>
                    {item.submenu.map((subItem) => (
                      <ListItemButton
                        key={subItem.name}
                        sx={{ pl: 4, py: 1 }}
                        onClick={() => {
                          setActiveItem(subItem.name);
                          navigate(subItem.path);
                          toggleSidebar();
                        }}
                        selected={activeItem === subItem.name}
                      >
                        <ListItemText
                          primary={subItem.name}
                          primaryTypographyProps={{ fontSize: 14 }}
                        />
                      </ListItemButton>
                    ))}
                  </List>
                </Collapse>
              )}
            </Box>
          ))}
        </List>
      </Drawer>
    </>
  );
};

export default Sidebar;
