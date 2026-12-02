/* =========================================================
   Shakalista travel map: site settings
   Change these values without touching the map code.
   ========================================================= */
window.SKM_CONFIG = {
  // WhatsApp number in international format, digits only (no + or spaces)
  whatsappNumber: '201006089554',

  // Contact-page messages are emailed here (via FormSubmit).
  // The first message sends an activation link to this inbox: click it once.
  contactEmail: 'youseef.shakal00@gmail.com',

  booking: {
    // Page that receives the trip request as query parameters
    // (destinations, nights, name, email, phone, date, adults, children, message, lang)
    url: 'contact.html',
    // Optional: an API endpoint. When set, the form is sent as a JSON POST
    // and a confirmation is shown instead of opening the page above.
    endpoint: ''
  },

  // Default nights when a destination is added to a journey
  defaultNights: 2,
  maxNights: 14,

  // localStorage key for the visitor's saved journey
  storageKey: 'shakalista-journey'
};
