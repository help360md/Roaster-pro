// ==========================================
// RosterPro Frontend Application Engine
// js/app.js - Pure JavaScript client
// Clinic: Stetho MD | Powered by: Help360 MD
// ==========================================

// Global state
let state = {
  currentUser: null,
  staff: [],
  locations: [],
  skills: [],
  responsibilities: [],
  availability: [],
  customFields: [],
  users: [],
  
  // Scheduler parameters
  currentLocation: "Zephyrhills",
  currentMonth: "2026-06", // Default as requested in templates
  currentScheduleEntries: [],
  lastUpdated: 0,
  
  // Dashboard indicators
  hoursDashboard: [],
  hoursHistory: [],
  
  // Syncing
  syncInterval: null
};

// Mock Backend data for offline preview mode
const mockDb = {
  users: [
    { Username: "umazhar", PasswordHash: "mocked", Salt: "salt", FullName: "Usama Mazhar", Email: "umazhar@stethomd.com", Role: "Admin", NeedsPasswordReset: false },
    { Username: "frahman14", PasswordHash: "mocked", Salt: "salt", FullName: "Farhana Rahman", Email: "frahman14@stethomd.com", Role: "Admin", NeedsPasswordReset: false },
    { Username: "fkanwal1", PasswordHash: "mocked", Salt: "salt", FullName: "Fozia Kanwal", Email: "fkanwal1@stethomd.com", Role: "Admin", NeedsPasswordReset: false },
    { Username: "cmohammad1", PasswordHash: "mocked", Salt: "salt", FullName: "Muhammad Asman", Email: "cmohammad1@stethomd.com", Role: "Admin", NeedsPasswordReset: false },
    { Username: "sabiha", PasswordHash: "mocked", Salt: "salt", FullName: "Sabiha Khan", Email: "sabiha@stethomd.com", Role: "User", NeedsPasswordReset: false }
  ],
  locations: [
    { LocationID: "LOC1", LocationName: "Tampa" },
    { LocationID: "LOC2", LocationName: "Zephyrhills" }
  ],
  staff: [
    { StaffID: "STF101", FullName: "Abdul Ghani", Email: "abdul.ghani@stethomd.com", OfficePhone: "(813) 710-3024", PersonalPhone: "(904) 534-8025", JobTitle: "Clinician / Scribe", Department: "Clinical", OfficeLocation: "Zephyrhills", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF102", FullName: "Allycia Estrelas", Email: "allycia.estrelas@stethomd.com", OfficePhone: "(813) 666-2701", PersonalPhone: "(732) 430-6517", JobTitle: "Front Desk Staff", Department: "Clinical", OfficeLocation: "Tampa", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF103", FullName: "Alyssa Dolotina", Email: "Alyssa.Dolotina@stethomd.com", OfficePhone: "(813) 212-6639", PersonalPhone: "(727) 777-9878", JobTitle: "Clinical Staff", Department: "Clinical", OfficeLocation: "Zephyrhills", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF104", FullName: "Ashton Mcgriff", Email: "ashton.mcgriff@stethomd.com", OfficePhone: "(813) 212-6639", PersonalPhone: "(716) 507-6318", JobTitle: "Clinical Staff", Department: "Clinical", OfficeLocation: "Zephyrhills", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF105", FullName: "Benedica Chidalu", Email: "benedica.chidalu@stethomd.com", OfficePhone: "(813) 544-5500", PersonalPhone: "(912) 509-0923", JobTitle: "Clinical Staff / Scribe", Department: "Clinical", OfficeLocation: "Tampa", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF106", FullName: "Camilla McCallen", Email: "camilla.mccallen@stethomd.com", OfficePhone: "(809) 830-0823", PersonalPhone: "(850) 830-0823", JobTitle: "Nurse Practitioner", Department: "Clinical", OfficeLocation: "Tampa", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF107", FullName: "Easton Savery", Email: "easton.savery@stethomd.com", OfficePhone: "(813) 710-3024", PersonalPhone: "(804) 805-3981", JobTitle: "Nurse Practitioner", Department: "Clinical", OfficeLocation: "Zephyrhills", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF108", FullName: "Ezinne Nwoye", Email: "ezinne.nwoye@stethomd.com", OfficePhone: "(813) 816-8404", PersonalPhone: "(813) 816-8404", JobTitle: "Nurse Practitioner", Department: "Clinical", OfficeLocation: "Zephyrhills", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF109", FullName: "Farhana Rahman", Email: "farhana.rahman@stethomd.com", OfficePhone: "(813) 397-8612", PersonalPhone: "(813) 297-9732", JobTitle: "Physician", Department: "Clinical", OfficeLocation: "Zephyrhills", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF110", FullName: "Gabriel Renato", Email: "gabriel.renato@stethomd.com", OfficePhone: "(813) 709-8572", PersonalPhone: "(954) 778-9495", JobTitle: "Clinician / Scribe", Department: "Clinical", OfficeLocation: "Tampa", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF111", FullName: "Jennifer Chirino", Email: "jennifer.chirino@stethomd.com", OfficePhone: "(813) 212-6639", PersonalPhone: "(813) 801-3587", JobTitle: "Clinical Staff", Department: "Clinical", OfficeLocation: "Zephyrhills", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF112", FullName: "Jessica Killeen", Email: "jessica.killeen@stethomd.com", OfficePhone: "(813) 212-6639", PersonalPhone: "(352) 807-3086", JobTitle: "Clinical Staff", Department: "Clinical", OfficeLocation: "Tampa", EmploymentStatus: "Active", ShiftStartPref: "07:30", ShiftEndPref: "15:00" },
    { StaffID: "STF113", FullName: "Josephine Vargas", Email: "josephine.vargas@stethomd.com", OfficePhone: "(813) 448-7752", PersonalPhone: "(845) 381-8653", JobTitle: "Office Manager", Department: "Administration", OfficeLocation: "Zephyrhills", EmploymentStatus: "Active", ShiftStartPref: "07:30", ShiftEndPref: "15:30" },
    { StaffID: "STF114", FullName: "Krish Adhikari", Email: "krish.adhikari@stethomd.com", OfficePhone: "(813) 710-3024", PersonalPhone: "(717) 343-9078", JobTitle: "Nurse Practitioner", Department: "Clinical", OfficeLocation: "Zephyrhills", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF115", FullName: "Latoya Woods-Williams", Email: "latoya.woods@stethomd.com", OfficePhone: "(813) 212-6639", PersonalPhone: "(989) 239-7478", JobTitle: "Nurse Practitioner", Department: "Clinical", OfficeLocation: "Zephyrhills", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF116", FullName: "Lillian Adams", Email: "Lillian.Adams@stethomd.com", OfficePhone: "(813) 666-2701", PersonalPhone: "(813) 729-1133", JobTitle: "Front Desk Staff", Department: "Clinical", OfficeLocation: "Tampa", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF117", FullName: "Lucy Yzabelle Lukukan", Email: "lucy.yzabelle.lukukan@stethomd.com", OfficePhone: "(656) 223-2221", PersonalPhone: "Will be added by Fozia", JobTitle: "Scribe", Department: "Clinical", OfficeLocation: "Tampa", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF118", FullName: "Luna Daisy Caraballo", Email: "luna-daisy.caraballo-saarez@stethomd.com", OfficePhone: "(813) 212-6639", PersonalPhone: "(813) 729-1133", JobTitle: "Front Desk Staff", Department: "Clinical", OfficeLocation: "Zephyrhills", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "14:00" },
    { StaffID: "STF119", FullName: "Melissa Reimert", Email: "melissa.reimert@stethomd.com", OfficePhone: "(813) 212-6639", PersonalPhone: "(813) 801-1921", JobTitle: "Front Desk Staff", Department: "Clinical", OfficeLocation: "Zephyrhills", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF120", FullName: "Mohammad Asman", Email: "asman.mohammad@stethomd.com", OfficePhone: "(813) 778-1666", PersonalPhone: "(212) 696-5800", JobTitle: "Office Manager", Department: "Administration", OfficeLocation: "Zephyrhills", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF121", FullName: "Otozoba Chibuke", Email: "Otozoba.Chibuke@stethomd.com", OfficePhone: "(813) 499-9300", PersonalPhone: "(813) 699-9300", JobTitle: "Scribe", Department: "Clinical", OfficeLocation: "Zephyrhills", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "14:00" },
    { StaffID: "STF122", FullName: "Omar Rabah", Email: "omar.rabah@stethomd.com", OfficePhone: "(813) 666-2701", PersonalPhone: "(614) 395-7655", JobTitle: "Staff", Department: "Clinical", OfficeLocation: "Tampa", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF123", FullName: "Rajeshwari Borkar", Email: "rajeshwari.borkar@stethomd.com", OfficePhone: "(813) 666-2701", PersonalPhone: "(656) 204-7599", JobTitle: "Clinical Staff", Department: "Clinical", OfficeLocation: "Tampa", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF124", FullName: "Rayhaan Chowdhury", Email: "rayhaan.chowdhury@stethomd.com", OfficePhone: "(813) 710-3024", PersonalPhone: "(813) 297-9732", JobTitle: "Clinical Staff", Department: "Clinical", OfficeLocation: "Tampa", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF125", FullName: "Sabiha Sikder", Email: "sabiha.sikder@stethomd.com", OfficePhone: "(813) 666-2701", PersonalPhone: "(813) 809-4471", JobTitle: "Clinical Staff", Department: "Clinical", OfficeLocation: "Tampa", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF126", FullName: "Samaya Paris", Email: "samaya.paris@stethomd.com", OfficePhone: "(813) 212-6639", PersonalPhone: "(917) 757-5797", JobTitle: "Clinical Staff", Department: "Clinical", OfficeLocation: "Zephyrhills", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF127", FullName: "Shameka Herring", Email: "shameka.herring@stethomd.com", OfficePhone: "(813) 709-8572", PersonalPhone: "(917) 507-3517", JobTitle: "Nurse Practitioner", Department: "Clinical", OfficeLocation: "Tampa", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF128", FullName: "Shania Wiggins", Email: "shania.wiggins@stethomd.com", OfficePhone: "(813) 212-6639", PersonalPhone: "(813) 803-0352", JobTitle: "Front Desk Staff", Department: "Clinical", OfficeLocation: "Zephyrhills", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    
    // Help360 MD staff
    { StaffID: "STF301", FullName: "Shahid Aslam", Email: "shahid.aslam@help360md.com", OfficePhone: "(813) 710-3024", PersonalPhone: "923126766639", JobTitle: "Billing Staff", Department: "Administration", OfficeLocation: "Remote", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF302", FullName: "Rane Joseph", Email: "rane.joseph@help360md.com", OfficePhone: "(813) 710-3024", PersonalPhone: "923126766639", JobTitle: "Billing Staff", Department: "Administration", OfficeLocation: "Remote", EmploymentStatus: "Active", ShiftStartPref: "07:30", ShiftEndPref: "16:30" },
    { StaffID: "STF303", FullName: "Usama Mazhar", Email: "usama.mazhar@help360md.com", OfficePhone: "(813) 867-5753", PersonalPhone: "923196456257", JobTitle: "Billing Staff", Department: "Administration", OfficeLocation: "Remote", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF304", FullName: "Alan Wake", Email: "alan.wake@stethomd.com", OfficePhone: "(907) 318-9357", PersonalPhone: "923114704305", JobTitle: "Clinician / Scribe", Department: "Clinical", OfficeLocation: "Remote", EmploymentStatus: "Active", ShiftStartPref: "07:30", ShiftEndPref: "16:30" },
    { StaffID: "STF305", FullName: "Noman Ali", Email: "noman.ali@help360md.com", OfficePhone: "(813) 710-3024", PersonalPhone: "923306936529", JobTitle: "Billing Staff", Department: "Administration", OfficeLocation: "Remote", EmploymentStatus: "Active", ShiftStartPref: "08:00", ShiftEndPref: "20:00" },
    { StaffID: "STF306", FullName: "Fozia Kanwal", Email: "fozia.kanwal@stethomd.com", OfficePhone: "(813) 725-3186", PersonalPhone: "923300936529", JobTitle: "HR", Department: "Administration", OfficeLocation: "Remote", EmploymentStatus: "Active", ShiftStartPref: "07:00", ShiftEndPref: "16:00" },
    { StaffID: "STF307", FullName: "Aimen Fatima", Email: "aimen.fatima@stethomd.com", OfficePhone: "(813) 499-9300", PersonalPhone: "923212680286", JobTitle: "Scribe", Department: "Clinical", OfficeLocation: "Remote", EmploymentStatus: "Active", ShiftStartPref: "14:00", ShiftEndPref: "20:00" },
    { StaffID: "STF308", FullName: "Leon Kennedy", Email: "leon.kennedy@stethomd.com", OfficePhone: "(907) 318-9357", PersonalPhone: "923000936529", JobTitle: "Billing Staff", Department: "Administration", OfficeLocation: "Remote", EmploymentStatus: "Active", ShiftStartPref: "11:00", ShiftEndPref: "20:00" }
  ],
  skills: [
    { StaffID: "STF106", Skill: "Triage" }, { StaffID: "STF106", Skill: "Pediatric Care" },
    { StaffID: "STF108", Skill: "Prescription Privileges" }, { StaffID: "STF108", Skill: "Bilingual" },
    { StaffID: "STF109", Skill: "Internal Medicine" }, { StaffID: "STF109", Skill: "Cardiology" },
    { StaffID: "STF113", Skill: "Scheduling" }, { StaffID: "STF113", Skill: "Billing" },
    { StaffID: "STF121", Skill: "Phlebotomy" }, { StaffID: "STF121", Skill: "EKG" },
    { StaffID: "STF123", Skill: "Volunteer" }
  ],
  responsibilities: [
    { StaffID: "STF109", Responsibility: "Lead Physician" },
    { StaffID: "STF113", Responsibility: "Office Management" },
    { StaffID: "STF120", Responsibility: "Zephyrhills Lead" },
    { StaffID: "STF125", Responsibility: "Tampa Office Lead" }
  ],
  availability: [
    { StaffID: "STF109", DayOfWeek: "Monday", Status: "Available", StartTime: "08:00", EndTime: "20:00" },
    { StaffID: "STF109", DayOfWeek: "Tuesday", Status: "Available", StartTime: "08:00", EndTime: "20:00" },
    { StaffID: "STF109", DayOfWeek: "Wednesday", Status: "Available", StartTime: "08:00", EndTime: "20:00" },
    { StaffID: "STF109", DayOfWeek: "Thursday", Status: "Available", StartTime: "08:00", EndTime: "20:00" },
    { StaffID: "STF109", DayOfWeek: "Friday", Status: "Available", StartTime: "08:00", EndTime: "20:00" }
  ],
  schedule: {
    // Exact Zephyrhills June 2026 schedule from the templates
    "schedule:2026-06:Zephyrhills": [
      // Mondays
      { day: 1, staffId: "STF106", staffName: "Camilla", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 1, staffId: "STF102", staffName: "Aliana", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 1, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      { day: 1, staffId: "STF128", staffName: "Shayanne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 1, staffId: "STF113", staffName: "Josephine", startTime: "07:30", endTime: "15:30", department: "Clinical" },
      
      { day: 8, staffId: "STF109", staffName: "Dr. Rahman", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 8, staffId: "STF102", staffName: "Aliana", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 8, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      { day: 8, staffId: "STF128", staffName: "Shayanne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 8, staffId: "STF113", staffName: "Josephine", startTime: "07:30", endTime: "15:30", department: "Clinical" },
      
      { day: 15, staffId: "STF106", staffName: "Camilla", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 15, staffId: "STF102", staffName: "Aliana", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 15, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      { day: 15, staffId: "STF128", staffName: "Shayanne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 15, staffId: "STF113", staffName: "Josephine", startTime: "07:30", endTime: "15:30", department: "Clinical" },
      
      { day: 22, staffId: "STF114", staffName: "Krish", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 22, staffId: "STF113", staffName: "Josephine", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 22, staffId: "STF102", staffName: "Aliana", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 22, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      { day: 22, staffId: "STF113", staffName: "Josephine", startTime: "07:30", endTime: "15:30", department: "Clinical" },
      
      { day: 29, staffId: "STF106", staffName: "Camilla", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 29, staffId: "STF102", staffName: "Aliana", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 29, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      { day: 29, staffId: "STF128", staffName: "Shayanne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 29, staffId: "STF113", staffName: "Josephine", startTime: "07:30", endTime: "15:30", department: "Clinical" },

      // Tuesdays
      { day: 2, staffId: "STF109", staffName: "Dr. Rahman", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 2, staffId: "STF111", staffName: "Sarai", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 2, staffId: "STF110", staffName: "Gabi", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 2, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      { day: 2, staffId: "STF124", staffName: "Anthony", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 2, staffId: "STF113", staffName: "Josephine", startTime: "07:30", endTime: "15:30", department: "Clinical" },
      
      { day: 9, staffId: "STF109", staffName: "Dr. Rahman", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 9, staffId: "STF111", staffName: "Sarai", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 9, staffId: "STF110", staffName: "Gabi", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 9, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      { day: 9, staffId: "STF124", staffName: "Anthony", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 9, staffId: "STF103", staffName: "Alyssa", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 9, staffId: "STF113", staffName: "Josephine", startTime: "07:30", endTime: "15:30", department: "Clinical" },
      
      { day: 16, staffId: "STF109", staffName: "Dr. Rahman", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 16, staffId: "STF111", staffName: "Sarai", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 16, staffId: "STF110", staffName: "Gabi", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 16, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      { day: 16, staffId: "STF124", staffName: "Anthony", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 16, staffId: "STF113", staffName: "Josephine", startTime: "07:30", endTime: "15:30", department: "Clinical" },
      
      { day: 23, staffId: "STF114", staffName: "Krish", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 23, staffId: "STF111", staffName: "Sarai", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 23, staffId: "STF110", staffName: "Gabi", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 23, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      { day: 23, staffId: "STF124", staffName: "Anthony", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 23, staffId: "STF113", staffName: "Josephine", startTime: "07:30", endTime: "15:30", department: "Clinical" },
      
      { day: 30, staffId: "STF109", staffName: "Dr. Rahman", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 30, staffId: "STF111", staffName: "Sarai", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 30, staffId: "STF110", staffName: "Gabi", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 30, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      { day: 30, staffId: "STF124", staffName: "Anthony", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 30, staffId: "STF113", staffName: "Josephine", startTime: "07:30", endTime: "15:30", department: "Clinical" },

      // Wednesdays
      { day: 3, staffId: "STF114", staffName: "Krish", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 3, staffId: "STF111", staffName: "Sarai", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 3, staffId: "STF124", staffName: "Anthony", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 3, staffId: "STF128", staffName: "Shayanne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 3, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      { day: 3, staffId: "STF121", staffName: "Aliana", startTime: "07:30", endTime: "14:00", department: "Clinical" },
      
      { day: 10, staffId: "STF109", staffName: "Dr. Rahman", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 10, staffId: "STF111", staffName: "Sarai", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 10, staffId: "STF124", staffName: "Anthony", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 10, staffId: "STF128", staffName: "Shayanne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 10, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      { day: 10, staffId: "STF121", staffName: "Aliana", startTime: "07:30", endTime: "14:00", department: "Clinical" },
      
      { day: 17, staffId: "STF114", staffName: "Krish", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 17, staffId: "STF111", staffName: "Sarai", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 17, staffId: "STF124", staffName: "Anthony", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 17, staffId: "STF128", staffName: "Shayanne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 17, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      { day: 17, staffId: "STF121", staffName: "Aliana", startTime: "07:30", endTime: "14:00", department: "Clinical" },
      
      { day: 24, staffId: "STF109", staffName: "Dr. Rahman", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 24, staffId: "STF111", staffName: "Sarai", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 24, staffId: "STF124", staffName: "Anthony", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 24, staffId: "STF128", staffName: "Shayanne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 24, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      { day: 24, staffId: "STF121", staffName: "Aliana", startTime: "07:30", endTime: "14:00", department: "Clinical" },

      // Thursdays
      { day: 4, staffId: "STF114", staffName: "Krish", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 4, staffId: "STF111", staffName: "Sarai", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 4, staffId: "STF124", staffName: "Anthony", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 4, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      { day: 4, staffId: "STF115", staffName: "Gabi", startTime: "07:30", endTime: "14:00", department: "Clinical" },
      
      { day: 11, staffId: "STF109", staffName: "Dr. Rahman", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 11, staffId: "STF111", staffName: "Sarai", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 11, staffId: "STF124", staffName: "Anthony", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 11, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      { day: 11, staffId: "STF115", staffName: "Gabi", startTime: "07:30", endTime: "14:00", department: "Clinical" },
      
      { day: 18, staffId: "STF114", staffName: "Krish", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 18, staffId: "STF111", staffName: "Sarai", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 18, staffId: "STF124", staffName: "Anthony", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 18, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      { day: 18, staffId: "STF115", staffName: "Gabi", startTime: "07:30", endTime: "14:00", department: "Clinical" },
      
      { day: 25, staffId: "STF109", staffName: "Dr. Rahman", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 25, staffId: "STF111", staffName: "Sarai", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 25, staffId: "STF124", staffName: "Anthony", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 25, staffId: "STF115", staffName: "Gabi", startTime: "07:30", endTime: "14:00", department: "Clinical" },

      // Fridays
      { day: 5, staffId: "STF109", staffName: "Dr. Rahman", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 5, staffId: "STF111", staffName: "Sarai", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 5, staffId: "STF110", staffName: "Gabi", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 5, staffId: "STF102", staffName: "Aliana", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 5, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      
      { day: 12, staffId: "STF114", staffName: "Krish", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 12, staffId: "STF111", staffName: "Sarai", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 12, staffId: "STF110", staffName: "Gabi", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 12, staffId: "STF102", staffName: "Aliana", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 12, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      
      { day: 19, staffId: "STF109", staffName: "Dr. Rahman", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 19, staffId: "STF111", staffName: "Sarai", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 19, staffId: "STF110", staffName: "Gabi", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 19, staffId: "STF102", staffName: "Aliana", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 19, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },
      
      { day: 26, staffId: "STF114", staffName: "Krish", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 26, staffId: "STF111", staffName: "Sarai", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 26, staffId: "STF110", staffName: "Gabi", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 26, staffId: "STF102", staffName: "Aliana", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 26, staffId: "STF112", staffName: "Carolyn", startTime: "07:30", endTime: "15:00", department: "Clinical" },

      // Saturdays
      { day: 6, staffId: "STF109", staffName: "Dr. Rahman", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 6, staffId: "STF102", staffName: "Aliana", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 6, staffId: "STF110", staffName: "Gabi", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 13, staffId: "STF114", staffName: "Krish", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 13, staffId: "STF110", staffName: "Gabi", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 13, staffId: "STF102", staffName: "Aliana", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 20, staffId: "STF109", staffName: "Dr. Rahman", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 20, staffId: "STF102", staffName: "Aliana", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 20, staffId: "STF110", staffName: "Gabi", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 27, staffId: "STF114", staffName: "Krish", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 27, staffId: "STF102", staffName: "Aliana", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 27, staffId: "STF110", staffName: "Gabi", startTime: "08:00", endTime: "20:00", department: "Clinical" }
    ],
    // Exact Tampa June 2026 schedule from the templates
    "schedule:2026-06:Tampa": [
      // Mondays
      { day: 1, staffId: "STF127", staffName: "Shameka", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 1, staffId: "STF105", staffName: "Harjun", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 1, staffId: "STF125", staffName: "Sabiha", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 1, staffId: "STF122", staffName: "Omar", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 1, staffId: "STF123", staffName: "Rajeshwary (volunteer)", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 8, staffId: "STF127", staffName: "Shameka", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 8, staffId: "STF125", staffName: "Sabiha", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 8, staffId: "STF122", staffName: "Omar", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 8, staffId: "STF123", staffName: "Rajeshwary (volunteer)", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 15, staffId: "STF127", staffName: "Shameka", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 15, staffId: "STF125", staffName: "Sabiha", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 15, staffId: "STF122", staffName: "Omar", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 15, staffId: "STF123", staffName: "Rajeshwary (volunteer)", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 22, staffId: "STF127", staffName: "Shameka", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 22, staffId: "STF108", staffName: "Ezinne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 22, staffId: "STF125", staffName: "Sabiha", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 22, staffId: "STF122", staffName: "Omar", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 22, staffId: "STF123", staffName: "Rajeshwary (volunteer)", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 29, staffId: "STF127", staffName: "Shameka", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 29, staffId: "STF125", staffName: "Sabiha", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 29, staffId: "STF122", staffName: "Omar", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 29, staffId: "STF128", staffName: "Shayanne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 29, staffId: "STF123", staffName: "Rajeshwary (volunteer)", startTime: "08:00", endTime: "20:00", department: "Clinical" },

      // Tuesdays
      { day: 2, staffId: "STF127", staffName: "Shameka", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 2, staffId: "STF122", staffName: "Omar", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 2, staffId: "STF108", staffName: "Ezinne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 2, staffId: "STF116", staffName: "Lillian", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 9, staffId: "STF127", staffName: "Shameka", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 9, staffId: "STF122", staffName: "Omar", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 9, staffId: "STF126", staffName: "Micole", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 9, staffId: "STF118", staffName: "Nhyira", startTime: "08:00", endTime: "14:00", department: "Clinical" },
      
      { day: 16, staffId: "STF127", staffName: "Shameka", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 16, staffId: "STF125", staffName: "Sabiha", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 16, staffId: "STF126", staffName: "Micole", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 16, staffId: "STF118", staffName: "Nhyira", startTime: "08:00", endTime: "14:00", department: "Clinical" },
      
      { day: 23, staffId: "STF127", staffName: "Shameka", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 23, staffId: "STF125", staffName: "Sabiha", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 23, staffId: "STF126", staffName: "Micole", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 23, staffId: "STF118", staffName: "Nhyira", startTime: "08:00", endTime: "14:00", department: "Clinical" },
      
      { day: 30, staffId: "STF127", staffName: "Shameka", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 30, staffId: "STF116", staffName: "Lillian", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 30, staffId: "STF126", staffName: "Micole", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 30, staffId: "STF118", staffName: "Nhyira", startTime: "08:00", endTime: "14:00", department: "Clinical" },

      // Wednesdays
      { day: 3, staffId: "STF106", staffName: "Camilla", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 3, staffId: "STF125", staffName: "Sabiha", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 3, staffId: "STF122", staffName: "Omar", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 3, staffId: "STF108", staffName: "Ezinne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 3, staffId: "STF123", staffName: "Rajeshwary (volunteer)", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 10, staffId: "STF106", staffName: "Camilla", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 10, staffId: "STF125", staffName: "Sabiha", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 10, staffId: "STF126", staffName: "Micole", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 10, staffId: "STF108", staffName: "Ezinne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 10, staffId: "STF118", staffName: "Nhyira", startTime: "08:00", endTime: "14:00", department: "Clinical" },
      
      { day: 17, staffId: "STF106", staffName: "Camilla", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 17, staffId: "STF126", staffName: "Micole", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 17, staffId: "STF108", staffName: "Ezinne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 17, staffId: "STF118", staffName: "Nhyira", startTime: "08:00", endTime: "14:00", department: "Clinical" },
      
      { day: 24, staffId: "STF106", staffName: "Camilla", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 24, staffId: "STF125", staffName: "Sabiha", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 24, staffId: "STF126", staffName: "Micole", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 24, staffId: "STF118", staffName: "Nhyira", startTime: "08:00", endTime: "14:00", department: "Clinical" },

      // Thursdays
      { day: 4, staffId: "STF106", staffName: "Camilla", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 4, staffId: "STF125", staffName: "Sabiha", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 4, staffId: "STF108", staffName: "Ezinne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 4, staffId: "STF105", staffName: "Harjun", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 11, staffId: "STF106", staffName: "Camilla", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 11, staffId: "STF125", staffName: "Sabiha", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 11, staffId: "STF108", staffName: "Ezinne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 11, staffId: "STF126", staffName: "Micole", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 11, staffId: "STF118", staffName: "Nhyira", startTime: "08:00", endTime: "14:00", department: "Clinical" },
      
      { day: 18, staffId: "STF106", staffName: "Camilla", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 18, staffId: "STF125", staffName: "Sabiha", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 18, staffId: "STF108", staffName: "Ezinne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 18, staffId: "STF126", staffName: "Micole", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 18, staffId: "STF122", staffName: "Omar", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 25, staffId: "STF106", staffName: "Camilla", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 25, staffId: "STF125", staffName: "Sabiha", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 25, staffId: "STF126", staffName: "Micole", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 25, staffId: "STF122", staffName: "Omar", startTime: "08:00", endTime: "20:00", department: "Clinical" },

      // Fridays
      { day: 5, staffId: "STF127", staffName: "Shameka", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 5, staffId: "STF110", staffName: "Gabriel", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 5, staffId: "STF125", staffName: "Sabiha", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 5, staffId: "STF126", staffName: "Micole", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 12, staffId: "STF106", staffName: "Camilla", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 12, staffId: "STF110", staffName: "Gabriel", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 12, staffId: "STF125", staffName: "Sabiha", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 12, staffId: "STF108", staffName: "Ezinne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 19, staffId: "STF127", staffName: "Shameka", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 19, staffId: "STF118", staffName: "Nhyira", startTime: "08:00", endTime: "14:00", department: "Clinical" },
      { day: 19, staffId: "STF122", staffName: "Omar", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 19, staffId: "STF108", staffName: "Ezinne", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 26, staffId: "STF106", staffName: "Camilla", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 26, staffId: "STF118", staffName: "Nhyira", startTime: "08:00", endTime: "14:00", department: "Clinical" },
      { day: 26, staffId: "STF122", staffName: "Omar", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 26, staffId: "STF108", staffName: "Ezinne", startTime: "08:00", endTime: "20:00", department: "Clinical" },

      // Saturdays
      { day: 6, staffId: "STF106", staffName: "Camilla", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 6, staffId: "STF110", staffName: "Gabriel", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 6, staffId: "STF116", staffName: "Lillian", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 6, staffId: "STF126", staffName: "Micole", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 6, staffId: "STF123", staffName: "Rajeshwary (volunteer)", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 13, staffId: "STF127", staffName: "Shameka", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 13, staffId: "STF110", staffName: "Gabriel", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 13, staffId: "STF116", staffName: "Lillian", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 13, staffId: "STF122", staffName: "Omar", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 13, staffId: "STF123", staffName: "Rajeshwary (volunteer)", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 20, staffId: "STF106", staffName: "Camilla", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 20, staffId: "STF110", staffName: "Gabriel", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 20, staffId: "STF116", staffName: "Lillian", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 20, staffId: "STF123", staffName: "Rajeshwary (volunteer)", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 27, staffId: "STF127", staffName: "Shameka", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 27, staffId: "STF110", staffName: "Gabriel", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 27, staffId: "STF116", staffName: "Lillian", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 27, staffId: "STF123", staffName: "Rajeshwary (volunteer)", startTime: "08:00", endTime: "20:00", department: "Clinical" },

      // Sundays
      { day: 7, staffId: "STF106", staffName: "Camilla", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 7, staffId: "STF110", staffName: "Gabriel", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 7, staffId: "STF116", staffName: "Lillian", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 7, staffId: "STF126", staffName: "Micole", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 14, staffId: "STF127", staffName: "Shameka", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 14, staffId: "STF110", staffName: "Gabriel", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 14, staffId: "STF116", staffName: "Lillian", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 14, staffId: "STF122", staffName: "Omar", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 21, staffId: "STF106", staffName: "Camilla", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 21, staffId: "STF110", staffName: "Gabriel", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 21, staffId: "STF116", staffName: "Lillian", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 21, staffId: "STF125", staffName: "Sabiha", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      
      { day: 28, staffId: "STF127", staffName: "Shameka", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 28, staffId: "STF110", staffName: "Gabriel", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 28, staffId: "STF116", staffName: "Lillian", startTime: "08:00", endTime: "20:00", department: "Clinical" },
      { day: 28, staffId: "STF108", staffName: "Ezinne", startTime: "08:00", endTime: "20:00", department: "Clinical" }
    ]
  }
};

// ----------------------------------------------------
// BOOTSTRAPPING & ROUTING
// ----------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  initRouter();
  checkSession();
  
  // Set up event listeners
  document.getElementById("login-form").addEventListener("submit", handleLogin);
  document.getElementById("change-pass-form").addEventListener("submit", handleChangePassword);
  document.getElementById("reset-request-btn").addEventListener("click", handleResetRequest);
  
  // Scheduler controls
  document.getElementById("schedule-location").addEventListener("change", (e) => {
    state.currentLocation = e.target.value;
    loadScheduleData();
  });
  
  document.getElementById("schedule-month").addEventListener("change", (e) => {
    state.currentMonth = e.target.value;
    loadScheduleData();
  });

  document.getElementById("btn-refresh-sync").addEventListener("click", () => {
    loadScheduleData(true);
  });
});

function initRouter() {
  const tabs = document.querySelectorAll(".tab-btn");
  tabs.forEach(tab => {
    tab.addEventListener("click", (e) => {
      const targetView = tab.getAttribute("data-view");
      switchView(targetView);
    });
  });
}

function switchView(viewId) {
  // Update nav buttons
  const tabs = document.querySelectorAll(".tab-btn");
  tabs.forEach(t => {
    if (t.getAttribute("data-view") === viewId) {
      t.classList.add("active");
    } else {
      t.classList.remove("active");
    }
  });

  // Update panels
  const panels = document.querySelectorAll(".view-panel");
  panels.forEach(p => {
    if (p.id === `${viewId}-view`) {
      p.classList.add("active");
    } else {
      p.classList.remove("active");
    }
  });

  // Call view specific loader
  if (viewId === "dashboard") {
    renderDashboard();
  } else if (viewId === "scheduler") {
    renderCalendar();
  } else if (viewId === "directory") {
    renderDirectory();
  } else if (viewId === "hours") {
    loadHoursDashboard();
  } else if (viewId === "reports") {
    renderReports();
  } else if (viewId === "print") {
    preparePrintLayout();
  }
}

// ----------------------------------------------------
// AUTHENTICATION LOGIC
// ----------------------------------------------------
async function handleLogin(e) {
  e.preventDefault();
  const usernameInput = document.getElementById("login-username").value.trim();
  const passwordInput = document.getElementById("login-password").value;
  const loginErr = document.getElementById("login-err");
  loginErr.style.display = "none";

  showLoader(true);
  try {
    const res = await apiCall("login", { username: usernameInput, password: passwordInput });
    if (res.success) {
      if (res.needsPasswordReset) {
        // Show change password overlay
        document.getElementById("change-pass-username").value = res.username;
        document.getElementById("change-pass-old").value = passwordInput;
        document.getElementById("change-password-overlay").style.display = "flex";
      } else {
        // Complete login
        setSession(res);
      }
    } else {
      loginErr.textContent = res.error || "Login failed.";
      loginErr.style.display = "block";
    }
  } catch (err) {
    loginErr.textContent = "Network error connecting to Help360 MD server.";
    loginErr.style.display = "block";
  } finally {
    showLoader(false);
  }
}

async function handleChangePassword(e) {
  e.preventDefault();
  const username = document.getElementById("change-pass-username").value;
  const oldPass = document.getElementById("change-pass-old").value;
  const newPass = document.getElementById("change-pass-new").value;
  const confirmPass = document.getElementById("change-pass-confirm").value;
  const changeErr = document.getElementById("change-pass-err");

  changeErr.style.display = "none";

  if (newPass !== confirmPass) {
    changeErr.textContent = "Passwords do not match.";
    changeErr.style.display = "block";
    return;
  }

  showLoader(true);
  try {
    const res = await apiCall("setPassword", { username, oldPassword: oldPass, newPassword: newPass });
    if (res.success) {
      alert("Password updated successfully! Please log in with your new password.");
      document.getElementById("change-password-overlay").style.display = "none";
      document.getElementById("login-password").value = "";
    } else {
      changeErr.textContent = res.error || "Failed to update password.";
      changeErr.style.display = "block";
    }
  } catch (err) {
    changeErr.textContent = "Server communication failed.";
    changeErr.style.display = "block";
  } finally {
    showLoader(false);
  }
}

async function handleResetRequest() {
  const username = document.getElementById("login-username").value.trim();
  const loginErr = document.getElementById("login-err");
  loginErr.style.display = "none";

  if (!username) {
    loginErr.textContent = "Please enter your username first.";
    loginErr.style.display = "block";
    return;
  }

  showLoader(true);
  try {
    const res = await apiCall("requestPasswordReset", { username });
    if (res.success) {
      alert(`Temporary password generated for ${username}: ${res.temporaryPassword}\nUse this password to log in and set your new password.`);
    } else {
      loginErr.textContent = res.error || "Reset failed.";
      loginErr.style.display = "block";
    }
  } catch (err) {
    loginErr.textContent = "Server communication failed.";
    loginErr.style.display = "block";
  } finally {
    showLoader(false);
  }
}

function setSession(authResponse) {
  state.currentUser = {
    username: authResponse.username,
    name: authResponse.name,
    email: authResponse.email || "",
    role: authResponse.role || "User",
    token: authResponse.token
  };
  localStorage.setItem("rosterpro_session", JSON.stringify(state.currentUser));
  document.getElementById("login-page").style.display = "none";
  document.querySelector(".app-container").style.display = "flex";
  
  // Show navigation actions according to user role
  renderHeaderBranding();
  loadInitialData();
}

function checkSession() {
  const stored = localStorage.getItem("rosterpro_session");
  if (stored) {
    state.currentUser = JSON.parse(stored);
    document.getElementById("login-page").style.display = "none";
    document.querySelector(".app-container").style.display = "flex";
    renderHeaderBranding();
    loadInitialData();
  } else {
    document.getElementById("login-page").style.display = "flex";
    document.querySelector(".app-container").style.display = "none";
  }
}

function handleLogout() {
  localStorage.removeItem("rosterpro_session");
  state.currentUser = null;
  if (state.syncInterval) {
    clearInterval(state.syncInterval);
    state.syncInterval = null;
  }
  document.getElementById("login-page").style.display = "flex";
  document.querySelector(".app-container").style.display = "none";
}

function renderHeaderBranding() {
  const userBadge = document.getElementById("user-badge-container");
  const logoutBtn = document.getElementById("logout-btn-container");
  
  if (state.currentUser) {
    const isAdmin = state.currentUser.role === "Admin";
    userBadge.innerHTML = `
      <div class="user-badge ${isAdmin ? 'admin' : ''}">
        <span class="user-role-dot"></span>
        ${state.currentUser.name} (${state.currentUser.role})
      </div>
    `;
    logoutBtn.innerHTML = `<button class="btn-logout" onclick="handleLogout()">Logout</button>`;
    
    // Toggle Admin configurations on the UI
    const adminElements = document.querySelectorAll(".admin-only");
    adminElements.forEach(el => {
      if (isAdmin) {
        if (el.tagName === "TD" || el.tagName === "TH") {
          el.style.display = "table-cell";
        } else {
          el.style.display = "flex";
        }
      } else {
        el.style.display = "none";
      }
    });
  }
}

// ----------------------------------------------------
// DATA SYNCHRONIZATION AND LOADER
// ----------------------------------------------------
async function loadInitialData() {
  showLoader(true);
  try {
    const data = await apiCall("getInitialData", {});
    if (data.success) {
      state.staff = data.staff;
      state.locations = data.locations;
      state.skills = data.skills;
      state.responsibilities = data.responsibilities;
      state.availability = data.availability;
      state.customFields = data.customFields;
      state.users = data.users;
      
      // Auto-select first location if not set
      if (state.locations.length > 0 && !state.locations.find(l => l.LocationName === state.currentLocation)) {
        state.currentLocation = state.locations[0].LocationName;
      }
      
      // Populate location selectors
      populateLocationSelectors();
      
      // Load initial schedule
      await loadScheduleData();
      
      // Start 1-second auto sync polling
      startAutoSync();
      
      // Load and render landing tab
      switchView("dashboard");
    } else {
      alert("Error reading initial setup: " + data.error);
    }
  } catch (err) {
    console.error(err);
  } finally {
    showLoader(false);
  }
}

function populateLocationSelectors() {
  const locSelect = document.getElementById("schedule-location");
  locSelect.innerHTML = "";
  state.locations.forEach(loc => {
    const opt = document.createElement("option");
    opt.value = loc.LocationName;
    opt.textContent = loc.LocationName;
    if (loc.LocationName === state.currentLocation) {
      opt.selected = true;
    }
    locSelect.appendChild(opt);
  });
}

async function loadScheduleData(forceRefresh = false) {
  try {
    const banner = document.getElementById("sync-banner");
    const syncText = document.getElementById("sync-text");
    const spinner = document.getElementById("sync-spinner");
    
    banner.style.display = "flex";
    syncText.textContent = "Syncing schedule from Google Sheet...";
    spinner.style.display = "block";
    
    const res = await apiCall("getScheduleMonth", {
      month: state.currentMonth,
      location: state.currentLocation
    });
    
    if (res.success) {
      // Deep check changes to prevent full redraw flickering
      const currentStr = JSON.stringify(state.currentScheduleEntries);
      const newStr = JSON.stringify(res.entries);
      
      state.currentScheduleEntries = res.entries;
      state.lastUpdated = res.lastUpdated;
      
      if (currentStr !== newStr || forceRefresh) {
        renderCalendar();
      }
      
      const formatTime = new Date(res.lastUpdated || Date.now()).toLocaleTimeString();
      syncText.textContent = `Schedule synced. Last updated at ${formatTime}`;
      spinner.style.display = "none";
      
      const copyBtn = document.getElementById("btn-copy-prev-month");
      if (copyBtn) {
        const isAdmin = state.currentUser && state.currentUser.role === "Admin";
        const isEmpty = res.entries.length === 0;
        copyBtn.style.display = (isAdmin && isEmpty) ? "inline-flex" : "none";
      }
    }
  } catch (err) {
    console.error("Error loading schedule: ", err);
  }
}

// 1-second interval scheduler sync polling
function startAutoSync() {
  if (state.syncInterval) clearInterval(state.syncInterval);
  
  state.syncInterval = setInterval(async () => {
    if (!state.currentUser) return;
    
    try {
      const res = await apiCall("checkSyncState", {
        month: state.currentMonth,
        location: state.currentLocation,
        clientTimestamp: state.lastUpdated
      });
      
      if (res.success && res.stale) {
        // Server state is newer, update view without flicker
        state.currentScheduleEntries = res.entries;
        state.lastUpdated = res.lastUpdated;
        renderCalendar();
        
        const formatTime = new Date(res.lastUpdated).toLocaleTimeString();
        document.getElementById("sync-text").textContent = `Live updated from Google Sheets at ${formatTime}`;
      }
    } catch (e) {
      console.warn("Poll failed, keeping offline status: ", e);
    }
  }, 1000);
}

// ----------------------------------------------------
// UI RENDERING - SCHEDULER (CALENDAR)
// ----------------------------------------------------
function renderCalendar() {
  const container = document.getElementById("calendar-grid-container");
  container.innerHTML = "";
  
  // Set day headers: Monday to Sunday
  const dayHeaders = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  dayHeaders.forEach(day => {
    const cell = document.createElement("div");
    cell.className = "calendar-header-cell";
    cell.textContent = day;
    container.appendChild(cell);
  });
  
  // Math calendar cells
  const parts = state.currentMonth.split("-");
  const year = parseInt(parts[0]);
  const month = parseInt(parts[1]) - 1; // 0-indexed
  
  // First day of month
  const firstDayDate = new Date(year, month, 1);
  // Get weekday (0=Sun, 1=Mon, ..., 6=Sat)
  let firstDayOfWeek = firstDayDate.getDay();
  // Adjust to: 0=Mon, 1=Tue, ..., 6=Sun
  firstDayOfWeek = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
  
  const totalDays = new Date(year, month + 1, 0).getDate();
  const totalPrevDays = new Date(year, month, 0).getDate();
  
  // Generate prior month filler days
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const prevDayNum = totalPrevDays - i;
    createCalendarCell(container, prevDayNum, true, false);
  }
  
  // Generate active month days
  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
  
  for (let d = 1; d <= totalDays; d++) {
    const isToday = isCurrentMonth && today.getDate() === d;
    createCalendarCell(container, d, false, isToday);
  }
  
  // Generate post month filler days (grid has 42 cells total for 6 weeks, or 35 if 5 weeks. Let's make it fill up 42 or 35 cells)
  const totalCellsWritten = firstDayOfWeek + totalDays;
  const nextMonthFiller = totalCellsWritten > 35 ? 42 - totalCellsWritten : 35 - totalCellsWritten;
  
  for (let n = 1; n <= nextMonthFiller; n++) {
    createCalendarCell(container, n, true, false);
  }
}

function createCalendarCell(container, dayNum, isDifferentMonth, isToday) {
  const cell = document.createElement("div");
  cell.className = `calendar-cell ${isDifferentMonth ? 'different-month' : ''} ${isToday ? 'today' : ''}`;
  
  const dayHeader = document.createElement("div");
  dayHeader.className = "day-number";
  dayHeader.textContent = dayNum;
  cell.appendChild(dayHeader);
  
  if (!isDifferentMonth) {
    const shiftContainer = document.createElement("div");
    shiftContainer.className = "shift-list";
    
    // Filter scheduled staff entries for this day
    const dayEntries = state.currentScheduleEntries.filter(entry => entry.day === dayNum);
    dayEntries.forEach(entry => {
      const tag = document.createElement("div");
      const isAltDept = entry.department === "Administration";
      tag.className = `shift-tag ${isAltDept ? 'department-admin' : ''}`;
      
      const startClean = formatTimeAmPm(entry.startTime);
      const endClean = formatTimeAmPm(entry.endTime);
      
      tag.innerHTML = `
        <span class="shift-name" title="${entry.staffName}">${entry.staffName}</span>
        <span class="shift-time">${startClean}-${endClean}</span>
      `;
      
      if (state.currentUser.role === "Admin") {
        tag.addEventListener("click", (e) => {
          e.stopPropagation();
          openEditShiftModal(dayNum, entry);
        });
      }
      shiftContainer.appendChild(tag);
    });
    
    cell.appendChild(shiftContainer);
    
    // Admin only "+" button to add shifts
    if (state.currentUser.role === "Admin") {
      const addBtn = document.createElement("button");
      addBtn.className = "add-shift-btn";
      addBtn.textContent = "+ Assign Shift";
      addBtn.addEventListener("click", () => {
        openAddShiftModal(dayNum);
      });
      cell.appendChild(addBtn);
    }
  }
  
  container.appendChild(cell);
}

// ----------------------------------------------------
// SMART SCHEDULING & MODAL LOGIC
// ----------------------------------------------------
let activeScheduleDay = null;
let activeEditingEntry = null;

function openAddShiftModal(dayNum) {
  activeScheduleDay = dayNum;
  activeEditingEntry = null;
  
  document.getElementById("shift-modal-title").textContent = `Assign Shift - Day ${dayNum}`;
  document.getElementById("shift-staff-select").value = "";
  document.getElementById("shift-start").value = "07:30";
  document.getElementById("shift-end").value = "15:00";
  document.getElementById("shift-dept").value = "Clinical";
  document.getElementById("btn-delete-shift").style.display = "none";
  
  // Re-run recommendation checks
  recalculateSmartRecommendations();
  
  document.getElementById("shift-assignment-modal").classList.add("active");
}

function openEditShiftModal(dayNum, entry) {
  activeScheduleDay = dayNum;
  activeEditingEntry = entry;
  
  document.getElementById("shift-modal-title").textContent = `Edit Shift - Day ${dayNum}`;
  document.getElementById("shift-staff-select").value = entry.staffId;
  document.getElementById("shift-start").value = entry.startTime;
  document.getElementById("shift-end").value = entry.endTime;
  document.getElementById("shift-dept").value = entry.department || "Clinical";
  document.getElementById("btn-delete-shift").style.display = "inline-block";
  
  recalculateSmartRecommendations();
  
  document.getElementById("shift-assignment-modal").classList.add("active");
}

function closeShiftModal() {
  document.getElementById("shift-assignment-modal").classList.remove("active");
}

// Recalculates matching recommendations in real-time
function recalculateSmartRecommendations() {
  const start = document.getElementById("shift-start").value;
  const end = document.getElementById("shift-end").value;
  const dept = document.getElementById("shift-dept").value;
  
  const targetDateStr = `${state.currentMonth}-${activeScheduleDay < 10 ? '0' + activeScheduleDay : activeScheduleDay}`;
  const dayOfWeek = getDayOfWeekName(new Date(targetDateStr));
  
  // Calculate recommended compatibility score for each staff member
  const recommendations = state.staff.map(member => {
    let score = 0;
    const reasons = [];
    
    // 1. Skill check (Matching department or title skills)
    const staffSkills = state.skills.filter(s => s.StaffID === member.StaffID).map(s => s.Skill.toLowerCase());
    const staffResps = state.responsibilities.filter(r => r.StaffID === member.StaffID).map(r => r.Responsibility.toLowerCase());
    
    if (member.Department === dept) {
      score += 15;
      reasons.push("Department Match");
    }
    
    // 2. Default location match
    if (member.OfficeLocation === state.currentLocation) {
      score += 20;
      reasons.push("Office Location Match");
    }
    
    // 3. Availability check
    // Check if staff has custom availability matching this weekday
    const isAvailable = checkStaffAvailability(member.StaffID, dayOfWeek, start, end);
    if (isAvailable) {
      score += 25;
      reasons.push("Weekday Availability Match");
    }
    
    // 4. Preferred shift time check
    if (member.ShiftStartPref && member.ShiftEndPref) {
      if (start >= member.ShiftStartPref && end <= member.ShiftEndPref) {
        score += 15;
        reasons.push("Shift Time Preference Match");
      }
    }
    
    // 5. Weekly Hours calculation & overtime warnings
    const weeklyHours = getStaffWeeklyHoursIncludingShift(member.StaffID, targetDateStr, start, end);
    if (weeklyHours > 40) {
      score -= 30; // Penalize for overtime
      reasons.push(`Overtime Warning (${weeklyHours.toFixed(1)} hrs total)`);
    } else {
      score += 10;
      reasons.push(`Under Limit (${weeklyHours.toFixed(1)} hrs total)`);
    }
    
    return {
      staffId: member.StaffID,
      name: member.FullName,
      score: Math.max(0, score),
      reasons: reasons,
      weeklyHours: weeklyHours
    };
  });
  
  // Sort recommendations descending by score
  recommendations.sort((a, b) => b.score - a.score);
  
  // Populate select element with recommendations
  const select = document.getElementById("shift-staff-select");
  const currentVal = select.value;
  select.innerHTML = `<option value="">-- Choose Employee --</option>`;
  
  recommendations.forEach(rec => {
    const opt = document.createElement("option");
    opt.value = rec.staffId;
    opt.textContent = `${rec.name} (Score: ${rec.score}% - ${rec.weeklyHours.toFixed(1)} hrs)`;
    if (rec.staffId === currentVal) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });
  
  // Render details card
  renderSmartFeedback(recommendations);
}

function renderSmartFeedback(recommendations) {
  const listContainer = document.getElementById("recommendation-list");
  listContainer.innerHTML = "";
  
  // Take top 3
  recommendations.slice(0, 4).forEach(rec => {
    const item = document.createElement("div");
    item.className = "recommendation-item";
    item.innerHTML = `
      <div>
        <strong>${rec.name}</strong>
        <div style="font-size: 0.65rem; color: var(--text-muted);">${rec.reasons.join(', ')}</div>
      </div>
      <span class="score-badge">${rec.score}% Match</span>
    `;
    item.addEventListener("click", () => {
      document.getElementById("shift-staff-select").value = rec.staffId;
      triggerOvertimeWarning();
    });
    listContainer.appendChild(item);
  });
}

function triggerOvertimeWarning() {
  const staffId = document.getElementById("shift-staff-select").value;
  const start = document.getElementById("shift-start").value;
  const end = document.getElementById("shift-end").value;
  const warningContainer = document.getElementById("shift-warning-container");
  warningContainer.innerHTML = "";
  
  if (!staffId || !start || !end) return;
  
  const targetDateStr = `${state.currentMonth}-${activeScheduleDay < 10 ? '0' + activeScheduleDay : activeScheduleDay}`;
  const weeklyHours = getStaffWeeklyHoursIncludingShift(staffId, targetDateStr, start, end);
  const staffName = state.staff.find(s => s.StaffID === staffId)?.FullName || "";
  
  if (weeklyHours > 40) {
    const ot = weeklyHours - 40;
    warningContainer.innerHTML = `
      <div class="warning-box">
        <span>⚠️</span>
        <div>
          <strong>Warning:</strong> Adding this shift will increase ${staffName}'s weekly total to ${weeklyHours.toFixed(2)} hours, resulting in ${ot.toFixed(2)} overtime hours.
        </div>
      </div>
    `;
  }
}

// Calculate total hours for staff in target week (Mon-Sun)
function getStaffWeeklyHoursIncludingShift(staffId, dateStr, shiftStart, shiftEnd) {
  const date = new Date(dateStr);
  const weekNum = getWeekNumber(date);
  const year = date.getFullYear();
  let total = 0;
  
  // Sum current schedule month entries
  state.currentScheduleEntries.forEach(entry => {
    if (entry.staffId === staffId) {
      const entryDate = new Date(`${state.currentMonth}-${entry.day < 10 ? '0' + entry.day : entry.day}`);
      if (getWeekNumber(entryDate) === weekNum && entryDate.getFullYear() === year) {
        // Exclude current editing shift
        if (!(activeEditingEntry && activeEditingEntry.day === entry.day && activeEditingEntry.startTime === entry.startTime)) {
          total += calculateShiftDuration(entry.startTime, entry.endTime);
        }
      }
    }
  });
  
  // Add shift under review
  total += calculateShiftDuration(shiftStart, shiftEnd);
  return total;
}

function checkStaffAvailability(staffId, dayOfWeek, start, end) {
  // Read availability sheet setup
  const avList = state.availability.filter(a => a.StaffID === staffId && a.DayOfWeek === dayOfWeek);
  if (avList.length === 0) return true; // Default available if no specific settings
  
  const active = avList[0];
  if (active.Status === "Unavailable") return false;
  
  // If set to Available, check boundaries
  if (active.StartTime && active.EndTime) {
    return start >= active.StartTime && end <= active.EndTime;
  }
  return true;
}

async function handleSaveShift() {
  const staffId = document.getElementById("shift-staff-select").value;
  const start = document.getElementById("shift-start").value;
  const end = document.getElementById("shift-end").value;
  const dept = document.getElementById("shift-dept").value;
  
  if (!staffId) {
    alert("Please select an employee.");
    return;
  }
  
  const staffObj = state.staff.find(s => s.StaffID === staffId);
  const staffNameShort = staffObj.FullName.split(" ").slice(-1)[0]; // Use last name or first name
  const staffNameFull = staffObj.FullName;
  
  // Compute day's entries
  let dayEntries = state.currentScheduleEntries.filter(e => e.day === activeScheduleDay);
  
  // Remove current editing entry from list
  if (activeEditingEntry) {
    dayEntries = dayEntries.filter(e => !(e.staffId === activeEditingEntry.staffId && e.startTime === activeEditingEntry.startTime));
  }
  
  // Check for duplicate assignments on same day/time
  const duplicate = dayEntries.find(e => e.staffId === staffId && e.startTime === start);
  if (duplicate) {
    alert("This employee is already scheduled for a shift at this time on this day.");
    return;
  }
  
  // Add new entry details
  dayEntries.push({
    day: activeScheduleDay,
    staffId: staffId,
    staffName: staffObj.FullName.replace("Dr. ", ""), // Format nicely
    startTime: start,
    endTime: end,
    department: dept
  });
  
  showLoader(true);
  try {
    const res = await apiCall("saveScheduleDayAndReturnMonth", {
      month: state.currentMonth,
      location: state.currentLocation,
      day: activeScheduleDay,
      entries: dayEntries,
      editorUsername: state.currentUser.username
    });
    
    if (res.success) {
      state.currentScheduleEntries = res.entries;
      state.lastUpdated = res.lastUpdated;
      renderCalendar();
      closeShiftModal();
    } else {
      alert("Error saving shift: " + res.error);
    }
  } catch (err) {
    alert("Failed to connect to backend server.");
  } finally {
    showLoader(false);
  }
}

async function handleDeleteShift() {
  if (!activeEditingEntry) return;
  if (!confirm("Are you sure you want to remove this shift?")) return;
  
  // Filter out shift
  const dayEntries = state.currentScheduleEntries.filter(e => 
    e.day === activeScheduleDay && 
    !(e.staffId === activeEditingEntry.staffId && e.startTime === activeEditingEntry.startTime)
  );
  
  showLoader(true);
  try {
    const res = await apiCall("saveScheduleDayAndReturnMonth", {
      month: state.currentMonth,
      location: state.currentLocation,
      day: activeScheduleDay,
      entries: dayEntries,
      editorUsername: state.currentUser.username
    });
    
    if (res.success) {
      state.currentScheduleEntries = res.entries;
      state.lastUpdated = res.lastUpdated;
      renderCalendar();
      closeShiftModal();
    } else {
      alert("Error deleting shift: " + res.error);
    }
  } catch (err) {
    alert("Failed to communicate with database.");
  } finally {
    showLoader(false);
  }
}

// ----------------------------------------------------
// UI RENDERING - STAFF DIRECTORY
// ----------------------------------------------------
function renderDirectory() {
  const container = document.getElementById("staff-list-table-body");
  if (!container) return;
  container.innerHTML = "";
  
  const searchInput = document.getElementById("directory-search-input");
  const query = searchInput ? searchInput.value.toLowerCase().trim() : "";
  
  state.staff.forEach(member => {
    const skillsList = state.skills.filter(s => s.StaffID === member.StaffID).map(s => s.Skill);
    const respsList = state.responsibilities.filter(r => r.StaffID === member.StaffID).map(r => r.Responsibility);
    
    if (query) {
      const match = 
        member.FullName.toLowerCase().includes(query) ||
        member.JobTitle.toLowerCase().includes(query) ||
        member.Department.toLowerCase().includes(query) ||
        member.OfficeLocation.toLowerCase().includes(query) ||
        skillsList.some(s => s.toLowerCase().includes(query)) ||
        respsList.some(r => r.toLowerCase().includes(query));
      if (!match) return;
    }
    
    // Look up portal user
    const matchingUser = state.users.find(u => {
      if (!u.username) return false;
      const cleanUsername = u.username.toLowerCase();
      const cleanEmail = member.Email.toLowerCase();
      const cleanName = member.FullName.toLowerCase().replace(/\s+/g, "");
      return cleanUsername === cleanEmail.split("@")[0] || cleanUsername === cleanName || cleanUsername === cleanEmail;
    });

    const tr = document.createElement("tr");
    tr.style.borderBottom = "1px solid var(--border)";
    tr.style.transition = "background 0.2s";
    
    // Status Badge colors
    let statusBg = "#f1f5f9";
    let statusColor = "#475569";
    if (member.EmploymentStatus === "Active") {
      statusBg = "#dcfce7";
      statusColor = "#166534";
    } else if (member.EmploymentStatus === "Part-Time") {
      statusBg = "#fef9c3";
      statusColor = "#854d0e";
    } else if (member.EmploymentStatus === "Inactive") {
      statusBg = "#fee2e2";
      statusColor = "#991b1b";
    }

    tr.innerHTML = `
      <td style="padding: 0.85rem 1.25rem; font-weight: 600; color: var(--text-muted);">${member.StaffID}</td>
      <td style="padding: 0.85rem 1.25rem;">
        <div style="font-weight: 700; color: var(--text-main); font-size: 0.9rem;">${member.FullName}</div>
      </td>
      <td style="padding: 0.85rem 1.25rem;">
        <div style="font-weight: 500; color: var(--text-main);">${member.JobTitle}</div>
        <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; font-weight:600;">${member.Department}</div>
      </td>
      <td style="padding: 0.85rem 1.25rem; line-height: 1.3;">
        <div style="font-size:0.8rem;">📧 <a href="mailto:${member.Email}" style="color: var(--primary); text-decoration: none;">${member.Email}</a></div>
        <div style="font-size:0.8rem; margin-top:2px;">📞 O: <a href="tel:${cleanPhone(member.OfficePhone || AppConfig.branding.supportPhone)}" style="color: var(--text-main); text-decoration: none;">${member.OfficePhone || AppConfig.branding.supportPhone}</a></div>
        <div style="font-size:0.8rem; margin-top:2px;">📱 P: <a href="tel:${cleanPhone(member.PersonalPhone)}" style="color: var(--text-main); text-decoration: none;">${member.PersonalPhone}</a></div>
      </td>
      <td style="padding: 0.85rem 1.25rem; font-weight: 500; color: var(--text-main);">📍 ${member.OfficeLocation}</td>
      <td style="padding: 0.85rem 1.25rem;">
        <span style="font-size: 0.75rem; padding: 0.2rem 0.5rem; border-radius: 6px; background: ${statusBg}; color: ${statusColor}; font-weight: 600;">
          ${member.EmploymentStatus || "Active"}
        </span>
      </td>
      <td style="padding: 0.85rem 1.25rem; max-width: 250px;">
        <div style="display: flex; flex-direction: column; gap: 0.35rem;">
          <div style="display:flex; flex-wrap:wrap; gap:0.2rem;">
            ${skillsList.length > 0 ? skillsList.map(s => `<span class="tag skill-tag" style="font-size:0.7rem; padding:0.1rem 0.3rem;">${s}</span>`).join('') : '<span style="font-size: 0.7rem; color: var(--text-muted);">No Skills</span>'}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:0.2rem; margin-top: 2px; border-top: 1px dashed var(--border); padding-top: 2px;">
            ${respsList.length > 0 ? respsList.map(r => `<span class="tag resp-tag" style="font-size:0.7rem; padding:0.1rem 0.3rem;">${r}</span>`).join('') : '<span style="font-size: 0.7rem; color: var(--text-muted);">No Responsibilities</span>'}
          </div>
        </div>
      </td>
      <td style="padding: 0.85rem 1.25rem;">
        ${matchingUser ? `
          <span style="font-size: 0.75rem; padding: 0.2rem 0.5rem; border-radius: 6px; background: #e0f2fe; color: #0369a1; font-weight: 600; display: inline-flex; align-items: center; gap: 0.2rem;">
            🔑 ${matchingUser.username} (${matchingUser.role})
          </span>
        ` : `
          <span style="font-size: 0.75rem; color: var(--text-muted);">No Account</span>
        `}
      </td>
      <td style="padding: 0.85rem 1.25rem; text-align: right;" class="admin-only">
        <div style="display: flex; gap: 0.35rem; justify-content: flex-end;">
          <button class="btn btn-secondary" style="padding: 0.2rem 0.40rem; font-size: 0.75rem;" onclick="openStaffModal('${member.StaffID}')">Edit</button>
          <button class="btn btn-danger" style="padding: 0.2rem 0.40rem; font-size: 0.75rem;" onclick="handleDeleteStaff('${member.StaffID}')">Delete</button>
        </div>
      </td>
    `;
    
    // Add row hover styling
    tr.addEventListener("mouseover", () => tr.style.background = "#f8fafc");
    tr.addEventListener("mouseout", () => tr.style.background = "transparent");
    
    container.appendChild(tr);
  });
  
  // Handle toggling Admin privileges in rendering
  renderHeaderBranding();
}

function openStaffModal(staffId = "") {
  const modal = document.getElementById("staff-profile-modal");
  
  if (staffId) {
    // Edit Mode
    const member = state.staff.find(s => s.StaffID === staffId);
    document.getElementById("staff-modal-action-title").textContent = "Edit Employee Profile";
    document.getElementById("prof-id").value = member.StaffID;
    document.getElementById("prof-id").readOnly = true;
    document.getElementById("prof-name").value = member.FullName;
    document.getElementById("prof-email").value = member.Email;
    document.getElementById("prof-office-phone").value = member.OfficePhone || "";
    document.getElementById("prof-personal-phone").value = member.PersonalPhone;
    document.getElementById("prof-title").value = member.JobTitle;
    document.getElementById("prof-dept").value = member.Department;
    document.getElementById("prof-loc").value = member.OfficeLocation;
    document.getElementById("prof-status").value = member.EmploymentStatus || "Active";
    document.getElementById("prof-start-pref").value = member.ShiftStartPref || "";
    document.getElementById("prof-end-pref").value = member.ShiftEndPref || "";
    
    // Skills/Responsibilities strings
    const skills = state.skills.filter(s => s.StaffID === staffId).map(s => s.Skill).join(", ");
    document.getElementById("prof-skills").value = skills;
    
    const resps = state.responsibilities.filter(r => r.StaffID === staffId).map(r => r.Responsibility).join(", ");
    document.getElementById("prof-resps").value = resps;
    
    // Look up portal user
    const matchingUser = state.users.find(u => {
      if (!u.username) return false;
      const cleanUsername = u.username.toLowerCase();
      const cleanEmail = member.Email.toLowerCase();
      const cleanName = member.FullName.toLowerCase().replace(/\s+/g, "");
      return cleanUsername === cleanEmail.split("@")[0] || cleanUsername === cleanName || cleanUsername === cleanEmail;
    });
    
    if (matchingUser) {
      document.getElementById("prof-username").value = matchingUser.username;
      document.getElementById("prof-role").value = matchingUser.role || "User";
    } else {
      document.getElementById("prof-username").value = "";
      document.getElementById("prof-role").value = "User";
    }
    document.getElementById("prof-password").value = "";
    
  } else {
    // Add Mode
    document.getElementById("staff-modal-action-title").textContent = "Add New Employee";
    document.getElementById("prof-id").value = "STF" + Math.floor(100 + Math.random() * 900);
    document.getElementById("prof-id").readOnly = false;
    document.getElementById("prof-name").value = "";
    document.getElementById("prof-email").value = "";
    document.getElementById("prof-office-phone").value = "";
    document.getElementById("prof-personal-phone").value = "";
    document.getElementById("prof-title").value = "";
    document.getElementById("prof-dept").value = "Clinical";
    document.getElementById("prof-loc").value = "Zephyrhills";
    document.getElementById("prof-status").value = "Active";
    document.getElementById("prof-start-pref").value = "07:30";
    document.getElementById("prof-end-pref").value = "15:00";
    document.getElementById("prof-skills").value = "";
    document.getElementById("prof-resps").value = "";
    document.getElementById("prof-username").value = "";
    document.getElementById("prof-password").value = "";
    document.getElementById("prof-role").value = "User";
  }
  
  modal.classList.add("active");
}

function closeStaffModal() {
  document.getElementById("staff-profile-modal").classList.remove("active");
}

async function handleSaveStaff(e) {
  e.preventDefault();
  const staffId = document.getElementById("prof-id").value;
  const fullName = document.getElementById("prof-name").value.trim();
  const email = document.getElementById("prof-email").value.trim();
  const officePhone = document.getElementById("prof-office-phone").value.trim();
  const personalPhone = document.getElementById("prof-personal-phone").value.trim();
  const jobTitle = document.getElementById("prof-title").value.trim();
  const department = document.getElementById("prof-dept").value;
  const officeLocation = document.getElementById("prof-loc").value;
  const employmentStatus = document.getElementById("prof-status").value;
  const shiftStartPref = document.getElementById("prof-start-pref").value;
  const shiftEndPref = document.getElementById("prof-end-pref").value;
  
  const skillsRaw = document.getElementById("prof-skills").value;
  const skills = skillsRaw.split(",").map(s => s.trim()).filter(s => s !== "");
  
  const respsRaw = document.getElementById("prof-resps").value;
  const responsibilities = respsRaw.split(",").map(r => r.trim()).filter(r => r !== "");

  const portalUsername = document.getElementById("prof-username").value.trim();
  const portalPassword = document.getElementById("prof-password").value;
  const portalRole = document.getElementById("prof-role").value;

  if (!fullName || !email || !personalPhone) {
    alert("Please fill in the required fields (Full Name, Email, Personal Phone).");
    return;
  }

  const staffData = {
    staffId, fullName, email, officePhone, personalPhone,
    jobTitle, department, officeLocation, employmentStatus,
    shiftStartPref, shiftEndPref, skills, responsibilities,
    availability: generateDefaultAvailabilityForStaff(staffId, shiftStartPref, shiftEndPref),
    portalUsername, portalPassword, portalRole
  };

  showLoader(true);
  try {
    const res = await apiCall("saveStaffProfile", { staffData });
    if (res.success) {
      alert("Staff profile saved successfully.");
      closeStaffModal();
      loadInitialData(); // Reload directory & availability
    } else {
      alert("Error saving: " + res.error);
    }
  } catch (err) {
    alert("Failed to communicate with Google Sheets.");
  } finally {
    showLoader(false);
  }
}

function generateDefaultAvailabilityForStaff(staffId, start, end) {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return days.map(day => ({
    staffId,
    dayOfWeek: day,
    status: "Available",
    startTime: start || "07:30",
    endTime: day === "Saturday" ? "14:00" : (end || "15:00")
  }));
}

async function handleDeleteStaff(staffId) {
  if (!confirm("Are you sure you want to permanently delete this employee? This will remove all their roster records.")) return;
  
  showLoader(true);
  try {
    const res = await apiCall("deleteStaff", { staffId });
    if (res.success) {
      alert("Employee profile deleted.");
      loadInitialData();
    } else {
      alert("Error deleting: " + res.error);
    }
  } catch (err) {
    alert("Delete operation failed.");
  } finally {
    showLoader(false);
  }
}

// ----------------------------------------------------
// UI RENDERING - HOURS MONITORING DASHBOARD
// ----------------------------------------------------
async function loadHoursDashboard() {
  showLoader(true);
  try {
    const res = await apiCall("getHoursDashboard", {});
    if (res.success) {
      state.hoursDashboard = res.dashboard;
      state.hoursHistory = res.history;
      renderHoursDashboardTable();
    }
  } catch (err) {
    console.error(err);
  } finally {
    showLoader(false);
  }
}

function renderHoursDashboardTable() {
  const tbody = document.getElementById("hours-dashboard-tbody");
  tbody.innerHTML = "";
  
  const searchVal = document.getElementById("hours-search").value.toLowerCase();
  const filterLoc = document.getElementById("hours-filter-location").value;
  const filterDept = document.getElementById("hours-filter-dept").value;
  
  let list = [...state.hoursDashboard];
  
  // Filters
  if (searchVal) {
    list = list.filter(item => item.staffName.toLowerCase().includes(searchVal));
  }
  if (filterLoc) {
    list = list.filter(item => item.location === filterLoc);
  }
  if (filterDept) {
    list = list.filter(item => item.department === filterDept);
  }
  
  // Sort by weekly hours descending
  list.sort((a, b) => b.weeklyHours - a.weeklyHours);
  
  list.forEach(item => {
    const tr = document.createElement("tr");
    
    // Status Badge classes
    let statusClass = "green";
    if (item.status === "Overtime") statusClass = "red";
    if (item.status === "Near Limit") statusClass = "yellow";
    
    tr.innerHTML = `
      <td><strong>${item.staffName}</strong></td>
      <td>${item.weeklyHours.toFixed(2)} hrs</td>
      <td>${item.monthlyHours.toFixed(2)} hrs</td>
      <td style="color: ${item.overtimeHours > 0 ? 'var(--ot-red)' : 'inherit'}; font-weight: ${item.overtimeHours > 0 ? 'bold' : 'normal'};">
        ${item.overtimeHours.toFixed(2)} hrs
      </td>
      <td>${item.totalHours.toFixed(2)} hrs</td>
      <td><span class="ot-status-badge ${statusClass}">${item.status}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function triggerHoursSearch() {
  renderHoursDashboardTable();
}

function exportHoursDashboard() {
  let csv = "Employee Name,Weekly Hours,Monthly Hours,Overtime Hours,Total Hours,Status\n";
  state.hoursDashboard.forEach(item => {
    csv += `"${item.staffName}",${item.weeklyHours.toFixed(2)},${item.monthlyHours.toFixed(2)},${item.overtimeHours.toFixed(2)},${item.totalHours.toFixed(2)},"${item.status}"\n`;
  });
  
  downloadCsvFile(csv, `RosterPro_Hours_Dashboard.csv`);
}

// ----------------------------------------------------
// UI RENDERING - DASHBOARD WIDGETS
// ----------------------------------------------------
function renderDashboard() {
  const currentWeekNum = getWeekNumber(new Date());
  
  // Aggregate details locally for quick widget render from state
  const dashboardStats = state.staff.map(member => {
    let weekly = 0;
    let monthly = 0;
    
    state.currentScheduleEntries.forEach(entry => {
      if (entry.staffId === member.StaffID) {
        const entryDate = new Date(`${state.currentMonth}-${entry.day < 10 ? '0' + entry.day : entry.day}`);
        // Weekly hours
        if (getWeekNumber(entryDate) === currentWeekNum) {
          weekly += calculateShiftDuration(entry.startTime, entry.endTime);
        }
        // Monthly hours
        monthly += calculateShiftDuration(entry.startTime, entry.endTime);
      }
    });
    
    return {
      name: member.FullName,
      weekly,
      monthly,
      isNearLimit: weekly >= 36 && weekly <= 40,
      isOvertime: weekly > 40,
      overtimeHrs: weekly > 40 ? weekly - 40 : 0
    };
  });
  
  // Populate widgets
  const nearLimitList = dashboardStats.filter(s => s.isNearLimit);
  const nearLimitEl = document.getElementById("widget-near-limit-list");
  nearLimitEl.innerHTML = nearLimitList.length > 0 ? 
    nearLimitList.map(s => `<div class="widget-list-item"><span>${s.name}</span><strong>${s.weekly.toFixed(1)} hrs</strong></div>`).join('') :
    '<div style="font-size:0.8rem; color:var(--text-muted);">No employees near limit</div>';
    
  const otList = dashboardStats.filter(s => s.isOvertime);
  const otEl = document.getElementById("widget-ot-list");
  otEl.innerHTML = otList.length > 0 ? 
    otList.map(s => `<div class="widget-list-item"><span style="color:var(--ot-red);">${s.name}</span><strong>+${s.overtimeHrs.toFixed(1)} hrs</strong></div>`).join('') :
    '<div style="font-size:0.8rem; color:var(--text-muted);">No employees in overtime</div>';
    
  const totalWeeklyHours = dashboardStats.reduce((sum, item) => sum + item.weekly, 0);
  document.getElementById("widget-weekly-hours").textContent = `${totalWeeklyHours.toFixed(1)}h`;
  
  const totalMonthlyHours = dashboardStats.reduce((sum, item) => sum + item.monthly, 0);
  document.getElementById("widget-monthly-hours").textContent = `${totalMonthlyHours.toFixed(1)}h`;
  
  // Top worked employees
  const sortedByMonthly = [...dashboardStats].sort((a, b) => b.monthly - a.monthly).slice(0, 4);
  const topWorkedEl = document.getElementById("widget-top-worked-list");
  topWorkedEl.innerHTML = sortedByMonthly.length > 0 ?
    sortedByMonthly.map(s => `<div class="widget-list-item"><span>${s.name}</span><strong>${s.monthly.toFixed(1)} hrs</strong></div>`).join('') :
    '';
}

// ----------------------------------------------------
// UI RENDERING - REPORTS GENERATOR
// ----------------------------------------------------
function renderReports() {
  const container = document.getElementById("reports-output-area");
  container.innerHTML = `<p style="color: var(--text-muted); font-size:0.9rem;">Select a report type above to view utilization stats and exporting options.</p>`;
}

function generateReport(type) {
  const container = document.getElementById("reports-output-area");
  container.innerHTML = "";
  
  let header = "";
  let rows = [];
  let title = "";
  
  if (type === "utilization") {
    title = "Employee Utilization Report";
    header = "<tr><th>Employee Name</th><th>Job Title</th><th>Dept</th><th>Total Shifts</th><th>Total Scheduled Hours</th></tr>";
    
    state.staff.forEach(member => {
      const shifts = state.currentScheduleEntries.filter(e => e.staffId === member.StaffID);
      const totalHours = shifts.reduce((sum, s) => sum + calculateShiftDuration(s.startTime, s.endTime), 0);
      rows.push(`<tr><td><strong>${member.FullName}</strong></td><td>${member.JobTitle}</td><td>${member.Department}</td><td>${shifts.length}</td><td>${totalHours.toFixed(1)} hrs</td></tr>`);
    });
  } 
  else if (type === "location") {
    title = "Hours by Office Location";
    header = "<tr><th>Office Location</th><th>Scheduled Staff Count</th><th>Total Allocated Hours</th></tr>";
    
    const locationsList = ["Tampa", "Zephyrhills"];
    locationsList.forEach(loc => {
      // Find all shifts in Schedule entries for this location
      // Wait, since we load by month/location, let's sum based on current location and others if cached
      const shifts = state.currentLocation === loc ? state.currentScheduleEntries : [];
      const totalHours = shifts.reduce((sum, s) => sum + calculateShiftDuration(s.startTime, s.endTime), 0);
      const uniqueStaff = new Set(shifts.map(s => s.staffId)).size;
      
      rows.push(`<tr><td><strong>${loc} Office</strong></td><td>${uniqueStaff} employees</td><td>${totalHours.toFixed(1)} hrs</td></tr>`);
    });
  }
  else if (type === "department") {
    title = "Hours by Clinic Department";
    header = "<tr><th>Department</th><th>Scheduled Staff Count</th><th>Total Allocated Hours</th></tr>";
    
    const depts = ["Clinical", "Administration"];
    depts.forEach(dept => {
      const shifts = state.currentScheduleEntries.filter(s => s.department === dept);
      const totalHours = shifts.reduce((sum, s) => sum + calculateShiftDuration(s.startTime, s.endTime), 0);
      const uniqueStaff = new Set(shifts.map(s => s.staffId)).size;
      
      rows.push(`<tr><td><strong>${dept} Dept</strong></td><td>${uniqueStaff} employees</td><td>${totalHours.toFixed(1)} hrs</td></tr>`);
    });
  }
  
  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
      <h3 style="font-size:1.2rem; color:var(--text-main);">${title}</h3>
      <button class="btn btn-secondary" onclick="exportReportToCsv('${type}')">Export to CSV</button>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead>${header}</thead>
        <tbody>${rows.join('')}</tbody>
      </table>
    </div>
  `;
}

function exportReportToCsv(type) {
  let csv = "";
  let filename = `RosterPro_${type}_Report.csv`;
  
  if (type === "utilization") {
    csv = "Employee Name,Job Title,Department,Total Shifts,Total Hours\n";
    state.staff.forEach(member => {
      const shifts = state.currentScheduleEntries.filter(e => e.staffId === member.StaffID);
      const totalHours = shifts.reduce((sum, s) => sum + calculateShiftDuration(s.startTime, s.endTime), 0);
      csv += `"${member.FullName}","${member.JobTitle}","${member.Department}",${shifts.length},${totalHours.toFixed(1)}\n`;
    });
  } else if (type === "location") {
    csv = "Location,Employee Count,Total Hours\n";
    ["Tampa", "Zephyrhills"].forEach(loc => {
      const shifts = state.currentLocation === loc ? state.currentScheduleEntries : [];
      const totalHours = shifts.reduce((sum, s) => sum + calculateShiftDuration(s.startTime, s.endTime), 0);
      const uniqueStaff = new Set(shifts.map(s => s.staffId)).size;
      csv += `"${loc}",${uniqueStaff},${totalHours.toFixed(1)}\n`;
    });
  } else if (type === "department") {
    csv = "Department,Employee Count,Total Hours\n";
    ["Clinical", "Administration"].forEach(dept => {
      const shifts = state.currentScheduleEntries.filter(s => s.department === dept);
      const totalHours = shifts.reduce((sum, s) => sum + calculateShiftDuration(s.startTime, s.endTime), 0);
      const uniqueStaff = new Set(shifts.map(s => s.staffId)).size;
      csv += `"${dept}",${uniqueStaff},${totalHours.toFixed(1)}\n`;
    });
  }
  
  downloadCsvFile(csv, filename);
}

// ----------------------------------------------------
// UI RENDERING - LANDSCAPE PRINT PREVIEW
// ----------------------------------------------------
const weekdaysList = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const printBrand = {
  poweredBy: "Help360 MD",
  supportPhone: "(321) 999-9553",
  partnerLogo: "assets/help360_logo.png" // Matched to local assets logo
};

function preparePrintLayout() {
  const isZephyrhills = state.currentLocation === "Zephyrhills";
  const footerNote = isZephyrhills ? 
    "Monday to Friday - 7:30AM to 6PM, Saturday - 7:30AM to 2PM (Everyday Wednesday Dr. Rahman - Tampa)" :
    "Sabiha Office Team Lead Mondays through Thursdays 8:00AM to 6:00PM";

  // Group schedule entries by date YYYY-MM-DD
  const parts = state.currentMonth.split("-");
  const year = parts[0];
  const month = parts[1];
  
  const daysMap = {};
  state.currentScheduleEntries.forEach(entry => {
    const dayStr = String(entry.day).padStart(2, "0");
    const dateKey = `${year}-${month}-${dayStr}`;
    if (!daysMap[dateKey]) {
      daysMap[dateKey] = [];
    }
    
    if (isZephyrhills) {
      const startClean = formatTimeAmPm(entry.startTime);
      const endClean = formatTimeAmPm(entry.endTime);
      daysMap[dateKey].push(`${entry.staffName} (${startClean}-${endClean})`);
    } else {
      daysMap[dateKey].push(entry.staffName);
    }
  });

  const scheduleObject = {
    footerNote: footerNote,
    days: daysMap
  };

  const container = document.getElementById("print-preview-container");
  if (container) {
    container.innerHTML = buildSchedulePrint(state.currentMonth, state.currentLocation, scheduleObject);
  }
}

function buildSchedulePrint(monthKey, locationName, schedule) {
  const isTampa = locationName === "Tampa";
  const templateClass = isTampa ? "tampa-template" : "zephyrhills-template";
  const dates = calendarDates(monthKey);

  let html = `
    <section class="print-calendar ${templateClass}">
      <div class="print-calendar-header">
        <div class="print-location">${escapeHtml(locationName)}</div>
        <div class="print-month">${escapeHtml(monthTitle(monthKey))}</div>
      </div>

      <div class="month-grid ${isTampa ? "strong-lines" : ""}">
        ${weekdaysList.map(day => `<div class="weekday-cell">${day}</div>`).join("")}
  `;

  dates.forEach((date, index) => {
    const key = toDateKey(date);
    const inMonth = key.slice(0, 7) === monthKey;
    const weekIndex = Math.floor(index / 7);
    const entries = schedule.days[key] || [];

    const classes = ["day-cell"];
    if (!inMonth) classes.push("outside-month");
    if (!isTampa && weekIndex % 2 === 1) classes.push("alt-band");

    html += `
      <div class="${classes.join(" ")}">
        <div class="day-cell-head">
          <span class="day-number">${date.getDate()}</span>
        </div>
        <div class="day-list">
          ${entries.map(name => `<span>${escapeHtml(name)}</span>`).join("")}
        </div>
      </div>
    `;
  });

  html += `
      </div>

      <div class="print-bottom-row">
        <div class="print-support">
          <img src="${printBrand.partnerLogo}" alt="${printBrand.poweredBy}">
          <span>For help call: ${printBrand.supportPhone}</span>
        </div>
        <div class="print-footer-note">${escapeHtml(schedule.footerNote || "")}</div>
      </div>
    </section>
  `;

  return html;
}

function calendarDates(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);
  const first = new Date(year, month - 1, 1);
  const start = new Date(first);
  const mondayOffset = (first.getDay() + 6) % 7;
  start.setDate(first.getDate() - mondayOffset);

  // Dynamic grid length (35 or 42 cells) to make sure 31-day months are never truncated!
  const totalDays = new Date(year, month, 0).getDate();
  const totalCellsNeeded = mondayOffset + totalDays;
  const gridLength = totalCellsNeeded > 35 ? 42 : 35;

  return Array.from({ length: gridLength }, (_, i) => {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    return date;
  });
}

function toDateKey(date) {
  return date.getFullYear() + "-" +
    String(date.getMonth() + 1).padStart(2, "0") + "-" +
    String(date.getDate()).padStart(2, "0");
}

function monthTitle(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric"
  });
}

function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

function triggerPrintJob() {
  window.print();
}

// ----------------------------------------------------
// UTILITIES AND TIME MATH
// ----------------------------------------------------
function calculateShiftDuration(start, end) {
  if (!start || !end) return 0;
  const sParts = start.split(":").map(Number);
  const eParts = end.split(":").map(Number);
  
  let sMin = sParts[0] * 60 + sParts[1];
  let eMin = eParts[0] * 60 + eParts[1];
  
  if (eMin < sMin) eMin += 24 * 60; // crosses midnight
  return (eMin - sMin) / 60;
}

function formatTimeAmPm(time24) {
  if (!time24) return "";
  const parts = time24.split(":");
  let hours = parseInt(parts[0]);
  const mins = parts[1];
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // 0 should be 12
  return `${hours}:${mins}${ampm}`;
}

function getDayOfWeekName(date) {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return days[date.getDay()];
}

function getWeekNumber(d) {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay()||7));
  var yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
  var weekNo = Math.ceil(( ( (d - yearStart) / 86400000) + 1)/7);
  return weekNo;
}

function cleanPhone(num) {
  return num ? num.replace(/[^0-9+]/g, "") : "";
}

function downloadCsvFile(content, filename) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function showLoader(show) {
  const banner = document.getElementById("sync-banner");
  if (banner) {
    document.getElementById("sync-spinner").style.display = show ? "block" : "none";
  }
}

// ----------------------------------------------------
// FETCH API TO GOOGLE APPS SCRIPT
// ----------------------------------------------------
async function apiCall(action, payload = {}) {
  // If Mock Backend mode is active, simulate calls locally
  if (AppConfig.useMockBackend) {
    return simulateMockApi(action, payload);
  }

  // Live Fetch communication
  try {
    const response = await fetch(AppConfig.apiEndpoint, {
      method: "POST",
      body: JSON.stringify({ action, ...payload }),
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (err) {
    console.error("API connection failed: ", err);
    alert("Connection to Google Sheet failed. Make sure your Google Apps Script Web App is deployed with Access: 'Anyone' and you approved all permissions.");
    // Fall back to offline mockup for demo integrity if server is unreachable
    return simulateMockApi(action, payload);
  }
}

// Emulates Apps Script Database entirely inside client for offline preview
function simulateMockApi(action, payload) {
  // Helper to load current state of database from localStorage to simulate multi-tab sync
  function getDb() {
    const stored = localStorage.getItem("rosterpro_mockdb");
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.warn("Error parsing local mockDb, falling back to memory.");
      }
    }
    // Initialize localStorage with current in-memory mockDb
    localStorage.setItem("rosterpro_mockdb", JSON.stringify(mockDb));
    localStorage.setItem("rosterpro_mockdb_timestamp", Date.now().toString());
    return mockDb;
  }

  function saveDb(db) {
    const ts = Date.now();
    localStorage.setItem("rosterpro_mockdb", JSON.stringify(db));
    localStorage.setItem("rosterpro_mockdb_timestamp", ts.toString());
    return ts;
  }

  return new Promise((resolve) => {
    setTimeout(() => {
      const db = getDb();
      switch (action) {
        case "login":
          const u = db.users.find(x => x.Username.toLowerCase() === payload.username.toLowerCase());
          if (u) {
            resolve({ success: true, needsPasswordReset: u.NeedsPasswordReset, username: u.Username, name: u.FullName, role: u.Role, token: "mock_token" });
          } else {
            resolve({ success: false, error: "Username not found in preview database." });
          }
          break;
          
        case "setPassword":
          const userIdx = db.users.findIndex(x => x.Username.toLowerCase() === payload.username.toLowerCase());
          if (userIdx !== -1) {
            db.users[userIdx].NeedsPasswordReset = false;
            saveDb(db);
            resolve({ success: true });
          } else {
            resolve({ success: false, error: "User not found" });
          }
          break;
          
        case "requestPasswordReset":
          resolve({ success: true, temporaryPassword: "Temp" + Math.floor(1000 + Math.random()*9000) + "!" });
          break;
          
        case "getInitialData":
          resolve({
            success: true,
            staff: db.staff,
            locations: db.locations,
            skills: db.skills,
            responsibilities: db.responsibilities,
            availability: db.availability,
            users: db.users.map(u => ({ username: u.Username, fullName: u.FullName, role: u.Role }))
          });
          break;
          
        case "getScheduleMonth":
          const key = `schedule:${payload.month}:${payload.location}`;
          const tsVal = localStorage.getItem("rosterpro_mockdb_timestamp") || Date.now().toString();
          resolve({
            success: true,
            entries: db.schedule[key] || [],
            lastUpdated: parseInt(tsVal)
          });
          break;
          
        case "checkSyncState":
          // Check if localStorage has a newer timestamp than clientTimestamp
          const serverTsStr = localStorage.getItem("rosterpro_mockdb_timestamp") || "0";
          const serverTs = parseInt(serverTsStr);
          const clientTs = payload.clientTimestamp || 0;
          
          if (serverTs > clientTs) {
            const syncKey = `schedule:${payload.month}:${payload.location}`;
            resolve({
              success: true,
              stale: true,
              entries: db.schedule[syncKey] || [],
              lastUpdated: serverTs
            });
          } else {
            resolve({ success: true, stale: false });
          }
          break;
          
        case "saveScheduleDayAndReturnMonth":
          const saveKey = `schedule:${payload.month}:${payload.location}`;
          db.schedule[saveKey] = payload.entries;
          const newTs = saveDb(db);
          resolve({
            success: true,
            entries: payload.entries,
            lastUpdated: newTs
          });
          break;
          
        case "saveStaffProfile":
          const idx = db.staff.findIndex(s => s.StaffID === payload.staffData.staffId);
          if (idx !== -1) {
            db.staff[idx] = payload.staffData;
          } else {
            db.staff.push(payload.staffData);
          }
          // Sync skills
          db.skills = db.skills.filter(s => s.StaffID !== payload.staffData.staffId);
          payload.staffData.skills.forEach(s => db.skills.push({ StaffID: payload.staffData.staffId, Skill: s }));
          
          saveDb(db);
          resolve({ success: true });
          break;
          
        case "deleteStaff":
          db.staff = db.staff.filter(s => s.StaffID !== payload.staffId);
          saveDb(db);
          resolve({ success: true });
          break;
          
        case "getHoursDashboard":
          // Compute mock hours from scheduled entries
          const activeKey = `schedule:${state.currentMonth}:${state.currentLocation}`;
          const currentShifts = db.schedule[activeKey] || [];
          
          const dashboard = db.staff.map(member => {
            const memberShifts = currentShifts.filter(s => s.staffId === member.StaffID);
            const weekly = memberShifts.reduce((sum, s) => sum + calculateShiftDuration(s.startTime, s.endTime), 0);
            
            const isNearLimit = weekly >= 36 && weekly <= 40;
            const isOvertime = weekly > 40;
            const ot = isOvertime ? weekly - 40 : 0;
            
            return {
              staffId: member.StaffID,
              staffName: member.FullName,
              weeklyHours: weekly,
              monthlyHours: weekly * 4.2, // mock month multiplier
              overtimeHours: ot,
              totalHours: weekly * 18,
              status: isOvertime ? "Overtime" : (isNearLimit ? "Near Limit" : "Normal"),
              location: member.OfficeLocation,
              department: member.Department
            };
          });
          resolve({ success: true, dashboard, history: [] });
          break;
          
        default:
          resolve({ success: false, error: "Action not mocked" });
      }
    }, 400);
  });
}

// ----------------------------------------------------
// COPY MONTH SCHEDULE UTILITY
// ----------------------------------------------------
async function handleCopyPreviousMonth() {
  const confirmCopy = confirm(`Are you sure you want to copy the entire schedule from the previous month for ${state.currentLocation}? This will populate the calendar grid with the same shifts.`);
  if (!confirmCopy) return;
  
  const prevMonthKey = getPreviousMonthKey(state.currentMonth);
  showLoader(true);
  try {
    const res = await apiCall("getScheduleMonth", {
      month: prevMonthKey,
      location: state.currentLocation
    });
    
    if (res.success) {
      if (res.entries.length === 0) {
        alert(`No shifts found in the previous month (${prevMonthKey}) for ${state.currentLocation} to copy.`);
        return;
      }
      
      // Map previous shifts directly to this month
      const newEntries = res.entries.map(entry => ({
        day: entry.day,
        staffId: entry.staffId,
        staffName: entry.staffName,
        startTime: entry.startTime,
        endTime: entry.endTime,
        department: entry.department
      }));
      
      const saveRes = await apiCall("saveScheduleDayAndReturnMonth", {
        month: state.currentMonth,
        location: state.currentLocation,
        entries: newEntries
      });
      
      if (saveRes.success) {
        alert(`Successfully copied ${newEntries.length} shifts from ${prevMonthKey} to ${state.currentMonth}!`);
        await loadScheduleData(true);
      } else {
        alert("Failed to save copied schedule: " + saveRes.error);
      }
    } else {
      alert("Failed to fetch previous month's schedule: " + res.error);
    }
  } catch (err) {
    console.error(err);
    alert("Error copying schedule. Please try again.");
  } finally {
    showLoader(false);
  }
}

function getPreviousMonthKey(monthKey) {
  const parts = monthKey.split("-");
  let year = parseInt(parts[0]);
  let month = parseInt(parts[1]);
  
  month--;
  if (month === 0) {
    month = 12;
    year--;
  }
  return `${year}-${String(month).padStart(2, "0")}`;
}
