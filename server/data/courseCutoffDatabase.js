// ============================================================
// Course-Wise Cutoff Database — India Colleges
// Primary: Tamil Nadu TNEA (score out of 200)
// Supports: NEET (0–720), JEE Main (percentile 0–100), KCET (0–200)
// ============================================================
// Future-Ready: Replace COURSE_CUTOFFS with CSV reader or PostgreSQL query
// without changing the searchCourseCutoffs() API contract.
// ============================================================

const COURSE_CUTOFFS = [

  // ─────────────── TAMIL NADU — TNEA (0–200) ───────────────
  {
    collegeId: 1, collegeName: 'Anna University (CEG)', city: 'Chennai', state: 'Tamil Nadu',
    type: 'Government University', admissionBasis: 'TNEA', naac: 'A++',
    placementPercent: 95, avgPackage: '8 LPA', ranking: 'NIRF Rank 12',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 198.5, seats: 120, category: 'General' },
      { name: 'Information Technology', branch: 'IT', level: 'UG', cutoff: 197.5, seats: 60, category: 'General' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 196.5, seats: 120, category: 'General' },
      { name: 'Electrical & Electronics Engineering', branch: 'EEE', level: 'UG', cutoff: 191.0, seats: 60, category: 'General' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 188.5, seats: 120, category: 'General' },
      { name: 'Civil Engineering', branch: 'Civil', level: 'UG', cutoff: 183.5, seats: 120, category: 'General' },
      { name: 'Chemical Engineering', branch: 'Chem', level: 'UG', cutoff: 181.0, seats: 60, category: 'General' },
      { name: 'Biotechnology', branch: 'Biotech', level: 'UG', cutoff: 179.5, seats: 60, category: 'General' },
    ]
  },
  {
    collegeId: 101, collegeName: 'Government College of Engineering, Salem', city: 'Salem', state: 'Tamil Nadu',
    type: 'Government', admissionBasis: 'TNEA', naac: 'A',
    placementPercent: 84, avgPackage: '5.5 LPA', ranking: 'State Tier 1',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 192.5, seats: 60, category: 'General' },
      { name: 'Information Technology', branch: 'IT', level: 'UG', cutoff: 189.0, seats: 60, category: 'General' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 187.5, seats: 60, category: 'General' },
      { name: 'Electrical & Electronics Engineering', branch: 'EEE', level: 'UG', cutoff: 182.0, seats: 60, category: 'General' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 174.5, seats: 60, category: 'General' },
      { name: 'Civil Engineering', branch: 'Civil', level: 'UG', cutoff: 169.0, seats: 60, category: 'General' },
    ]
  },
  {
    collegeId: 102, collegeName: 'Government College of Engineering, Tirunelveli', city: 'Tirunelveli', state: 'Tamil Nadu',
    type: 'Government', admissionBasis: 'TNEA', naac: 'A',
    placementPercent: 82, avgPackage: '5 LPA', ranking: 'State Tier 1',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 191.0, seats: 60, category: 'General' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 186.5, seats: 60, category: 'General' },
      { name: 'Information Technology', branch: 'IT', level: 'UG', cutoff: 188.0, seats: 60, category: 'General' },
      { name: 'Electrical & Electronics Engineering', branch: 'EEE', level: 'UG', cutoff: 180.5, seats: 60, category: 'General' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 172.0, seats: 60, category: 'General' },
      { name: 'Civil Engineering', branch: 'Civil', level: 'UG', cutoff: 166.0, seats: 60, category: 'General' },
    ]
  },
  {
    collegeId: 3, collegeName: 'PSG College of Technology', city: 'Coimbatore', state: 'Tamil Nadu',
    type: 'Autonomous', admissionBasis: 'TNEA', naac: 'A+',
    placementPercent: 94, avgPackage: '7.5 LPA', ranking: 'State Tier 1',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 193.0, seats: 120, category: 'General' },
      { name: 'Information Technology', branch: 'IT', level: 'UG', cutoff: 190.5, seats: 60, category: 'General' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 187.5, seats: 120, category: 'General' },
      { name: 'AI & Machine Learning', branch: 'AIML', level: 'UG', cutoff: 192.0, seats: 60, category: 'General' },
      { name: 'Electrical & Electronics Engineering', branch: 'EEE', level: 'UG', cutoff: 181.0, seats: 60, category: 'General' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 179.0, seats: 120, category: 'General' },
    ]
  },
  {
    collegeId: 4, collegeName: 'SSN College of Engineering', city: 'Chennai', state: 'Tamil Nadu',
    type: 'Autonomous', admissionBasis: 'TNEA', naac: 'A+',
    placementPercent: 92, avgPackage: '7 LPA', ranking: 'State Tier 1',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 192.0, seats: 120, category: 'General' },
      { name: 'Information Technology', branch: 'IT', level: 'UG', cutoff: 189.5, seats: 60, category: 'General' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 186.0, seats: 120, category: 'General' },
      { name: 'Electrical & Electronics Engineering', branch: 'EEE', level: 'UG', cutoff: 180.0, seats: 60, category: 'General' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 178.5, seats: 60, category: 'General' },
    ]
  },
  {
    collegeId: 5, collegeName: 'Thiagarajar College of Engineering', city: 'Madurai', state: 'Tamil Nadu',
    type: 'Autonomous', admissionBasis: 'TNEA', naac: 'A',
    placementPercent: 88, avgPackage: '6 LPA', ranking: 'State Tier 1',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 187.5, seats: 60, category: 'General' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 183.0, seats: 60, category: 'General' },
      { name: 'Information Technology', branch: 'IT', level: 'UG', cutoff: 185.0, seats: 60, category: 'General' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 172.5, seats: 60, category: 'General' },
      { name: 'Civil Engineering', branch: 'Civil', level: 'UG', cutoff: 167.0, seats: 60, category: 'General' },
      { name: 'Electrical & Electronics Engineering', branch: 'EEE', level: 'UG', cutoff: 176.0, seats: 60, category: 'General' },
    ]
  },
  {
    collegeId: 6, collegeName: 'Coimbatore Institute of Technology (CIT)', city: 'Coimbatore', state: 'Tamil Nadu',
    type: 'Autonomous', admissionBasis: 'TNEA', naac: 'A',
    placementPercent: 82, avgPackage: '5.5 LPA', ranking: 'State Tier 2',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 184.5, seats: 60, category: 'General' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 176.5, seats: 60, category: 'General' },
      { name: 'Information Technology', branch: 'IT', level: 'UG', cutoff: 181.0, seats: 60, category: 'General' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 165.5, seats: 60, category: 'General' },
      { name: 'Civil Engineering', branch: 'Civil', level: 'UG', cutoff: 160.0, seats: 60, category: 'General' },
    ]
  },
  {
    collegeId: 7, collegeName: 'Kongu Engineering College', city: 'Erode', state: 'Tamil Nadu',
    type: 'Autonomous', admissionBasis: 'TNEA', naac: 'A',
    placementPercent: 83, avgPackage: '5.8 LPA', ranking: 'State Tier 2',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 185.0, seats: 60, category: 'General' },
      { name: 'AI & Machine Learning', branch: 'AIML', level: 'UG', cutoff: 183.5, seats: 60, category: 'General' },
      { name: 'Information Technology', branch: 'IT', level: 'UG', cutoff: 182.5, seats: 60, category: 'General' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 177.0, seats: 60, category: 'General' },
      { name: 'Electrical & Electronics Engineering', branch: 'EEE', level: 'UG', cutoff: 172.0, seats: 60, category: 'General' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 167.5, seats: 60, category: 'General' },
    ]
  },
  {
    collegeId: 103, collegeName: 'Kumaraguru College of Technology (KCT)', city: 'Coimbatore', state: 'Tamil Nadu',
    type: 'Autonomous', admissionBasis: 'TNEA', naac: 'A+',
    placementPercent: 87, avgPackage: '6.2 LPA', ranking: 'State Tier 2',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 188.0, seats: 60, category: 'General' },
      { name: 'Information Technology', branch: 'IT', level: 'UG', cutoff: 184.5, seats: 60, category: 'General' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 180.0, seats: 60, category: 'General' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 169.0, seats: 60, category: 'General' },
      { name: 'AI & Machine Learning', branch: 'AIML', level: 'UG', cutoff: 186.5, seats: 60, category: 'General' },
      { name: 'Data Science', branch: 'DS', level: 'UG', cutoff: 185.5, seats: 60, category: 'General' },
    ]
  },
  {
    collegeId: 104, collegeName: 'Sri Venkateswara College of Engineering (SVCE)', city: 'Chennai', state: 'Tamil Nadu',
    type: 'Autonomous', admissionBasis: 'TNEA', naac: 'A',
    placementPercent: 85, avgPackage: '5.8 LPA', ranking: 'State Tier 2',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 185.5, seats: 60, category: 'General' },
      { name: 'Information Technology', branch: 'IT', level: 'UG', cutoff: 183.0, seats: 60, category: 'General' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 179.5, seats: 60, category: 'General' },
      { name: 'Electrical & Electronics Engineering', branch: 'EEE', level: 'UG', cutoff: 173.0, seats: 60, category: 'General' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 168.0, seats: 60, category: 'General' },
      { name: 'Civil Engineering', branch: 'Civil', level: 'UG', cutoff: 161.0, seats: 60, category: 'General' },
    ]
  },
  {
    collegeId: 105, collegeName: 'Rajalakshmi Engineering College', city: 'Chennai', state: 'Tamil Nadu',
    type: 'Private', admissionBasis: 'TNEA', naac: 'A',
    placementPercent: 82, avgPackage: '5.2 LPA', ranking: 'State Tier 2',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 182.0, seats: 120, category: 'General' },
      { name: 'AI & Machine Learning', branch: 'AIML', level: 'UG', cutoff: 180.5, seats: 60, category: 'General' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 175.0, seats: 60, category: 'General' },
      { name: 'Information Technology', branch: 'IT', level: 'UG', cutoff: 179.0, seats: 60, category: 'General' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 162.5, seats: 60, category: 'General' },
    ]
  },
  {
    collegeId: 15, collegeName: 'Vellore Institute of Technology (VIT)', city: 'Vellore', state: 'Tamil Nadu',
    type: 'Deemed', admissionBasis: 'VITEEE', naac: 'A++',
    placementPercent: 93, avgPackage: '8 LPA', ranking: 'NIRF Rank 11',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 155, seats: 180, category: 'General', note: 'VITEEE Score' },
      { name: 'CSE with AI & ML', branch: 'CSE-AIML', level: 'UG', cutoff: 158, seats: 60, category: 'General', note: 'VITEEE Score' },
      { name: 'CSE with Data Science', branch: 'CSE-DS', level: 'UG', cutoff: 156, seats: 60, category: 'General', note: 'VITEEE Score' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 148, seats: 120, category: 'General', note: 'VITEEE Score' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 140, seats: 120, category: 'General', note: 'VITEEE Score' },
      { name: 'Biotechnology', branch: 'Biotech', level: 'UG', cutoff: 135, seats: 60, category: 'General', note: 'VITEEE Score' },
    ]
  },
  {
    collegeId: 106, collegeName: 'Easwari Engineering College', city: 'Chennai', state: 'Tamil Nadu',
    type: 'Private', admissionBasis: 'TNEA', naac: 'A',
    placementPercent: 80, avgPackage: '5 LPA', ranking: 'State Tier 3',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 178.5, seats: 120, category: 'General' },
      { name: 'Information Technology', branch: 'IT', level: 'UG', cutoff: 175.0, seats: 60, category: 'General' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 169.5, seats: 60, category: 'General' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 158.0, seats: 60, category: 'General' },
    ]
  },
  {
    collegeId: 107, collegeName: 'KPR Institute of Engineering and Technology', city: 'Coimbatore', state: 'Tamil Nadu',
    type: 'Private', admissionBasis: 'TNEA', naac: 'A',
    placementPercent: 83, avgPackage: '5.5 LPA', ranking: 'State Tier 3',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 183.0, seats: 60, category: 'General' },
      { name: 'Information Technology', branch: 'IT', level: 'UG', cutoff: 180.5, seats: 60, category: 'General' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 175.5, seats: 60, category: 'General' },
      { name: 'AI & Machine Learning', branch: 'AIML', level: 'UG', cutoff: 181.5, seats: 60, category: 'General' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 162.0, seats: 60, category: 'General' },
    ]
  },

  // ─────────────── TAMIL NADU — MEDICAL (NEET 0–720) ───────────────
  {
    collegeId: 8, collegeName: 'Madras Medical College', city: 'Chennai', state: 'Tamil Nadu',
    type: 'Government', admissionBasis: 'NEET', naac: 'A+',
    placementPercent: 99, avgPackage: '12 LPA', ranking: 'NIRF Rank 3 (Medical)',
    courses: [
      { name: 'MBBS', branch: 'MBBS', level: 'UG', cutoff: 680, seats: 250, category: 'General', note: 'NEET score out of 720' },
      { name: 'BDS', branch: 'BDS', level: 'UG', cutoff: 620, seats: 40, category: 'General', note: 'NEET score out of 720' },
      { name: 'B.Sc Nursing', branch: 'BSc Nursing', level: 'UG', cutoff: 500, seats: 60, category: 'General', note: 'NEET score out of 720' },
      { name: 'B.Pharm', branch: 'B.Pharm', level: 'UG', cutoff: 480, seats: 60, category: 'General', note: 'NEET score out of 720' },
    ]
  },
  {
    collegeId: 108, collegeName: 'Coimbatore Medical College', city: 'Coimbatore', state: 'Tamil Nadu',
    type: 'Government', admissionBasis: 'NEET', naac: 'A',
    placementPercent: 97, avgPackage: '11 LPA', ranking: 'State Tier 1 (Medical)',
    courses: [
      { name: 'MBBS', branch: 'MBBS', level: 'UG', cutoff: 655, seats: 150, category: 'General', note: 'NEET score out of 720' },
      { name: 'B.Sc Nursing', branch: 'BSc Nursing', level: 'UG', cutoff: 490, seats: 60, category: 'General', note: 'NEET score out of 720' },
    ]
  },

  // ─────────────── KARNATAKA — KCET (0–200) ───────────────
  {
    collegeId: 22, collegeName: 'RV College of Engineering (RVCE)', city: 'Bangalore', state: 'Karnataka',
    type: 'Autonomous', admissionBasis: 'KCET', naac: 'A+',
    placementPercent: 96, avgPackage: '9 LPA', ranking: 'State Tier 1',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 195, seats: 120, category: 'General', note: 'KCET marks out of 200' },
      { name: 'Information Science Engineering', branch: 'ISE', level: 'UG', cutoff: 192, seats: 60, category: 'General', note: 'KCET marks out of 200' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 189, seats: 120, category: 'General', note: 'KCET marks out of 200' },
      { name: 'Electrical & Electronics Engineering', branch: 'EEE', level: 'UG', cutoff: 183, seats: 60, category: 'General', note: 'KCET marks out of 200' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 178, seats: 60, category: 'General', note: 'KCET marks out of 200' },
      { name: 'Civil Engineering', branch: 'Civil', level: 'UG', cutoff: 172, seats: 60, category: 'General', note: 'KCET marks out of 200' },
    ]
  },
  {
    collegeId: 23, collegeName: 'BMS College of Engineering', city: 'Bangalore', state: 'Karnataka',
    type: 'Autonomous', admissionBasis: 'KCET', naac: 'A+',
    placementPercent: 92, avgPackage: '8 LPA', ranking: 'State Tier 1',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 192, seats: 120, category: 'General', note: 'KCET marks out of 200' },
      { name: 'Information Science Engineering', branch: 'ISE', level: 'UG', cutoff: 188, seats: 60, category: 'General', note: 'KCET marks out of 200' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 185, seats: 60, category: 'General', note: 'KCET marks out of 200' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 176, seats: 60, category: 'General', note: 'KCET marks out of 200' },
    ]
  },
  {
    collegeId: 25, collegeName: 'Ramaiah Institute of Technology', city: 'Bangalore', state: 'Karnataka',
    type: 'Autonomous', admissionBasis: 'KCET', naac: 'A',
    placementPercent: 89, avgPackage: '7 LPA', ranking: 'State Tier 2',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 186, seats: 60, category: 'General', note: 'KCET marks out of 200' },
      { name: 'AI & Machine Learning', branch: 'AIML', level: 'UG', cutoff: 184, seats: 60, category: 'General', note: 'KCET marks out of 200' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 181, seats: 60, category: 'General', note: 'KCET marks out of 200' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 170, seats: 60, category: 'General', note: 'KCET marks out of 200' },
    ]
  },

  // ─────────────── DELHI — JEE Main (percentile) ───────────────
  {
    collegeId: 47, collegeName: 'Delhi Technological University (DTU)', city: 'New Delhi', state: 'Delhi',
    type: 'Government', admissionBasis: 'JEE Main', naac: 'A+',
    placementPercent: 97, avgPackage: '10 LPA', ranking: 'State Tier 1',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 99.5, seats: 120, category: 'General', note: 'JEE Main percentile' },
      { name: 'Software Engineering', branch: 'SE', level: 'UG', cutoff: 99.3, seats: 60, category: 'General', note: 'JEE Main percentile' },
      { name: 'Mathematics & Computing', branch: 'M&C', level: 'UG', cutoff: 99.1, seats: 60, category: 'General', note: 'JEE Main percentile' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 98.8, seats: 120, category: 'General', note: 'JEE Main percentile' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 97.5, seats: 60, category: 'General', note: 'JEE Main percentile' },
    ]
  },
  {
    collegeId: 48, collegeName: 'NSIT Delhi (Netaji Subhas)', city: 'New Delhi', state: 'Delhi',
    type: 'Government', admissionBasis: 'JEE Main', naac: 'A+',
    placementPercent: 96, avgPackage: '10 LPA', ranking: 'State Tier 1',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 99.2, seats: 60, category: 'General', note: 'JEE Main percentile' },
      { name: 'Electronics & Communication Engineering', branch: 'ECE', level: 'UG', cutoff: 98.6, seats: 60, category: 'General', note: 'JEE Main percentile' },
      { name: 'Information Technology', branch: 'IT', level: 'UG', cutoff: 98.9, seats: 60, category: 'General', note: 'JEE Main percentile' },
      { name: 'Manufacturing Processes & Automation', branch: 'Mfg', level: 'UG', cutoff: 97.0, seats: 60, category: 'General', note: 'JEE Main percentile' },
    ]
  },

  // ─────────────── MAHARASHTRA — MHT-CET (0–200) ───────────────
  {
    collegeId: 35, collegeName: 'VJTI Mumbai', city: 'Mumbai', state: 'Maharashtra',
    type: 'Government', admissionBasis: 'MHT-CET', naac: 'A+',
    placementPercent: 95, avgPackage: '9 LPA', ranking: 'State Tier 1',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 195, seats: 120, category: 'General', note: 'MHT-CET marks out of 200' },
      { name: 'Information Technology', branch: 'IT', level: 'UG', cutoff: 192, seats: 60, category: 'General', note: 'MHT-CET marks out of 200' },
      { name: 'Electronics & Telecom Engineering', branch: 'E&TC', level: 'UG', cutoff: 188, seats: 60, category: 'General', note: 'MHT-CET marks out of 200' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 179, seats: 60, category: 'General', note: 'MHT-CET marks out of 200' },
      { name: 'Civil Engineering', branch: 'Civil', level: 'UG', cutoff: 173, seats: 60, category: 'General', note: 'MHT-CET marks out of 200' },
    ]
  },
  {
    collegeId: 36, collegeName: 'College of Engineering Pune (COEP)', city: 'Pune', state: 'Maharashtra',
    type: 'Government', admissionBasis: 'MHT-CET', naac: 'A+',
    placementPercent: 94, avgPackage: '8.5 LPA', ranking: 'State Tier 1',
    courses: [
      { name: 'Computer Science Engineering', branch: 'CSE', level: 'UG', cutoff: 193, seats: 120, category: 'General', note: 'MHT-CET marks out of 200' },
      { name: 'Electronics & Telecom Engineering', branch: 'E&TC', level: 'UG', cutoff: 186, seats: 60, category: 'General', note: 'MHT-CET marks out of 200' },
      { name: 'Mechanical Engineering', branch: 'Mech', level: 'UG', cutoff: 177, seats: 60, category: 'General', note: 'MHT-CET marks out of 200' },
      { name: 'Civil Engineering', branch: 'Civil', level: 'UG', cutoff: 170, seats: 60, category: 'General', note: 'MHT-CET marks out of 200' },
      { name: 'Metallurgical Engineering', branch: 'Metallurgy', level: 'UG', cutoff: 160, seats: 30, category: 'General', note: 'MHT-CET marks out of 200' },
    ]
  },
];

// ============================================================
// searchCourseCutoffs — core query engine
// ============================================================
/**
 * @param {Object} params
 * @param {number} params.cutoff        - Student's cutoff score
 * @param {string} params.state         - Filter by state
 * @param {string} params.type          - Filter by college type
 * @param {string} params.city          - Filter by city
 * @param {string} params.course        - Preferred course name (keyword)
 * @param {string} params.search        - Free-text search (college name / course / branch)
 * @param {string} params.admissionBasis - Filter by admission basis
 * @param {number} params.page          - Page number (default: 1)
 * @param {number} params.limit         - Results per page (default: 10)
 * @returns {{ colleges: Array, totalColleges: number, totalCourses: number, page: number, totalPages: number }}
 */
function searchCourseCutoffs({
  cutoff, state, type, city, course, search, admissionBasis,
  page = 1, limit = 10
} = {}) {

  const studentCutoff = parseFloat(cutoff) || 0;

  // Determine admission chance label
  const getChance = (courseCutoff) => {
    const diff = studentCutoff - courseCutoff;
    if (diff >= 5)  return 'Safe';
    if (diff >= 0)  return 'High';
    if (diff >= -5) return 'Moderate';
    return null; // ineligible
  };

  let results = [];

  for (const college of COURSE_CUTOFFS) {
    // ── State filter
    if (state && state !== 'All States' && state.trim() !== '') {
      if (college.state.toLowerCase() !== state.toLowerCase()) continue;
    }
    // ── Type filter
    if (type && type.trim() !== '') {
      if (!college.type.toLowerCase().includes(type.toLowerCase())) continue;
    }
    // ── City filter
    if (city && city.trim() !== '') {
      if (!college.city.toLowerCase().includes(city.toLowerCase())) continue;
    }
    // ── AdmissionBasis filter
    if (admissionBasis && admissionBasis.trim() !== '') {
      if (!college.admissionBasis.toLowerCase().includes(admissionBasis.toLowerCase())) continue;
    }
    // ── College/course free-text search
    if (search && search.trim() !== '') {
      const q = search.trim().toLowerCase();
      const colMatch = college.collegeName.toLowerCase().includes(q) || college.city.toLowerCase().includes(q);
      const courseMatch = college.courses.some(c =>
        c.name.toLowerCase().includes(q) || c.branch.toLowerCase().includes(q)
      );
      if (!colMatch && !courseMatch) continue;
    }

    // ── Filter and classify courses by cutoff eligibility
    let eligibleCourses = [];
    if (studentCutoff > 0) {
      for (const c of college.courses) {
        const chance = getChance(c.cutoff);
        if (!chance) continue; // not eligible
        // Filter by preferred course
        if (course && course.trim() !== '') {
          const q = course.trim().toLowerCase();
          if (!c.name.toLowerCase().includes(q) && !c.branch.toLowerCase().includes(q)) continue;
        }
        // Filter by search (course-level match)
        if (search && search.trim() !== '') {
          const q = search.trim().toLowerCase();
          const colMatch = college.collegeName.toLowerCase().includes(q) || college.city.toLowerCase().includes(q);
          if (!colMatch) {
            if (!c.name.toLowerCase().includes(q) && !c.branch.toLowerCase().includes(q)) continue;
          }
        }
        eligibleCourses.push({ ...c, chance, diff: Math.round((studentCutoff - c.cutoff) * 10) / 10 });
      }
    } else {
      // No cutoff entered — show all courses
      eligibleCourses = college.courses.map(c => ({ ...c, chance: 'Unknown', diff: 0 }));
    }

    if (eligibleCourses.length === 0) continue;

    // Sort courses: Moderate first, then High, then Safe (show borderline first)
    const chanceOrder = { Moderate: 0, High: 1, Safe: 2, Unknown: 3 };
    eligibleCourses.sort((a, b) => chanceOrder[a.chance] - chanceOrder[b.chance]);

    results.push({
      ...college,
      courses: eligibleCourses,
      eligibleCount: eligibleCourses.length,
    });
  }

  // Sort results: colleges with most Moderate courses first (most relevant)
  results.sort((a, b) => {
    const aModerate = a.courses.filter(c => c.chance === 'Moderate').length;
    const bModerate = b.courses.filter(c => c.chance === 'Moderate').length;
    if (bModerate !== aModerate) return bModerate - aModerate;
    return b.placementPercent - a.placementPercent;
  });

  const totalColleges = results.length;
  const totalCourses = results.reduce((sum, c) => sum + c.eligibleCount, 0);
  const totalPages = Math.max(1, Math.ceil(totalColleges / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const paginated = results.slice((safePage - 1) * limit, safePage * limit);

  // Build meta arrays from the full dataset
  const allStates = [...new Set(COURSE_CUTOFFS.map(c => c.state))].sort();
  const allCities = [...new Set(COURSE_CUTOFFS.map(c => c.city))].sort();
  const allTypes = [...new Set(COURSE_CUTOFFS.map(c => c.type))].sort();
  const allAdmissionBases = [...new Set(COURSE_CUTOFFS.map(c => c.admissionBasis))].sort();
  const allCourseNames = [...new Set(COURSE_CUTOFFS.flatMap(c => c.courses.map(co => co.name)))].sort();

  return {
    colleges: paginated,
    totalColleges,
    totalCourses,
    page: safePage,
    totalPages,
    allStates,
    allCities,
    allTypes,
    allAdmissionBases,
    allCourseNames,
    totalInDB: COURSE_CUTOFFS.length,
  };
}



import { COLLEGES } from './collegeDatabase.js';

// ============================================================
// importCourseCutoffs — bulk import from CSV
// ============================================================
function importCourseCutoffs(rows) {
  let importedCount = 0;
  for (const row of rows) {
    if (!row['College Name'] || !row['Course'] || !row['Cutoff']) continue;
    
    const cName = row['College Name'].trim();
    const cCity = (row['City'] || '').trim();
    const cState = (row['State'] || '').trim();
    const cType = (row['College Type'] || 'Private').trim();
    const courseName = row['Course'].trim();
    const stream = (row['Stream'] || '').trim();
    const cutoffScore = parseFloat(row['Cutoff']);
    if (isNaN(cutoffScore)) continue;

    // 1. Update COURSE_CUTOFFS
    let cutoffCollege = COURSE_CUTOFFS.find(c => c.collegeName.toLowerCase() === cName.toLowerCase() && c.city.toLowerCase() === cCity.toLowerCase());
    
    if (!cutoffCollege) {
      cutoffCollege = {
        collegeId: Math.floor(Math.random() * 1000000) + 1000,
        collegeName: cName,
        city: cCity,
        state: cState,
        type: cType,
        admissionBasis: stream === 'Medicine' ? 'NEET' : 'Merit/Other',
        naac: 'N/A',
        placementPercent: 75,
        avgPackage: 'N/A',
        ranking: 'Unranked',
        courses: []
      };
      COURSE_CUTOFFS.push(cutoffCollege);
    }
    
    // Add course if it doesn't exist
    const existingCourse = cutoffCollege.courses.find(c => c.name.toLowerCase() === courseName.toLowerCase());
    if (existingCourse) {
      existingCourse.cutoff = cutoffScore;
    } else {
      cutoffCollege.courses.push({
        name: courseName,
        branch: courseName,
        level: 'UG',
        cutoff: cutoffScore,
        seats: 60,
        category: 'General'
      });
    }

    // 2. Update COLLEGES database (for Search & Comparison)
    let generalCollege = COLLEGES.find(c => c.name.toLowerCase() === cName.toLowerCase() && c.city.toLowerCase() === cCity.toLowerCase());
    if (!generalCollege) {
      generalCollege = {
        id: Math.floor(Math.random() * 1000000) + 1000,
        name: cName,
        city: cCity,
        state: cState,
        type: cType,
        streams: [stream],
        ugCourses: [courseName],
        pgCourses: [],
        specializations: [],
        placementPercent: 75,
        fees: 'N/A',
        avgPackage: 'N/A',
        ranking: 'Unranked',
        naac: 'N/A',
        admissionBasis: [stream === 'Medicine' ? 'NEET' : 'Merit/Other'],
        admissionProbability: cutoffScore >= 180 ? 'High' : (cutoffScore >= 160 ? 'Medium' : 'Low')
      };
      COLLEGES.push(generalCollege);
    } else {
      if (stream && !generalCollege.streams.includes(stream)) generalCollege.streams.push(stream);
      if (!generalCollege.ugCourses.includes(courseName)) generalCollege.ugCourses.push(courseName);
    }

    importedCount++;
  }
  return importedCount;
}

export { COURSE_CUTOFFS, searchCourseCutoffs, importCourseCutoffs };
