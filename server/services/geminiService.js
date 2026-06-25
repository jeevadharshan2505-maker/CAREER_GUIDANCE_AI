import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY' || apiKey === 'MOCK_KEY') {
    return null;
  }
  try {
    return new GoogleGenerativeAI(apiKey);
  } catch (err) {
    console.error('Error initializing Google Generative AI:', err);
    return null;
  }
};

// Clean up markdown block if API returns json in code blocks
function cleanJsonString(str) {
  let cleaned = str.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  return cleaned.trim();
}

// ============================================================
// Mock Generators — Stream & Department Aware
// ============================================================

const mockCollegesDB = {
  "Tamil Nadu": {
    "Engineering": [
      { name: "Anna University (CEG)", location: "Chennai, Tamil Nadu", ranking: "State Tier 1", placementPercent: 95, fees: "Rs.40,000/yr", admissionProbability: "Low", courses: ["B.E CSE", "B.E ECE", "B.E Mech", "B.E Civil"], specializations: ["Computer Science", "Electronics", "Mechanical Engineering"] },
      { name: "SSN College of Engineering", location: "Chennai, Tamil Nadu", ranking: "Private Tier 1", placementPercent: 92, fees: "Rs.1.5L/yr", admissionProbability: "Medium", courses: ["B.E CSE", "B.E ECE", "B.E EEE"], specializations: ["Computer Science", "VLSI", "Power Systems"] },
      { name: "PSG College of Technology", location: "Coimbatore, Tamil Nadu", ranking: "Autonomous Tier 1", placementPercent: 94, fees: "Rs.80,000/yr", admissionProbability: "Medium", courses: ["B.E CSE", "B.Tech IT", "B.E Mech"], specializations: ["Computer Science", "Artificial Intelligence", "Mechatronics"] },
      { name: "Thiagarajar College of Engineering", location: "Madurai, Tamil Nadu", ranking: "Autonomous Tier 1", placementPercent: 88, fees: "Rs.60,000/yr", admissionProbability: "High", courses: ["B.E CSE", "B.E ECE", "B.E Civil"], specializations: ["Computer Science", "Signal Processing", "Structural Engineering"] },
      { name: "Sri Venkateswara College of Engineering", location: "Chennai, Tamil Nadu", ranking: "Autonomous Tier 2", placementPercent: 85, fees: "Rs.1L/yr", admissionProbability: "High", courses: ["B.E CSE", "B.Tech AI&ML", "B.E ECE"], specializations: ["AI & Machine Learning", "Data Science", "Communication Systems"] },
      { name: "Kongu Engineering College", location: "Erode, Tamil Nadu", ranking: "Autonomous Tier 2", placementPercent: 83, fees: "Rs.70,000/yr", admissionProbability: "High", courses: ["B.E CSE", "B.E Mech", "B.Tech IT"], specializations: ["Software Engineering", "Industrial Automation"] },
      { name: "Coimbatore Institute of Technology (CIT)", location: "Coimbatore, Tamil Nadu", ranking: "Autonomous Tier 2", placementPercent: 82, fees: "Rs.65,000/yr", admissionProbability: "High", courses: ["B.E CSE", "B.E ECE", "B.E Chemical"], specializations: ["Computer Science", "Embedded Systems"] }
    ],
    "Commerce": [
      { name: "Loyola College", location: "Chennai, Tamil Nadu", ranking: "State Tier 1", placementPercent: 90, fees: "Rs.35,000/yr", admissionProbability: "Low", courses: ["B.Com", "BBA", "B.Sc Economics"], specializations: ["Finance", "Marketing", "Econometrics"] },
      { name: "Madras Christian College (MCC)", location: "Chennai, Tamil Nadu", ranking: "State Tier 1", placementPercent: 85, fees: "Rs.30,000/yr", admissionProbability: "Medium", courses: ["B.Com", "B.Com Finance", "BBA"], specializations: ["Accounting", "Banking", "Business Management"] },
      { name: "Stella Maris College", location: "Chennai, Tamil Nadu", ranking: "Autonomous Tier 1", placementPercent: 88, fees: "Rs.45,000/yr", admissionProbability: "Medium", courses: ["B.Com", "BBA", "B.Sc Statistics"], specializations: ["Commerce", "Statistics", "Human Resources"] },
      { name: "D.G. Vaishnav College", location: "Chennai, Tamil Nadu", ranking: "Autonomous Tier 2", placementPercent: 80, fees: "Rs.25,000/yr", admissionProbability: "High", courses: ["B.Com", "BBA", "B.Com Finance"], specializations: ["Accounting & Finance", "Retail Management"] }
    ],
    "Arts": [
      { name: "Presidency College", location: "Chennai, Tamil Nadu", ranking: "Govt Tier 1", placementPercent: 75, fees: "Rs.15,000/yr", admissionProbability: "Medium", courses: ["B.A History", "B.A English", "B.A Tamil"], specializations: ["History", "Literature", "Political Science"] },
      { name: "Ethiraj College for Women", location: "Chennai, Tamil Nadu", ranking: "Autonomous Tier 1", placementPercent: 80, fees: "Rs.40,000/yr", admissionProbability: "High", courses: ["B.A Psychology", "B.A English", "B.A Sociology"], specializations: ["Psychology", "Sociology", "Gender Studies"] },
      { name: "Women's Christian College", location: "Chennai, Tamil Nadu", ranking: "Autonomous Tier 1", placementPercent: 78, fees: "Rs.35,000/yr", admissionProbability: "High", courses: ["B.A English", "B.A Psychology", "B.Sc Visual Comm"], specializations: ["Visual Communication", "Media Studies"] }
    ],
    "Biology": [
      { name: "Madras Medical College", location: "Chennai, Tamil Nadu", ranking: "Govt Tier 1", placementPercent: 99, fees: "Rs.20,000/yr", admissionProbability: "Low", courses: ["MBBS", "M.D", "B.Sc Nursing"], specializations: ["Medicine", "Surgery", "Nursing"] },
      { name: "CMC Vellore", location: "Vellore, Tamil Nadu", ranking: "Private Tier 1", placementPercent: 98, fees: "Rs.1.5L/yr", admissionProbability: "Low", courses: ["MBBS", "B.Sc Nursing", "B.Pharm"], specializations: ["Clinical Medicine", "Pharmacy", "Nursing Science"] },
      { name: "SRM Medical College", location: "Chennai, Tamil Nadu", ranking: "Private Tier 2", placementPercent: 90, fees: "Rs.6L/yr", admissionProbability: "High", courses: ["MBBS", "B.Sc Biotech", "B.Pharm"], specializations: ["MBBS", "Biotechnology", "Pharmacology"] }
    ]
  },
  "Karnataka": {
    "Engineering": [
      { name: "RV College of Engineering (RVCE)", location: "Bangalore, Karnataka", ranking: "Private Tier 1", placementPercent: 96, fees: "Rs.2L/yr", admissionProbability: "Low", courses: ["B.E CSE", "B.E ECE", "B.E ISE"], specializations: ["Computer Science", "Information Science", "Electronics"] },
      { name: "BMS College of Engineering", location: "Bangalore, Karnataka", ranking: "Private Tier 1", placementPercent: 92, fees: "Rs.1.8L/yr", admissionProbability: "Medium", courses: ["B.E CSE", "B.E ECE", "B.E Mech"], specializations: ["Software Engineering", "VLSI Design"] },
      { name: "Ramaiah Institute of Technology", location: "Bangalore, Karnataka", ranking: "Private Tier 2", placementPercent: 89, fees: "Rs.1.5L/yr", admissionProbability: "High", courses: ["B.E CSE", "B.Tech AI", "B.E Civil"], specializations: ["Artificial Intelligence", "Cloud Computing"] },
      { name: "NIE Mysore", location: "Mysore, Karnataka", ranking: "Autonomous Tier 2", placementPercent: 83, fees: "Rs.1.2L/yr", admissionProbability: "High", courses: ["B.E CSE", "B.E ECE", "B.E Mech"], specializations: ["Computer Science", "Robotics"] }
    ],
    "Commerce": [
      { name: "Christ University", location: "Bangalore, Karnataka", ranking: "Private Tier 1", placementPercent: 94, fees: "Rs.1.2L/yr", admissionProbability: "Medium", courses: ["B.Com Hons", "BBA", "B.Com Finance"], specializations: ["Finance", "Accounting", "International Business"] },
      { name: "St. Joseph's College of Commerce", location: "Bangalore, Karnataka", ranking: "Autonomous Tier 1", placementPercent: 90, fees: "Rs.80,000/yr", admissionProbability: "High", courses: ["B.Com", "BBA", "B.Com Finance"], specializations: ["Commerce", "Management", "Business Analytics"] },
      { name: "Jain University", location: "Bangalore, Karnataka", ranking: "Private Tier 2", placementPercent: 88, fees: "Rs.1L/yr", admissionProbability: "High", courses: ["B.Com", "BBA Analytics", "B.Com Digital Finance"], specializations: ["Digital Finance", "Business Analytics"] }
    ],
    "Arts": [
      { name: "Mount Carmel College", location: "Bangalore, Karnataka", ranking: "Autonomous Tier 1", placementPercent: 85, fees: "Rs.60,000/yr", admissionProbability: "Medium", courses: ["B.A English", "B.A Journalism", "B.A Psychology"], specializations: ["Journalism", "Psychology", "Media Studies"] },
      { name: "Bangalore University Colleges", location: "Bangalore, Karnataka", ranking: "State Tier 1", placementPercent: 78, fees: "Rs.20,000/yr", admissionProbability: "High", courses: ["B.A History", "B.A Political Sci", "B.A Sociology"], specializations: ["Political Science", "History", "Sociology"] }
    ],
    "Biology": [
      { name: "St. John's Medical College", location: "Bangalore, Karnataka", ranking: "Private Tier 1", placementPercent: 98, fees: "Rs.2.5L/yr", admissionProbability: "Low", courses: ["MBBS", "B.Sc Nursing", "B.Pharm"], specializations: ["Medicine", "Nursing", "Pharmacy"] },
      { name: "Bangalore Medical College (BMC)", location: "Bangalore, Karnataka", ranking: "Govt Tier 1", placementPercent: 99, fees: "Rs.15,000/yr", admissionProbability: "Low", courses: ["MBBS"], specializations: ["Medicine", "General Surgery"] },
      { name: "Manipal College of Medical Sciences", location: "Manipal, Karnataka", ranking: "Private Tier 1", placementPercent: 95, fees: "Rs.5L/yr", admissionProbability: "Medium", courses: ["MBBS", "B.Sc MLT", "B.Pharm"], specializations: ["Clinical Medicine", "Medical Lab Technology"] }
    ]
  },
  "Maharashtra": {
    "Engineering": [
      { name: "VJTI Mumbai", location: "Mumbai, Maharashtra", ranking: "Govt Tier 1", placementPercent: 95, fees: "Rs.80,000/yr", admissionProbability: "Low", courses: ["B.E CSE", "B.E IT", "B.E Mech"], specializations: ["Computer Science", "Information Technology", "Production"] },
      { name: "COEP Pune", location: "Pune, Maharashtra", ranking: "Govt Tier 1", placementPercent: 94, fees: "Rs.90,000/yr", admissionProbability: "Low", courses: ["B.E CSE", "B.E E&TC", "B.E Civil"], specializations: ["Computer Science", "Electronics & Telecom", "Civil Engineering"] },
      { name: "Symbiosis Institute of Technology", location: "Pune, Maharashtra", ranking: "Private Tier 1", placementPercent: 90, fees: "Rs.2L/yr", admissionProbability: "Medium", courses: ["B.Tech CSE", "B.Tech AIML", "B.Tech Data Science"], specializations: ["AI & ML", "Data Science", "Cybersecurity"] },
      { name: "Sardar Patel College of Engineering", location: "Mumbai, Maharashtra", ranking: "Private Tier 2", placementPercent: 87, fees: "Rs.1.5L/yr", admissionProbability: "High", courses: ["B.E CSE", "B.E Mech", "B.E Civil"], specializations: ["Computer Science", "Mechanical Engineering"] }
    ],
    "Commerce": [
      { name: "NMIMS Mumbai", location: "Mumbai, Maharashtra", ranking: "Private Tier 1", placementPercent: 96, fees: "Rs.3L/yr", admissionProbability: "Medium", courses: ["BBA", "B.Com Finance", "B.Com Banking"], specializations: ["Finance", "Banking", "Business Management"] },
      { name: "HR College of Commerce", location: "Mumbai, Maharashtra", ranking: "State Tier 1", placementPercent: 90, fees: "Rs.40,000/yr", admissionProbability: "High", courses: ["B.Com", "BMS", "BAF"], specializations: ["Accounting & Finance", "Business Management", "Banking"] },
      { name: "Symbiosis College of Arts & Commerce", location: "Pune, Maharashtra", ranking: "Autonomous Tier 1", placementPercent: 88, fees: "Rs.80,000/yr", admissionProbability: "High", courses: ["B.Com", "BBA", "B.Com Hons"], specializations: ["Commerce", "Business Administration"] }
    ],
    "Arts": [
      { name: "St. Xavier's College Mumbai", location: "Mumbai, Maharashtra", ranking: "Autonomous Tier 1", placementPercent: 88, fees: "Rs.30,000/yr", admissionProbability: "Medium", courses: ["B.A English", "B.A Sociology", "B.A Psychology"], specializations: ["English Literature", "Sociology", "Psychology"] },
      { name: "Fergusson College Pune", location: "Pune, Maharashtra", ranking: "Autonomous Tier 1", placementPercent: 82, fees: "Rs.25,000/yr", admissionProbability: "High", courses: ["B.A History", "B.A Political Sci", "B.A Psychology"], specializations: ["History", "Political Science", "Psychology"] }
    ],
    "Biology": [
      { name: "Grant Medical College Mumbai", location: "Mumbai, Maharashtra", ranking: "Govt Tier 1", placementPercent: 99, fees: "Rs.25,000/yr", admissionProbability: "Low", courses: ["MBBS"], specializations: ["General Medicine", "Surgery"] },
      { name: "KEM Hospital Mumbai", location: "Mumbai, Maharashtra", ranking: "Govt Tier 1", placementPercent: 98, fees: "Rs.30,000/yr", admissionProbability: "Low", courses: ["MBBS", "B.Sc Nursing"], specializations: ["Medicine", "Nursing"] },
      { name: "D.Y. Patil Medical College", location: "Pune, Maharashtra", ranking: "Private Tier 2", placementPercent: 91, fees: "Rs.5L/yr", admissionProbability: "High", courses: ["MBBS", "B.Pharm", "B.Sc Biotech"], specializations: ["Medicine", "Pharmacy", "Biotechnology"] }
    ]
  },
  "Delhi": {
    "Engineering": [
      { name: "Delhi Technological University (DTU)", location: "New Delhi, Delhi", ranking: "State Tier 1", placementPercent: 97, fees: "Rs.1.2L/yr", admissionProbability: "Low", courses: ["B.Tech CSE", "B.Tech ECE", "B.Tech Math&Computing"], specializations: ["Computer Science", "Software Engineering", "Data Science"] },
      { name: "Netaji Subhas Institute of Technology (NSIT)", location: "New Delhi, Delhi", ranking: "State Tier 1", placementPercent: 96, fees: "Rs.1L/yr", admissionProbability: "Low", courses: ["B.E CSE", "B.E ECE", "B.E IT"], specializations: ["Computer Engineering", "Electronics", "IT"] },
      { name: "IIIT Delhi", location: "New Delhi, Delhi", ranking: "State Tier 1", placementPercent: 97, fees: "Rs.3L/yr", admissionProbability: "Low", courses: ["B.Tech CSE", "B.Tech ECE", "B.Tech AI"], specializations: ["Artificial Intelligence", "Computer Science", "Electronics"] }
    ],
    "Commerce": [
      { name: "SRCC Delhi", location: "New Delhi, Delhi", ranking: "State Tier 1", placementPercent: 97, fees: "Rs.30,000/yr", admissionProbability: "Low", courses: ["B.Com Hons", "B.A Economics"], specializations: ["Commerce", "Economics"] },
      { name: "Lady Shri Ram College", location: "New Delhi, Delhi", ranking: "State Tier 1", placementPercent: 92, fees: "Rs.25,000/yr", admissionProbability: "Low", courses: ["B.Com Hons", "B.A Economics", "BMS"], specializations: ["Commerce", "Business Management", "Economics"] },
      { name: "Ramjas College DU", location: "New Delhi, Delhi", ranking: "State Tier 2", placementPercent: 85, fees: "Rs.20,000/yr", admissionProbability: "Medium", courses: ["B.Com", "B.A Economics", "B.A Statistics"], specializations: ["Commerce", "Statistics"] }
    ],
    "Arts": [
      { name: "St. Stephen's College", location: "New Delhi, Delhi", ranking: "State Tier 1", placementPercent: 87, fees: "Rs.40,000/yr", admissionProbability: "Low", courses: ["B.A English", "B.A History", "B.A Economics"], specializations: ["Literature", "History", "Economics"] },
      { name: "Miranda House DU", location: "New Delhi, Delhi", ranking: "State Tier 1", placementPercent: 85, fees: "Rs.25,000/yr", admissionProbability: "Medium", courses: ["B.A English", "B.A Political Sci", "B.A Sociology"], specializations: ["Political Science", "Gender Studies", "Sociology"] }
    ],
    "Biology": [
      { name: "AIIMS New Delhi", location: "New Delhi, Delhi", ranking: "National Tier 1", placementPercent: 100, fees: "Rs.10,000/yr", admissionProbability: "Low", courses: ["MBBS", "B.Sc Nursing", "B.Sc Allied Health"], specializations: ["Medicine", "Nursing", "Allied Health Sciences"] },
      { name: "Maulana Azad Medical College", location: "New Delhi, Delhi", ranking: "Govt Tier 1", placementPercent: 99, fees: "Rs.20,000/yr", admissionProbability: "Low", courses: ["MBBS"], specializations: ["General Medicine", "Dentistry"] }
    ]
  },
  "Kerala": {
    "Engineering": [
      { name: "College of Engineering Trivandrum (CET)", location: "Thiruvananthapuram, Kerala", ranking: "Govt Tier 1", placementPercent: 93, fees: "Rs.25,000/yr", admissionProbability: "Low", courses: ["B.Tech CSE", "B.Tech ECE", "B.Tech Mech"], specializations: ["Computer Science", "Electronics", "Mechanical"] },
      { name: "Model Engineering College (MEC)", location: "Kochi, Kerala", ranking: "Govt Tier 1", placementPercent: 90, fees: "Rs.30,000/yr", admissionProbability: "Medium", courses: ["B.Tech CSE", "B.Tech IT", "B.Tech ECE"], specializations: ["Computer Science", "Information Technology"] },
      { name: "TKM College of Engineering", location: "Kollam, Kerala", ranking: "Govt Tier 2", placementPercent: 85, fees: "Rs.20,000/yr", admissionProbability: "High", courses: ["B.Tech CSE", "B.Tech Mech", "B.Tech Civil"], specializations: ["Computer Science", "Civil Engineering"] }
    ],
    "Commerce": [
      { name: "Maharajas College Ernakulam", location: "Kochi, Kerala", ranking: "Govt Tier 1", placementPercent: 82, fees: "Rs.15,000/yr", admissionProbability: "Medium", courses: ["B.Com", "BBA", "B.Sc Economics"], specializations: ["Commerce", "Economics", "Business"] },
      { name: "St. Teresa's College", location: "Kochi, Kerala", ranking: "Autonomous Tier 1", placementPercent: 84, fees: "Rs.25,000/yr", admissionProbability: "High", courses: ["B.Com", "BBA", "B.Com Finance"], specializations: ["Finance", "Management"] }
    ],
    "Biology": [
      { name: "Government Medical College Thiruvananthapuram", location: "Thiruvananthapuram, Kerala", ranking: "Govt Tier 1", placementPercent: 98, fees: "Rs.12,000/yr", admissionProbability: "Low", courses: ["MBBS", "B.Sc Nursing"], specializations: ["General Medicine", "Nursing"] },
      { name: "Amrita Institute of Medical Sciences", location: "Kochi, Kerala", ranking: "Private Tier 1", placementPercent: 96, fees: "Rs.3L/yr", admissionProbability: "Medium", courses: ["MBBS", "B.Sc Nursing", "B.Pharm"], specializations: ["Medicine", "Pharmacy", "Nursing"] }
    ],
    "Arts": [
      { name: "St. Albert's College", location: "Kochi, Kerala", ranking: "Autonomous Tier 1", placementPercent: 78, fees: "Rs.20,000/yr", admissionProbability: "High", courses: ["B.A English", "B.A History", "B.A Economics"], specializations: ["Literature", "History"] }
    ]
  },
  "Andhra Pradesh": {
    "Engineering": [
      { name: "JNTU Hyderabad", location: "Hyderabad, Andhra Pradesh", ranking: "State Tier 1", placementPercent: 88, fees: "Rs.70,000/yr", admissionProbability: "Medium", courses: ["B.Tech CSE", "B.Tech ECE", "B.Tech IT"], specializations: ["Computer Science", "Electronics", "IT"] },
      { name: "Andhra University College of Engineering", location: "Visakhapatnam, Andhra Pradesh", ranking: "State Tier 1", placementPercent: 85, fees: "Rs.50,000/yr", admissionProbability: "Medium", courses: ["B.Tech CSE", "B.Tech Mech", "B.Tech ECE"], specializations: ["Computer Science", "Mechanical"] },
      { name: "GITAM University", location: "Visakhapatnam, Andhra Pradesh", ranking: "Private Tier 1", placementPercent: 89, fees: "Rs.1.5L/yr", admissionProbability: "High", courses: ["B.Tech CSE", "B.Tech AI", "B.Tech Data Science"], specializations: ["AI & Data Science", "Software Engineering"] }
    ],
    "Commerce": [
      { name: "Andhra Loyola College", location: "Vijayawada, Andhra Pradesh", ranking: "Autonomous Tier 1", placementPercent: 83, fees: "Rs.25,000/yr", admissionProbability: "High", courses: ["B.Com", "BBA", "B.Com Finance"], specializations: ["Commerce", "Management"] },
      { name: "Sri Venkateswara University", location: "Tirupati, Andhra Pradesh", ranking: "State Tier 1", placementPercent: 80, fees: "Rs.20,000/yr", admissionProbability: "Medium", courses: ["B.Com", "BBA", "M.Com"], specializations: ["Commerce", "Business Administration"] }
    ],
    "Biology": [
      { name: "Andhra Medical College", location: "Visakhapatnam, Andhra Pradesh", ranking: "Govt Tier 1", placementPercent: 97, fees: "Rs.15,000/yr", admissionProbability: "Low", courses: ["MBBS", "B.Sc Nursing"], specializations: ["General Medicine", "Nursing"] },
      { name: "Sri Venkateswara Medical College", location: "Tirupati, Andhra Pradesh", ranking: "Govt Tier 1", placementPercent: 96, fees: "Rs.18,000/yr", admissionProbability: "Low", courses: ["MBBS", "B.Pharm"], specializations: ["Medicine", "Pharmacy"] }
    ],
    "Arts": [
      { name: "Andhra University Arts College", location: "Visakhapatnam, Andhra Pradesh", ranking: "State Tier 1", placementPercent: 72, fees: "Rs.15,000/yr", admissionProbability: "Medium", courses: ["B.A English", "B.A History", "B.A Political Sci"], specializations: ["Literature", "History"] }
    ]
  },
  "Gujarat": {
    "Engineering": [
      { name: "NIT Surat", location: "Surat, Gujarat", ranking: "National Tier 1", placementPercent: 94, fees: "Rs.1.5L/yr", admissionProbability: "Low", courses: ["B.Tech CSE", "B.Tech ECE", "B.Tech Mech"], specializations: ["Computer Science", "Electronics"] },
      { name: "Dhirubhai Ambani Institute (DA-IICT)", location: "Gandhinagar, Gujarat", ranking: "Private Tier 1", placementPercent: 96, fees: "Rs.2.5L/yr", admissionProbability: "Low", courses: ["B.Tech ICT", "B.Tech CSE", "B.Tech MathComp"], specializations: ["ICT", "Computer Science", "Math & Computing"] },
      { name: "LD Engineering College", location: "Ahmedabad, Gujarat", ranking: "Govt Tier 1", placementPercent: 88, fees: "Rs.50,000/yr", admissionProbability: "Medium", courses: ["B.E CSE", "B.E Mech", "B.E Civil"], specializations: ["Computer Engineering", "Mechanical"] }
    ],
    "Commerce": [
      { name: "HL College of Commerce", location: "Ahmedabad, Gujarat", ranking: "State Tier 1", placementPercent: 88, fees: "Rs.20,000/yr", admissionProbability: "Medium", courses: ["B.Com", "BBA", "B.Com Finance"], specializations: ["Commerce", "Finance", "Accountancy"] },
      { name: "Gujarat University Commerce", location: "Ahmedabad, Gujarat", ranking: "State Tier 2", placementPercent: 80, fees: "Rs.15,000/yr", admissionProbability: "High", courses: ["B.Com", "BBA", "M.Com"], specializations: ["Commerce", "Management"] }
    ],
    "Biology": [
      { name: "B.J. Medical College Ahmedabad", location: "Ahmedabad, Gujarat", ranking: "Govt Tier 1", placementPercent: 98, fees: "Rs.20,000/yr", admissionProbability: "Low", courses: ["MBBS", "B.Sc Nursing"], specializations: ["General Medicine", "Nursing"] },
      { name: "GMERS Medical College", location: "Gandhinagar, Gujarat", ranking: "Govt Tier 2", placementPercent: 93, fees: "Rs.25,000/yr", admissionProbability: "Medium", courses: ["MBBS"], specializations: ["General Medicine"] }
    ],
    "Arts": [
      { name: "St. Xavier's College Ahmedabad", location: "Ahmedabad, Gujarat", ranking: "Autonomous Tier 1", placementPercent: 80, fees: "Rs.20,000/yr", admissionProbability: "High", courses: ["B.A English", "B.A Economics", "B.A Sociology"], specializations: ["Literature", "Economics", "Sociology"] }
    ]
  }
};

function getDynamicColleges(state, streamType) {
  const defaultState = mockCollegesDB[state] ? state : "Tamil Nadu";
  let colleges = mockCollegesDB[defaultState][streamType];
  
  if (!colleges) {
    colleges = [];
  }
  return colleges;
}


// Generate Mock School Response
function generateMockSchoolResponse(data) {
  const name = data.name || 'Student';
  const stream = data.stream || data.academicInfo?.stream || 'Science (PCM - Engineering)';
  const interests = data.careerInterests || [];
  const state = data.state || 'Tamil Nadu';
  
  if (stream.includes('PCB') || stream.includes('Medicine') || stream.includes('Biology')) {
    return {
      suitableCourses: [
        { course: "MBBS", reason: "Direct path to becoming a doctor, matches biology interest.", duration: "5.5 years" },
        { course: "B.Sc Biotechnology", reason: "Strong blend of technology and biology.", duration: "3/4 years" },
        { course: "B.Pharm", reason: "Good career in pharmacy and research.", duration: "4 years" }
      ],
      recommendedColleges: getDynamicColleges(state, "Biology"),
      admissionProbability: "Medium",
      scholarships: [
        { name: "KVPY", details: "For basic sciences.", criteria: "Merit in aptitude test", amount: "₹5000/month" }
      ],
      careerPaths: ["Doctor", "Research Scientist", "Pharmacologist"],
      requiredSkills: ["Human Anatomy", "Genetics", "Chemistry", "Empathy"],
      roadmap: [
        { month: "Month 1", title: "NEET Prep", details: "Focus on NCERT Biology and solve mock papers." },
        { month: "Month 2", title: "Advanced Physics & Chem", details: "Master organic chemistry and optics." }
      ],
      jobRoles: [
        { role: "Medical Practitioner", salaryExpectation: "₹8,00,000 - ₹20,00,000 LPA", industryDemand: "Critical" },
        { role: "Biotechnologist", salaryExpectation: "₹5,00,000 - ₹12,00,000 LPA", industryDemand: "High" }
      ],
      industryTrends: ["Precision Medicine", "Telehealth", "Genomic Editing"],
      readinessScore: 82
    };
  } else if (stream.includes('Commerce')) {
    return {
      suitableCourses: [
        { course: "B.Com (Hons)", reason: "Core foundation for finance and accounting.", duration: "3 years" },
        { course: "Chartered Accountancy (CA)", reason: "Highest paying finance professional degree.", duration: "4.5 years" },
        { course: "BBA Finance", reason: "Good for management and corporate roles.", duration: "3 years" }
      ],
      recommendedColleges: getDynamicColleges(state, "Commerce"),
      admissionProbability: "High",
      scholarships: [
        { name: "Aditya Birla Scholarship", details: "For top commerce students.", criteria: "Top rankers", amount: "₹1.5L" }
      ],
      careerPaths: ["Chartered Accountant", "Investment Banker", "Financial Analyst"],
      requiredSkills: ["Accounting", "Financial Modeling", "Taxation", "Economics"],
      roadmap: [
        { month: "Month 1", title: "CA Foundation", details: "Start prep for accounting principles and quantitative aptitude." },
        { month: "Month 2", title: "Excel Mastery", details: "Learn advanced Excel formulas and financial modeling basics." }
      ],
      jobRoles: [
        { role: "Financial Analyst", salaryExpectation: "₹6,00,000 - ₹12,00,000 LPA", industryDemand: "High" },
        { role: "Auditor", salaryExpectation: "₹7,00,000 - ₹15,00,000 LPA", industryDemand: "High" }
      ],
      industryTrends: ["Fintech adoption", "Blockchain in accounting", "Algorithmic trading"],
      readinessScore: 75
    };
  } else if (stream.includes('Arts') || stream.includes('Humanities')) {
    return {
      suitableCourses: [
        { course: "B.A. Psychology", reason: "Deep dive into human behavior.", duration: "3 years" },
        { course: "B.A. Political Science", reason: "Great foundation for civil services.", duration: "3 years" },
        { course: "B.A. English/Journalism", reason: "For media, content, and communications.", duration: "3 years" }
      ],
      recommendedColleges: getDynamicColleges(state, "Arts"),
      admissionProbability: "High",
      scholarships: [
        { name: "National Merit Scholarship", details: "For arts and humanities.", criteria: "Board merit", amount: "₹10,000/yr" }
      ],
      careerPaths: ["Civil Servant", "Psychologist", "Journalist", "HR Professional"],
      requiredSkills: ["Communication", "Critical Thinking", "Research", "Writing"],
      roadmap: [
        { month: "Month 1", title: "UPSC/Aptitude Prep", details: "Read daily newspapers and NCERT basics." },
        { month: "Month 2", title: "Writing & Communication", details: "Start a blog or write essays to improve articulation." }
      ],
      jobRoles: [
        { role: "Content Strategist", salaryExpectation: "₹5,00,000 - ₹10,00,000 LPA", industryDemand: "Medium" },
        { role: "Civil Servant", salaryExpectation: "Govt Pay Scale", industryDemand: "High" }
      ],
      industryTrends: ["Digital Journalism", "Corporate Psychology", "Policy Research"],
      readinessScore: 80
    };
  } else {
    // Default: Science/Engineering
    return {
      suitableCourses: [
        { course: "B.Tech Computer Science", reason: "Highest industry demand, aligns with programming skills.", duration: "4 years" },
        { course: "B.Tech Artificial Intelligence", reason: "Emerging field with lucrative prospects.", duration: "4 years" },
        { course: "B.Sc Data Science", reason: "Strong focus on mathematics and analytics.", duration: "3 years" }
      ],
      recommendedColleges: getDynamicColleges(state, "Engineering"),
      admissionProbability: "Medium",
      scholarships: [
        { name: "Central Sector Scheme", details: "For university/college students.", criteria: "Above 80% in 12th board", amount: "₹10,000/yr" },
        { name: "Inspire Scholarship", details: "For top 1% students.", criteria: "Top 1% in 12th board", amount: "₹80,000/yr" }
      ],
      careerPaths: [
        "Software Development Engineer (SDE)",
        "Data Scientist & Analyst",
        "Technology Entrepreneur"
      ],
      requiredSkills: [
        "Programming Logic (Python or C++)",
        "Calculus & Linear Algebra",
        "Basic Statistics & Probability",
        "Critical Thinking & Problem Solving"
      ],
      roadmap: [
        { month: "Month 1", title: "Build Python Basics", details: "Learn variable types, loops, functions, and standard libraries." },
        { month: "Month 2", title: "Explore Data Structures", details: "Learn lists, dictionaries, tuples, and basic algorithms." }
      ],
      jobRoles: [
        { role: "Software Development Engineer", salaryExpectation: "₹8,00,000 - ₹15,00,000 LPA", industryDemand: "Very High" },
        { role: "AI & ML Engineer", salaryExpectation: "₹10,00,000 - ₹20,00,000 LPA", industryDemand: "Critical" }
      ],
      industryTrends: [
        "Rapid expansion of Generative AI applications.",
        "Increasing shift towards cloud-native architectures."
      ],
      readinessScore: 78
    };
  }
}

// Generate Mock College Response
function generateMockCollegeResponse(data) {
  const dept = data.department || data.academicInfo?.department || 'Engineering / Computer Science (CSE/IT)';
  const currentSkills = data.skills || [];
  const state = data.state || 'Tamil Nadu';

  let streamKey = 'Engineering';
  if (dept.includes('Medicine') || dept.includes('Biology') || dept.includes('Biotech')) streamKey = 'Biology';
  else if (dept.includes('Commerce') || dept.includes('Management') || dept.includes('MBA')) streamKey = 'Commerce';
  else if (dept.includes('Arts') || dept.includes('Law') || dept.includes('Social')) streamKey = 'Arts';

  const collegeList = getDynamicColleges(state, streamKey);

  if (streamKey === 'Biology') {
    return {
      careerRecommendations: [
        { path: "Clinical Research Associate", suitabilityScore: 92 },
        { path: "Biomedical Scientist", suitabilityScore: 85 },
        { path: "Healthcare Administrator", suitabilityScore: 78 }
      ],
      recommendedColleges: collegeList,
      jobRoles: [
        { title: "Clinical Data Analyst", averageSalary: "Rs.6,50,000 - Rs.12,00,000 LPA", demandLevel: "High" },
        { title: "Pharmacovigilance Scientist", averageSalary: "Rs.5,00,000 - Rs.10,00,000 LPA", demandLevel: "High" }
      ],
      skillGapAnalysis: {
        currentSkills: currentSkills,
        requiredSkills: [...currentSkills, "Clinical Trials", "Regulatory Affairs", "Data Analysis"],
        missingSkills: ["Clinical Trials", "Regulatory Affairs"],
        readinessPercentage: 75
      },
      certifications: ["Good Clinical Practice (GCP) Certification", "Certified Clinical Research Professional (CCRP)"],
      internships: [{ companyType: "Pharma Companies", role: "Research Intern", strategy: "Apply through university placement cells and direct LinkedIn outreach to scientists." }],
      placementPrep: [{ area: "Core Domain Knowledge", tasks: "Revise pharmacology, molecular biology, and clinical guidelines." }],
      roadmap: [
        { month: "Month 1", title: "Domain Mastery", details: "Deepen knowledge in specific biological assays or clinical regulations." },
        { month: "Month 2", title: "Certifications", details: "Complete GCP certification." }
      ],
      interviewPrep: [{ round: "Technical Interview", details: "Expect questions on lab techniques, research methodology, and case studies." }],
      industryDemandDescription: "Steady demand in biotech and pharma sectors, especially post-pandemic for research roles.",
      expectedSalaryRange: "Rs.5,00,000 - Rs.12,00,000 LPA"
    };
  } else if (streamKey === 'Commerce') {
    return {
      careerRecommendations: [
        { path: "Financial Analyst", suitabilityScore: 90 },
        { path: "Business Consultant", suitabilityScore: 85 },
        { path: "Risk Advisory", suitabilityScore: 80 }
      ],
      recommendedColleges: collegeList,
      jobRoles: [
        { title: "Financial Analyst", averageSalary: "Rs.6,00,000 - Rs.12,00,000 LPA", demandLevel: "High" },
        { title: "Management Trainee", averageSalary: "Rs.7,00,000 - Rs.15,00,000 LPA", demandLevel: "Medium-High" }
      ],
      skillGapAnalysis: {
        currentSkills: currentSkills,
        requiredSkills: [...currentSkills, "Financial Modeling", "Advanced Excel", "Data Visualization"],
        missingSkills: ["Financial Modeling", "Data Visualization"],
        readinessPercentage: 70
      },
      certifications: ["CFA Level 1", "Financial Modeling & Valuation Analyst (FMVA)", "PowerBI / Tableau Certification"],
      internships: [{ companyType: "Big 4 Consulting", role: "Analyst Intern", strategy: "Network with alumni, participate in case study competitions." }],
      placementPrep: [{ area: "Case Interviews", tasks: "Practice guesstimates and business case studies. Read financial news daily." }],
      roadmap: [
        { month: "Month 1", title: "Excel & Modeling", details: "Master financial modeling and advanced Excel." },
        { month: "Month 2", title: "Case Studies", details: "Solve 2-3 consulting case studies weekly." }
      ],
      interviewPrep: [
        { round: "Case Interview", details: "Structured problem solving, market sizing, and profitability analysis." },
        { round: "HR/Behavioral", details: "Focus on leadership, teamwork, and handling pressure." }
      ],
      industryDemandDescription: "High demand for analysts who can bridge business strategy with data.",
      expectedSalaryRange: "Rs.6,00,000 - Rs.15,00,000 LPA"
    };
  } else if (streamKey === 'Arts') {
    return {
      careerRecommendations: [
        { path: "Corporate Lawyer / Legal Advisor", suitabilityScore: 92 },
        { path: "Policy Researcher", suitabilityScore: 85 },
        { path: "Corporate Communications", suitabilityScore: 80 }
      ],
      recommendedColleges: collegeList,
      jobRoles: [
        { title: "Legal Associate", averageSalary: "Rs.7,00,000 - Rs.14,00,000 LPA", demandLevel: "Medium" },
        { title: "Policy Analyst", averageSalary: "Rs.5,00,000 - Rs.10,00,000 LPA", demandLevel: "Medium" }
      ],
      skillGapAnalysis: {
        currentSkills: currentSkills,
        requiredSkills: [...currentSkills, "Contract Drafting", "Legal Research", "Negotiation"],
        missingSkills: ["Contract Drafting", "Negotiation"],
        readinessPercentage: 80
      },
      certifications: ["Certificate in Corporate Law", "Intellectual Property Rights (IPR) Certification"],
      internships: [{ companyType: "Law Firms / Think Tanks", role: "Legal Intern", strategy: "Apply directly to partners with writing samples." }],
      placementPrep: [{ area: "Drafting & Research", tasks: "Improve drafting skills and familiarity with legal databases (Manupatra, SCC)." }],
      roadmap: [{ month: "Month 1", title: "Core Skills", details: "Focus on drafting commercial contracts and reading landmark judgments." }],
      interviewPrep: [{ round: "Technical Round", details: "Discussion on latest legal amendments and practical application of laws." }],
      industryDemandDescription: "Consistent demand for corporate law and compliance professionals.",
      expectedSalaryRange: "Rs.5,00,000 - Rs.14,00,000 LPA"
    };
  } else {
    const missing = ["React", "System Design", "Cloud Systems"].filter(s => !currentSkills.includes(s)).slice(0, 3);
    return {
      careerRecommendations: [
        { path: "Full-Stack Software Engineer", suitabilityScore: 92 },
        { path: "Data Platform / Analytics Engineer", suitabilityScore: 85 }
      ],
      recommendedColleges: collegeList,
      jobRoles: [
        { title: "Associate Software Engineer", averageSalary: "Rs.7,50,000 - Rs.12,00,000 LPA", demandLevel: "High" },
        { title: "Backend Engineer", averageSalary: "Rs.9,00,000 - Rs.14,00,000 LPA", demandLevel: "High" }
      ],
      skillGapAnalysis: {
        currentSkills: currentSkills,
        requiredSkills: [...currentSkills, ...missing],
        missingSkills: missing,
        readinessPercentage: 80
      },
      certifications: ["AWS Certified Solutions Architect", "Meta Front-End Developer"],
      internships: [{ companyType: "Product Startups", role: "SDE Intern", strategy: "Focus on building full-stack projects and applying via AngelList/LinkedIn." }],
      placementPrep: [{ area: "Data Structures & Algorithms", tasks: "Solve 150+ LeetCode questions (Arrays, DP, Graphs)." }],
      roadmap: [
        { month: "Month 1", title: "Master DSA", details: "Daily DSA practice." },
        { month: "Month 2", title: "Backend Dev", details: "Build REST APIs." }
      ],
      interviewPrep: [
        { round: "Coding Round", details: "2-3 algorithmic problems in 60-90 minutes." },
        { round: "System Design", details: "API design and scaling strategies." }
      ],
      industryDemandDescription: "High demand for developers who understand both backend and frontend.",
      expectedSalaryRange: "Rs.6,50,000 - Rs.14,00,000 LPA"
    };
  }
}
// Generate Career Assessment Report
export const generateAssessmentReport = async (studentProfile) => {
  const genAI = getGeminiClient();
  const isSchool = studentProfile.educationType === 'school';
  
  if (!genAI) {
    console.log('Using Mock Gemini Generator (No API Key available)...');
    return isSchool ? generateMockSchoolResponse(studentProfile) : generateMockCollegeResponse(studentProfile);
  }

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = isSchool 
    ? `Analyze this School Student profile and provide a career assessment in JSON format.
       
       Student Profile:
       - Name: ${studentProfile.name}
       - Age: ${studentProfile.age}
       - State: ${studentProfile.state}
       - District: ${studentProfile.district}
       - Board: ${studentProfile.academicInfo?.board}
       - Marks/Cutoff: ${studentProfile.academicInfo?.marks}
       - Preferred Location: ${studentProfile.academicInfo?.preferredLocation}
       - Subject Interests: ${studentProfile.subjectInterests?.join(', ')}
       - Career Interests: ${studentProfile.careerInterests?.join(', ')}
       
       IMPORTANT: For 'recommendedColleges', you MUST prioritize state universities, regional government colleges, and autonomous institutions located in the student's State (${studentProfile.state}). Do NOT exclusively return Tier-1 national institutes (like IITs/NITs) unless specifically relevant. Ensure colleges match the student's specialization.

       Provide EXACTLY this JSON structure (return only raw valid JSON, no explanations, no markdown blocks):
       {
         "suitableCourses": [
           { "course": "course name", "reason": "reason matching interest", "duration": "years" }
         ],
         "recommendedColleges": [
           { "name": "college name", "location": "location", "ranking": "rank description", "placementPercent": 90, "fees": "fees desc", "admissionProbability": "High/Medium/Low" }
         ],
         "admissionProbability": "High/Medium/Low",
         "scholarships": [
           { "name": "scholarship name", "details": "desc", "criteria": "criteria", "amount": "amt" }
         ],
         "careerPaths": ["path 1", "path 2"],
         "requiredSkills": ["skill 1", "skill 2"],
         "roadmap": [
           { "month": "Month 1", "title": "short title", "details": "description of tasks" }
         ],
         "jobRoles": [
           { "role": "job role", "salaryExpectation": "salary range", "industryDemand": "High/Medium/Low" }
         ],
         "industryTrends": ["trend 1", "trend 2"],
         "readinessScore": 75
       }`
    : `Analyze this College Student profile and provide a career assessment in JSON format.
       
       Student Profile:
       - Name: ${studentProfile.name}
       - State: ${studentProfile.state}
       - District: ${studentProfile.district}
       - Degree: ${studentProfile.academicInfo?.degree}
       - Department: ${studentProfile.academicInfo?.department}
       - Current Year: ${studentProfile.academicInfo?.currentYear}
       - CGPA: ${studentProfile.academicInfo?.cgpa}
       - Skills: ${studentProfile.skills?.join(', ')}
       - Career Interests: ${studentProfile.careerInterests?.join(', ')}
       
       IMPORTANT: For 'recommendedColleges', you MUST prioritize state universities, regional government colleges, and autonomous institutions located in the student's State (${studentProfile.state}). Do NOT exclusively return Tier-1 national institutes (like IITs/NITs) unless specifically relevant. Ensure colleges match the student's specialization.

       Provide EXACTLY this JSON structure (return only raw valid JSON, no explanations, no markdown blocks):
       {
         "careerRecommendations": [
           { "path": "career path", "suitabilityScore": 90 }
         ],
         "jobRoles": [
           { "title": "job role", "averageSalary": "salary range", "demandLevel": "High/Medium/Low" }
         ],
         "skillGapAnalysis": {
           "currentSkills": ["skill 1", "skill 2"],
           "requiredSkills": ["required skill 1", "required skill 2"],
           "missingSkills": ["missing skill 1", "missing skill 2"],
           "readinessPercentage": 80
         },
         "certifications": ["cert 1", "cert 2"],
         "internships": [
           { "companyType": "type", "role": "role name", "strategy": "how to apply/secure" }
         ],
         "placementPrep": [
           { "area": "focus area", "tasks": "tasks to do" }
         ],
         "roadmap": [
           { "month": "Month 1", "title": "short title", "details": "description of learning" }
         ],
         "interviewPrep": [
           { "round": "round description", "details": "prep guide details" }
         ],
         "industryDemandDescription": "overall demand description",
         "expectedSalaryRange": "salary range"
       }`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const cleanedText = cleanJsonString(text);
    return JSON.parse(cleanedText);
  } catch (err) {
    console.error('Gemini API Assessment failed, falling back to mock response:', err);
    return isSchool ? generateMockSchoolResponse(studentProfile) : generateMockCollegeResponse(studentProfile);
  }
};

// Career Chatbot Counseling response
export const generateChatbotResponse = async (chatHistory, userMessage, studentProfile) => {
  const genAI = getGeminiClient();
  const profileSummary = studentProfile 
    ? `Student profile: Name=${studentProfile.name}, Level=${studentProfile.educationType}, Interests=${studentProfile.careerInterests?.join(', ')}, Skills=${studentProfile.skills?.join(', ')}`
    : 'Student has not filled the profile form yet.';

  if (!genAI) {
    console.log('Using Mock Chatbot response...');
    // Generate intelligent mock response based on user keywords
    const msg = userMessage.toLowerCase();
    let reply = `That is an excellent question! As your AI Career Counselor, I recommend looking into standard industry paths. Since you are in the program, setting milestones like learning programming, participating in hackathons, and refining your resume will be highly beneficial.`;
    
    if (msg.includes('cse') || msg.includes('computer science') || msg.includes('marks')) {
      reply = `To get Computer Science and Engineering (CSE), most top-tier colleges look for a board score of 90%+ or a high cut-off (e.g., 185-195/200 for state counselings). If your cutoff matches this, you stand a strong chance! Let's check college eligibility and admission probabilities in the comparison tab of your dashboard.`;
    } else if (msg.includes('ai') || msg.includes('artificial intelligence') || msg.includes('machine learning')) {
      reply = `To become an AI Engineer, here is a step-by-step path: 
1. Build solid foundations in Mathematics (Linear Algebra, Calculus, and Probability).
2. Master Python, along with data libraries (NumPy, Pandas).
3. Learn Machine Learning algorithms (Supervised/Unsupervised) with Scikit-Learn.
4. Study Deep Learning (Neural Networks, CNNs, RNNs) with PyTorch or TensorFlow.
5. Build and host 2-3 portfolio projects on GitHub showing custom model training.`;
    } else if (msg.includes('placement') || msg.includes('job') || msg.includes('interview')) {
      reply = `For placement preparation, focus on three pillars:
1. **Data Structures & Algorithms (DSA):** Solve arrays, sorting, strings, and trees on LeetCode. Aim for 120+ medium problems.
2. **Core CS Subjects:** Be ready for database queries (SQL indexing, normalization) and operating systems concepts.
3. **Projects:** Have 2 projects hosted online where you can explain the system architecture. We have detailed month-wise placement checklists in your Dashboard under the "Roadmap" section!`;
    } else if (msg.includes('resume')) {
      reply = `A strong resume should be 1-page, formatted with clean sections: Education, Projects, Skills, and Experience. Use the 'STAR' method (Situation, Task, Action, Result) for project descriptions, and link your GitHub and LinkedIn profiles. Premium members can upload their resume directly in the Landing page for an instant AI Resume Score!`;
    }
    
    return { response: reply };
  }

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  // Format chat history for Gemini API
  const contents = chatHistory.map(h => ({
    role: h.role === 'user' ? 'user' : 'model',
    parts: [{ text: h.message }]
  }));

  // Append context and user prompt
  const systemPrompt = `You are a supportive, knowledgeable AI Career Counselor.
    Context about the current student: ${profileSummary}.
    Be professional, direct, encouraging, and provide step-by-step guidance. Keep your answers brief (1-3 paragraphs) and use bullet points where necessary.`;

  contents.unshift({
    role: 'user',
    parts: [{ text: systemPrompt }]
  });
  
  contents.push({
    role: 'user',
    parts: [{ text: userMessage }]
  });

  try {
    const result = await model.generateContent({ contents });
    return { response: result.response.text() };
  } catch (err) {
    console.error('Gemini API Chatbot failed:', err);
    return { response: `I'm having a brief issue connecting to my brain right now. However, based on your question: "${userMessage}", I recommend reviewing the learning resources and roadmap generated in your main dashboard! Let me know if you need specific details about courses or skills.` };
  }
};


// ============================================================
// Subject Domain Definitions — Complete, stream-aware map
// Every subject maps to its STRICT academic domain
// ============================================================
const SUBJECT_DOMAIN_MAP = {
  // ── SCHOOL BIOLOGY stream ─────────────────────────────────
  'Biology':               { domain: 'Biology', keywords: 'cells, genetics, photosynthesis, respiration, ecology, human anatomy, evolution, organisms, cell division', level: 'school', stream: 'Biology' },
  'Genetics':              { domain: 'Genetics', keywords: 'DNA, RNA, heredity, Mendel laws, chromosomes, mutations, gene expression, alleles, dominant recessive', level: 'school', stream: 'Biology' },
  'Human Anatomy':         { domain: 'Human Anatomy & Physiology', keywords: 'skeletal system, muscular system, nervous system, circulatory system, respiratory system, digestive system, organs', level: 'school', stream: 'Biology' },
  'Biotechnology':         { domain: 'Biotechnology', keywords: 'genetic engineering, PCR, recombinant DNA, CRISPR, fermentation, bioreactors, transgenic organisms, applications in medicine', level: 'school', stream: 'Biology' },
  'Ecology':               { domain: 'Ecology & Environment', keywords: 'food chains, ecosystems, biodiversity, conservation, pollution, climate change, nutrient cycles, population dynamics', level: 'school', stream: 'Biology' },
  // ── SCHOOL COMMERCE stream ────────────────────────────────
  'Accounting':            { domain: 'Accounting & Bookkeeping', keywords: 'journal entries, ledger, trial balance, balance sheet, income statement, debit credit, depreciation, financial statements', level: 'school', stream: 'Commerce' },
  'Economics':             { domain: 'Economics', keywords: 'demand supply, elasticity, GDP, inflation, market structures, monopoly, fiscal policy, monetary policy, trade', level: 'school', stream: 'Commerce' },
  'Business Studies':      { domain: 'Business Studies & Management', keywords: 'organisation, management principles, planning, controlling, marketing, HR, business environment, entrepreneurship', level: 'school', stream: 'Commerce' },
  'Finance':               { domain: 'Finance & Financial Management', keywords: 'capital, investment, interest rates, stocks, bonds, risk, return, working capital, budgeting, financial ratios', level: 'school', stream: 'Commerce' },
  'Marketing':             { domain: 'Marketing & Consumer Behaviour', keywords: 'market segmentation, branding, advertising, pricing, distribution, consumer behaviour, product life cycle, 4Ps', level: 'school', stream: 'Commerce' },
  // ── SCHOOL ARTS stream ────────────────────────────────────
  'History':               { domain: 'History', keywords: 'ancient civilizations, medieval period, colonialism, Indian independence, world wars, revolution, empires, historical events', level: 'school', stream: 'Arts' },
  'Geography':             { domain: 'Geography', keywords: 'landforms, climate zones, rivers, mountains, continents, population, natural resources, maps, Indian geography', level: 'school', stream: 'Arts' },
  'Literature':            { domain: 'English Literature & Prose', keywords: 'novels, poetry, drama, literary devices, authors, themes, imagery, symbolism, Shakespeare, Indian authors', level: 'school', stream: 'Arts' },
  'Psychology':            { domain: 'Psychology', keywords: 'cognition, perception, memory, learning, motivation, personality, mental health, Freud, Maslow, behaviour therapy', level: 'school', stream: 'Arts' },
  'Sociology':             { domain: 'Sociology', keywords: 'social institutions, culture, society, stratification, socialization, deviance, caste, religion, family structure', level: 'school', stream: 'Arts' },
  // ── SCHOOL MATHEMATICS stream ─────────────────────────────
  'Algebra':               { domain: 'Algebra', keywords: 'linear equations, quadratic equations, polynomials, inequalities, functions, sets, matrices, sequences and series', level: 'school', stream: 'Mathematics' },
  'Geometry':              { domain: 'Geometry', keywords: 'triangles, circles, polygons, congruence, similarity, area, volume, coordinate geometry, theorems, proofs', level: 'school', stream: 'Mathematics' },
  'Trigonometry':          { domain: 'Trigonometry', keywords: 'sine cosine tangent, trigonometric ratios, identities, inverse functions, applications, angle of elevation, circle theorems', level: 'school', stream: 'Mathematics' },
  'Calculus':              { domain: 'Calculus', keywords: 'limits, derivatives, differentiation rules, integration, fundamental theorem, applications of calculus, maxima minima', level: 'school', stream: 'Mathematics' },
  'Statistics':            { domain: 'Statistics & Probability', keywords: 'mean median mode, standard deviation, probability, distributions, permutations, combinations, data interpretation', level: 'school', stream: 'Mathematics' },
  // ── COLLEGE ENGINEERING / CS stream ──────────────────────
  'Programming':                  { domain: 'Computer Programming', keywords: 'algorithms, data types, loops, functions, OOP concepts, debugging, Python, Java, C++, recursion', level: 'college', stream: 'Engineering' },
  'Data Structures':              { domain: 'Data Structures & Algorithms (DSA)', keywords: 'arrays, linked lists, trees, graphs, stacks, queues, sorting algorithms, searching, dynamic programming, Big-O notation', level: 'college', stream: 'Engineering' },
  'Database Management Systems':  { domain: 'Database Management Systems (DBMS)', keywords: 'SQL SELECT JOIN, normalization, indexing, transactions, ACID properties, stored procedures, ER diagram, relational algebra', level: 'college', stream: 'Engineering' },
  'Web Development':              { domain: 'Web Development', keywords: 'HTML, CSS, JavaScript, React, REST APIs, HTTP methods, DOM, responsive design, Node.js, routing', level: 'college', stream: 'Engineering' },
  'Artificial Intelligence':      { domain: 'Artificial Intelligence & Machine Learning', keywords: 'supervised learning, neural networks, regression, classification, training data, overfitting, deep learning, NLP', level: 'college', stream: 'Engineering' },
  'Cloud Computing':              { domain: 'Cloud Computing', keywords: 'AWS, Azure, GCP, IaaS PaaS SaaS, virtualization, containers, Docker, Kubernetes, serverless, load balancing', level: 'college', stream: 'Engineering' },
  // ── COLLEGE COMMERCE / MANAGEMENT stream ─────────────────
  'Financial Accounting':   { domain: 'Financial Accounting', keywords: 'journal entries, ledger accounts, trial balance, balance sheet, profit and loss, depreciation, cash flow, audit', level: 'college', stream: 'Commerce' },
  'Corporate Finance':      { domain: 'Corporate Finance', keywords: 'capital structure, WACC, NPV, IRR, dividend policy, mergers acquisitions, capital budgeting, risk return', level: 'college', stream: 'Commerce' },
  'Taxation':               { domain: 'Taxation', keywords: 'income tax, GST, direct indirect tax, tax slabs, deductions, TDS, corporate tax, advance tax, tax planning', level: 'college', stream: 'Commerce' },
  'Business Analytics':     { domain: 'Business Analytics & Data', keywords: 'data visualization, KPIs, dashboards, regression analysis, Excel, Power BI, business intelligence, data-driven decisions', level: 'college', stream: 'Commerce' },
  'Investment Management':  { domain: 'Investment & Portfolio Management', keywords: 'equity, bonds, mutual funds, portfolio theory, CAPM, risk diversification, derivatives, stock market, SIP', level: 'college', stream: 'Commerce' },
  // ── COLLEGE ARTS / HUMANITIES stream ─────────────────────
  'Communication Skills':   { domain: 'Communication Skills & Soft Skills', keywords: 'verbal communication, written communication, listening skills, presentation, interpersonal skills, public speaking, email writing', level: 'college', stream: 'Arts' },
  'Journalism':             { domain: 'Journalism & Mass Communication', keywords: 'news reporting, editorial writing, media ethics, press freedom, digital journalism, investigative journalism, headline writing', level: 'college', stream: 'Arts' },
  'Public Administration':  { domain: 'Public Administration & Governance', keywords: 'government policy, civil services, bureaucracy, public sector, welfare schemes, constitutional bodies, decentralization', level: 'college', stream: 'Arts' },
  'Research Methods':       { domain: 'Research Methods & Methodology', keywords: 'qualitative quantitative research, hypothesis, data collection, sampling, literature review, research design, citations', level: 'college', stream: 'Arts' },
  // ── COLLEGE BIOLOGY / LIFE SCIENCES stream ───────────────
  'Microbiology':          { domain: 'Microbiology', keywords: 'bacteria, viruses, fungi, sterilization, culture media, antibiotics, microbial metabolism, pathogen, infection control', level: 'college', stream: 'Biology' },
  'Human Physiology':      { domain: 'Human Physiology', keywords: 'organ systems, homeostasis, hormones, nervous system, cardiac cycle, respiratory physiology, digestion, kidney function', level: 'college', stream: 'Biology' },
  'Molecular Biology':     { domain: 'Molecular Biology', keywords: 'DNA replication, transcription, translation, proteins, RNA types, gene regulation, CRISPR, PCR, gel electrophoresis', level: 'college', stream: 'Biology' },
  // ── Legacy / fallback subjects ────────────────────────────
  'Mathematics':           { domain: 'Mathematics', keywords: 'algebra, geometry, arithmetic, calculus, trigonometry, statistics, number theory', level: 'school', stream: 'Mathematics' },
  'Physics':               { domain: 'Physics', keywords: 'mechanics, thermodynamics, optics, electricity, magnetism, waves, quantum physics', level: 'school', stream: 'Science' },
  'Chemistry':             { domain: 'Chemistry', keywords: 'periodic table, chemical reactions, bonding, acids and bases, organic chemistry, moles', level: 'school', stream: 'Science' },
  'English':               { domain: 'English Language & Literature', keywords: 'grammar, comprehension, vocabulary, essay writing, prose, poetry, literary devices', level: 'school', stream: 'Arts' },
  'General Knowledge':     { domain: 'General Knowledge & Current Affairs', keywords: 'world history, geography, Indian polity, sports, science facts, important events', level: 'school', stream: 'General' },
  'Aptitude':              { domain: 'Quantitative Aptitude & Logical Reasoning', keywords: 'ratio, percentage, time and work, profit and loss, number series, logical puzzles, data interpretation', level: 'school', stream: 'General' },
  'Data Structures & Algorithms': { domain: 'Data Structures & Algorithms (DSA)', keywords: 'arrays, linked lists, trees, graphs, sorting, searching, dynamic programming, Big-O notation', level: 'college', stream: 'Engineering' },
  'Aptitude & Reasoning':  { domain: 'Aptitude Reasoning for Placements', keywords: 'quantitative aptitude, logical reasoning, verbal ability, number series, puzzles, data interpretation', level: 'college', stream: 'Engineering' },
  'Database (SQL)':        { domain: 'Database Management Systems & SQL', keywords: 'SELECT queries, JOINs, normalization, indexing, transactions, stored procedures, DBMS concepts', level: 'college', stream: 'Engineering' },
  'AI/ML Fundamentals':    { domain: 'Artificial Intelligence & Machine Learning', keywords: 'supervised learning, neural networks, regression, classification, training data, overfitting, deep learning', level: 'college', stream: 'Engineering' },
  'Commerce':              { domain: 'Commerce, Accountancy & Economics', keywords: 'journal entries, trial balance, GDP, demand and supply, market structures, taxation, banking', level: 'college', stream: 'Commerce' },
  'Arts':                  { domain: 'Arts — History, Geography & Literature', keywords: 'world history, ancient civilizations, Indian geography, rivers, literature authors, art movements', level: 'college', stream: 'Arts' },
  'Engineering':           { domain: 'Core Engineering Concepts', keywords: 'circuit analysis, mechanics of materials, thermodynamics, signal processing, fluid dynamics', level: 'college', stream: 'Engineering' },
  'Science':               { domain: 'Applied Sciences', keywords: 'scientific method, experiments, biology, chemistry, physics, applied research', level: 'school', stream: 'Science' },
};

// ============================================================
// Per-subject mock question banks (real exam-style questions)
// Used as fallback when Gemini API key is not configured
// ============================================================
const MOCK_QUESTION_BANKS = {
  'Mathematics': [
    { question: 'What is the value of sin(90°)?', options: ['0', '1', '-1', '0.5'], answer: '1' },
    { question: 'If x² - 5x + 6 = 0, what are the roots?', options: ['2 and 3', '1 and 6', '-2 and -3', '2 and -3'], answer: '2 and 3' },
    { question: 'What is the area of a circle with radius 7 cm?', options: ['154 cm²', '44 cm²', '49 cm²', '22 cm²'], answer: '154 cm²' },
    { question: 'The sum of interior angles of a hexagon is:', options: ['540°', '720°', '360°', '900°'], answer: '720°' },
    { question: 'What is the LCM of 12 and 18?', options: ['6', '36', '72', '24'], answer: '36' },
    { question: 'If a = 3 and b = 4, what is (a² + b²)?', options: ['25', '7', '12', '49'], answer: '25' },
    { question: 'The derivative of x³ is:', options: ['3x', '3x²', 'x²', '2x³'], answer: '3x²' },
  ],
  'Physics': [
    { question: "Newton's Second Law of Motion states that Force =", options: ['Mass × Velocity', 'Mass × Acceleration', 'Mass / Acceleration', 'Velocity / Time'], answer: 'Mass × Acceleration' },
    { question: 'What is the SI unit of electric current?', options: ['Volt', 'Watt', 'Ampere', 'Ohm'], answer: 'Ampere' },
    { question: 'Which type of wave does NOT require a medium to travel?', options: ['Sound wave', 'Water wave', 'Electromagnetic wave', 'Seismic wave'], answer: 'Electromagnetic wave' },
    { question: 'The focal length of a convex lens is:', options: ['Negative', 'Zero', 'Positive', 'Infinite'], answer: 'Positive' },
    { question: 'What is the speed of light in vacuum?', options: ['3 × 10⁸ m/s', '3 × 10⁶ m/s', '3 × 10¹⁰ m/s', '3 × 10⁴ m/s'], answer: '3 × 10⁸ m/s' },
    { question: 'Kinetic energy is defined as:', options: ['mgh', '½mv²', 'mv', 'Fd'], answer: '½mv²' },
    { question: 'Which phenomenon explains why sky is blue?', options: ['Reflection', 'Refraction', 'Dispersion', 'Scattering'], answer: 'Scattering' },
  ],
  'Chemistry': [
    { question: 'What is the atomic number of Carbon?', options: ['6', '8', '12', '14'], answer: '6' },
    { question: 'Which gas is produced when zinc reacts with dilute H₂SO₄?', options: ['Oxygen', 'Carbon dioxide', 'Hydrogen', 'Nitrogen'], answer: 'Hydrogen' },
    { question: 'The pH of a neutral solution is:', options: ['0', '7', '14', '5'], answer: '7' },
    { question: 'Which is the most electronegative element?', options: ['Oxygen', 'Chlorine', 'Fluorine', 'Nitrogen'], answer: 'Fluorine' },
    { question: 'Avogadro\'s number is approximately:', options: ['6.022 × 10²³', '6.022 × 10²²', '3.011 × 10²³', '1.204 × 10²⁴'], answer: '6.022 × 10²³' },
    { question: 'Which type of bond is present in NaCl?', options: ['Covalent', 'Ionic', 'Metallic', 'Hydrogen'], answer: 'Ionic' },
    { question: 'Organic compounds always contain which element?', options: ['Oxygen', 'Nitrogen', 'Carbon', 'Hydrogen'], answer: 'Carbon' },
  ],
  'Biology': [
    { question: 'What is the powerhouse of the cell?', options: ['Nucleus', 'Ribosome', 'Mitochondria', 'Golgi body'], answer: 'Mitochondria' },
    { question: 'Which process do plants use to make their own food?', options: ['Respiration', 'Fermentation', 'Photosynthesis', 'Digestion'], answer: 'Photosynthesis' },
    { question: 'DNA stands for:', options: ['Deoxyribonucleic Acid', 'Diribonucleic Acid', 'Deoxyribonitric Acid', 'Dinucleotide Acid'], answer: 'Deoxyribonucleic Acid' },
    { question: 'Which blood group is the universal donor?', options: ['A', 'B', 'AB', 'O'], answer: 'O' },
    { question: 'Chromosomes are composed of:', options: ['RNA and Proteins', 'DNA and Proteins', 'DNA and Lipids', 'RNA and Lipids'], answer: 'DNA and Proteins' },
    { question: 'Which organ produces insulin?', options: ['Liver', 'Kidney', 'Pancreas', 'Spleen'], answer: 'Pancreas' },
    { question: 'The process of cell division in somatic cells is called:', options: ['Meiosis', 'Mitosis', 'Budding', 'Fission'], answer: 'Mitosis' },
  ],
  'English': [
    { question: 'Which literary device involves comparing two things using "like" or "as"?', options: ['Metaphor', 'Simile', 'Personification', 'Hyperbole'], answer: 'Simile' },
    { question: 'In the sentence "She was running fast", "fast" is a/an:', options: ['Adjective', 'Noun', 'Adverb', 'Preposition'], answer: 'Adverb' },
    { question: 'The plural of "criterion" is:', options: ['Criterias', 'Criterion', 'Criteria', 'Criterions'], answer: 'Criteria' },
    { question: 'Which tense is used in: "He has been working here for 5 years"?', options: ['Simple Past', 'Present Perfect Continuous', 'Past Perfect', 'Present Continuous'], answer: 'Present Perfect Continuous' },
    { question: 'A group of words that contains a subject and a predicate is called a:', options: ['Phrase', 'Clause', 'Word', 'Paragraph'], answer: 'Clause' },
    { question: 'Who wrote "Romeo and Juliet"?', options: ['Charles Dickens', 'Jane Austen', 'William Shakespeare', 'John Keats'], answer: 'William Shakespeare' },
    { question: 'What is the antonym of "benevolent"?', options: ['Kind', 'Generous', 'Malevolent', 'Charitable'], answer: 'Malevolent' },
  ],
  'General Knowledge': [
    { question: 'Who is known as the Father of the Indian Constitution?', options: ['Mahatma Gandhi', 'Jawaharlal Nehru', 'B.R. Ambedkar', 'Sardar Patel'], answer: 'B.R. Ambedkar' },
    { question: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Saturn'], answer: 'Mars' },
    { question: 'The 2024 Olympic Games were held in:', options: ['Tokyo', 'London', 'Paris', 'Los Angeles'], answer: 'Paris' },
    { question: 'Which is the longest river in India?', options: ['Brahmaputra', 'Yamuna', 'Godavari', 'Ganga'], answer: 'Ganga' },
    { question: 'The chemical formula of water is:', options: ['H₂O₂', 'HO', 'H₂O', 'H₃O'], answer: 'H₂O' },
    { question: 'Who invented the telephone?', options: ['Thomas Edison', 'Nikola Tesla', 'Alexander Graham Bell', 'James Watt'], answer: 'Alexander Graham Bell' },
    { question: 'Which country has the largest population in the world?', options: ['USA', 'China', 'India', 'Russia'], answer: 'India' },
  ],
  'Aptitude': [
    { question: 'If a train travels 360 km in 4 hours, what is its speed in km/h?', options: ['80', '90', '70', '100'], answer: '90' },
    { question: 'A shopkeeper buys an item for ₹200 and sells it for ₹240. What is the profit %?', options: ['15%', '20%', '25%', '10%'], answer: '20%' },
    { question: 'Find the next term: 2, 4, 8, 16, __', options: ['18', '24', '32', '30'], answer: '32' },
    { question: 'If 6 men can complete a job in 10 days, how many days will 10 men take?', options: ['4', '6', '8', '12'], answer: '6' },
    { question: '25% of 480 is:', options: ['100', '120', '140', '96'], answer: '120' },
    { question: 'A pipe fills a tank in 4 hours. How much of the tank is filled in 1 hour?', options: ['1/3', '1/2', '1/4', '1/5'], answer: '1/4' },
    { question: 'The average of 5, 10, 15, 20, 25 is:', options: ['13', '15', '17', '12'], answer: '15' },
  ],
  'Programming': [
    { question: 'Which data type is used to store a single character in C++?', options: ['int', 'float', 'char', 'string'], answer: 'char' },
    { question: 'What does OOP stand for?', options: ['Object-Oriented Programming', 'Open Ordered Processing', 'Object Oriented Protocol', 'Open Object Programming'], answer: 'Object-Oriented Programming' },
    { question: 'Which keyword is used to inherit a class in Java?', options: ['import', 'implements', 'extends', 'inherits'], answer: 'extends' },
    { question: 'What is the time complexity of Binary Search?', options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], answer: 'O(log n)' },
    { question: 'In Python, which function returns the length of a list?', options: ['size()', 'count()', 'len()', 'length()'], answer: 'len()' },
    { question: 'What does the "this" keyword refer to in JavaScript?', options: ['Parent class', 'Current object context', 'Global scope', 'Next function'], answer: 'Current object context' },
    { question: 'Which of these is NOT a programming paradigm?', options: ['Functional', 'Object-Oriented', 'Relational', 'Procedural'], answer: 'Relational' },
  ],
  'Data Structures & Algorithms': [
    { question: 'Which data structure uses LIFO (Last In, First Out) order?', options: ['Queue', 'Stack', 'Linked List', 'Tree'], answer: 'Stack' },
    { question: 'What is the worst-case time complexity of QuickSort?', options: ['O(n log n)', 'O(n)', 'O(n²)', 'O(log n)'], answer: 'O(n²)' },
    { question: 'In a Binary Search Tree, the left child node is always:', options: ['Greater than parent', 'Equal to parent', 'Less than parent', 'Random'], answer: 'Less than parent' },
    { question: 'Which traversal visits nodes in the order: Left → Root → Right?', options: ['Pre-order', 'Post-order', 'In-order', 'Level-order'], answer: 'In-order' },
    { question: 'A hash table provides average case time complexity of ___ for search.', options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], answer: 'O(1)' },
    { question: 'Dijkstra\'s algorithm is used for:', options: ['Sorting arrays', 'Finding shortest paths', 'Balancing trees', 'String matching'], answer: 'Finding shortest paths' },
    { question: 'Which data structure is best for implementing a priority queue?', options: ['Array', 'Linked List', 'Heap', 'Stack'], answer: 'Heap' },
  ],
  'Aptitude & Reasoning': [
    { question: 'If APPLE is coded as BQQMF, how is MANGO coded?', options: ['NBOHP', 'NANHP', 'LZMFN', 'OBOIQ'], answer: 'NBOHP' },
    { question: 'A man walks 5 km North, then 3 km East. How far is he from the start?', options: ['8 km', '√34 km', '4 km', '6 km'], answer: '√34 km' },
    { question: 'Find the odd one out: 121, 144, 169, 196, 225, 250', options: ['121', '225', '250', '196'], answer: '250' },
    { question: '40% of what number is 120?', options: ['200', '250', '300', '350'], answer: '300' },
    { question: 'In a row, Ravi is 7th from left and 13th from right. Total students:', options: ['18', '19', '20', '21'], answer: '19' },
    { question: 'If 8 × 4 = 96 and 6 × 5 = 90, then 7 × 3 = ?', options: ['21', '42', '63', '84'], answer: '63' },
    { question: 'Complete the pattern: 3, 9, 27, 81, ___', options: ['162', '243', '324', '200'], answer: '243' },
  ],
  'Database (SQL)': [
    { question: 'Which SQL command is used to retrieve data from a database?', options: ['INSERT', 'UPDATE', 'SELECT', 'DELETE'], answer: 'SELECT' },
    { question: 'What does INNER JOIN return?', options: ['All rows from both tables', 'Only matching rows from both tables', 'Unmatched rows only', 'Left table only'], answer: 'Only matching rows from both tables' },
    { question: 'Which normal form eliminates partial dependencies?', options: ['1NF', '2NF', '3NF', 'BCNF'], answer: '2NF' },
    { question: 'What is a PRIMARY KEY?', options: ['Allows duplicate values', 'Uniquely identifies each row', 'Can be NULL', 'References another table'], answer: 'Uniquely identifies each row' },
    { question: 'Which SQL clause is used to filter grouped results?', options: ['WHERE', 'ORDER BY', 'HAVING', 'GROUP BY'], answer: 'HAVING' },
    { question: 'What does the COUNT() function return?', options: ['Sum of values', 'Average value', 'Number of rows', 'Maximum value'], answer: 'Number of rows' },
    { question: 'Which constraint ensures a column cannot have NULL values?', options: ['UNIQUE', 'PRIMARY KEY', 'FOREIGN KEY', 'NOT NULL'], answer: 'NOT NULL' },
  ],
  'Web Development': [
    { question: 'Which HTML tag is used to create a hyperlink?', options: ['<link>', '<href>', '<a>', '<url>'], answer: '<a>' },
    { question: 'Which CSS property controls the space between letters?', options: ['line-height', 'letter-spacing', 'word-spacing', 'text-indent'], answer: 'letter-spacing' },
    { question: 'In JavaScript, which method adds an element to the END of an array?', options: ['shift()', 'unshift()', 'push()', 'pop()'], answer: 'push()' },
    { question: 'What does REST stand for in REST API?', options: ['Relational Extensible State Transfer', 'Representational State Transfer', 'Remote Execution State Technology', 'Reactive Event State Trigger'], answer: 'Representational State Transfer' },
    { question: 'Which HTTP status code means "Not Found"?', options: ['200', '301', '403', '404'], answer: '404' },
    { question: 'In React, what hook is used to manage component state?', options: ['useEffect', 'useRef', 'useState', 'useContext'], answer: 'useState' },
    { question: 'Which CSS unit is relative to the font size of the root element?', options: ['px', 'em', 'rem', '%'], answer: 'rem' },
  ],
  'AI/ML Fundamentals': [
    { question: 'In supervised learning, the dataset includes:', options: ['Only inputs', 'Only labels', 'Inputs with corresponding labels', 'Unlabeled data'], answer: 'Inputs with corresponding labels' },
    { question: 'Which algorithm is used for classification and regression in decision trees?', options: ['K-Means', 'CART', 'PCA', 'Apriori'], answer: 'CART' },
    { question: 'What does "overfitting" mean in machine learning?', options: ['Model performs poorly on training data', 'Model memorizes training data but fails on new data', 'Model is too simple', 'Model uses too few features'], answer: 'Model memorizes training data but fails on new data' },
    { question: 'Which activation function outputs values between 0 and 1?', options: ['ReLU', 'Tanh', 'Sigmoid', 'Leaky ReLU'], answer: 'Sigmoid' },
    { question: 'K-Means is an example of which type of learning?', options: ['Supervised', 'Reinforcement', 'Unsupervised', 'Semi-supervised'], answer: 'Unsupervised' },
    { question: 'What is the purpose of a "training set" in ML?', options: ['Evaluate model performance', 'Fine-tune hyperparameters', 'Teach the model patterns', 'Deploy the model'], answer: 'Teach the model patterns' },
    { question: 'Which measure evaluates classification model accuracy using precision and recall?', options: ['RMSE', 'F1 Score', 'R² Score', 'MAE'], answer: 'F1 Score' },
  ],
  'Commerce': [
    { question: 'The accounting equation is:', options: ['Assets = Liabilities + Capital', 'Assets = Capital - Liabilities', 'Capital = Assets + Liabilities', 'Liabilities = Assets + Capital'], answer: 'Assets = Liabilities + Capital' },
    { question: 'GDP stands for:', options: ['Gross Domestic Product', 'General Domestic Profit', 'Gross Direct Payment', 'Government Domestic Plan'], answer: 'Gross Domestic Product' },
    { question: 'Demand curve slopes:', options: ['Upward', 'Downward', 'Horizontal', 'Vertical'], answer: 'Downward' },
    { question: 'Which financial statement shows profit/loss over a period?', options: ['Balance Sheet', 'Cash Flow Statement', 'Income Statement', 'Trial Balance'], answer: 'Income Statement' },
    { question: 'GST replaced which Indian tax system?', options: ['Sales Tax only', 'Service Tax only', 'Multiple indirect taxes', 'Income Tax'], answer: 'Multiple indirect taxes' },
    { question: 'In double-entry bookkeeping, every debit has a corresponding:', options: ['Expense', 'Credit', 'Revenue', 'Asset'], answer: 'Credit' },
    { question: 'Which market structure has only one seller?', options: ['Oligopoly', 'Monopoly', 'Perfect Competition', 'Duopoly'], answer: 'Monopoly' },
  ],
  'Arts': [
    { question: 'Who painted the Mona Lisa?', options: ['Michelangelo', 'Raphael', 'Leonardo da Vinci', 'Donatello'], answer: 'Leonardo da Vinci' },
    { question: 'The Indus Valley Civilization flourished around:', options: ['1000 BCE', '3000 BCE', '500 BCE', '2000 CE'], answer: '3000 BCE' },
    { question: 'Which river is known as the "Sorrow of Bihar"?', options: ['Ganga', 'Kosi', 'Son', 'Gandak'], answer: 'Kosi' },
    { question: '"Hamlet" was written by:', options: ['Charles Dickens', 'William Shakespeare', 'Leo Tolstoy', 'Homer'], answer: 'William Shakespeare' },
    { question: 'The Renaissance period began in which country?', options: ['France', 'England', 'Germany', 'Italy'], answer: 'Italy' },
    { question: 'Which is the largest desert in the world?', options: ['Sahara', 'Arabian', 'Gobi', 'Antarctic'], answer: 'Antarctic' },
    { question: 'The Battle of Panipat (1526) was fought between:', options: ['Akbar and Hemu', 'Babur and Ibrahim Lodi', 'Aurangzeb and Shivaji', 'Humayun and Sher Shah'], answer: 'Babur and Ibrahim Lodi' },
  ],
  'Engineering': [
    { question: "Ohm's Law states that V = ?", options: ['I + R', 'I × R', 'I / R', 'I - R'], answer: 'I × R' },
    { question: 'Which type of stress acts perpendicular to the cross-section of a material?', options: ['Shear stress', 'Torsional stress', 'Normal (axial) stress', 'Bending stress'], answer: 'Normal (axial) stress' },
    { question: 'The first law of thermodynamics relates to conservation of:', options: ['Momentum', 'Mass', 'Energy', 'Charge'], answer: 'Energy' },
    { question: 'What does a transistor primarily function as in digital circuits?', options: ['Capacitor', 'Switch / Amplifier', 'Resistor', 'Transformer'], answer: 'Switch / Amplifier' },
    { question: 'Bernoulli\'s principle applies to which field?', options: ['Structural Engineering', 'Fluid Mechanics', 'Electrical Engineering', 'Materials Science'], answer: 'Fluid Mechanics' },
    { question: 'Nyquist theorem in signal processing states sampling frequency must be at least:', options: ['Equal to signal frequency', 'Half the signal frequency', 'Twice the signal frequency', 'Four times the signal frequency'], answer: 'Twice the signal frequency' },
    { question: 'Which material is the best conductor of electricity?', options: ['Iron', 'Aluminium', 'Copper', 'Gold'], answer: 'Copper' },
  ],
};

// Returns a shuffled subset of 5 questions from the mock bank for the given topic
function getMockQuestions(topic) {
  const bank = MOCK_QUESTION_BANKS[topic];
  if (!bank) {
    // Generic fallback for unknown topics
    return [
      { question: `What is the primary focus of ${topic}?`, options: ['Theory and concepts', 'Practical application', 'Research', 'All of the above'], answer: 'All of the above' },
      { question: `Which skill is most important in ${topic}?`, options: ['Memorization', 'Critical thinking', 'Speed', 'Guessing'], answer: 'Critical thinking' },
      { question: `${topic} is primarily studied in which field?`, options: ['Arts', 'Science', 'Commerce', topic.includes('Math') || topic.includes('Phys') ? 'Science' : 'Interdisciplinary'], answer: 'Interdisciplinary' },
      { question: `What is the best approach to mastering ${topic}?`, options: ['Practice', 'Reading only', 'Watching videos', 'Shortcuts'], answer: 'Practice' },
      { question: `Which of these is a core topic in ${topic}?`, options: ['Fundamentals', 'Advanced theory', 'Applied problems', 'All of the above'], answer: 'All of the above' },
    ];
  }
  // Shuffle and pick 5 questions
  const shuffled = [...bank].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 5);
}

// ============================================================
// Generate Daily Quiz
// ============================================================
export const generateDailyQuiz = async (topic, difficulty, educationType, stream, department) => {
  const genAI = getGeminiClient();

  if (!genAI) {
    console.log(`Using subject-specific Mock Quiz for: ${topic}`);
    return { questions: getMockQuestions(topic) };
  }

  // Get domain metadata for strict context injection
  const domainInfo = SUBJECT_DOMAIN_MAP[topic] || { domain: topic, keywords: topic };

  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const prompt = `You are a strict subject-matter expert MCQ question generator.

SUBJECT: ${topic}
DOMAIN: ${domainInfo.domain}
DIFFICULTY: ${difficulty}
TARGET AUDIENCE: ${educationType} students
STREAM/DEPARTMENT: ${stream || department || domainInfo.stream || 'General'}

STRICT RULES — YOU MUST FOLLOW ALL OF THESE:
1. Generate EXACTLY 5 multiple-choice questions.
2. ALL questions must be EXCLUSIVELY about the subject "${topic}" and its domain: ${domainInfo.domain}.
3. Use ONLY these knowledge areas: ${domainInfo.keywords}.
4. DO NOT include any questions from other subjects (e.g., if subject is Biology, do NOT ask about programming, history, or mathematics).
5. Each question must have EXACTLY 4 answer options.
6. Only ONE option must be correct.
7. The "answer" field must contain the EXACT text of the correct option (not the index).
8. Questions must test real academic knowledge, not trivia or wordplay.
9. Vary the question types: definitions, applications, numerical (if applicable), and concept-based.

OUTPUT FORMAT — Return ONLY raw valid JSON. No markdown, no code blocks, no explanation:
{
  "questions": [
    {
      "question": "The full question text here?",
      "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
      "answer": "Exact text of the correct option"
    }
  ]
}`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = JSON.parse(cleanJsonString(text));

    // Validate structure before returning
    if (!parsed.questions || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      throw new Error('Invalid quiz structure returned by AI');
    }
    return parsed;
  } catch (err) {
    console.error('Gemini API Quiz Generation failed, using subject-specific mock:', err);
    return { questions: getMockQuestions(topic) };
  }
};

// ============================================================
// Evaluate Quiz Answers — subject-aware scoring & feedback
// ============================================================
export const evaluateQuizAnswers = async (topic, quizQuestions, userAnswers, educationType, stream, department) => {
  const genAI = getGeminiClient();

  if (!genAI) {
    console.log(`Using Mock Quiz Evaluation for: ${topic}`);
    // Calculate score by comparing user answers to stored correct answers
    let score = 0;
    const feedback = quizQuestions.map((q, index) => {
      const isCorrect = q.answer === userAnswers[index];
      if (isCorrect) score++;
      return {
        question: q.question,
        userAnswer: userAnswers[index] || '(No answer)',
        correctAnswer: q.answer,
        isCorrect,
        explanation: isCorrect
          ? `Correct! "${q.answer}" is the right answer for this ${topic} question.`
          : `The correct answer is "${q.answer}". Review this ${topic} concept and practice similar questions to strengthen your understanding.`
      };
    });

    const domainInfo = SUBJECT_DOMAIN_MAP[topic] || { domain: topic, keywords: topic };
    const wrongCount = quizQuestions.length - score;

    return {
      score,
      totalQuestions: quizQuestions.length,
      feedback,
      improvementSuggestions: wrongCount === 0
        ? [`Excellent! You have mastered this ${topic} session. Try a harder difficulty next time!`]
        : [
            `Review the ${domainInfo.domain} topics where you made mistakes.`,
            `Focus on these key areas: ${domainInfo.keywords.split(',').slice(0, 3).join(', ')}.`,
            `Practice ${topic} questions daily to improve accuracy and build confidence.`
          ]
    };
  }

  const domainInfo = SUBJECT_DOMAIN_MAP[topic] || { domain: topic, keywords: topic };
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const prompt = `You are a ${domainInfo.domain} subject expert evaluating a student's quiz performance.

SUBJECT: ${topic}
DOMAIN: ${domainInfo.domain}
STUDENT LEVEL: ${educationType}

Quiz Questions with Correct Answers and Student Responses:
${JSON.stringify({ questions: quizQuestions, userAnswers }, null, 2)}

INSTRUCTIONS:
1. Compare each student answer against the correct answer for that question.
2. Provide a clear, subject-specific explanation for each question using ${domainInfo.domain} terminology.
3. Count the score accurately (number of correct answers).
4. Improvement suggestions must be SPECIFIC to ${topic} — reference actual ${domainInfo.domain} subtopics.
5. DO NOT generate new questions. Only evaluate the provided ones.

Return ONLY raw valid JSON (no markdown, no code blocks):
{
  "score": <number of correct answers>,
  "totalQuestions": ${quizQuestions.length},
  "feedback": [
    {
      "question": "<exact question text from the quiz>",
      "userAnswer": "<student answer>",
      "correctAnswer": "<correct answer from the quiz>",
      "isCorrect": <true or false>,
      "explanation": "<2-3 sentence explanation using ${topic} domain knowledge>"
    }
  ],
  "improvementSuggestions": [
    "<Specific ${topic} study tip 1>",
    "<Specific ${topic} study tip 2>",
    "<Specific ${topic} resource or practice tip 3>"
  ]
}`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = JSON.parse(cleanJsonString(text));

    // Validate structure
    if (!parsed.feedback || !Array.isArray(parsed.feedback)) {
      throw new Error('Invalid evaluation structure');
    }
    return parsed;
  } catch (err) {
    console.error('Gemini API Quiz Evaluation failed, using local scoring:', err);

    // Local fallback scoring
    let score = 0;
    const feedback = quizQuestions.map((q, index) => {
      const isCorrect = q.answer === userAnswers[index];
      if (isCorrect) score++;
      return {
        question: q.question,
        userAnswer: userAnswers[index] || '(No answer)',
        correctAnswer: q.answer,
        isCorrect,
        explanation: isCorrect
          ? `Correct! "${q.answer}" is the right answer.`
          : `The correct answer is "${q.answer}". Study this ${topic} concept further.`
      };
    });

    return {
      score,
      totalQuestions: quizQuestions.length,
      feedback,
      improvementSuggestions: [
        `Continue studying ${domainInfo.domain} topics.`,
        `Focus on: ${domainInfo.keywords.split(',').slice(0, 3).join(', ')}.`,
        `Take the assessment again tomorrow to track your improvement.`
      ]
    };
  }
};


// ============================================================
// Generate Dynamic Colleges List
// ============================================================
export const generateDynamicCollegesList = async (state, stream, course) => {
  const genAI = getGeminiClient();

  if (!genAI) {
    console.log('Using Mock Dynamic Colleges list...');
    const defaultState = mockCollegesDB[state] ? state : "Tamil Nadu";
    let colleges = mockCollegesDB[defaultState][stream] || [];
    
    if (course && course.trim() !== '') {
      const filtered = colleges.filter(c => 
        c.courses && c.courses.some(co => co.toLowerCase().includes(course.toLowerCase()))
      );
      if (filtered.length > 0) colleges = filtered;
    }
    
    return { recommendedColleges: colleges };
  }

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `You are a strict Career Counseling AI specializing in Indian Universities.
  
Generate a list of recommended colleges based on the following exact filters:
- Target State: ${state}
- Specialization/Stream: ${stream}
- Specific Course Interest: ${course || 'General'}

STRICT RULES:
1. You MUST prioritize and return state universities, regional government colleges, private tier-2/tier-3 universities, and autonomous institutions located IN THE TARGET STATE (${state}).
2. Do NOT restrict results to Tier-1 national institutes. In fact, AVOID returning only IITs, NITs, AIIMS, and VITs. Make sure at least 60-80% of the list are state-level or regional colleges.
3. You MUST return EXACTLY 4 to 6 relevant colleges.
4. If a 'Specific Course Interest' is provided, ensure the "courses" array for each college includes that specific course or highly related courses.
5. Provide realistic data for placementPercent, fees, and admissionProbability.

OUTPUT FORMAT — Return ONLY raw valid JSON (no markdown, no code blocks):
{
  "recommendedColleges": [
    { 
      "name": "College Name", 
      "location": "City, State", 
      "ranking": "Govt/State/Private Tier X", 
      "placementPercent": 85, 
      "fees": "Rs.X/yr", 
      "admissionProbability": "High/Medium/Low",
      "courses": ["Course 1", "Course 2"]
    }
  ]
}`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = JSON.parse(cleanJsonString(text));

    if (!parsed.recommendedColleges || !Array.isArray(parsed.recommendedColleges)) {
      throw new Error('Invalid college list structure returned by AI');
    }
    return parsed;
  } catch (err) {
    console.error('Gemini API Dynamic Colleges Generation failed, using mock list:', err);
    const defaultState = mockCollegesDB[state] ? state : "Tamil Nadu";
    let colleges = mockCollegesDB[defaultState][stream] || [];
    return { recommendedColleges: colleges };
  }
};
