export interface SourceEntry {
  id: string;
  number: number;
  title: string;
  shortLabel: string;
  publisher: string;
  date: string;
  url: string;
  keyFindings: Array<{ en: string; hi: string }>;
}

/**
 * The eight verified primary sources used across BioThali.
 * Statistics and URLs are reproduced from the project brief or the public
 * dataset actually used. Do not add invented studies, PMIDs, DOIs or percentages.
 */
export const SOURCES: SourceEntry[] = [
  {
    id: 'nfhs5_pib_2022',
    number: 1,
    title: 'NFHS-5 Anemia Prevalence',
    shortLabel: 'PIB, Feb 2022',
    publisher: 'Press Information Bureau, Government of India',
    date: 'Feb 4, 2022',
    url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1795421',
    keyFindings: [
      {
        en: 'Adolescent girls (15 to 19 years): 59.1% anemic, up from 54.1% in NFHS-4.',
        hi: 'किशोरियाँ (15 से 19 वर्ष): 59.1% एनीमिक, NFHS-4 में यह 54.1% था।',
      },
      {
        en: 'Adolescent boys (15 to 19 years): 31.1% anemic, up from 29.2% in NFHS-4.',
        hi: 'किशोर (15 से 19 वर्ष): 31.1% एनीमिक, NFHS-4 में यह 29.2% था।',
      },
      {
        en: 'All women (15 to 49 years): 57.0% anemic, up from 53.1% in NFHS-4.',
        hi: 'सभी महिलाएँ (15 से 49 वर्ष): 57.0% एनीमिक, NFHS-4 में यह 53.1% था।',
      },
      {
        en: 'Pregnant women (15 to 49 years): 52.2% anemic, up from 50.4% in NFHS-4.',
        hi: 'गर्भवती महिलाएँ (15 से 49 वर्ष): 52.2% एनीमिक, NFHS-4 में यह 50.4% था।',
      },
      {
        en: 'Children (6 to 59 months): 67.1% anemic, up from 58.6% in NFHS-4.',
        hi: 'बच्चे (6 से 59 महीने): 67.1% एनीमिक, NFHS-4 में यह 58.6% था।',
      },
    ],
  },
  {
    id: 'pib_anemia_2025',
    number: 2,
    title: "India's Fight Against Anemia",
    shortLabel: 'PIB, Apr 2025',
    publisher: 'Press Information Bureau, Delhi',
    date: 'Apr 18, 2025',
    url: 'https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2122623',
    keyFindings: [
      {
        en: '3 in 4 Indian women have low dietary iron intake.',
        hi: '4 में से 3 भारतीय महिलाओं में आहार-आयरन की मात्रा कम है।',
      },
      {
        en: 'Anemia Mukt Bharat (AMB) 6x6x6 strategy covers prophylactic Iron and Folic Acid (IFA) supplementation, deworming, behaviour change communication, digital test-and-treat, fortified foods and non-nutritional causes.',
        hi: 'एनीमिया मुक्त भारत (AMB) की 6x6x6 रणनीति में निवारक आयरन-फोलिक एसिड (IFA) पूरक, कृमि मुक्ति, व्यवहार बदलाव संवाद, डिजिटल जाँच-और-इलाज, फ़ोर्टिफ़ाइड खाने और ग़ैर-पोषण कारण शामिल हैं।',
      },
      {
        en: '15.4 crore children and adolescents received IFA supplements in Q2 FY 2024-25.',
        hi: 'वित्त वर्ष 2024-25 की दूसरी तिमाही में 15.4 करोड़ बच्चों और किशोरों को IFA पूरक मिले।',
      },
    ],
  },
  {
    id: 'fao_sofi_2025',
    number: 3,
    title: 'FAO SOFI 2025 (UN Global Food Security Report)',
    shortLabel: 'FAO SOFI 2025',
    publisher: 'Food and Agriculture Organization of the United Nations',
    date: 'Jul 2025',
    url: 'https://digital-media.fao.org/archive/GLOBAL-FOOD-SECURITY-REPORT-2025-2A6XC52FBNPL.html',
    keyFindings: [
      {
        en: '2.6 billion people globally cannot afford a minimum-cost healthy diet.',
        hi: 'दुनिया भर में 2.6 अरब लोग एक स्वस्थ आहार की सबसे कम लागत भी नहीं उठा सकते।',
      },
      {
        en: '673 million people faced hunger in 2024.',
        hi: '2024 में 67.3 करोड़ लोगों को भूख का सामना करना पड़ा।',
      },
      {
        en: 'Food price inflation hits vulnerable households hardest because food represents a larger share of their spending.',
        hi: 'खाने की कीमतों की महँगाई कमज़ोर घरों पर सबसे ज़्यादा चोट करती है, क्योंकि उनका ख़र्च बड़ा हिस्सा खाने पर जाता है।',
      },
    ],
  },
  {
    id: 'nih_statpearls_iron',
    number: 4,
    title: 'NIH StatPearls: Biochemistry, Iron Absorption',
    shortLabel: 'NIH StatPearls',
    publisher: 'National Center for Biotechnology Information, NIH',
    date: 'StatPearls',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK448204/',
    keyFindings: [
      {
        en: 'Heme iron (meat, seafood, poultry) is absorbed at 15% to 35%.',
        hi: 'हीम आयरन (मांस, समुद्री भोजन, मुर्गी) 15% से 35% तक अवशोषित होता है।',
      },
      {
        en: 'Non-heme iron (plants and iron-fortified foods) is less well absorbed and depends heavily on solubility in the duodenum.',
        hi: 'नॉन-हीम आयरन (पौधे और आयरन-फ़ोर्टिफ़ाइड खाने) कम अवशोषित होता है और ग्रहणी में उसकी घुलनशीलता पर बहुत निर्भर करता है।',
      },
      {
        en: 'Ascorbic acid (Vitamin C) chelates ferric (Fe3+) iron into a soluble complex that remains absorbable in the alkaline duodenum.',
        hi: 'एस्कॉर्बिक एसिड (विटामिन C) फ़ेरिक (Fe3+) आयरन को घुलनशील परिसर में बदलता है, जो क्षारीय ग्रहणी में भी अवशोषित हो सकता है।',
      },
    ],
  },
  {
    id: 'pmc9219084_iron_absorption',
    number: 5,
    title: 'Iron Absorption: Factors, Limitations, and Improvement Methods (PMC9219084)',
    shortLabel: 'PMC9219084',
    publisher: 'PubMed Central',
    date: 'Cited review',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9219084/',
    keyFindings: [
      {
        en: 'Phytates and polyphenols are the primary inhibitors of non-heme iron absorption in plant diets.',
        hi: 'पौधों वाले आहार में फाइटेट और पॉलीफेनॉल नॉन-हीम आयरन अवशोषण के मुख्य रोकने वाले हैं।',
      },
      {
        en: 'In a cited human study, tea consumption reduced iron absorption from NaFeEDTA by more than 85% in both iron-deficiency-anemic and non-anemic women.',
        hi: 'एक उद्धृत मानव अध्ययन में चाय ने आयरन-कमी से एनीमिक और ग़ैर-एनीमिक दोनों महिलाओं में NaFeEDTA से आयरन अवशोषण 85% से ज़्यादा घटा दिया।',
      },
      {
        en: 'In a cited in-vivo study of 63 males, increasing ascorbic acid (Vitamin C) from 25 mg to 1,000 mg increased non-heme iron absorption from 0.8% to 7.1%.',
        hi: '63 पुरुषों के एक उद्धृत इन-वीवो अध्ययन में एस्कॉर्बिक एसिड (विटामिन C) 25 मि.ग्रा. से 1,000 मि.ग्रा. करने पर नॉन-हीम आयरन अवशोषण 0.8% से 7.1% हो गया।',
      },
      {
        en: 'Ascorbic acid helps counteract the inhibitory effects of phytic acid and polyphenols when consumed in the same meal.',
        hi: 'एक ही भोजन में लेने पर एस्कॉर्बिक एसिड फ़ाइटिक एसिड और पॉलीफेनॉल के रोकने वाले असर का मुकाबला करता है।',
      },
    ],
  },
  {
    id: 'hurrell_egli_2010',
    number: 6,
    title: 'Hurrell & Egli (2010) / NIH ODS Review Summary',
    shortLabel: 'Hurrell & Egli summary',
    publisher: 'Review summary (see source link)',
    date: '2010 review, summary page',
    url: 'https://gooddayvitamin.com/en/blog-detail/demir-hangi-besinlerde-bulunur-emilimini-neler-etkiler',
    keyFindings: [
      {
        en: 'Typical non-heme absorption range: 2% to 20%.',
        hi: 'नॉन-हीम अवशोषण की सामान्य रेंज: 2% से 20%।',
      },
      {
        en: 'Overall bioavailability in people with depleted iron stores: 14% to 18% for mixed diets vs 5% to 12% for vegetarian diets.',
        hi: 'आयरन भंडार कम होने पर कुल जैव-उपलब्धता: मिश्रित आहार में 14% से 18%, शाकाहारी आहार में 5% से 12%।',
      },
      {
        en: 'NIH ODS recommends vegetarian iron intakes of roughly 1.8x standard mixed-diet recommendations due to lower absorption.',
        hi: 'NIH ODS कम अवशोषण के कारण शाकाहारियों के लिए मिश्रित आहार की सामान्य सिफ़ारिश से लगभग 1.8 गुना आयरन लेने की सलाह देता है।',
      },
    ],
  },
  {
    id: 'open_food_facts',
    number: 7,
    title: 'Open Food Facts Open Database & API',
    shortLabel: 'Open Food Facts',
    publisher: 'Open Food Facts (non-profit open database)',
    date: 'Living database',
    url: 'https://world.openfoodfacts.org/data',
    keyFindings: [
      {
        en: 'Free, open-source, non-profit food database with nearly 5 million products (4,991,274).',
        hi: 'मुफ़्त, ओपन-सोर्स, ग़ैर-लाभकारी खाद्य डेटाबेस जिसमें लगभग 50 लाख (4,991,274) उत्पाद हैं।',
      },
      {
        en: 'Provides Nutri-Score, NOVA processing groups (1 to 4), Green-Score, ingredients and nutrition facts per 100 g.',
        hi: 'इसमें न्यूट्री-स्कोर, NOVA प्रोसेसिंग समूह (1 से 4), ग्रीन-स्कोर, सामग्री और प्रति 100 ग्राम पोषण जानकारी मिलती है।',
      },
      {
        en: 'No API key required.',
        hi: 'किसी API कुंजी की ज़रूरत नहीं।',
      },
    ],
  },
  {
    id: 'ifct2017_icmr_nin',
    number: 8,
    title: 'Indian Food Composition Tables 2017 (IFCT 2017)',
    shortLabel: 'ICMR-NIN IFCT 2017',
    publisher: 'Indian Council of Medical Research - National Institute of Nutrition, Hyderabad',
    date: '2017',
    url: 'https://github.com/nodef/ifct2017',
    keyFindings: [
      {
        en: 'Composition data for 542 foods commonly eaten across India, reported per 100 g edible portion.',
        hi: 'भारत भर में आम तौर पर खाए जाने वाले 542 खानों के संगठन आँकड़े, प्रति 100 ग्राम खाने योग्य हिस्से के हिसाब से।',
      },
      {
        en: 'Covers energy, protein, fat, carbohydrate, fibre, iron, calcium, vitamin C, zinc, folate and phytate.',
        hi: 'इसमें ऊर्जा, प्रोटीन, वसा, कार्बोहाइड्रेट, फ़ाइबर, आयरन, कैल्शियम, विटामिन C, ज़िंक, फ़ोलेट और फाइटेट शामिल हैं।',
      },
      {
        en: 'BioThali uses a public transcription of the tables (nodef/ifct2017) and scales the per 100 g values to each serving.',
        hi: 'BioThali तालिकाओं का एक सार्वजनिक प्रतिलेखन (nodef/ifct2017) इस्तेमाल करता है और प्रति 100 ग्राम मान हर परोस के हिसाब से बदलता है।',
      },
    ],
  },
];
