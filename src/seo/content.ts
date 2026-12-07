/**
 * Content of the search-focused pages (service and clinic pages). English, simple and conservative.
 * CONTENT: needs doctor review. Every page built from this file carries an HTML comment saying so.
 *
 * Facts come only from src/data/clinicData.ts, src/lib/schedule.ts and src/locales (services on the
 * clinic boards, phone, addresses, hours, insurance). Nothing here states prices, years of experience,
 * patient numbers or registration numbers. Open questions are marked TODO (see the PR description).
 */
import type { PageId } from '../lib/router';

export interface Faq {
  q: string;
  a: string;
}

export interface ContentSection {
  heading: string;
  intro?: string;
  points?: string[];
}

export type ServicePageId = 'cataract' | 'eyeTest' | 'glaucoma' | 'retina' | 'squint';
export type ClinicPageId = 'yashodaClinic' | 'kidwaiClinic';

export interface ServiceContent {
  h1: string;
  /** 40-60 word direct answer shown at the top */
  answer: string;
  sections: ContentSection[];
  faqs: Faq[];
  related: PageId[];
  schema: {
    type: 'MedicalProcedure' | 'MedicalTest';
    name: string;
    alternateName?: string;
    procedureType?: 'SurgicalProcedure' | 'NoninvasiveProcedure';
    usedToDiagnose?: string[];
  };
}

/** Where cataract surgery is done (confirmed by the clinic): Anmol Eye Clinic, Yashoda Nagar */
export const CATARACT_SURGERY_BRANCH = 'yashoda' as const;

export const SERVICE_PAGES: ServicePageId[] = ['cataract', 'eyeTest', 'glaucoma', 'retina', 'squint'];
export const CLINIC_PAGES: ClinicPageId[] = ['yashodaClinic', 'kidwaiClinic'];

export const SERVICE_CONTENT: Record<ServicePageId, ServiceContent> = {
  cataract: {
    h1: 'Cataract Surgery in Kanpur (Phaco)',
    answer:
      'Cataract surgery with Dr. Deepa Tewari in Kanpur is done by phacoemulsification (phaco) at Anmol Eye Clinic, Yashoda Nagar. The cloudy natural lens is broken up through a very small opening and replaced with a clear artificial lens (IOL). Dr. Tewari, an eye surgeon (MBBS, DNB), first examines your eyes to decide whether surgery is needed and when.',
    sections: [
      {
        heading: 'Signs of a cataract',
        intro: 'A cataract usually develops slowly, often with age. Common signs are:',
        points: [
          'Blurred, cloudy or dim vision',
          'Glare or haloes around lights, especially at night',
          'Colours looking faded or yellowish',
          'Frequent changes in spectacle power',
          'Difficulty reading or recognising faces',
        ],
      },
      {
        heading: 'How cataract is treated',
        intro:
          'Glasses can help for a while in the early stage, but the only way to remove a cataract is surgery. Phaco is the modern method:',
        points: [
          'The surgeon makes a very small opening in the eye',
          'An ultrasound probe breaks up the cloudy lens and removes it',
          'A clear artificial lens (IOL) is placed in its position',
          'The type of lens is chosen with you before surgery',
        ],
      },
      {
        heading: 'What to expect',
        points: [
          'A full eye examination first, to check the cataract and the rest of the eye',
          'Tests and measurements before surgery to choose the right lens',
          'The operation is usually done under local anaesthesia (numbing), and most people go home the same day',
          'Eye drops and a few follow-up visits after surgery',
          'Surgery is done at Anmol Eye Clinic, Yashoda Nagar; the clinic tells you how to prepare and what to bring on the day',
        ],
      },
    ],
    faqs: [
      {
        q: 'When should cataract surgery be done?',
        a: 'Surgery is usually advised when the cataract makes daily tasks like reading, driving or recognising faces difficult. The doctor decides the timing after examining your eyes; there is normally no need to wait for the cataract to become "ripe".',
      },
      {
        q: 'Where is the cataract surgery done?',
        a: 'Surgery is done at Anmol Eye Clinic, Yashoda Nagar. Consultations are also available at Hemlata Clinic, Kidwai Nagar. Phaco (phacoemulsification) is the modern method: the cloudy lens is broken up with ultrasound through a very small opening and replaced with a clear artificial lens (IOL). The clinic tells you how to prepare.',
      },
      {
        q: 'Is cataract surgery painful?',
        a: 'The eye is numbed before the operation, so most people feel little or no pain. Some mild discomfort or a gritty feeling for a few days afterwards is common, and the doctor will give eye drops.',
      },
      {
        q: 'How soon will my vision improve?',
        a: 'Many people notice clearer vision within a few days. Full recovery takes a few weeks, and you may need new glasses afterwards. Follow-up visits help the doctor check healing.',
      },
      {
        q: 'Is CGHS or mediclaim accepted?',
        a: 'Yes. CGHS and all TPA (mediclaim) are accepted. Please bring your card and papers, and call the clinic if you have questions about your policy.',
      },
      {
        q: 'How do I book a cataract consultation?',
        a: 'You can book online on this website, call or WhatsApp the clinic. Bring your current glasses and any old eye reports to the first visit.',
      },
    ],
    related: ['eyeTest', 'glaucoma', 'retina', 'about'],
    schema: { type: 'MedicalProcedure', name: 'Phaco cataract surgery', alternateName: 'Phacoemulsification', procedureType: 'SurgicalProcedure' },
  },

  eyeTest: {
    h1: 'Computerized Eye Test in Kanpur',
    answer:
      'A computerized eye test at Dr. Deepa Tewari’s Kanpur clinics measures your spectacle power with a computer-based machine, and the result is then checked and fine-tuned by hand. It is used for glasses and contact lenses, for adults and children. The doctor can also examine the health of your eyes at the same visit.',
    sections: [
      {
        heading: 'When to get your eyes tested',
        points: [
          'Blurred vision for distance or near (reading)',
          'Headaches, eye strain or tired eyes, especially after screen use',
          'Squeezing your eyes to see clearly',
          'A child sitting too close to the TV or struggling to see the board at school',
          'Your glasses are old or no longer feel right',
        ],
      },
      {
        heading: 'What the eye test includes',
        points: [
          'Computerized measurement of spectacle power',
          'Checking and fine-tuning the power with trial lenses',
          'Testing for glasses and contact lenses',
          'An eye check for children, who may not notice or report poor vision themselves',
          'An examination of the eye by the doctor when needed',
        ],
      },
      {
        heading: 'What to expect',
        points: [
          'The test is quick and painless; nothing touches the eye during the computer measurement',
          'Bring your current glasses or contact lenses',
          'Sometimes eye drops are used to relax focusing, especially for children; vision may be blurry for a few hours afterwards',
          'You get your spectacle prescription after the test',
        ],
      },
    ],
    faqs: [
      {
        q: 'What is a computerized eye test?',
        a: 'It is an eye test where a computer-based machine measures the power of your eyes. The result is then checked by hand with trial lenses so the final prescription is comfortable for you.',
      },
      {
        q: 'How long does an eye test take?',
        a: 'The test itself is usually quick. If eye drops are needed, or the doctor also examines your eyes, the visit takes longer.',
      },
      {
        q: 'Do you check children’s eyes?',
        a: 'Yes. Children often do not complain about poor vision, so an eye check is useful if a child sits close to the TV, has trouble at school, rubs the eyes or has headaches.',
      },
      {
        q: 'Can I get a contact lens test?',
        a: 'Yes. Computerized eye testing is done for both glasses and contact lenses.',
      },
      {
        q: 'How often should I get my eyes tested?',
        a: 'Many people benefit from a check every one to two years, and sooner if vision changes. Adults over 40 and people with diabetes are usually advised to have regular eye check-ups. Ask the doctor what is right for you.',
      },
    ],
    related: ['squint', 'glaucoma', 'cataract', 'retina'],
    schema: { type: 'MedicalTest', name: 'Computerized eye test', alternateName: 'Spectacle power test', usedToDiagnose: ['Refractive error'] },
  },

  glaucoma: {
    h1: 'Glaucoma Treatment in Kanpur',
    answer:
      'Glaucoma is an eye disease that slowly damages the optic nerve, often linked to raised pressure inside the eye. It usually has no early symptoms, so regular eye checks matter. At the Kanpur clinics, Dr. Deepa Tewari checks eye pressure and the optic nerve, and treats glaucoma with eye drops or, when needed, surgery.',
    sections: [
      {
        heading: 'Symptoms and risk factors',
        intro: 'Most people with glaucoma notice nothing until vision is already lost. Get checked if you have:',
        points: [
          'A family history of glaucoma',
          'Age over 40',
          'Diabetes or high blood pressure',
          'High spectacle power, or long-term use of steroid medicines',
          'Sudden eye pain, redness, blurred vision or haloes around lights (this needs urgent care)',
        ],
      },
      {
        heading: 'How glaucoma is treated',
        intro: 'Treatment cannot bring back vision that is already lost, but it can protect the vision you have:',
        points: [
          'Eye drops to lower the pressure inside the eye, used every day as advised',
          'Regular check-ups to see that the pressure stays under control',
          'Surgery when drops are not enough',
        ],
      },
      {
        heading: 'What to expect',
        points: [
          'Measurement of eye pressure',
          'Examination of the optic nerve at the back of the eye',
          'Further tests if glaucoma is suspected',
          'A treatment plan and follow-up schedule explained in simple words',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can glaucoma be cured?',
        a: 'Glaucoma cannot be reversed, but with early diagnosis and regular treatment most people can keep useful vision for life. That is why regular check-ups are important.',
      },
      {
        q: 'Does glaucoma cause pain?',
        a: 'The common type usually causes no pain or symptoms at first. A sudden painful red eye with blurred vision can be a different, urgent type; see an eye doctor immediately.',
      },
      {
        q: 'Who should get checked for glaucoma?',
        a: 'Adults over 40, people with a family history of glaucoma, people with diabetes or high blood pressure, and anyone using steroid medicines for a long time.',
      },
      {
        q: 'Do I have to use eye drops for life?',
        a: 'Often, yes. Glaucoma drops usually need to be used every day for a long time. Never stop them without asking your doctor.',
      },
      {
        q: 'Is glaucoma surgery available?',
        a: 'Yes. Glaucoma treatment and surgery are among the services listed by the clinic. The doctor will advise if surgery is needed.',
      },
    ],
    related: ['eyeTest', 'retina', 'cataract', 'about'],
    schema: { type: 'MedicalProcedure', name: 'Glaucoma check-up and treatment', procedureType: 'NoninvasiveProcedure' },
  },

  retina: {
    h1: 'Retina and Diabetic Eye Check-up in Kanpur',
    answer:
      'A retina check examines the back of the eye, where diabetes and high blood pressure can cause damage before you notice any change in vision. People with diabetes are generally advised to have a dilated eye check at least once a year. At both Kanpur clinics, Dr. Deepa Tewari offers retina check-ups, diagnosis and treatment advice.',
    sections: [
      {
        heading: 'Who needs a retina check',
        points: [
          'Everyone with diabetes, even if vision seems normal',
          'People with high blood pressure',
          'Sudden floaters, flashes of light or a curtain-like shadow in vision (this needs urgent care)',
          'Blurred or distorted central vision',
          'Adults over 40 as part of a regular eye check-up',
        ],
      },
      {
        heading: 'How problems are found and managed',
        points: [
          'Drops widen (dilate) the pupil so the doctor can see the retina clearly',
          'The doctor examines the retina and the optic nerve',
          'Good control of blood sugar and blood pressure protects the eyes',
          'The doctor explains the findings and gives treatment advice; if further treatment is needed, it is arranged for you',
        ],
      },
      {
        heading: 'What to expect',
        points: [
          'Vision may be blurry and bright light may feel uncomfortable for a few hours after dilating drops',
          'It is better not to drive yourself home after dilation; bring dark glasses',
          'Bring your diabetes reports and a list of your medicines',
        ],
      },
    ],
    faqs: [
      {
        q: 'Why do people with diabetes need eye check-ups?',
        a: 'Diabetes can damage the small blood vessels of the retina (diabetic retinopathy). Early changes often cause no symptoms, so a regular check helps catch them before vision is affected.',
      },
      {
        q: 'How often should a diabetic get the retina checked?',
        a: 'Usually at least once a year, or more often if the doctor finds changes. Pregnant women with diabetes may need more frequent checks.',
      },
      {
        q: 'Do the drops hurt?',
        a: 'Dilating drops may sting for a few seconds. Afterwards vision is blurry and light feels bright for a few hours.',
      },
      {
        q: 'What should I bring to a diabetic eye check-up?',
        a: 'Your recent sugar reports, a list of your medicines, your current glasses and someone to accompany you if possible.',
      },
      {
        q: 'Can diabetic eye damage be treated?',
        a: 'Yes, early treatment can help protect vision. The doctor will explain the findings and the treatment advice for your eyes, and arrange further treatment if it is needed.',
      },
    ],
    related: ['glaucoma', 'cataract', 'eyeTest', 'about'],
    schema: { type: 'MedicalTest', name: 'Retina and diabetic eye examination', usedToDiagnose: ['Diabetic retinopathy'] },
  },

  squint: {
    h1: 'Squint Treatment in Kanpur',
    answer:
      'A squint (strabismus) is when the two eyes do not point in the same direction. It can affect children and adults, and in children it can lead to weak vision (lazy eye) if not treated early. Dr. Deepa Tewari examines eye alignment and vision and advises treatment such as glasses, patching or surgery.',
    sections: [
      {
        heading: 'Signs of a squint',
        points: [
          'One eye turning in, out, up or down, all the time or now and then',
          'A child tilting the head or closing one eye to see',
          'Double vision (more common in adults)',
          'Weak vision in one eye found during an eye test',
        ],
      },
      {
        heading: 'How squint is treated',
        intro: 'Treatment depends on the type of squint and the age of the patient:',
        points: [
          'Glasses to correct spectacle power',
          'Patching the stronger eye to improve weak vision (lazy eye) in children',
          'Eye exercises for some types',
          'Surgery on the eye muscles when needed to straighten the eyes',
        ],
      },
      {
        heading: 'What to expect',
        points: [
          'A full eye examination with a test of spectacle power',
          'Measurement of how much the eyes are misaligned',
          'Children may need eye drops to check the power accurately',
          'Regular follow-up, especially for children, as vision develops',
        ],
      },
    ],
    faqs: [
      {
        q: 'At what age should a squint be checked?',
        a: 'As early as possible. A squint that persists after the first few months of life should be checked by an eye doctor; early treatment gives a child the best chance of good vision.',
      },
      {
        q: 'Will a child outgrow a squint?',
        a: 'A true squint does not go away on its own. Without treatment the turning eye may develop weak vision (lazy eye), so an eye check is important.',
      },
      {
        q: 'Can squint be treated without surgery?',
        a: 'Some squints improve with glasses, patching or exercises. Others need surgery. The doctor advises after examining the eyes.',
      },
      {
        q: 'Can adults get squint treatment?',
        a: 'Yes. Adults with a squint, or with new double vision, can be examined and treated. A new squint in an adult should be checked soon.',
      },
      {
        q: 'What is a lazy eye?',
        a: 'A lazy eye (amblyopia) is weak vision in one eye because it was not used properly during childhood, often because of a squint or unequal spectacle power. It is best treated early.',
      },
    ],
    related: ['eyeTest', 'cataract', 'glaucoma', 'about'],
    schema: { type: 'MedicalProcedure', name: 'Squint evaluation and treatment', alternateName: 'Strabismus treatment' },
  },
};

export interface ClinicContent {
  branch: 'yashoda' | 'kidwai';
  h1: string;
  intro: string;
  faqs: Faq[];
}

export const CLINIC_CONTENT: Record<ClinicPageId, ClinicContent> = {
  yashodaClinic: {
    branch: 'yashoda',
    h1: 'Eye Clinic in Yashoda Nagar, Kanpur',
    intro:
      'Anmol Eye Clinic in Yashoda Nagar, Kanpur is one of the two clinics where Dr. Deepa Tewari (MBBS, DNB), eye surgeon and phaco specialist, sees patients. It is listed on Google Maps as Anmol Eye Clinic. Cataract (phaco) surgery is done here. Services also include computerized eye testing, glaucoma, retina and squint care.',
    faqs: [
      {
        q: 'Where is Anmol Eye Clinic in Yashoda Nagar?',
        a: 'Shukla Bakery, near Central Bank, Yashoda Nagar, Kanpur 208011. On Google Maps it is listed as Anmol Eye Clinic; use the directions link on this page.',
      },
      {
        q: 'Do I need an appointment?',
        a: 'Booking ahead is recommended. You can book online on this website, or call or WhatsApp the clinic.',
      },
      {
        q: 'Which doctor sees patients here?',
        a: 'Dr. Deepa Tewari (MBBS, DNB), eye surgeon and phaco specialist.',
      },
      {
        q: 'Is cataract surgery done at this clinic?',
        a: 'Yes. Cataract (phaco) surgery is done at Anmol Eye Clinic, Yashoda Nagar, after an eye examination.',
      },
      {
        q: 'Is CGHS or mediclaim accepted?',
        a: 'Yes. CGHS and all TPA (mediclaim) are accepted.',
      },
    ],
  },
  kidwaiClinic: {
    branch: 'kidwai',
    h1: 'Eye Clinic in Kidwai Nagar, Kanpur',
    intro:
      'Hemlata Clinic in Kidwai Nagar, Kanpur is one of the two clinics where Dr. Deepa Tewari (MBBS, DNB), eye surgeon and phaco specialist, sees patients in the evening. It is also listed on Google Maps as Hemlata Clinic. Services include cataract (phaco) consultation, with surgery at Anmol Eye Clinic, Yashoda Nagar, as well as computerized eye testing, glaucoma, retina and squint care.',
    faqs: [
      {
        q: 'Where is Hemlata Clinic in Kidwai Nagar?',
        a: 'Hemlata Clinic, Side No. 1, Kidwai Nagar, Kanpur 208011. On Google Maps it is listed as Hemlata Clinic; use the directions link on this page.',
      },
      {
        q: 'Do I need an appointment?',
        a: 'Booking ahead is recommended. You can book online on this website, or call or WhatsApp the clinic.',
      },
      {
        q: 'Which doctor sees patients here?',
        a: 'Dr. Deepa Tewari (MBBS, DNB), eye surgeon and phaco specialist.',
      },
      {
        q: 'Is cataract surgery done at this clinic?',
        a: 'Cataract consultation is available here. The surgery itself is done at Anmol Eye Clinic, Yashoda Nagar.',
      },
      {
        q: 'Is CGHS or mediclaim accepted?',
        a: 'Yes. CGHS and all TPA (mediclaim) are accepted.',
      },
    ],
  },
};
