import heroDigitalCenterImg from '../assets/images/hero_digital_center_1794627176061.jpg';
import serviceAgricultureRecordsImg from '../assets/images/service_agriculture_records_1794627177081.jpg';
import serviceCitizenPortalImg from '../assets/images/service_citizen_portal_1794627177462.jpg';
import serviceXeroxPrintingImg from '../assets/images/service_xerox_printing_1794627176668.jpg';
import {ServiceCategory, ServiceItem} from '../types';

export const HERO_IMAGE_PATH = heroDigitalCenterImg;
export const XEROX_IMAGE_PATH = serviceXeroxPrintingImg;
export const CITIZEN_IMAGE_PATH = serviceCitizenPortalImg;
export const AGRICULTURE_IMAGE_PATH = serviceAgricultureRecordsImg;

export const LEGACY_SERVICE_CATEGORY_MAP: Record<string, string> = {
  'online-form-filling': 'online-forms',
  'income-certificate': 'certificate-services',
  'caste-certificate': 'certificate-services',
  'domicile-certificate': 'certificate-services',
  'govt-scheme-applications': 'government-services',
  'pan-card-services': 'government-services',
  'other-govt-services': 'government-services',
};

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'xerox-printing',
    number: '01',
    name: {
      mr: 'झेरॉक्स व प्रिंटिंग',
      en: 'Xerox & Printing',
    },
    shortDesc: {
      mr: 'स्पष्ट झेरॉक्स, कलर प्रिंटिंग, पासपोर्ट फोटो, स्कॅनिंग व लॅमिनेशन.',
      en: 'Crisp B&W Xerox, colour printing, photo prints, scanning, and lamination.',
    },
    image: serviceXeroxPrintingImg,
    imageAlt: {
      mr: 'झेरॉक्स आणि कलर प्रिंटिंग सेवा काउंटर',
      en: 'Modern Xerox and colour printing counter with laminated documents',
    },
    order: 1,
    active: true,
  },
  {
    id: 'online-forms',
    number: '02',
    name: {
      mr: 'ऑनलाइन फॉर्म',
      en: 'Online Forms',
    },
    shortDesc: {
      mr: 'शाळा-कॉलेज प्रवेश, शिष्यवृत्ती, परीक्षा व नोकरी भरतीचे ऑनलाइन अर्ज.',
      en: 'Online admissions, MahaDBT scholarships, exam forms, and recruitment submissions.',
    },
    image: serviceCitizenPortalImg,
    imageAlt: {
      mr: 'ऑनलाइन फॉर्म भरणे आणि दस्तऐवज अपलोड सहाय्य',
      en: 'Digital desk for online academic, scholarship, and recruitment forms',
    },
    order: 2,
    active: true,
  },
  {
    id: 'government-services',
    number: '03',
    name: {
      mr: 'शासकीय सेवा',
      en: 'Government Services',
    },
    shortDesc: {
      mr: 'पॅन कार्ड, मतदार ओळखपत्र, रेशन कार्ड व विविध शासकीय योजना अर्ज.',
      en: 'PAN card services, voter ID updates, ration card portal, and citizen schemes.',
    },
    image: serviceCitizenPortalImg,
    imageAlt: {
      mr: 'नागरिकांसाठी शासकीय पोर्टल आणि योजना अर्ज केंद्र',
      en: 'Citizen portal desk for PAN, voter, and government welfare services',
    },
    order: 3,
    active: true,
  },
  {
    id: 'aadhaar',
    number: '04',
    name: {
      mr: 'आधार संबंधित सेवा',
      en: 'Aadhaar Services',
    },
    shortDesc: {
      mr: 'ई-आधार प्रिंट, पीव्हीसी स्टेटस व अधिकृततेनुसार आधार अद्ययावत मार्गदर्शन.',
      en: 'e-Aadhaar print, status check, and updates strictly when officially authorized.',
    },
    image: serviceCitizenPortalImg,
    imageAlt: {
      mr: 'आधार संबंधित सेवा व दस्तऐवज पडताळणी केंद्र',
      en: 'Digital citizen service desk for basic Aadhaar assistance',
    },
    order: 4,
    active: true,
  },
  {
    id: 'agriculture',
    number: '05',
    name: {
      mr: 'कृषी सेवा',
      en: 'Agriculture Services',
    },
    shortDesc: {
      mr: 'महाडीबीटी, पीएम किसान, पीक विमा व शेतकरी योजनांचे ऑनलाइन अर्ज.',
      en: 'MahaDBT, PM-KISAN, Pik Vima crop insurance, and farmer welfare applications.',
    },
    image: serviceAgricultureRecordsImg,
    imageAlt: {
      mr: 'भोकरदन परिसरातील हिरवेगार शेती क्षेत्र',
      en: 'Lush farmland in Maharashtra representing farmer scheme and agricultural services',
    },
    order: 5,
    active: true,
  },
  {
    id: 'land-records',
    number: '06',
    name: {
      mr: 'जमीन नोंदी',
      en: 'Land Records',
    },
    shortDesc: {
      mr: 'डिजिटल स्वाक्षरीकृत ७/१२ उतारा, ८अ खाते उतारा व फेरफार नोंदी.',
      en: 'Digitally signed 7/12 extract, 8A Khata extract, and Ferfar land records.',
    },
    image: serviceAgricultureRecordsImg,
    imageAlt: {
      mr: '७/१२ आणि ८अ जमीन नोंदीसाठी शेत जमीन दृश्य',
      en: 'Agricultural fields symbolizing 7/12 and 8A land record services',
    },
    order: 6,
    active: true,
  },
  {
    id: 'certificate-services',
    number: '07',
    name: {
      mr: 'प्रमाणपत्र सेवा',
      en: 'Certificate Services',
    },
    shortDesc: {
      mr: 'उत्पन्न, जात, रहिवासी (Domicile) व नॉन-क्रिमिलेअर दाखल्याचे ऑनलाइन अर्ज.',
      en: 'Income, Caste, Age & Domicile, and related official certificate submissions.',
    },
    image: serviceCitizenPortalImg,
    imageAlt: {
      mr: 'शासकीय दाखले आणि प्रमाणपत्र ऑनलाइन अर्ज सेवा',
      en: 'Official certificate online submission and checklist guidance desk',
    },
    order: 7,
    active: true,
  },
  {
    id: 'other-services',
    number: '08',
    name: {
      mr: 'इतर सेवा',
      en: 'Other Services',
    },
    shortDesc: {
      mr: 'मराठी-इंग्रजी टायपिंग, बायोडाटा (Resume), तिकीट व ऑनलाइन सहाय्य.',
      en: 'Marathi/English typing, resume preparation, digital tickets, and custom desk help.',
    },
    image: serviceXeroxPrintingImg,
    imageAlt: {
      mr: 'मराठी-इंग्रजी टायपिंग व इतर डिजिटल ग्राहक सेवा',
      en: 'Typing, document formatting, and general digital support desk',
    },
    order: 8,
    active: true,
  },
];

export const SERVICES: ServiceItem[] = [
  // 01. Xerox & Printing
  {
    id: 'bw-xerox',
    slug: 'black-and-white-xerox',
    categoryId: 'xerox-printing',
    featured: true,
    name: {
      mr: 'ब्लॅक अँड व्हाईट झेरॉक्स',
      en: 'Black & White Xerox',
    },
    summary: {
      mr: 'शालेय, न्यायालयीन, बँक व शासकीय कागदपत्रांच्या जलद आणि स्पष्ट प्रती.',
      en: 'Fast, crisp monochrome photocopying for school, bank, court, and official records.',
    },
    details: {
      mr: 'सिंगल-साइड आणि दोन्ही बाजूंच्या (Duplex) झेरॉक्स प्रती स्वच्छ व वाचनीय गुणवत्तेत त्वरित मिळतात. आधार कार्ड, सातबारा, रेशन कार्ड व मोठ्या फॉर्म संचांच्या झेरॉक्सची सोय उपलब्ध आहे.',
      en: 'Clean single-sided and double-sided photocopying with sharp text clarity for identity cards, academic sets, bank forms, and multi-page official dossiers.',
    },
    processingInstructions: {
      mr: 'मूळ कागदपत्रे आणल्यास काही मिनिटांत त्वरित प्रती काढून दिल्या जातात.',
      en: 'Completed immediately at the counter within minutes when originals are brought.',
    },
    documentsRequired: [
      {mr: 'मूळ कागदपत्रे किंवा स्पष्ट प्रत', en: 'Original document or clean copy to photocopy'},
    ],
    keywords: ['xerox', 'photocopy', 'black and white', 'झेरॉक्स', 'प्रत', 'कॉपी'],
  },
  {
    id: 'colour-xerox',
    slug: 'colour-xerox',
    categoryId: 'xerox-printing',
    featured: true,
    name: {
      mr: 'कलर झेरॉक्स',
      en: 'Colour Xerox',
    },
    summary: {
      mr: 'प्रमाणपत्रे, ओळखपत्रे, नकाशे आणि रंगीत कागदपत्रांची अचूक कलर प्रत.',
      en: 'Vibrant colour photocopying for certificates, maps, brochures, and identity cards.',
    },
    details: {
      mr: 'रंगीत प्रमाणपत्रे, जमीन नकाशे, फोटोग्राफ-युक्त अर्ज आणि प्रोजेक्ट दस्तऐवजांसाठी उच्च दर्जाची कलर झेरॉक्स सेवा.',
      en: 'High-clarity colour reproduction for official certificates, village maps, project sheets, and photo-bearing documents.',
    },
    processingInstructions: {
      mr: 'काउंटरवर त्वरित कलर प्रिंट व तपासणी करून दिली जाते.',
      en: 'Instant high-resolution colour copy prepared on request at the desk.',
    },
    documentsRequired: [
      {mr: 'मूळ रंगीत कागदपत्र', en: 'Original colour document'},
    ],
    keywords: ['colour', 'color', 'xerox', 'कलर', 'रंगीत', 'झेरॉक्स'],
  },
  {
    id: 'document-printing',
    slug: 'document-printing',
    categoryId: 'xerox-printing',
    name: {
      mr: 'दस्तऐवज प्रिंटिंग',
      en: 'Document Printing',
    },
    summary: {
      mr: 'PDF, Word, ईमेल किंवा WhatsApp वरून पाठवलेल्या फाइल्सची त्वरित प्रिंट.',
      en: 'Direct printouts from PDF, Word, email, or files shared via phone and WhatsApp.',
    },
    details: {
      mr: 'मोबाईल, पेन ड्राइव्ह किंवा ईमेलद्वारे आणलेल्या कोणत्याही पीडीएफ, रिझ्युमे, अर्ज किंवा पावतीची ब्लॅक-व्हाईट व कलर प्रिंटिंग सेवा.',
      en: 'Quick black-and-white and colour printing from USB drives, PDFs, resumes, hall tickets, receipts, and forms sent digitally.',
    },
    processingInstructions: {
      mr: 'फाइल WhatsApp किंवा पेन ड्राइव्हवर दिल्यानंतर त्वरित प्रिंट मिळते.',
      en: 'Share your PDF/document via WhatsApp or USB drive for immediate printout.',
    },
    documentsRequired: [
      {mr: 'PDF / Word फाइल किंवा WhatsApp वर पाठवलेले दस्तऐवज', en: 'PDF/Word file via USB, email, or WhatsApp'},
    ],
    keywords: ['print', 'pdf', 'document', 'printing', 'प्रिंट', 'दस्तऐवज'],
  },
  {
    id: 'photo-printing',
    slug: 'photo-printing',
    categoryId: 'xerox-printing',
    name: {
      mr: 'फोटो प्रिंटिंग',
      en: 'Photo Printing',
    },
    summary: {
      mr: 'पासपोर्ट साइज फोटो आणि इतर आवश्यक आकारातील ग्लॉसी फोटो प्रिंट.',
      en: 'Passport-size photos and standard glossy photo prints for forms and IDs.',
    },
    details: {
      mr: 'शासकीय अर्ज, शाळा-कॉलेज प्रवेश, पॅन कार्ड व नोकरीच्या फॉर्मसाठी आवश्यक पासपोर्ट साइज व स्टँडर्ड आकाराचे फोटो प्रिंट करून मिळतात.',
      en: 'Crisp passport-size photographs and glossy prints formatted for exams, PAN card applications, bank KYC, and school admissions.',
    },
    processingInstructions: {
      mr: 'मोबाईलमधील फोटो किंवा दुकानात काढलेला फोटो १०-१५ मिनिटांत प्रिंट मिळतो.',
      en: 'Ready in 10–15 minutes from your digital photo or captured at the shop.',
    },
    documentsRequired: [
      {mr: 'मोबाईलमधील फोटो किंवा थेट दुकानातील छायाचित्र', en: 'Digital photo file or existing photo print'},
    ],
    keywords: ['photo', 'passport', 'glossy', 'फोटो', 'पासपोर्ट'],
  },
  {
    id: 'scanning',
    slug: 'document-scanning',
    categoryId: 'xerox-printing',
    name: {
      mr: 'स्कॅनिंग',
      en: 'Scanning',
    },
    summary: {
      mr: 'कागदपत्रे व फोटोचे PDF किंवा JPG स्वरूपात उच्च-गुणवत्ता डिजिटल स्कॅनिंग.',
      en: 'High-resolution PDF and JPG scanning for online portals and digital archiving.',
    },
    details: {
      mr: 'ऑनलाइन फॉर्म अपलोड करण्यासाठी आवश्यक KB साइजप्रमाणे कागदपत्रे, स्वाक्षरी आणि फोटो स्कॅन करून PDF किंवा JPG स्वरूपात दिले जातात.',
      en: 'Clean document and signature scanning resized to portal-required KB limits in PDF or JPG format.',
    },
    processingInstructions: {
      mr: 'पोर्टलच्या आकारमानानुसार (KB साइज) स्कॅन करून WhatsApp किंवा ईमेलवर पाठवले जाते.',
      en: 'Scanned, cropped, and resized to required KB size and sent via WhatsApp/USB.',
    },
    documentsRequired: [
      {mr: 'स्कॅन करावयाची मूळ कागदपत्रे', en: 'Original documents to be scanned'},
    ],
    keywords: ['scan', 'scanning', 'pdf', 'jpg', 'स्कॅन', 'पीडीएफ'],
  },
  {
    id: 'lamination',
    slug: 'lamination',
    categoryId: 'xerox-printing',
    name: {
      mr: 'लॅमिनेशन',
      en: 'Lamination',
    },
    summary: {
      mr: 'प्रमाणपत्रे, ओळखपत्रे व सातबारा सुरक्षित ठेवण्यासाठी टिकाऊ लॅमिनेशन.',
      en: 'Protective waterproof lamination for certificates, ID cards, and key records.',
    },
    details: {
      mr: 'आधार कार्ड साइज, A4 आणि लीगल (Legal) आकाराच्या महत्त्वाच्या कागदपत्रांना पाणी, धूळ व फाटण्यापासून वाचवण्यासाठी दर्जेदार लॅमिनेशन.',
      en: 'Durable hot lamination in ID card, A4, and Legal sizes to shield certificates and vital records from moisture and wear.',
    },
    processingInstructions: {
      mr: 'कागदपत्र तपासल्यानंतर ५ मिनिटांत लॅमिनेशन पूर्ण करून दिले जाते.',
      en: 'Completed within 5 minutes at the counter after verifying the card/sheet.',
    },
    documentsRequired: [
      {mr: 'लॅमिनेशन करावयाचे मूळ कागदपत्र', en: 'Document or card for lamination'},
    ],
    keywords: ['lamination', 'pouch', 'card', 'लॅमिनेशन'],
  },

  // 02. Online Forms
  {
    id: 'online-form-filling',
    slug: 'online-form-filling',
    categoryId: 'online-forms',
    featured: true,
    name: {
      mr: 'ऑनलाइन फॉर्म भरणे',
      en: 'Online Form Filling',
    },
    summary: {
      mr: 'शाळा-कॉलेज प्रवेश, शिष्यवृत्ती, भरती व इतर सर्व ऑनलाइन फॉर्म भरण्याची सेवा.',
      en: 'Accurate online form submission for admissions, scholarships, recruitment, and citizen portals.',
    },
    details: {
      mr: 'विद्यार्थी शिष्यवृत्ती, परीक्षा अर्ज, भरती फॉर्म व विविध शासकीय आणि शैक्षणिक पोर्टलवरील ऑनलाइन फॉर्म कागदपत्रांच्या अचूक तपासणीसह भरले जातात.',
      en: 'End-to-end assistance with form entry, document scanning/upload, and acknowledgement printouts for academic, recruitment, and public service portals.',
    },
    processingInstructions: {
      mr: 'प्रत्येक पानाची समोर बसून तपासणी केल्यानंतरच अर्ज सबमिट केला जातो आणि पावती दिली जाते.',
      en: 'Every field is reviewed with you before final portal submission and receipt printout.',
    },
    documentsRequired: [
      {mr: 'आधार कार्ड व पासपोर्ट फोटो', en: 'Aadhaar card & passport photograph'},
      {mr: 'संबंधित शैक्षणिक किंवा पात्रता प्रमाणपत्रे', en: 'Relevant mark sheets or eligibility documents'},
      {mr: 'सक्रिय मोबाईल नंबर (OTP साठी)', en: 'Active mobile number for OTP verification'},
    ],
    keywords: ['form', 'online', 'scholarship', 'admission', 'फॉर्म', 'ऑनलाइन', 'शिष्यवृत्ती'],
  },
  {
    id: 'scholarship-admission-forms',
    slug: 'scholarship-and-admission-forms',
    categoryId: 'online-forms',
    name: {
      mr: 'शिष्यवृत्ती व प्रवेश फॉर्म (MahaDBT / कॉलेज)',
      en: 'Scholarship & College Admission Forms',
    },
    summary: {
      mr: 'महाडीबीटी शिष्यवृत्ती, दहावी-बारावी व महाविद्यालयीन प्रवेश अर्ज सहाय्य.',
      en: 'MahaDBT student scholarships, 10th/12th exam forms, and college admission portals.',
    },
    details: {
      mr: 'विद्यार्थ्यांचे महाडीबीटी शिष्यवृत्ती नूतनीकरण, नवीन नोंदणी, बँक आधार सीडिंग तपासणी तसेच शालेय व महाविद्यालयीन प्रवेश अर्ज अचूक भरले जातात.',
      en: 'Guided submission for student scholarships, academic registration, mark sheet uploads, and portal printouts.',
    },
    processingInstructions: {
      mr: 'लॉगिन व OTP पडताळणीसाठी विद्यार्थी किंवा पालकांनी सक्रिय मोबाईल नंबर सोबत आणावा.',
      en: 'Bring your registered mobile phone for OTP login and portal confirmation.',
    },
    documentsRequired: [
      {mr: 'आधार कार्ड व बँक पासबुक', en: 'Aadhaar card & Bank passbook'},
      {mr: 'मागील वर्षाची गुणपत्रिका व बोनाफाईड / टीसी', en: 'Previous marksheet & Bonafide / LC'},
      {mr: 'उत्पन्न व जात प्रमाणपत्र (लागू असल्यास)', en: 'Income & Caste certificate (if applicable)'},
    ],
    keywords: ['mahadbt', 'scholarship', 'college', 'admission', 'शिष्यवृत्ती', 'प्रवेश'],
  },

  // 03. Government Services
  {
    id: 'govt-scheme-applications',
    slug: 'government-scheme-applications',
    categoryId: 'government-services',
    name: {
      mr: 'शासकीय योजना अर्ज',
      en: 'Government Scheme Applications',
    },
    summary: {
      mr: 'विविध राज्य व केंद्र शासनाच्या लोककल्याणकारी योजनांचे ऑनलाइन अर्ज.',
      en: 'Application support for eligible state and central public welfare schemes.',
    },
    details: {
      mr: 'पात्र नागरिकांसाठी विविध शासकीय कल्याणकारी योजनांचे ऑनलाइन अर्ज भरणे, कागदपत्रे अपलोड करणे आणि अर्जाची पावती व स्थिती तपासणे.',
      en: 'Guided online submission, document formatting, and status checking for eligible public welfare portals and citizen schemes.',
    },
    processingInstructions: {
      mr: 'योजनेच्या अटी व पात्रता तपासल्यानंतर अधिकृत सरकारी पोर्टलवरूनच अर्ज भरला जातो.',
      en: 'Eligibility and checklist are verified first before filing via the official scheme portal.',
    },
    documentsRequired: [
      {mr: 'आधार कार्ड व रेशन कार्ड', en: 'Aadhaar card & Ration card'},
      {mr: 'बँक पासबुक प्रत', en: 'Bank passbook copy'},
      {mr: 'योजनेनुसार आवश्यक दाखले', en: 'Scheme-specific supporting certificates'},
    ],
    keywords: ['scheme', 'yojana', 'government', 'योजना', 'शासकीय', 'अर्ज'],
  },
  {
    id: 'pan-card-services',
    slug: 'pan-card-services',
    categoryId: 'government-services',
    featured: true,
    name: {
      mr: 'पॅन कार्ड सेवा',
      en: 'PAN Card Services',
    },
    summary: {
      mr: 'नवीन पॅन कार्ड अर्ज, दुरुस्ती आणि ई-पॅन डाउनलोड सहाय्य.',
      en: 'New PAN card application, correction assistance, and e-PAN reprint support.',
    },
    details: {
      mr: 'नवीन पॅन कार्डसाठी ऑनलाइन अर्ज, नाव/जन्मतारीख दुरुस्ती अर्ज आणि हरवलेल्या पॅन कार्डची ई-प्रत मिळवण्यासाठी संपूर्ण मार्गदर्शन.',
      en: 'Structured online assistance for new PAN applications, demographic corrections, and downloading/printing e-PAN copies.',
    },
    processingInstructions: {
      mr: 'नवीन अर्ज किंवा दुरुस्तीसाठी आधार व पॅन तपशील सारखे असणे आवश्यक आहे. पोचपावती त्वरित मिळते.',
      en: 'Details must match Aadhaar records; acknowledgement slip is printed immediately.',
    },
    documentsRequired: [
      {mr: 'आधार कार्ड', en: 'Aadhaar card'},
      {mr: 'दोन पासपोर्ट साइज फोटो', en: 'Two passport-size photographs'},
      {mr: 'सक्रिय मोबाईल नंबर', en: 'Active mobile number'},
    ],
    keywords: ['pan', 'pan card', 'epn', 'पॅन', 'पॅन कार्ड'],
  },
  {
    id: 'other-govt-services',
    slug: 'other-online-government-services',
    categoryId: 'government-services',
    name: {
      mr: 'मतदार व रेशन कार्ड पोर्टल सेवा',
      en: 'Voter ID & Ration Card Portal Services',
    },
    summary: {
      mr: 'मतदार ओळखपत्र, रेशन कार्ड व इतर नागरिक पोर्टल संबंधित ऑनलाइन कामे.',
      en: 'Voter ID updates, ration card portal assistance, and general citizen e-services.',
    },
    details: {
      mr: 'नागरिकांसाठी विविध शासकीय वेब पोर्टलवरील नोंदणी, दुरुस्ती, अर्जाची स्थिती तपासणे आणि डिजिटल पावत्यांची प्रिंट काढून देणे.',
      en: 'General assistance across citizen e-governance portals, application tracking, grievance filing, and digital acknowledgement printouts.',
    },
    processingInstructions: {
      mr: 'सर्व दुरुस्त्या व अर्ज संबंधित शासकीय विभागाच्या पडताळणी प्रक्रियेनुसार पूर्ण होतात.',
      en: 'Submissions go through the respective government department verification workflow.',
    },
    documentsRequired: [
      {mr: 'ओळखपत्र व संबंधित अर्जाची कागदपत्रे', en: 'Photo ID and service-specific supporting documents'},
    ],
    keywords: ['voter', 'ration', 'portal', 'citizen', 'शासकीय', 'मतदार', 'रेशन'],
  },

  // 04. Aadhaar Services
  {
    id: 'basic-aadhaar-services',
    slug: 'basic-aadhaar-services',
    categoryId: 'aadhaar',
    name: {
      mr: 'उपलब्ध मूलभूत आधार सेवा',
      en: 'Available Basic Aadhaar Services',
    },
    summary: {
      mr: 'ई-आधार डाउनलोड सहाय्य, स्थिती तपासणी आणि आधार लॅमिनेटेड प्रत.',
      en: 'e-Aadhaar download assistance, update status tracking, and clean laminated prints.',
    },
    details: {
      mr: 'मोबाईल OTP च्या मदतीने ई-आधार डाउनलोड करणे, पीव्हीसी कार्ड ऑर्डर स्टेटस तपासणे आणि आधार कार्डची स्पष्ट कलर प्रिंट व लॅमिनेशन करून मिळते.',
      en: 'Assistance with OTP-based e-Aadhaar download, PVC order/update status checks, and crisp laminated Aadhaar printouts.',
    },
    processingInstructions: {
      mr: 'आधारशी लिंक असलेला मोबाईल नंबर सोबत असल्यास ५-१० मिनिटांत ई-आधार प्रिंट मिळते.',
      en: 'Requires OTP on your Aadhaar-linked mobile number; completed within 5–10 minutes.',
    },
    documentsRequired: [
      {mr: 'आधार क्रमांक किंवा पावती क्रमांक (EID)', en: 'Aadhaar number or Enrolment ID slip'},
      {mr: 'आधारशी संलग्न मोबाईल नंबर (OTP साठी)', en: 'Aadhaar-linked mobile number for OTP'},
    ],
    keywords: ['aadhaar', 'e-aadhaar', 'print', 'pvc', 'आधार', 'प्रिंट'],
  },
  {
    id: 'aadhaar-mobile-update',
    slug: 'aadhaar-mobile-number-update',
    categoryId: 'aadhaar',
    requiresOfficialAuthorization: true,
    name: {
      mr: 'आधार मोबाईल नंबर अपडेट',
      en: 'Aadhaar Mobile Number Update',
    },
    summary: {
      mr: 'केवळ अधिकृत आधार केंद्र परवानगी असल्यासच उपलब्ध सेवा.',
      en: 'Available strictly only when officially authorized by UIDAI/CSC.',
    },
    details: {
      mr: 'आधार मोबाईल नंबर अपडेट ही बायोमेट्रिक पडताळणीवर आधारित अधिकृत प्रक्रिया आहे. केंद्राकडे अधिकृत परवानगी सक्रिय असल्यासच ही सेवा प्रत्यक्ष केंद्रावर दिली जाते; अन्यथा जवळच्या अधिकृत आधार सेवा केंद्राची माहिती दिली जाते.',
      en: 'Updating a mobile number in Aadhaar requires official biometric authorization. This service is offered only when our center holds active official authorization; otherwise we guide citizens to the nearest authorized Aadhaar Seva Kendra.',
    },
    authorizationNote: {
      mr: 'टीप: ही सेवा केवळ अधिकृत परवानगी (Official Authorization) सत्यापित असल्यासच उपलब्ध राहील.',
      en: 'Notice: Offered strictly only if officially authorized and verified.',
    },
    documentsRequired: [
      {mr: 'मूळ आधार कार्ड व सक्रिय मोबाईल नंबर', en: 'Original Aadhaar card & active mobile number'},
    ],
    keywords: ['aadhaar', 'mobile', 'update', 'आधार', 'मोबाईल', 'अपडेट'],
  },
  {
    id: 'aadhaar-address-update',
    slug: 'aadhaar-address-update',
    categoryId: 'aadhaar',
    requiresOfficialAuthorization: true,
    name: {
      mr: 'आधार पत्ता अपडेट (Address Update)',
      en: 'Aadhaar Address Update',
    },
    summary: {
      mr: 'केवळ अधिकृत परवानगी किंवा वैध दस्तऐवज-आधारित ऑनलाइन मार्गदर्शनानुसार उपलब्ध.',
      en: 'Available strictly if officially authorized or via verified document-based portal guidance.',
    },
    details: {
      mr: 'पत्ता अद्ययावत करण्यासाठी अधिकृत परवानगी असल्यासच केंद्रावरून थेट बदल केला जातो, किंवा आधारशी मोबाईल लिंक असल्यास अधिकृत UIDAI पोर्टलद्वारे नागरिकांसाठी फॉर्म सहाय्य उपलब्ध केले जाते.',
      en: 'Address updates are processed directly only if officially authorized, or assisted transparently through official citizen self-service workflows when OTP-linked.',
    },
    authorizationNote: {
      mr: 'टीप: आम्ही कोणतीही आधार सेवा अधिकृत असल्याचा खोटा दावा करत नाही; सक्रिय परवानगीनुसारच सेवा दिली जाते.',
      en: 'Notice: We never claim official authorization unless verified active.',
    },
    documentsRequired: [
      {mr: 'मूळ आधार कार्ड', en: 'Original Aadhaar card'},
      {mr: 'वैध पत्ता पुरावा (रेशन कार्ड / वीज बिल / पासबुक)', en: 'Valid Address Proof (Ration card / Electricity bill / Passbook)'},
    ],
    keywords: ['aadhaar', 'address', 'update', 'पत्ता', 'आधार'],
  },

  // 05. Agriculture Services
  {
    id: 'agricultural-online-services',
    slug: 'agricultural-online-services',
    categoryId: 'agriculture',
    featured: true,
    name: {
      mr: 'कृषी ऑनलाइन सेवा (MahaDBT)',
      en: 'Agricultural Online Services (MahaDBT)',
    },
    summary: {
      mr: 'शेतकऱ्यांसाठी महाडीबीटी (MahaDBT) व कृषी पोर्टलवरील सर्व ऑनलाइन कामे.',
      en: 'MahaDBT farm mechanization, irrigation, and agricultural portal submissions.',
    },
    details: {
      mr: 'शेतकरी बंधूंसाठी कृषी यांत्रिकीकरण, ठिबक/तुषार सिंचन, शेततळे व बियाणे-खत योजनांच्या महाडीबीटी पोर्टलवरील ऑनलाइन नोंदणी व अर्ज प्रक्रिया.',
      en: 'Dedicated online registration, scheme selection, and document uploads on agricultural portals such as MahaDBT for irrigation and farm equipment.',
    },
    processingInstructions: {
      mr: 'शेतकऱ्यांचे आधार OTP द्वारे लॉगिन करून सर्व घटकांची अचूक निवड केली जाते.',
      en: 'Logged in securely via farmer OTP to verify 7/12 details and submit selected schemes.',
    },
    documentsRequired: [
      {mr: 'आधार कार्ड व ७/१२, ८अ उतारा', en: 'Aadhaar card with 7/12 and 8A extracts'},
      {mr: 'बँक पासबुक प्रत', en: 'Bank account passbook'},
    ],
    keywords: ['mahadbt', 'agriculture', 'krishi', 'farmer', 'कृषी', 'शेतकरी', 'महाडीबीटी'],
  },
  {
    id: 'farmer-scheme-applications',
    slug: 'farmer-scheme-applications',
    categoryId: 'agriculture',
    featured: true,
    name: {
      mr: 'शेतकरी योजना अर्ज (PM-KISAN / पीक विमा)',
      en: 'Farmer Scheme Applications (PM-KISAN / Pik Vima)',
    },
    summary: {
      mr: 'पीएम किसान, नमो शेतकरी, पीक विमा व शेतकरी अनुदान योजनांचे अर्ज.',
      en: 'PM-KISAN, e-KYC status checks, crop insurance (Pik Vima), and subsidy applications.',
    },
    details: {
      mr: 'पंतप्रधान किसान सन्मान निधी (PM-KISAN) e-KYC स्थिती तपासणी, पीक विमा ऑनलाइन नोंदणी, नुकसान भरपाई अर्ज आणि शेतकरी ओळखपत्र सहाय्य.',
      en: 'Assistance with PM-KISAN registration/status checks, seasonal Crop Insurance (Pik Vima) forms, and state farmer subsidy portals.',
    },
    processingInstructions: {
      mr: 'हप्त्यांची स्थिती, बँक आधार लिंकिंग आणि पीक विमा पावती त्वरित प्रिंट करून दिली जाते.',
      en: 'Beneficiary status check and official acknowledgement slip printed immediately.',
    },
    documentsRequired: [
      {mr: 'आधार कार्ड व बँक पासबुक', en: 'Aadhaar card & bank passbook'},
      {mr: 'ताजा ७/१२ व ८अ उतारा, पीक पेरा', en: 'Recent 7/12, 8A extract, and crop sowing details'},
    ],
    keywords: ['pm kisan', 'pik vima', 'farmer', 'scheme', 'पीक विमा', 'पीएम किसान', 'शेतकरी'],
  },
  {
    id: 'agriculture-related-forms',
    slug: 'agriculture-related-online-forms',
    categoryId: 'agriculture',
    name: {
      mr: 'शेती संबंधित ऑनलाइन फॉर्म',
      en: 'Agriculture-Related Online Forms',
    },
    summary: {
      mr: 'कृषी पंप वीज जोडणी, माती परीक्षण, फळबाग लागवड व ई-पीक पाहणी मार्गदर्शन.',
      en: 'Agricultural power connection forms, soil health, horticulture, and e-Pik Pahani guidance.',
    },
    details: {
      mr: 'शेतकऱ्यांच्या शेतीविषयक सर्व ऑनलाइन अर्जांची अचूक माहिती भरून देणे, कागदपत्रे अपलोड करणे आणि पावती प्रिंट करून देणे.',
      en: 'Form entry, scanning, and acknowledgement printing for agricultural utility, horticulture, and crop-survey support portals.',
    },
    documentsRequired: [
      {mr: '७/१२ उतारा व आधार कार्ड', en: '7/12 extract & Aadhaar card'},
    ],
    keywords: ['farm', 'crop', 'horticulture', 'irrigation', 'शेती', 'फॉर्म'],
  },
  {
    id: 'other-farmer-services',
    slug: 'other-farmer-services',
    categoryId: 'agriculture',
    name: {
      mr: 'फार्मर आयडी व इतर शेतकरी सेवा',
      en: 'Farmer ID & Other Farmer Services',
    },
    summary: {
      mr: 'फार्मर आयडी (Farmer ID), पीक कर्ज कागदपत्रे संच व शेतकरी पोर्टल सहाय्य.',
      en: 'Farmer ID registration support, crop loan document sets, and portal printouts.',
    },
    details: {
      mr: 'बँक पीक कर्जासाठी लागणारा संपूर्ण कागदपत्र संच तयार करणे, झेरॉक्स व स्कॅनिंग तसेच शेतकरी संबंधित इतर ऑनलाइन सेवा.',
      en: 'Complete document set preparation for crop loans, farmer registry portals, and status printouts.',
    },
    documentsRequired: [
      {mr: 'शेतजमीन कागदपत्रे व ओळखपत्र', en: 'Land documents & photo ID'},
    ],
    keywords: ['farmer id', 'loan', 'agricutural', 'शेतकरी', 'कर्ज'],
  },

  // 06. Land Records
  {
    id: '7-12-extract',
    slug: '7-12-extract',
    categoryId: 'land-records',
    featured: true,
    name: {
      mr: '७/१२ उतारा (Satbara Extract)',
      en: '7/12 Extract (Satbara)',
    },
    summary: {
      mr: 'भोकरदन व जालना जिल्ह्यातील डिजिटल स्वाक्षरीकृत ७/१२ उताऱ्याची प्रिंट.',
      en: 'Online Mahabhulekh & digitally signed 7/12 land extract retrieval and printing.',
    },
    details: {
      mr: 'बँक कर्ज, शेतकरी योजना, कोर्ट कामकाज किंवा खरेदी-विक्रीसाठी लागणारा ऑनलाइन ७/१२ व डिजिटल स्वाक्षरीकृत (Digitally Signed) ७/१२ उतारा काढून दिला जातो.',
      en: 'Quick online retrieval and crisp printing of informational and digitally signed 7/12 (Satbara) land extracts using Gat / Survey number.',
    },
    processingInstructions: {
      mr: 'गट क्रमांक आणि गाव सांगितल्यास काही मिनिटांत प्रिंट तयार होते.',
      en: 'Retrieved and printed within minutes using your Gat/Survey number and village.',
    },
    documentsRequired: [
      {mr: 'गट क्रमांक / सर्व्हे क्रमांक आणि गावाचे नाव', en: 'Gat / Survey number and village name'},
    ],
    keywords: ['7/12', 'satbara', 'mahabhulekh', 'land', '७/१२', 'सातबारा', 'उतारा'],
  },
  {
    id: '8a-extract',
    slug: '8a-extract',
    categoryId: 'land-records',
    featured: true,
    name: {
      mr: '८अ उतारा (8A Extract)',
      en: '8A Extract',
    },
    summary: {
      mr: 'खातेदाराच्या एकूण जमिनीचा ८अ (खाते) उतारा त्वरित काढून मिळतो.',
      en: '8A Khata holding extract printout showing total agricultural land ownership.',
    },
    details: {
      mr: 'शेतकरी योजना, पीक विमा, बँक कर्ज व शासकीय कामकाजासाठी आवश्यक असलेला ८अ खाते उतारा गट नंबर किंवा खाते नंबरवरून काढून दिला जातो.',
      en: 'Prompt 8A Khata extract retrieval by Khata number or owner name for crop insurance, bank loans, and farmer scheme submissions.',
    },
    processingInstructions: {
      mr: 'खाते क्रमांक किंवा गट क्रमांकावरून ५ मिनिटांत स्पष्ट प्रत मिळते.',
      en: 'Printed promptly using your Khata number or Gat number at the shop.',
    },
    documentsRequired: [
      {mr: 'खाते क्रमांक / गट क्रमांक व गावाचे नाव', en: 'Khata number / Gat number and village name'},
    ],
    keywords: ['8a', 'khata', 'land record', '८अ', 'खाते', 'उतारा'],
  },
  {
    id: 'other-land-records',
    slug: 'other-land-record-services',
    categoryId: 'land-records',
    name: {
      mr: 'फेरफार व इतर जमीन नोंदी',
      en: 'Ferfar & Other Land Record Services',
    },
    summary: {
      mr: 'फेरफार उतारा, मालमत्ता पत्रक व जमिनीशी संबंधित ऑनलाइन दस्तऐवज सहाय्य.',
      en: 'Ferfar (mutation) extracts, property cards, and land record printout support.',
    },
    details: {
      mr: 'फेरफार नोंदी, गाव नकाशा माहिती आणि जमीन नोंदीशी संबंधित ऑनलाइन पोर्टलवरील दस्तऐवज शोधून त्याची स्पष्ट प्रत काढून दिली जाते.',
      en: 'Assistance with online Ferfar (mutation) extracts, property card copies, and village land record lookups.',
    },
    documentsRequired: [
      {mr: 'गट क्रमांक / फेरफार क्रमांक किंवा मालकाचे नाव', en: 'Gat number / Ferfar number or owner name'},
    ],
    keywords: ['ferfar', 'property card', 'land', 'फेरफार', 'मालमत्ता', 'जमीन'],
  },

  // 07. Certificate Services
  {
    id: 'income-certificate',
    slug: 'income-certificate-application',
    categoryId: 'certificate-services',
    featured: true,
    name: {
      mr: 'उत्पन्नाचा दाखला अर्ज',
      en: 'Income Certificate Application',
    },
    summary: {
      mr: 'शैक्षणिक, शिष्यवृत्ती व शासकीय लाभासाठी उत्पन्नाच्या दाखल्याचा ऑनलाइन अर्ज.',
      en: 'Online application assistance for official Income Certificate (Utpanna Dakhla).',
    },
    details: {
      mr: '१ वर्ष किंवा ३ वर्षांच्या उत्पन्नाच्या दाखल्यासाठी ऑनलाइन अर्ज भरणे, तलाठी/तहसीलदार अहवालासाठी आवश्यक कागदपत्रांची जुळवाजुळव आणि पावती देणे.',
      en: 'Preparation and online portal submission for 1-year or 3-year Income Certificates with complete checklist guidance.',
    },
    processingInstructions: {
      mr: 'ऑनलाइन अर्ज सादर केल्यानंतर शासकीय पडताळणी पूर्ण होताच डिजिटल दाखला डाउनलोड करून दिला जातो.',
      en: 'After online filing and revenue verification, the signed digital certificate can be printed here.',
    },
    documentsRequired: [
      {mr: 'आधार कार्ड व रेशन कार्ड', en: 'Aadhaar card & Ration card'},
      {mr: 'तलाठी / ग्रामसेवक उत्पन्न अहवाल किंवा स्वयंघोषणापत्र', en: 'Talathi/local income report or self-declaration'},
      {mr: 'विजेचे बिल किंवा पत्ता पुरावा', en: 'Electricity bill or address proof'},
    ],
    keywords: ['income', 'certificate', 'utpanna', 'उत्पन्न', 'दाखला'],
  },
  {
    id: 'caste-certificate',
    slug: 'caste-certificate-application',
    categoryId: 'certificate-services',
    name: {
      mr: 'जात प्रमाणपत्र अर्ज',
      en: 'Caste Certificate Application',
    },
    summary: {
      mr: 'जात प्रमाणपत्रासाठी कागदपत्र पडताळणी व ऑनलाइन अर्ज भरणे.',
      en: 'Online submission support and document assembly for Caste Certificate applications.',
    },
    details: {
      mr: 'जात प्रमाणपत्रासाठी लागणारे जुने महसुली/शैक्षणिक पुरावे स्कॅन करून योग्य नमुन्यात ऑनलाइन अर्ज सादर करण्याची सेवा.',
      en: 'Scanning historical school/revenue proofs, preparing affidavits/declarations, and submitting Caste Certificate applications online.',
    },
    documentsRequired: [
      {mr: 'अर्जदाराचे आधार कार्ड व शाळा सोडल्याचा दाखला (LC)', en: 'Applicant Aadhaar card & School Leaving Certificate'},
      {mr: 'वडील / आजोबा यांचे जात नमूद असलेले जुने पुरावे', en: 'Ancestral caste proof (father/grandfather LC or revenue record)'},
      {mr: 'वंशावळ व स्वयंघोषणापत्र', en: 'Genealogy chart (Vanshavali) & self-declaration'},
    ],
    keywords: ['caste', 'certificate', 'जात', 'प्रमाणपत्र', 'दाखला'],
  },
  {
    id: 'domicile-certificate',
    slug: 'domicile-certificate-application',
    categoryId: 'certificate-services',
    name: {
      mr: 'रहिवासी / अधिवास दाखला अर्ज',
      en: 'Domicile Certificate Application',
    },
    summary: {
      mr: 'वय, राष्ट्रीयत्व आणि अधिवास (Domicile) प्रमाणपत्रासाठी ऑनलाइन अर्ज.',
      en: 'Online application support for Age, Nationality & Domicile Certificate.',
    },
    details: {
      mr: 'शिक्षण, नोकरी व शासकीय कामांसाठी आवश्यक असणाऱ्या अधिवास व रहिवासी दाखल्यासाठी ऑनलाइन अर्ज भरणे व कागदपत्रे अपलोड करणे.',
      en: 'Online application preparation and document upload for Age, Nationality & Domicile certificates required for education and recruitment.',
    },
    documentsRequired: [
      {mr: 'आधार कार्ड व रेशन कार्ड', en: 'Aadhaar card & Ration card'},
      {mr: 'जन्म दाखला किंवा शाळा सोडल्याचा दाखला', en: 'Birth certificate or School Leaving Certificate'},
      {mr: '१०/१५ वर्षांचा रहिवास पुरावा (विजेचे बिल / घरपट्टी)', en: 'Long-term residence proof (electricity bill / tax receipt)'},
    ],
    keywords: ['domicile', 'residence', 'rahivasi', 'अधिवास', 'रहिवासी', 'दाखला'],
  },

  // 08. Other Services
  {
    id: 'resume-typing-marathi-english',
    slug: 'resume-and-marathi-english-typing',
    categoryId: 'other-services',
    name: {
      mr: 'मराठी-इंग्रजी टायपिंग व बायोडाटा (Resume)',
      en: 'Marathi & English Typing / Resume',
    },
    summary: {
      mr: 'नोकरीसाठी रिझ्युमे, पत्रव्यवहार, प्रतिज्ञापत्र मसुदा व मराठी-इंग्रजी टायपिंग.',
      en: 'Job resumes, formal applications, Marathi/English letters, and clean print formatting.',
    },
    details: {
      mr: 'मराठी व इंग्रजी भाषेत अचूक टायपिंग, बायोडाटा तयार करणे, शालेय-कार्यालयीन अर्ज व इतर दस्तऐवज टाइप करून प्रिंट व PDF स्वरूपात दिले जातात.',
      en: 'Clean Marathi and English document typing, formatted job resumes, letters, and ready-to-submit printed copies.',
    },
    documentsRequired: [
      {mr: 'शैक्षणिक माहिती किंवा हस्तलिखित मसुदा', en: 'Academic details or handwritten draft to type'},
    ],
    keywords: ['typing', 'resume', 'biodata', 'marathi', 'टायपिंग', 'बायोडाटा', 'रिझ्युमे'],
  },
  {
    id: 'utility-bill-ticket-assistance',
    slug: 'digital-bill-and-travel-assistance',
    categoryId: 'other-services',
    name: {
      mr: 'लाईट बिल व डिजिटल पावती सहाय्य',
      en: 'Utility Bill & Digital Receipt Assistance',
    },
    summary: {
      mr: 'महावितरण वीज बिल प्रिंट, पावती तपासणी व इतर डिजिटल ग्राहक सहाय्य.',
      en: 'Electricity bill printout, online receipt lookup, and general local digital desk support.',
    },
    details: {
      mr: 'वीज बिल ग्राहक क्रमांकावरून बिल तपासणे व प्रिंट देणे, तसेच इतर अधिकृत ऑनलाइन नोंदी व डिजिटल सहाय्य कामे दुकानात केली जातात.',
      en: 'Check and print MSEDCL electricity bills, acknowledgement receipts, and general citizen digital support at the shop.',
    },
    documentsRequired: [
      {mr: 'ग्राहक क्रमांक (Consumer No.) किंवा संदर्भ क्रमांक', en: 'Consumer number or reference number'},
    ],
    keywords: ['bill', 'light bill', 'receipt', 'other', 'बिल', 'पावती', 'इतर'],
  },
];

export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return SERVICES.find((service) => service.slug === slug);
}

export function getCategoryById(id: string): ServiceCategory | undefined {
  return SERVICE_CATEGORIES.find((category) => category.id === id);
}
