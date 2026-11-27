// ================== TUMMY BUDDY SETTINGS ==================
// 1) Paste the Firebase web app keys from Firebase console > Project settings > Your apps.
//    (These keys are meant to be public; your data is protected by firestore.rules.)
export const firebaseConfig = {
  apiKey: 'AIzaSyAwh7KUiTy-EQ71dRI3FEmT94abzKqDo_M',
  authDomain: 'tummy-buddy-91251.firebaseapp.com',
  projectId: 'tummy-buddy-91251',
  appId: '1:554882841029:web:b85f1627ee0a7754acf3ac'
};

export const CONFIG = {
  BRAND: 'Tummy Buddy',
  TAGLINE: 'Healthy school meals, delivered fresh',

  // 2) Your Google account email(s) that may open admin.html.
  //    Must ALSO be typed into firestore.rules.
  ADMIN_EMAILS: ['vaibhavs239@gmail.com'],

  // 3) Login options for parents.
  //    google: free on every Firebase plan.
  //    phone (OTP): needs the Firebase Blaze plan; first 10 SMS a day are free.
  LOGIN: { google: true, phone: false },

  // Parents can change a day until this many hours before midnight (2 = 10 PM the day before).
  CUTOFF_HOURS_BEFORE_MIDNIGHT: 2,

  // Starting values. After first login, change these in admin.html > Settings instead.
  DEFAULTS: {
    prices: { fruit: 50, lunch: 120, snack: 50 },
    upiId: 'yourname@bank',
    payeeName: 'Tummy Buddy',
    whatsapp: '91XXXXXXXXXX',
    areas: ['Indira Nagar', 'Aliganj', 'Jankipuram', 'Vikas Nagar'],
    // Refundable tiffin security (one time), refunded 7 days after the service is stopped.
    deposit: 500,
    // Pin codes we deliver to. Anyone entering another pin code goes on the waitlist.
    pincodes: ['226016', '226024', '226021', '226022'],
    // Loyalty rewards by continuous months with deliveries. type: 'badge' (e-badge) or 'goodie' (you hand over a treat).
    rewards: [
      { months: 1, type: 'badge', name: 'Buddy Starter' },
      { months: 3, type: 'badge', name: 'Healthy Hero' },
      { months: 4, type: 'goodie', name: 'Special treat box' },
      { months: 6, type: 'badge', name: 'Super Buddy' },
      { months: 7, type: 'goodie', name: 'Surprise goodie' },
      { months: 12, type: 'badge', name: 'Tummy Buddy Champion' }
    ],
    schools: [
      { name: 'Narayana School, Jankipuram', area: 'Jankipuram' },
      { name: 'City Montessori School, Jankipuram Campus', area: 'Jankipuram' },
      { name: 'City Montessori School, Aliganj II Campus', area: 'Aliganj' },
      { name: 'Lucknow Public College, Sahara States', area: 'Jankipuram' }
    ]
  }
};
