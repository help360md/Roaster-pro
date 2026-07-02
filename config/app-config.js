const AppConfig = {
  // Google Apps Script Web App Endpoint URL
  apiEndpoint: "https://script.google.com/macros/s/AKfycbioBYVT0qPbXU0DY0yZxxV_0xBvgxstjSZaUfiIH_vi24ANJJfHoA_XT2jWBy8Ozat/exec",

  // Enable local mock mode for development, local testing, and previewing without a live Google Sheet.
  // Set to false to connect directly to the Google Apps Script backend.
  useMockBackend: false,

  // Branding configuration
  branding: {
    clinicName: "Stetho MD",
    toolName: "RosterPro",
    poweredBy: "Help360 MD",
    supportPhone: "(321) 999-9553",
    logos: {
      help360: "assets/help360_logo.png",
      stetho: "assets/stetho_logo.jpg",
      rosterpro: "assets/rosterpro_logo.png"
    }
  }
};
