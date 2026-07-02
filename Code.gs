// ==========================================
// RosterPro Backend (Google Apps Script)
// Code.gs - Combined Database and Web App API
// Clinic: Stetho MD | Powered by: Help360 MD
// ==========================================

// Global configuration and sheet names
var SHEETS = {
  STAFF: "Staff",
  RESPONSIBILITIES: "StaffResponsibilities",
  SKILLS: "StaffSkills",
  SCHEDULE: "ScheduleEntries",
  AVAILABILITY: "Availability",
  LOCATIONS: "Locations",
  USERS: "Users",
  RESETS: "PasswordResets",
  CUSTOM_FIELDS: "CustomFields",
  HOURS_HISTORY: "HoursHistory",
  SHARED_STATE: "SharedState"
};

// Default Admins list
var DEFAULT_ADMINS = [
  { username: "umazhar", name: "Usama Mazhar", email: "umazhar@stethomd.com" },
  { username: "frahman14", name: "Farhana Rahman", email: "frahman14@stethomd.com" },
  { username: "fkanwal1", name: "Fozia Kanwal", email: "fkanwal1@stethomd.com" },
  { username: "cmohammad1", name: "Muhammad Asman", email: "cmohammad1@stethomd.com" }
];

// Default Locations
var DEFAULT_LOCATIONS = ["Tampa", "Zephyrhills"];

// Handles HTTP GET requests (mostly read-only actions and sync)
function doGet(e) {
  return handleRequest(e, "GET");
}

// Handles HTTP POST requests (writes, updates, auth)
function doPost(e) {
  return handleRequest(e, "POST");
}

// Main request router with CORS support
function handleRequest(e, method) {
  var responseHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };

  try {
    // Handle OPTIONS preflight requests
    if (e.parameter && e.parameter.options === "true") {
      return ContentService.createTextOutput("")
        .setMimeType(ContentService.MimeType.TEXT);
    }

    // Initialize Database on first run
    initDatabase();

    var params = {};
    if (method === "GET") {
      params = e.parameter;
    } else {
      if (e.postData && e.postData.contents) {
        params = JSON.parse(e.postData.contents);
      } else {
        params = e.parameter;
      }
    }

    var action = params.action;
    var responseData;

    switch (action) {
      case "login":
        responseData = loginUser(params.username, params.password);
        break;
      case "setPassword":
        responseData = setPassword(params.username, params.oldPassword, params.newPassword);
        break;
      case "requestPasswordReset":
        responseData = requestPasswordReset(params.username);
        break;
      case "getInitialData":
        responseData = getInitialData();
        break;
      case "getScheduleMonth":
        responseData = getScheduleMonth(params.month, params.location);
        break;
      case "saveScheduleDayAndReturnMonth":
        responseData = saveScheduleDayAndReturnMonth(params.month, params.location, params.day, params.entries, params.editorUsername);
        break;
      case "checkSyncState":
        responseData = checkSyncState(params.month, params.location, params.clientTimestamp);
        break;
      case "saveStaffProfile":
        responseData = saveStaffProfile(params.staffData);
        break;
      case "deleteStaff":
        responseData = deleteStaff(params.staffId);
        break;
      case "makeUserAdmin":
        responseData = makeUserAdmin(params.targetUsername);
        break;
      case "getHoursDashboard":
        responseData = getHoursDashboard();
        break;
      default:
        responseData = { success: false, error: "Invalid action: " + action };
    }

    return ContentService.createTextOutput(JSON.stringify(responseData))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: err.toString(),
      stack: err.stack
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// ----------------------------------------------------
// DATABASE INITIALIZATION & SEEDING
// ----------------------------------------------------
function initDatabase() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // Create all sheets if they don't exist
  checkAndCreateSheet(ss, SHEETS.STAFF, [
    "StaffID", "FullName", "Email", "OfficePhone", "PersonalPhone", 
    "JobTitle", "Department", "OfficeLocation", "EmploymentStatus", 
    "ShiftStartPref", "ShiftEndPref", "CreatedAt"
  ]);

  checkAndCreateSheet(ss, SHEETS.RESPONSIBILITIES, ["StaffID", "Responsibility"]);
  checkAndCreateSheet(ss, SHEETS.SKILLS, ["StaffID", "Skill"]);
  
  checkAndCreateSheet(ss, SHEETS.SCHEDULE, [
    "EntryID", "StaffID", "StaffName", "Date", "StartTime", 
    "EndTime", "Location", "Department", "CreatedAt"
  ]);

  checkAndCreateSheet(ss, SHEETS.AVAILABILITY, [
    "StaffID", "DayOfWeek", "Status", "StartTime", "EndTime"
  ]);

  checkAndCreateSheet(ss, SHEETS.LOCATIONS, ["LocationID", "LocationName"]);

  checkAndCreateSheet(ss, SHEETS.USERS, [
    "Username", "PasswordHash", "Salt", "FullName", "Email", 
    "Role", "TemporaryPassword", "NeedsPasswordReset", "CreatedAt"
  ]);

  checkAndCreateSheet(ss, SHEETS.RESETS, [
    "ResetID", "Username", "Token", "ExpiryTime", "Used", "CreatedAt"
  ]);

  checkAndCreateSheet(ss, SHEETS.CUSTOM_FIELDS, [
    "FieldID", "EntityType", "FieldName", "FieldValue", "StaffID"
  ]);

  checkAndCreateSheet(ss, SHEETS.HOURS_HISTORY, [
    "HistoryID", "StaffID", "StaffName", "Date", "WeekNumber", "Month", "Year",
    "ShiftDate", "StartTime", "EndTime", "HoursWorked", "RegularHours", 
    "OvertimeHours", "Location", "Department", "CreatedAt"
  ]);

  checkAndCreateSheet(ss, SHEETS.SHARED_STATE, ["Key", "Value", "LastUpdated"]);

  // Seed default items if sheet is empty
  seedDefaultData();
}

function checkAndCreateSheet(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  }
  return sheet;
}

function seedDefaultData() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Seed default locations
  var locSheet = ss.getSheetByName(SHEETS.LOCATIONS);
  if (locSheet.getLastRow() <= 1) {
    DEFAULT_LOCATIONS.forEach(function(loc, index) {
      locSheet.appendRow(["LOC" + (index + 1), loc]);
    });
  }

  // 2. Seed default admin users
  var usersSheet = ss.getSheetByName(SHEETS.USERS);
  if (usersSheet.getLastRow() <= 1) {
    DEFAULT_ADMINS.forEach(function(admin) {
      var salt = generateSalt();
      // Default temporary password is 'Help360Stetho!'
      var hash = hashPassword("Help360Stetho!", salt);
      usersSheet.appendRow([
        admin.username,
        hash,
        salt,
        admin.name,
        admin.email,
        "Admin",
        "Help360Stetho!",
        "TRUE",
        new Date().toISOString()
      ]);
    });
  }

  // 3. Optional ROSTERPRO_SEED check
  // If the user defines ROSTERPRO_SEED we can seed staff details.
  // Otherwise, we seed a few basic demo employees.
  var staffSheet = ss.getSheetByName(SHEETS.STAFF);
  if (staffSheet.getLastRow() <= 1) {
    var seedRequested = false;
    try {
      // Check if seed environment exists (script property)
      var props = PropertiesService.getScriptProperties();
      if (props.getProperty("ROSTERPRO_SEED") === "true") {
        seedRequested = true;
      }
    } catch(e) {}

    // Seed full staff dataset from PDF
    var demoStaff = [
      { id: "STF101", name: "Abdul Ghani", email: "abdul.ghani@stethomd.com", phone: "(904) 534-8025", title: "Clinician / Scribe", dept: "Clinical", loc: "Zephyrhills", start: "08:00", end: "20:00", skills: ["Internal Medicine"], resp: [] },
      { id: "STF102", name: "Allycia Estrelas", email: "allycia.estrelas@stethomd.com", phone: "(732) 430-6517", title: "Front Desk Staff", dept: "Clinical", loc: "Tampa", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF103", name: "Alyssa Dolotina", email: "Alyssa.Dolotina@stethomd.com", phone: "(727) 777-9878", title: "Clinical Staff", dept: "Clinical", loc: "Zephyrhills", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF104", name: "Ashton Mcgriff", email: "ashton.mcgriff@stethomd.com", phone: "(716) 507-6318", title: "Clinical Staff", dept: "Clinical", loc: "Zephyrhills", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF105", name: "Benedica Chidalu", email: "benedica.chidalu@stethomd.com", phone: "(912) 509-0923", title: "Clinical Staff / Scribe", dept: "Clinical", loc: "Tampa", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF106", name: "Camilla McCallen", email: "camilla.mccallen@stethomd.com", phone: "(850) 830-0823", title: "Nurse Practitioner", dept: "Clinical", loc: "Tampa", start: "08:00", end: "20:00", skills: ["Triage", "Pediatric Care"], resp: [] },
      { id: "STF107", name: "Easton Savery", email: "easton.savery@stethomd.com", phone: "(804) 805-3981", title: "Nurse Practitioner", dept: "Clinical", loc: "Zephyrhills", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF108", name: "Ezinne Nwoye", email: "ezinne.nwoye@stethomd.com", phone: "(813) 816-8404", title: "Nurse Practitioner", dept: "Clinical", loc: "Zephyrhills", start: "08:00", end: "20:00", skills: ["Prescription Privileges", "Bilingual"], resp: [] },
      { id: "STF109", name: "Farhana Rahman", email: "farhana.rahman@stethomd.com", phone: "(813) 297-9732", title: "Physician", dept: "Clinical", loc: "Zephyrhills", start: "08:00", end: "20:00", skills: ["Internal Medicine", "Cardiology"], resp: ["Lead Physician"] },
      { id: "STF110", name: "Gabriel Renato", email: "gabriel.renato@stethomd.com", phone: "(954) 778-9495", title: "Clinician / Scribe", dept: "Clinical", loc: "Tampa", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF111", name: "Jennifer Chirino", email: "jennifer.chirino@stethomd.com", phone: "(813) 801-3587", title: "Clinical Staff", dept: "Clinical", loc: "Zephyrhills", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF112", name: "Jessica Killeen", email: "jessica.killeen@stethomd.com", phone: "(352) 807-3086", title: "Clinical Staff", dept: "Clinical", loc: "Tampa", start: "07:30", end: "15:00", skills: [], resp: [] },
      { id: "STF113", name: "Josephine Vargas", email: "josephine.vargas@stethomd.com", phone: "(845) 381-8653", title: "Office Manager", dept: "Administration", loc: "Zephyrhills", start: "07:30", end: "15:30", skills: ["Scheduling", "Billing"], resp: ["Office Management"] },
      { id: "STF114", name: "Krish Adhikari", email: "krish.adhikari@stethomd.com", phone: "(717) 343-9078", title: "Nurse Practitioner", dept: "Clinical", loc: "Zephyrhills", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF115", name: "Latoya Woods-Williams", email: "latoya.woods@stethomd.com", phone: "(989) 239-7478", title: "Nurse Practitioner", dept: "Clinical", loc: "Zephyrhills", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF116", name: "Lillian Adams", email: "Lillian.Adams@stethomd.com", phone: "(813) 729-1133", title: "Front Desk Staff", dept: "Clinical", loc: "Tampa", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF117", name: "Lucy Yzabelle Lukukan", email: "lucy.yzabelle.lukukan@stethomd.com", phone: "Will be added by Fozia", title: "Scribe", dept: "Clinical", loc: "Tampa", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF118", name: "Luna Daisy Caraballo", email: "luna-daisy.caraballo-saarez@stethomd.com", phone: "(813) 729-1133", title: "Front Desk Staff", dept: "Clinical", loc: "Zephyrhills", start: "08:00", end: "14:00", skills: [], resp: [] },
      { id: "STF119", name: "Melissa Reimert", email: "melissa.reimert@stethomd.com", phone: "(813) 801-1921", title: "Front Desk Staff", dept: "Clinical", loc: "Zephyrhills", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF120", name: "Mohammad Asman", email: "asman.mohammad@stethomd.com", phone: "(212) 696-5800", title: "Office Manager", dept: "Administration", loc: "Zephyrhills", start: "08:00", end: "20:00", skills: [], resp: ["Zephyrhills Lead"] },
      { id: "STF121", name: "Otozoba Chibuke", email: "Otozoba.Chibuke@stethomd.com", phone: "(813) 699-9300", title: "Scribe", dept: "Clinical", loc: "Zephyrhills", start: "08:00", end: "14:00", skills: ["Phlebotomy", "EKG"], resp: [] },
      { id: "STF122", name: "Omar Rabah", email: "omar.rabah@stethomd.com", phone: "(614) 395-7655", title: "Staff", dept: "Clinical", loc: "Tampa", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF123", name: "Rajeshwari Borkar", email: "rajeshwari.borkar@stethomd.com", phone: "(656) 204-7599", title: "Clinical Staff", dept: "Clinical", loc: "Tampa", start: "08:00", end: "20:00", skills: ["Volunteer"], resp: [] },
      { id: "STF124", name: "Rayhaan Chowdhury", email: "rayhaan.chowdhury@stethomd.com", phone: "(813) 297-9732", title: "Clinical Staff", dept: "Clinical", loc: "Tampa", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF125", name: "Sabiha Sikder", email: "sabiha.sikder@stethomd.com", phone: "(813) 809-4471", title: "Clinical Staff", dept: "Clinical", loc: "Tampa", start: "08:00", end: "20:00", skills: [], resp: ["Tampa Office Lead"] },
      { id: "STF126", name: "Samaya Paris", email: "samaya.paris@stethomd.com", phone: "(917) 757-5797", title: "Clinical Staff", dept: "Clinical", loc: "Zephyrhills", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF127", name: "Shameka Herring", email: "shameka.herring@stethomd.com", phone: "(917) 507-3517", title: "Nurse Practitioner", dept: "Clinical", loc: "Tampa", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF128", name: "Shania Wiggins", email: "shania.wiggins@stethomd.com", phone: "(813) 803-0352", title: "Front Desk Staff", dept: "Clinical", loc: "Zephyrhills", start: "08:00", end: "20:00", skills: [], resp: [] },
      
      // Help360 MD staff
      { id: "STF301", name: "Shahid Aslam", email: "shahid.aslam@help360md.com", phone: "923126766639", title: "Billing Staff", dept: "Administration", loc: "Remote", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF302", name: "Rane Joseph", email: "rane.joseph@help360md.com", phone: "923126766639", title: "Billing Staff", dept: "Administration", loc: "Remote", start: "07:30", end: "16:30", skills: [], resp: [] },
      { id: "STF303", name: "Usama Mazhar", email: "usama.mazhar@help360md.com", phone: "923196456257", title: "Billing Staff", dept: "Administration", loc: "Remote", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF304", name: "Alan Wake", email: "alan.wake@stethomd.com", phone: "923114704305", title: "Clinician / Scribe", dept: "Clinical", loc: "Remote", start: "07:30", end: "16:30", skills: [], resp: [] },
      { id: "STF305", name: "Noman Ali", email: "noman.ali@help360md.com", phone: "923306936529", title: "Billing Staff", dept: "Administration", loc: "Remote", start: "08:00", end: "20:00", skills: [], resp: [] },
      { id: "STF306", name: "Fozia Kanwal", email: "fozia.kanwal@stethomd.com", phone: "923300936529", title: "HR", dept: "Administration", loc: "Remote", start: "07:00", end: "16:00", skills: [], resp: [] },
      { id: "STF307", name: "Aimen Fatima", email: "aimen.fatima@stethomd.com", phone: "923212680286", title: "Scribe", dept: "Clinical", loc: "Remote", start: "14:00", end: "20:00", skills: [], resp: [] },
      { id: "STF308", name: "Leon Kennedy", email: "leon.kennedy@stethomd.com", phone: "923000936529", title: "Billing Staff", dept: "Administration", loc: "Remote", start: "11:00", end: "20:00", skills: [], resp: [] }
    ];

    demoStaff.forEach(function(staff) {
      staffSheet.appendRow([
        staff.id,
        staff.name,
        staff.email,
        "", // Office phone
        staff.phone,
        staff.title,
        staff.dept,
        staff.loc,
        "Active",
        staff.start,
        staff.end,
        new Date().toISOString()
      ]);

      // Seed Skills
      var skillsSheet = ss.getSheetByName(SHEETS.SKILLS);
      staff.skills.forEach(function(skill) {
        skillsSheet.appendRow([staff.id, skill]);
      });

      // Seed Responsibilities
      var respSheet = ss.getSheetByName(SHEETS.RESPONSIBILITIES);
      staff.resp.forEach(function(resp) {
        respSheet.appendRow([staff.id, resp]);
      });

      // Seed default weekly Availability
      var avSheet = ss.getSheetByName(SHEETS.AVAILABILITY);
      var days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      days.forEach(function(day) {
        var isSat = (day === "Saturday");
        avSheet.appendRow([
          staff.id,
          day,
          "Available",
          staff.start,
          isSat ? "14:00" : staff.end
        ]);
      });
    });
  }
}

// ----------------------------------------------------
// AUTHENTICATION UTILITIES
// ----------------------------------------------------
function loginUser(username, password) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(5000);
  } catch(e) {
    return { success: false, error: "Database busy. Try again." };
  }

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEETS.USERS);
    var data = sheet.getDataRange().getValues();

    for (var i = 1; i < data.length; i++) {
      if (data[i][0].toLowerCase() === username.toLowerCase()) {
        var storedHash = data[i][1];
        var salt = data[i][2];
        var name = data[i][3];
        var email = data[i][4];
        var role = data[i][5];
        var tempPass = data[i][6];
        var needsReset = data[i][7] === "TRUE" || data[i][7] === true;

        // Check if temporary password matches
        if (tempPass && password === tempPass) {
          lock.releaseLock();
          return {
            success: true,
            needsPasswordReset: true,
            username: username,
            name: name,
            role: role
          };
        }

        // Verify SHA-256 hash
        var calculatedHash = hashPassword(password, salt);
        if (calculatedHash === storedHash) {
          lock.releaseLock();
          return {
            success: true,
            needsPasswordReset: needsReset,
            username: username,
            name: name,
            email: email,
            role: role,
            token: generateToken(username)
          };
        }
      }
    }
    lock.releaseLock();
    return { success: false, error: "Invalid username or password." };
  } catch (err) {
    lock.releaseLock();
    return { success: false, error: err.toString() };
  }
}

function setPassword(username, oldPassword, newPassword) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(5000);
  } catch(e) {
    return { success: false, error: "Database busy. Try again." };
  }

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEETS.USERS);
    var range = sheet.getDataRange();
    var data = range.getValues();

    for (var i = 1; i < data.length; i++) {
      if (data[i][0].toLowerCase() === username.toLowerCase()) {
        var storedHash = data[i][1];
        var salt = data[i][2];
        var tempPass = data[i][6];

        // Check if temporary or old password matches
        var authSuccess = false;
        if (tempPass && oldPassword === tempPass) {
          authSuccess = true;
        } else {
          var calculatedHash = hashPassword(oldPassword, salt);
          if (calculatedHash === storedHash) {
            authSuccess = true;
          }
        }

        if (authSuccess) {
          var newSalt = generateSalt();
          var newHash = hashPassword(newPassword, newSalt);

          // Update: PasswordHash, Salt, TempPassword, NeedsPasswordReset
          sheet.getRange(i + 1, 2).setValue(newHash); // Column B
          sheet.getRange(i + 1, 3).setValue(newSalt); // Column C
          sheet.getRange(i + 1, 7).setValue("");      // Column G (Clear Temp)
          sheet.getRange(i + 1, 8).setValue("FALSE"); // Column H (Reset Done)

          lock.releaseLock();
          return { success: true, message: "Password updated successfully." };
        }
      }
    }
    lock.releaseLock();
    return { success: false, error: "Verification failed. Incorrect old password." };
  } catch (err) {
    lock.releaseLock();
    return { success: false, error: err.toString() };
  }
}

function requestPasswordReset(username) {
  var lock = LockService.getScriptLock();
  try { lock.waitLock(5000); } catch(e) { return { success: false, error: "Database busy." }; }

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var userSheet = ss.getSheetByName(SHEETS.USERS);
    var userData = userSheet.getDataRange().getValues();
    var userFound = false;
    var userEmail = "";
    var userIdx = -1;

    for (var i = 1; i < userData.length; i++) {
      if (userData[i][0].toLowerCase() === username.toLowerCase()) {
        userFound = true;
        userEmail = userData[i][4];
        userIdx = i + 1;
        break;
      }
    }

    if (!userFound) {
      lock.releaseLock();
      return { success: false, error: "Username not found." };
    }

    // Generate temporary password
    var tempPass = "Reset" + Math.floor(100000 + Math.random() * 900000) + "!";
    
    // Update temporary password on Users sheet
    userSheet.getRange(userIdx, 7).setValue(tempPass);
    userSheet.getRange(userIdx, 8).setValue("TRUE");

    // Add entry to PasswordResets sheet
    var resetSheet = ss.getSheetByName(SHEETS.RESETS);
    var resetId = "RST" + new Date().getTime();
    var expiry = new Date();
    expiry.setHours(expiry.getHours() + 24); // 24-hour expiry

    resetSheet.appendRow([
      resetId,
      username,
      tempPass,
      expiry.toISOString(),
      "FALSE",
      new Date().toISOString()
    ]);

    lock.releaseLock();
    return {
      success: true,
      message: "Temporary password generated.",
      temporaryPassword: tempPass, // Return so admin/user can see it
      email: userEmail
    };
  } catch (err) {
    lock.releaseLock();
    return { success: false, error: err.toString() };
  }
}

function makeUserAdmin(targetUsername) {
  var lock = LockService.getScriptLock();
  try { lock.waitLock(5000); } catch(e) { return { success: false, error: "Database busy." }; }

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEETS.USERS);
    var data = sheet.getDataRange().getValues();

    for (var i = 1; i < data.length; i++) {
      if (data[i][0].toLowerCase() === targetUsername.toLowerCase()) {
        sheet.getRange(i + 1, 6).setValue("Admin"); // Column F
        lock.releaseLock();
        return { success: true, message: "User " + targetUsername + " is now an administrator." };
      }
    }

    lock.releaseLock();
    return { success: false, error: "User not found." };
  } catch (err) {
    lock.releaseLock();
    return { success: false, error: err.toString() };
  }
}

// ----------------------------------------------------
// READ INITIAL DATA
// ----------------------------------------------------
function getInitialData() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    var staff = getSheetDataJson(ss, SHEETS.STAFF);
    var locations = getSheetDataJson(ss, SHEETS.LOCATIONS);
    var skills = getSheetDataJson(ss, SHEETS.SKILLS);
    var responsibilities = getSheetDataJson(ss, SHEETS.RESPONSIBILITIES);
    var availability = getSheetDataJson(ss, SHEETS.AVAILABILITY);
    var customFields = getSheetDataJson(ss, SHEETS.CUSTOM_FIELDS);
    var users = getSheetDataJson(ss, SHEETS.USERS).map(function(u) {
      return { username: u.Username, fullName: u.FullName, email: u.Email, role: u.Role };
    });

    return {
      success: true,
      staff: staff,
      locations: locations,
      skills: skills,
      responsibilities: responsibilities,
      availability: availability,
      customFields: customFields,
      users: users
    };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

// Helper to convert sheet into JSON array
function getSheetDataJson(ss, sheetName) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];

  var range = sheet.getRange(1, 1, lastRow, sheet.getLastColumn());
  var values = range.getValues();
  var headers = values[0];
  var results = [];

  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      obj[headers[j]] = row[j];
    }
    results.push(obj);
  }
  return results;
}

// ----------------------------------------------------
// SCHEDULE SYNC & SAVE API
// ----------------------------------------------------

// Retrieve full month schedule JSON from SharedState
function getScheduleMonth(month, location) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEETS.SHARED_STATE);
    if (!sheet) return { success: true, entries: [], lastUpdated: 0 };

    var data = sheet.getDataRange().getValues();
    var key = "schedule:" + month + ":" + location;

    for (var i = 1; i < data.length; i++) {
      if (data[i][0] === key) {
        return {
          success: true,
          entries: JSON.parse(data[i][1]),
          lastUpdated: data[i][2]
        };
      }
    }
    return { success: true, entries: [], lastUpdated: 0 };
  } catch (err) {
    return { success: false, error: err.toString(), entries: [] };
  }
}

// Poll state endpoint to check if client version is stale
function checkSyncState(month, location, clientTimestamp) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEETS.SHARED_STATE);
    var data = sheet.getDataRange().getValues();
    var key = "schedule:" + month + ":" + location;

    for (var i = 1; i < data.length; i++) {
      if (data[i][0] === key) {
        var serverTimestamp = data[i][2];
        if (Number(serverTimestamp) > Number(clientTimestamp)) {
          return {
            success: true,
            stale: true,
            entries: JSON.parse(data[i][1]),
            lastUpdated: serverTimestamp
          };
        } else {
          return { success: true, stale: false };
        }
      }
    }
    return { success: true, stale: false }; // No server state yet
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

// Save a day's schedule entries, update DB, recalculate hours history, and return updated month schedule
function saveScheduleDayAndReturnMonth(month, location, day, entries, editorUsername) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000); // 10 seconds timeout for schedule writes
  } catch (e) {
    return { success: false, error: "Concurrency lock timeout. Another administrator is currently saving." };
  }

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var scheduleSheet = ss.getSheetByName(SHEETS.SCHEDULE);
    var sharedSheet = ss.getSheetByName(SHEETS.SHARED_STATE);
    var historySheet = ss.getSheetByName(SHEETS.HOURS_HISTORY);

    var targetDateStr = month + "-" + (Number(day) < 10 ? "0" + Number(day) : day);
    
    // 1. Delete existing entries in ScheduleEntries for this date, location
    var schedData = scheduleSheet.getDataRange().getValues();
    // Start backwards to safely delete rows
    for (var i = schedData.length - 1; i >= 1; i--) {
      var entryDate = formatDateObj(schedData[i][3]); // Date column
      var entryLoc = schedData[i][6];  // Location column
      if (entryDate === targetDateStr && entryLoc === location) {
        scheduleSheet.deleteRow(i + 1);
      }
    }

    // 2. Append new entries to ScheduleEntries
    entries.forEach(function(entry) {
      scheduleSheet.appendRow([
        "SCH" + new Date().getTime() + Math.floor(Math.random() * 1000),
        entry.staffId,
        entry.staffName,
        targetDateStr,
        entry.startTime,
        entry.endTime,
        location,
        entry.department || "Clinical",
        new Date().toISOString()
      ]);
    });

    // 3. Rebuild the cached month/location schedule array inside SharedState
    // Read all entries in ScheduleEntries for this month/location
    var allSchedVals = scheduleSheet.getDataRange().getValues();
    var monthEntries = [];
    
    for (var j = 1; j < allSchedVals.length; j++) {
      var rowDate = formatDateObj(allSchedVals[j][3]);
      var rowLoc = allSchedVals[j][6];
      if (rowDate.indexOf(month) === 0 && rowLoc === location) {
        var dayNum = Number(rowDate.split("-")[2]);
        monthEntries.push({
          day: dayNum,
          staffId: allSchedVals[j][1],
          staffName: allSchedVals[j][2],
          startTime: allSchedVals[j][4],
          endTime: allSchedVals[j][5],
          department: allSchedVals[j][7]
        });
      }
    }

    // 4. Update SharedState key
    var key = "schedule:" + month + ":" + location;
    var sharedData = sharedSheet.getDataRange().getValues();
    var keyFound = false;
    var newTimestamp = new Date().getTime();

    for (var k = 1; k < sharedData.length; k++) {
      if (sharedData[k][0] === key) {
        sharedSheet.getRange(k + 1, 2).setValue(JSON.stringify(monthEntries));
        sharedSheet.getRange(k + 1, 3).setValue(newTimestamp);
        keyFound = true;
        break;
      }
    }

    if (!keyFound) {
      sharedSheet.appendRow([key, JSON.stringify(monthEntries), newTimestamp]);
    }

    // 5. Recalculate and update HoursHistory for the affected day's staff members
    recalculateHoursHistoryForDate(ss, targetDateStr);

    lock.releaseLock();
    return {
      success: true,
      entries: monthEntries,
      lastUpdated: newTimestamp
    };

  } catch (err) {
    lock.releaseLock();
    return { success: false, error: err.toString() };
  }
}

// Recalculates and replaces HoursHistory rows for all shifts on a given date
function recalculateHoursHistoryForDate(ss, dateStr) {
  var schedSheet = ss.getSheetByName(SHEETS.SCHEDULE);
  var histSheet = ss.getSheetByName(SHEETS.HOURS_HISTORY);
  var staffSheet = ss.getSheetByName(SHEETS.STAFF);

  var schedVals = schedSheet.getDataRange().getValues();
  var histVals = histSheet.getDataRange().getValues();
  var staffVals = staffSheet.getDataRange().getValues();

  // Clear existing history entries for this Date
  for (var i = histVals.length - 1; i >= 1; i--) {
    var histDate = formatDateObj(histVals[i][3]);
    if (histDate === dateStr) {
      histSheet.deleteRow(i + 1);
    }
  }

  // Filter schedules on this date
  var daySchedules = [];
  for (var j = 1; j < schedVals.length; j++) {
    var sDate = formatDateObj(schedVals[j][3]);
    if (sDate === dateStr) {
      daySchedules.push({
        id: schedVals[j][0],
        staffId: schedVals[j][1],
        staffName: schedVals[j][2],
        start: schedVals[j][4],
        end: schedVals[j][5],
        loc: schedVals[j][6],
        dept: schedVals[j][7]
      });
    }
  }

  if (daySchedules.length === 0) return;

  // Retrieve staff department/loc cache
  var staffMeta = {};
  for (var k = 1; k < staffVals.length; k++) {
    staffMeta[staffVals[k][0]] = {
      loc: staffVals[k][7],
      dept: staffVals[k][6]
    };
  }

  // Calculate shifts hours
  daySchedules.forEach(function(sched) {
    var hours = calculateShiftHours(sched.start, sched.end);
    
    // Query total scheduled hours for this staff member in this week to determine OT
    var weekNum = getWeekNumber(new Date(dateStr));
    var year = new Date(dateStr).getFullYear();
    var month = new Date(dateStr).getMonth() + 1;
    var weeklyScheduled = getWeeklyScheduledHours(ss, sched.staffId, dateStr);

    var regHours = hours;
    var otHours = 0;
    
    // Weekly overtime triggers after 40 hours.
    if (weeklyScheduled + hours > 40) {
      if (weeklyScheduled >= 40) {
        otHours = hours;
        regHours = 0;
      } else {
        regHours = 40 - weeklyScheduled;
        otHours = hours - regHours;
      }
    }

    var histId = "HST" + new Date().getTime() + Math.floor(Math.random()*1000);
    var meta = staffMeta[sched.staffId] || { loc: sched.loc, dept: sched.dept };

    histSheet.appendRow([
      histId,
      sched.staffId,
      sched.staffName,
      dateStr,
      weekNum,
      month,
      year,
      dateStr,
      sched.start,
      sched.end,
      hours,
      regHours,
      otHours,
      sched.loc,
      meta.dept,
      new Date().toISOString()
    ]);
  });
}

function getWeeklyScheduledHours(ss, staffId, dateStr) {
  var schedSheet = ss.getSheetByName(SHEETS.SCHEDULE);
  var vals = schedSheet.getDataRange().getValues();
  
  var targetDate = new Date(dateStr);
  var targetWeek = getWeekNumber(targetDate);
  var targetYear = targetDate.getFullYear();
  var total = 0;

  for (var i = 1; i < vals.length; i++) {
    var rowStaffId = vals[i][1];
    var rowDateStr = formatDateObj(vals[i][3]);
    if (rowStaffId === staffId && rowDateStr !== dateStr) {
      var d = new Date(rowDateStr);
      if (getWeekNumber(d) === targetWeek && d.getFullYear() === targetYear) {
        total += calculateShiftHours(vals[i][4], vals[i][5]);
      }
    }
  }
  return total;
}

// ----------------------------------------------------
// HOURS CALCULATOR & DASHBOARD
// ----------------------------------------------------
function getHoursDashboard() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var histSheet = ss.getSheetByName(SHEETS.HOURS_HISTORY);
    var staffSheet = ss.getSheetByName(SHEETS.STAFF);

    var histData = histSheet.getDataRange().getValues();
    var staffData = staffSheet.getDataRange().getValues();

    var staffHours = {};

    // Prep empty structure for all staff
    for (var i = 1; i < staffData.length; i++) {
      var sId = staffData[i][0];
      var sName = staffData[i][1];
      staffHours[sId] = {
        staffId: sId,
        staffName: sName,
        weeklyHours: 0,
        monthlyHours: 0,
        yearlyHours: 0,
        overtimeHours: 0,
        totalHours: 0,
        status: "Normal", // "Normal", "Near Limit", "Overtime"
        department: staffData[i][6],
        location: staffData[i][7]
      };
    }

    var now = new Date();
    var currentWeek = getWeekNumber(now);
    var currentMonth = now.getMonth() + 1;
    var currentYear = now.getFullYear();

    // Aggregate values from HoursHistory
    for (var j = 1; j < histData.length; j++) {
      var hStaffId = histData[j][1];
      var hDateStr = formatDateObj(histData[j][3]);
      var hWeek = Number(histData[j][4]);
      var hMonth = Number(histData[j][5]);
      var hYear = Number(histData[j][6]);
      var hWorked = Number(histData[j][10]);
      var hReg = Number(histData[j][11]);
      var hOt = Number(histData[j][12]);

      if (staffHours[hStaffId]) {
        var record = staffHours[hStaffId];
        record.totalHours += hWorked;
        record.overtimeHours += hOt;

        if (hYear === currentYear) {
          record.yearlyHours += hWorked;
          if (hMonth === currentMonth) {
            record.monthlyHours += hWorked;
          }
          if (hWeek === currentWeek) {
            record.weeklyHours += hWorked;
          }
        }
      }
    }

    // Set Overtime Status and Color metrics
    var staffList = [];
    for (var sKey in staffHours) {
      var item = staffHours[sKey];
      if (item.weeklyHours > 40) {
        item.status = "Overtime";
      } else if (item.weeklyHours >= 36) {
        item.status = "Near Limit";
      } else {
        item.status = "Normal";
      }
      staffList.push(item);
    }

    return {
      success: true,
      dashboard: staffList,
      history: getSheetDataJson(ss, SHEETS.HOURS_HISTORY)
    };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

// ----------------------------------------------------
// PROFILE & STAFF MANAGEMENT
// ----------------------------------------------------
function saveStaffProfile(staffData) {
  var lock = LockService.getScriptLock();
  try { lock.waitLock(5000); } catch(e) { return { success: false, error: "Database busy." }; }

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var staffSheet = ss.getSheetByName(SHEETS.STAFF);
    var rawVals = staffSheet.getDataRange().getValues();

    var sId = staffData.staffId;
    var rowIdx = -1;

    // Check if staff member exists
    for (var i = 1; i < rawVals.length; i++) {
      if (rawVals[i][0] === sId) {
        rowIdx = i + 1;
        break;
      }
    }

    var rowData = [
      sId,
      staffData.fullName,
      staffData.email,
      staffData.officePhone,
      staffData.personalPhone,
      staffData.jobTitle,
      staffData.department,
      staffData.officeLocation,
      staffData.employmentStatus || "Active",
      staffData.shiftStartPref || "",
      staffData.shiftEndPref || "",
      rowIdx === -1 ? new Date().toISOString() : rawVals[rowIdx - 1][11]
    ];

    if (rowIdx === -1) {
      staffSheet.appendRow(rowData);
    } else {
      var rng = staffSheet.getRange(rowIdx, 1, 1, rowData.length);
      rng.setValues([rowData]);
    }

    // Update Skills (Delete & Re-add)
    var skillsSheet = ss.getSheetByName(SHEETS.SKILLS);
    var skVals = skillsSheet.getDataRange().getValues();
    for (var j = skVals.length - 1; j >= 1; j--) {
      if (skVals[j][0] === sId) {
        skillsSheet.deleteRow(j + 1);
      }
    }
    if (staffData.skills && staffData.skills.length > 0) {
      staffData.skills.forEach(function(skill) {
        skillsSheet.appendRow([sId, skill.trim()]);
      });
    }

    // Update Responsibilities (Delete & Re-add)
    var respSheet = ss.getSheetByName(SHEETS.RESPONSIBILITIES);
    var respVals = respSheet.getDataRange().getValues();
    for (var k = respVals.length - 1; k >= 1; k--) {
      if (respVals[k][0] === sId) {
        respSheet.deleteRow(k + 1);
      }
    }
    if (staffData.responsibilities && staffData.responsibilities.length > 0) {
      staffData.responsibilities.forEach(function(resp) {
        respSheet.appendRow([sId, resp.trim()]);
      });
    }

    // Update Availability
    var avSheet = ss.getSheetByName(SHEETS.AVAILABILITY);
    var avVals = avSheet.getDataRange().getValues();
    for (var m = avVals.length - 1; m >= 1; m--) {
      if (avVals[m][0] === sId) {
        avSheet.deleteRow(m + 1);
      }
    }
    if (staffData.availability && staffData.availability.length > 0) {
      staffData.availability.forEach(function(av) {
        avSheet.appendRow([sId, av.dayOfWeek, av.status, av.startTime, av.endTime]);
      });
    }

    // Also verify if a User Login account is needed for this staff member
    verifyAndCreateUserAccount(ss, staffData);

    lock.releaseLock();
    return { success: true, message: "Staff profile saved successfully." };
  } catch (err) {
    lock.releaseLock();
    return { success: false, error: err.toString() };
  }
}

// Auto creates user logins for new staff members
function verifyAndCreateUserAccount(ss, staffData) {
  var userSheet = ss.getSheetByName(SHEETS.USERS);
  var uData = userSheet.getDataRange().getValues();
  
  // If portalUsername is not provided, fallback to the old automatic email-based username
  var username = staffData.portalUsername ? staffData.portalUsername.trim().toLowerCase() : staffData.email.split("@")[0].toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!username) return;

  var userRowIdx = -1;
  // Search if a user with this username exists
  for (var i = 1; i < uData.length; i++) {
    if (uData[i][0].toLowerCase() === username) {
      userRowIdx = i + 1;
      break;
    }
  }

  // Also check if a user with this email exists (under a different username)
  if (userRowIdx === -1) {
    for (var i = 1; i < uData.length; i++) {
      if (uData[i][4].toLowerCase() === staffData.email.toLowerCase()) {
        userRowIdx = i + 1;
        break;
      }
    }
  }

  var role = staffData.portalRole || "User";

  if (userRowIdx !== -1) {
    // Update existing user account
    // If a new password is provided, re-hash it and update it
    if (staffData.portalPassword && staffData.portalPassword.trim() !== "") {
      var salt = generateSalt();
      var hash = hashPassword(staffData.portalPassword, salt);
      userSheet.getRange(userRowIdx, 1).setValue(username); // Update username in case it changed
      userSheet.getRange(userRowIdx, 2).setValue(hash);
      userSheet.getRange(userRowIdx, 3).setValue(salt);
      userSheet.getRange(userRowIdx, 4).setValue(staffData.fullName);
      userSheet.getRange(userRowIdx, 5).setValue(staffData.email);
      userSheet.getRange(userRowIdx, 6).setValue(role);
      userSheet.getRange(userRowIdx, 7).setValue(""); // Clear temporary password
      userSheet.getRange(userRowIdx, 8).setValue("FALSE"); // Doesn't need reset anymore since set by admin
    } else {
      // Just update details (name, email, role)
      userSheet.getRange(userRowIdx, 1).setValue(username);
      userSheet.getRange(userRowIdx, 4).setValue(staffData.fullName);
      userSheet.getRange(userRowIdx, 5).setValue(staffData.email);
      userSheet.getRange(userRowIdx, 6).setValue(role);
    }
  } else {
    // Create new user account
    var salt = generateSalt();
    var passwordToHash = (staffData.portalPassword && staffData.portalPassword.trim() !== "") ? staffData.portalPassword : "MDStaff" + Math.floor(100 + Math.random()*900) + "!";
    var hash = hashPassword(passwordToHash, salt);
    var needsReset = (staffData.portalPassword && staffData.portalPassword.trim() !== "") ? "FALSE" : "TRUE";
    var tempVal = needsReset === "TRUE" ? passwordToHash : "";

    userSheet.appendRow([
      username,
      hash,
      salt,
      staffData.fullName,
      staffData.email,
      role,
      tempVal,
      needsReset,
      new Date().toISOString()
    ]);
  }
}

function deleteStaff(staffId) {
  var lock = LockService.getScriptLock();
  try { lock.waitLock(5000); } catch(e) { return { success: false, error: "Database busy." }; }

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    deleteRowsByKey(ss, SHEETS.STAFF, 0, staffId);
    deleteRowsByKey(ss, SHEETS.RESPONSIBILITIES, 0, staffId);
    deleteRowsByKey(ss, SHEETS.SKILLS, 0, staffId);
    deleteRowsByKey(ss, SHEETS.AVAILABILITY, 0, staffId);
    deleteRowsByKey(ss, SHEETS.SCHEDULE, 1, staffId); // Column B is StaffID
    deleteRowsByKey(ss, SHEETS.HOURS_HISTORY, 1, staffId); // Column B is StaffID

    lock.releaseLock();
    return { success: true, message: "Staff deleted successfully." };
  } catch (err) {
    lock.releaseLock();
    return { success: false, error: err.toString() };
  }
}

function deleteRowsByKey(ss, sheetName, colIdx, keyVal) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return;
  var vals = sheet.getDataRange().getValues();
  for (var i = vals.length - 1; i >= 1; i--) {
    if (vals[i][colIdx] === keyVal) {
      sheet.deleteRow(i + 1);
    }
  }
}

// ----------------------------------------------------
// DATES & MATH HELPERS
// ----------------------------------------------------

function calculateShiftHours(startStr, endStr) {
  if (!startStr || !endStr) return 0;
  
  // Format should be HH:mm (24 hour)
  var startParts = startStr.split(":");
  var endParts = endStr.split(":");
  
  var sMin = Number(startParts[0]) * 60 + Number(startParts[1]);
  var eMin = Number(endParts[0]) * 60 + Number(endParts[1]);

  if (eMin < sMin) {
    // Crosses midnight (night shift)
    eMin += 24 * 60;
  }
  
  return Number(((eMin - sMin) / 60).toFixed(2));
}

function getWeekNumber(d) {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay()||7));
  var yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
  var weekNo = Math.ceil(( ( (d - yearStart) / 86400000) + 1)/7);
  return weekNo;
}

function formatDateObj(val) {
  if (!val) return "";
  if (val instanceof Date) {
    var y = val.getFullYear();
    var m = val.getMonth() + 1;
    var d = val.getDate();
    return y + "-" + (m < 10 ? "0" + m : m) + "-" + (d < 10 ? "0" + d : d);
  }
  return val.toString().substring(0, 10);
}

// SHA-256 and Cryptography Helpers
function hashPassword(password, salt) {
  var rawHash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, password + salt, Utilities.Charset.UTF_8);
  var txt = "";
  for (var i = 0; i < rawHash.length; i++) {
    var v = rawHash[i];
    if (v < 0) v += 256;
    if (v < 16) txt += "0";
    txt += v.toString(16);
  }
  return txt;
}

function generateSalt() {
  var chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  var salt = "";
  for (var i = 0; i < 16; i++) {
    salt += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return salt;
}

function generateToken(username) {
  var chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  var token = username + "_";
  for (var i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}
