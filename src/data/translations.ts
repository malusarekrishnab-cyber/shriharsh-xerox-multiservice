import {FAQItem, Language} from '../types';

export const UI_COPY: Record<
  Language,
  {
    nav: {
      home: string;
      services: string;
      whyUs: string;
      reviews: string;
      contact: string;
      enquireCta: string;
    };
    hero: {
      locationLine: string;
      headline: string;
      subtitle: string;
      callNow: string;
      whatsappEnquiry: string;
      browseServices: string;
      configureHint: string;
      trustPoints: string[];
    };
    search: {
      sectionTitle: string;
      sectionSubtitle: string;
      placeholder: string;
      allCategories: string;
      noResults: string;
      clearFilters: string;
      viewDetails: string;
      enquireService: string;
      authorizedOnlyTag: string;
    };
    whyUs: {
      kicker: string;
      title: string;
      subtitle: string;
      items: {number: string; title: string; description: string}[];
    };
    faq: {
      kicker: string;
      title: string;
      subtitle: string;
    };
    reviews: {
      kicker: string;
      title: string;
      subtitle: string;
      emptyTitle: string;
      emptyDesc: string;
      addReviewBtn: string;
      formTitle: string;
      nameLabel: string;
      villageLabel: string;
      serviceLabel: string;
      ratingLabel: string;
      commentLabel: string;
      submitReview: string;
      cancel: string;
      submittedNotice: string;
    };
    contact: {
      kicker: string;
      title: string;
      subtitle: string;
      addressLabel: string;
      phoneLabel: string;
      whatsappLabel: string;
      emailLabel: string;
      hoursLabel: string;
      socialLabel: string;
      notConfigured: string;
      configureShopBtn: string;
      formTitle: string;
      formSubtitle: string;
      nameField: string;
      phoneField: string;
      villageField: string;
      serviceField: string;
      messageField: string;
      submitBtn: string;
      sendWhatsappBtn: string;
      formSuccessTitle: string;
      formSuccessBody: string;
      newEnquiryBtn: string;
    };
    footer: {
      tagline: string;
      quickLinks: string;
      categories: string;
      disclaimer: string;
      copyright: string;
      configureLink: string;
    };
  }
> = {
  mr: {
    nav: {
      home: 'मुख्यपृष्ठ',
      services: 'सेवा',
      whyUs: 'आमची वैशिष्ट्ये',
      reviews: 'अभिप्राय',
      contact: 'संपर्क',
      enquireCta: 'चौकशी करा',
    },
    hero: {
      locationLine: 'भोकरद, कोठारा, ता. भोकरदन, जि. जालना, महाराष्ट्र',
      headline: 'आपल्या गावातील सर्व डिजिटल सेवा एकाच ठिकाणी!',
      subtitle:
        'झेरॉक्स, प्रिंटिंग, ऑनलाइन अर्ज, शासकीय सेवा आणि कृषी सेवा आता एकाच ठिकाणी.',
      callNow: 'दुकानाला कॉल करा',
      whatsappEnquiry: 'WhatsApp संपर्क',
      browseServices: 'सेवा पहा',
      configureHint: 'दुकानदार तपशील सेट करा',
      trustPoints: [
        'अचूक ऑनलाइन फॉर्म तपासणी',
        'स्पष्ट व जलद प्रिंटिंग',
        'गावातच सर्व सेवा उपलब्ध',
      ],
    },
    search: {
      sectionTitle: 'सर्व सेवा आणि डिजिटल सहाय्य',
      sectionSubtitle:
        'आपल्याला हवी असलेली सेवा शोधा किंवा विभागाप्रमाणे निवडा. प्रत्येक सेवेसाठी आवश्यक कागदपत्रांची यादी पाहता येते.',
      placeholder: 'सेवा शोधा (उदा. ७/१२, पॅन कार्ड, झेरॉक्स, जात प्रमाणपत्र...)',
      allCategories: 'सर्व विभाग',
      noResults: 'या शोधाशी जुळणारी सेवा सापडली नाही.',
      clearFilters: 'शोध साफ करा',
      viewDetails: 'तपशील पहा',
      enquireService: 'WhatsApp चौकशी',
      authorizedOnlyTag: 'केवळ अधिकृत असल्यासच',
    },
    whyUs: {
      kicker: 'नागरिक आणि शेतकऱ्यांचा विश्वास',
      title: 'श्रीहर्ष झेरॉक्स & मल्टीसर्व्हिसेस का निवडाल?',
      subtitle:
        'गावातील नागरिक, विद्यार्थी आणि शेतकऱ्यांना शहराला फेऱ्या न मारता सर्व कागदपत्रे आणि ऑनलाइन अर्ज अचूकपणे पूर्ण करता यावेत यासाठी आमचे केंद्र कार्यरत आहे.',
      items: [
        {
          number: '01',
          title: 'गावातच वेळ आणि खर्चाची बचत',
          description:
            '७/१२ उतारा, झेरॉक्स, लॅमिनेशन किंवा ऑनलाइन फॉर्मसाठी भोकरदन शहराला जाण्याचा प्रवास आणि वेळ वाचतो.',
        },
        {
          number: '02',
          title: 'कागदपत्रांची स्पष्ट व पूर्व-तपासणी',
          description:
            'प्रत्येक अर्जापूर्वी आवश्यक कागदपत्रांची यादी सांगून चुकीचे अपलोड किंवा अर्ज नाकारले जाण्याचा धोका टाळला जातो.',
        },
        {
          number: '03',
          title: 'शेतकरी व विद्यार्थ्यांसाठी विशेष मार्गदर्शन',
          description:
            'पीएम किसान, महाडीबीटी, पीक विमा, शिष्यवृत्ती व प्रवेश अर्जांची माहिती सोप्या मराठी भाषेत समजावून दिली जाते.',
        },
        {
          number: '04',
          title: 'पारदर्शक व प्रामाणिक कार्यपद्धती',
          description:
            'कोणत्याही शासकीय सेवेबाबत खोटी हमी न देता, केवळ अधिकृत आणि उपलब्ध प्रक्रियांच्या आधारे प्रामाणिक मदत दिली जाते.',
        },
      ],
    },
    faq: {
      kicker: 'सामान्य प्रश्न',
      title: 'नेहमी विचारले जाणारे प्रश्न',
      subtitle: 'सेवा, कागदपत्रे आणि कार्यपद्धतीबद्दल महत्त्वाची माहिती.',
    },
    reviews: {
      kicker: 'ग्राहकांचे मत',
      title: 'ग्राहकांचे अस्सल अनुभव',
      subtitle:
        'आम्ही केवळ प्रत्यक्ष ग्राहकांनी नोंदवलेले खरे अभिप्राय प्रदर्शित करतो — कोणतेही बनावट अभिप्राय दाखवले जात नाहीत.',
      emptyTitle: 'अद्याप कोणताही ग्राहक अभिप्राय नोंदवलेला नाही',
      emptyDesc:
        'आपण आमच्या केंद्रावरून सेवा घेतली असल्यास, गावातील इतर नागरिकांसाठी आपला प्रामाणिक अनुभव येथे नोंदवू शकता.',
      addReviewBtn: 'अभिप्राय नोंदवा',
      formTitle: 'आपला प्रामाणिक अभिप्राय नोंदवा',
      nameLabel: 'पूर्ण नाव',
      villageLabel: 'गाव / वस्ती',
      serviceLabel: 'घेतलेली सेवा',
      ratingLabel: 'रेटिंग',
      commentLabel: 'आपला अनुभव',
      submitReview: 'अभिप्राय जतन करा',
      cancel: 'रद्द करा',
      submittedNotice: 'धन्यवाद! आपला अभिप्राय यशस्वीरित्या जतन झाला आहे.',
    },
    contact: {
      kicker: 'संपर्क आणि पत्ता',
      title: 'दुकानाशी संपर्क साधा किंवा चौकशी पाठवा',
      subtitle:
        'कागदपत्रांबद्दल शंका असल्यास किंवा ऑनलाइन अर्जाची पूर्वचौकशी करायची असल्यास खालील फॉर्म भरा.',
      addressLabel: 'पत्ता',
      phoneLabel: 'फोन नंबर',
      whatsappLabel: 'WhatsApp नंबर',
      emailLabel: 'ईमेल पत्ता',
      hoursLabel: 'दुकानाची वेळ',
      socialLabel: 'सोशल मीडिया',
      notConfigured: 'अद्याप सेट केलेले नाही',
      configureShopBtn: 'दुकान तपशील अद्ययावत करा',
      formTitle: 'चौकशी फॉर्म (Enquiry Form)',
      formSubtitle: 'आपली माहिती भरा — आम्ही लवकरच संपर्क साधू.',
      nameField: 'आपले नाव',
      phoneField: 'मोबाईल नंबर (१० अंकी)',
      villageField: 'गाव / तालुका',
      serviceField: 'कोणत्या सेवेबद्दल चौकशी आहे?',
      messageField: 'संदेश / अतिरिक्त माहिती',
      submitBtn: 'चौकशी नोंदवा',
      sendWhatsappBtn: 'WhatsApp वर पाठवा',
      formSuccessTitle: 'आपली चौकशी नोंदवली गेली आहे',
      formSuccessBody:
        'धन्यवाद! आपली चौकशी यशस्वीरित्या जतन झाली आहे. आपण प्रत्यक्ष केंद्रावर भेट देऊनही सेवा घेऊ शकता.',
      newEnquiryBtn: 'नवीन चौकशी करा',
    },
    footer: {
      tagline: 'भोकरद, कोठारा परिसरातील नागरिक व शेतकऱ्यांसाठी विश्वासार्ह डिजिटल सेवा केंद्र.',
      quickLinks: 'महत्त्वाचे दुवे',
      categories: 'सेवा विभाग',
      disclaimer:
        'सूचना: येथे नमूद केलेल्या शासकीय पोर्टल व आधार सेवा या उपलब्धतेनुसार व अधिकृत नियमांनुसारच सहाय्य स्वरूपात दिल्या जातात.',
      copyright: 'श्रीहर्ष झेरॉक्स & मल्टीसर्व्हिसेस, भोकरद, कोठारा.',
      configureLink: 'दुकान माहिती सेटिंग्ज',
    },
  },
  en: {
    nav: {
      home: 'Home',
      services: 'Services',
      whyUs: 'Why Us',
      reviews: 'Reviews',
      contact: 'Contact',
      enquireCta: 'Enquire Now',
    },
    hero: {
      locationLine: 'Bhokarad, Kothara, Bhokardan, Jalna, Maharashtra',
      headline: 'आपल्या गावातील सर्व डिजिटल सेवा एकाच ठिकाणी!',
      subtitle:
        'Xerox, printing, online forms, government services, and farmer support — now at one trusted village center.',
      callNow: 'Call Shop',
      whatsappEnquiry: 'WhatsApp Contact',
      browseServices: 'View Services',
      configureHint: 'Configure Shop Details',
      trustPoints: [
        'Careful document verification',
        'Crisp B&W & colour prints',
        'Convenient local access in Kothara',
      ],
    },
    search: {
      sectionTitle: 'Services & Digital Assistance',
      sectionSubtitle:
        'Search for a service or filter by category. Open any service to see required documents and transparent guidance.',
      placeholder: 'Search services (e.g. 7/12, PAN, Xerox, Caste Certificate...)',
      allCategories: 'All Categories',
      noResults: 'No services matched your search.',
      clearFilters: 'Clear search',
      viewDetails: 'View Details',
      enquireService: 'WhatsApp Enquiry',
      authorizedOnlyTag: 'Only if authorized',
    },
    whyUs: {
      kicker: 'Built for Local Citizens & Farmers',
      title: 'Why Choose Shriharsh Xerox & Multi Services?',
      subtitle:
        'Helping villagers, students, and farmers around Bhokarad and Kothara complete printing and online applications accurately without unnecessary trips to town.',
      items: [
        {
          number: '01',
          title: 'Save Travel Time & Effort',
          description:
            'Complete routine Xerox, scanning, lamination, 7/12 printouts, and online applications close to home in Kothara.',
        },
        {
          number: '02',
          title: 'Pre-Checked Document Lists',
          description:
            'Clear document checklists before submission reduce portal rejections and repeated visits.',
        },
        {
          number: '03',
          title: 'Dedicated Farmer & Student Support',
          description:
            'Friendly Marathi and English guidance for MahaDBT, PM-KISAN, Pik Vima, scholarships, and exam applications.',
        },
        {
          number: '04',
          title: 'Transparent & Honest Practice',
          description:
            'We never claim official authorization unless verified—every service is delivered honestly within applicable rules.',
        },
      ],
    },
    faq: {
      kicker: 'Frequently Asked Questions',
      title: 'Common Questions from Citizens',
      subtitle: 'Helpful answers about required documents, printouts, and authorized services.',
    },
    reviews: {
      kicker: 'Genuine Feedback',
      title: 'Verified Customer Experiences',
      subtitle:
        'We only display authentic feedback submitted by real visitors — zero fabricated testimonials.',
      emptyTitle: 'No verified reviews published yet',
      emptyDesc:
        'Visited our center in Bhokarad, Kothara? Share your genuine experience to help neighbors discover our services.',
      addReviewBtn: 'Write a Review',
      formTitle: 'Share Your Experience',
      nameLabel: 'Your Name',
      villageLabel: 'Village / Area',
      serviceLabel: 'Service Used',
      ratingLabel: 'Rating',
      commentLabel: 'Your Feedback',
      submitReview: 'Publish Review',
      cancel: 'Cancel',
      submittedNotice: 'Thank you! Your review has been saved.',
    },
    contact: {
      kicker: 'Location & Enquiry',
      title: 'Visit Our Center or Send an Enquiry',
      subtitle:
        'Have a question about documents or want to check before visiting? Submit your enquiry below.',
      addressLabel: 'Shop Address',
      phoneLabel: 'Phone Number',
      whatsappLabel: 'WhatsApp Number',
      emailLabel: 'Email Address',
      hoursLabel: 'Opening Hours',
      socialLabel: 'Social Media',
      notConfigured: 'Not configured yet',
      configureShopBtn: 'Configure Shop Details',
      formTitle: 'Customer Enquiry Form',
      formSubtitle: 'Enter your details and the service you need.',
      nameField: 'Full Name',
      phoneField: 'Mobile Number (10 digits)',
      villageField: 'Village / Taluka',
      serviceField: 'Select Service',
      messageField: 'Message / Question',
      submitBtn: 'Submit Enquiry',
      sendWhatsappBtn: 'Send via WhatsApp',
      formSuccessTitle: 'Enquiry Recorded Successfully',
      formSuccessBody:
        'Thank you for reaching out. Your enquiry details have been saved.',
      newEnquiryBtn: 'Submit Another Enquiry',
    },
    footer: {
      tagline:
        'Trusted local digital citizen service, Xerox, printing, agriculture, and land record center for Bhokarad, Kothara.',
      quickLinks: 'Quick Links',
      categories: 'Service Categories',
      disclaimer:
        'Note: Government portal and Aadhaar services are assisted strictly within applicable portal rules and verified official authorizations.',
      copyright: 'Shriharsh Xerox & Multi Services, Bhokarad, Kothara.',
      configureLink: 'Shop Configuration',
    },
  },
};

export const FAQ_ITEMS: FAQItem[] = [
  {
    id: 'faq-1',
    question: {
      mr: 'ऑनलाइन फॉर्म किंवा दाखल्यासाठी येताना कोणती कागदपत्रे सोबत आणावीत?',
      en: 'Which documents should I bring for online forms or certificate applications?',
    },
    answer: {
      mr: 'सामान्यतः आधार कार्ड, पासपोर्ट फोटो, सक्रिय मोबाईल नंबर (OTP साठी) आणि अर्जाशी संबंधित पुरावे (उदा. रेशन कार्ड, शाळा सोडल्याचा दाखला, ७/१२ उतारा) सोबत आणावेत. प्रत्येक सेवेच्या तपशील पानावर अचूक यादी दिलेली आहे.',
      en: 'Typically bring your Aadhaar card, passport photograph, active mobile phone (for OTP), and specific proofs such as Ration Card, School Leaving Certificate, or 7/12 extract. Each service detail page lists the exact checklist.',
    },
  },
  {
    id: 'faq-2',
    question: {
      mr: '७/१२ आणि ८अ उतारा काढण्यासाठी कोणती माहिती लागते?',
      en: 'What details are needed to print a 7/12 or 8A land extract?',
    },
    answer: {
      mr: 'फक्त संबंधित गावाचे नाव, गट क्रमांक / सर्व्हे क्रमांक किंवा खाते क्रमांक सांगितल्यास ७/१२ व ८अ उताऱ्याची प्रत त्वरित काढून दिली जाते.',
      en: 'Just provide the village name and the Gat/Survey number (for 7/12) or Khata number (for 8A) to retrieve and print your extract.',
    },
  },
  {
    id: 'faq-3',
    question: {
      mr: 'आधार मोबाईल नंबर आणि पत्ता अपडेट सेवा दुकानात उपलब्ध आहे का?',
      en: 'Are Aadhaar mobile number and address updates available at the shop?',
    },
    answer: {
      mr: 'आम्ही कोणतीही आधार सेवा अधिकृत असल्याचा खोटा दावा करत नाही. आधार मोबाईल नंबर किंवा बायोमेट्रिक अपडेट सेवा केवळ अधिकृत परवानगी सक्रिय असल्यासच उपलब्ध असते; मूलभूत ई-आधार प्रिंट व स्टेटस तपासणी सहाय्य नियमितपणे उपलब्ध आहे.',
      en: 'We never claim unauthorized government approval. Biometric/mobile Aadhaar updates are offered strictly only when officially authorized; basic e-Aadhaar printouts and status assistance are available.',
    },
  },
  {
    id: 'faq-4',
    question: {
      mr: 'मोबाईलवरील PDF फाइल किंवा फोटो प्रिंटिंगसाठी कसे पाठवावेत?',
      en: 'How can I send PDF documents or photos from my phone for printing?',
    },
    answer: {
      mr: 'दुकानदाराने WhatsApp क्रमांक सेट केल्यानंतर आपण थेट WhatsApp द्वारे फाइल पाठवू शकता किंवा पेन ड्राइव्ह / मोबाईल केबलद्वारे दुकानात देऊ शकता.',
      en: 'Once the shop WhatsApp number is configured, you can share files directly on WhatsApp or bring them on a USB drive or smartphone.',
    },
  },
];
