export interface ShsStrandInfo {
  id: string;
  code: string;
  name: string;
  track: 'Academic Track' | 'TVL Track';
  focus: string;
  idealFor: string;
  collegePaths: string[];
  sampleQuestion: string;
}

export interface AdmissionStep {
  number: string;
  title: string;
  detail: string;
}

export interface QuickPromptItem {
  id: string;
  category: string;
  label: string;
  prompt: string;
}

export const SLCV_CAMPUS_INFO = {
  institution: 'St. Louis College of Valenzuela',
  shortName: 'SLCV',
  department: 'Senior High School Department',
  address: 'Maysan Road, Valenzuela City, Metro Manila, Philippines',
  websiteUrl: 'https://www.slcv.edu.ph/',
  websiteLabel: 'www.slcv.edu.ph',
  gradesCovered: 'Grades 11 & 12',
  voucherSupport: 'DepEd SHS Voucher & ESC Grantee Support',
} as const;

export const SHS_STRANDS: ShsStrandInfo[] = [
  {
    id: 'stem',
    code: 'STEM',
    name: 'Science, Technology, Engineering & Mathematics',
    track: 'Academic Track',
    focus:
      'Advanced calculus, physics, chemistry, biology, and inquiry-driven laboratory research for scientific and technical fields.',
    idealFor: 'Students aiming for engineering, medicine, nursing, architecture, IT, or pure sciences.',
    collegePaths: ['Civil & Computer Engineering', 'Nursing & Allied Health', 'Computer Science', 'Architecture'],
    sampleQuestion:
      'What subjects and college pathways does the STEM strand at SLCV Senior High School prepare students for?',
  },
  {
    id: 'abm',
    code: 'ABM',
    name: 'Accountancy, Business & Management',
    track: 'Academic Track',
    focus:
      'Fundamentals of accounting, business math, organization management, marketing principles, and applied entrepreneurship.',
    idealFor: 'Future entrepreneurs, CPAs, financial analysts, and corporate leaders.',
    collegePaths: ['Accountancy', 'Business Administration', 'Financial Management', 'Entrepreneurship'],
    sampleQuestion:
      'What will I learn in the ABM strand at SLCV Senior High School, and what college courses fit it best?',
  },
  {
    id: 'humss',
    code: 'HUMSS',
    name: 'Humanities & Social Sciences',
    track: 'Academic Track',
    focus:
      'Communication arts, Philippine politics and governance, social research, creative writing, and community engagement.',
    idealFor: 'Students drawn to law, education, journalism, psychology, social work, or public service.',
    collegePaths: ['Psychology', 'Communication & Media', 'Secondary Education', 'Political Science / Pre-Law'],
    sampleQuestion:
      'How does the HUMSS strand at SLCV prepare students for psychology, education, or communication degrees?',
  },
  {
    id: 'gas',
    code: 'GAS',
    name: 'General Academic Strand',
    track: 'Academic Track',
    focus:
      'Balanced interdisciplinary electives across humanities, social sciences, management, and applied sciences while keeping options open.',
    idealFor: 'Learners who want broad academic preparation before finalizing a specific college major.',
    collegePaths: ['Liberal Arts', 'Education', 'Interdisciplinary Studies', 'Public Administration'],
    sampleQuestion:
      'Who should choose the GAS strand at SLCV Senior High School, and how flexible are its subjects?',
  },
  {
    id: 'tvl',
    code: 'TVL',
    name: 'Technical-Vocational-Livelihood Track',
    track: 'TVL Track',
    focus:
      'Hands-on industry competencies in areas such as Information & Communications Technology (ICT) and Home Economics aligned with TESDA pathways.',
    idealFor: 'Students seeking practical technical skills for employment, entrepreneurship, or tech-voc degrees.',
    collegePaths: ['Information Technology', 'Hospitality & Tourism Management', 'Multimedia & Animation', 'Technical Entrepreneurship'],
    sampleQuestion:
      'What technical-vocational skills and certifications can students explore under the TVL track at SLCV?',
  },
];

export const ADMISSION_STEPS: AdmissionStep[] = [
  {
    number: '01',
    title: 'Prepare Documentary Requirements',
    detail:
      'Gather your Grade 10 Report Card (SF9 / Form 138), PSA Birth Certificate photocopy, Certificate of Good Moral Character, and 2x2 ID photos.',
  },
  {
    number: '02',
    title: 'Verify SHS Voucher or ESC Status',
    detail:
      'Check if you qualify for the DepEd Senior High School Voucher Program (OVAP / QVR Certificate) or Education Service Contracting (ESC) subsidy.',
  },
  {
    number: '03',
    title: 'Submit Application & Strand Selection',
    detail:
      'Coordinate with the SLCV Admissions & Registrar Office at Maysan Road or via slcv.edu.ph for current term schedules and strand availability.',
  },
  {
    number: '04',
    title: 'Complete Assessment & Enrollment',
    detail:
      'Follow the official registration and tuition assessment schedule released by the school for incoming Grade 11 learners and transferees.',
  },
];

export const ADMISSION_DOCUMENTS: string[] = [
  'Original Grade 10 Report Card (SF9 / Form 138)',
  'Photocopy of PSA Birth Certificate',
  'Certificate of Good Moral Character from previous school',
  'Recent 2x2 colored ID photos (white background)',
  'DepEd SHS Voucher (QVR) or ESC Certificate, if applicable',
  'Certificate of Grade 10 Completion (or JHS Diploma copy)',
];

export const QUICK_PROMPTS: QuickPromptItem[] = [
  {
    id: 'strands-overview',
    category: 'Academics',
    label: 'What Senior High School strands are available at SLCV?',
    prompt: 'What Senior High School strands and tracks are offered at St. Louis College of Valenzuela?',
  },
  {
    id: 'admission-reqs',
    category: 'Admissions',
    label: 'What documents do I need to enroll in Grade 11?',
    prompt: 'What are the admission requirements and enrollment steps for incoming Grade 11 students at SLCV?',
  },
  {
    id: 'voucher-info',
    category: 'Scholarships',
    label: 'How do DepEd SHS Vouchers and ESC subsidies work?',
    prompt: 'How can incoming SLCV Senior High School students apply DepEd SHS Vouchers or ESC certificates?',
  },
  {
    id: 'stem-vs-abm',
    category: 'Guidance',
    label: 'Help me compare STEM, ABM, and HUMSS strands',
    prompt: 'Can you help me compare STEM, ABM, and HUMSS at SLCV so I can choose the right strand for college?',
  },
];

export const WELCOME_SUGGESTIONS: QuickPromptItem[] = [
  {
    id: 'welcome-transferee',
    category: 'Transferees',
    label: 'How do Grade 11 or Grade 12 transferees apply at SLCV?',
    prompt: 'What is the process and required documents for transferees entering Senior High School at St. Louis College of Valenzuela?',
  },
  {
    id: 'welcome-tvl',
    category: 'TVL Track',
    label: 'What practical skills are covered in the TVL track?',
    prompt: 'What specializations and hands-on skills can students learn in the TVL Senior High School track at SLCV?',
  },
  {
    id: 'welcome-tuition',
    category: 'Tuition & Fees',
    label: 'How do I check tuition assessment and payment schedules?',
    prompt: 'How do tuition assessments, payment options, and DepEd voucher deductions work for SLCV Senior High School?',
  },
  {
    id: 'welcome-campus',
    category: 'Campus Life',
    label: 'Where is SLCV located and how do I reach the Admissions Office?',
    prompt: 'Where is St. Louis College of Valenzuela located and how can prospective students contact the Senior High School Admissions Office?',
  },
];
