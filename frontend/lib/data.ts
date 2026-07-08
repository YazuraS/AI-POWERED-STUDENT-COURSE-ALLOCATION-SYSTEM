export const students = [
  { id: "STU-2401", name: "Aarav Mehta", reg: "UG26-1001", marks: 98.4, category: "GENERAL", date: "2026-07-01", status: "Allocated", course: "AI & Data Science" },
  { id: "STU-2402", name: "Ananya Rao", reg: "UG26-1002", marks: 96.8, category: "OBC", date: "2026-07-01", status: "Allocated", course: "Computer Science" },
  { id: "STU-2403", name: "Kabir Singh", reg: "UG26-1003", marks: 94.5, category: "SC", date: "2026-07-02", status: "Allocated", course: "Cyber Security" },
  { id: "STU-2404", name: "Isha Nair", reg: "UG26-1004", marks: 92.2, category: "GENERAL", date: "2026-07-02", status: "Waitlisted", course: "Pending" },
  { id: "STU-2405", name: "Riya Shah", reg: "UG26-1005", marks: 90.6, category: "ST", date: "2026-07-03", status: "Rejected", course: "Unallocated" },
  { id: "STU-2406", name: "Dev Patel", reg: "UG26-1006", marks: 89.9, category: "OBC", date: "2026-07-03", status: "Allocated", course: "Electronics" },
  { id: "STU-2407", name: "Mira Kapoor", reg: "UG26-1007", marks: 88.7, category: "GENERAL", date: "2026-07-04", status: "Allocated", course: "Mechanical Design" },
  { id: "STU-2408", name: "Neel Verma", reg: "UG26-1008", marks: 86.1, category: "SC", date: "2026-07-04", status: "Waitlisted", course: "Pending" }
];

export const courses = [
  { id: "CRS-101", name: "Computer Science", seats: 120, filled: 112, cutoff: 93.2, demand: "High" },
  { id: "CRS-102", name: "AI & Data Science", seats: 90, filled: 90, cutoff: 96.1, demand: "Critical" },
  { id: "CRS-103", name: "Cyber Security", seats: 72, filled: 66, cutoff: 91.4, demand: "High" },
  { id: "CRS-104", name: "Electronics", seats: 96, filled: 78, cutoff: 86.7, demand: "Stable" },
  { id: "CRS-105", name: "Mechanical Design", seats: 84, filled: 61, cutoff: 82.3, demand: "Stable" },
  { id: "CRS-106", name: "Civil Systems", seats: 60, filled: 42, cutoff: 78.6, demand: "Moderate" }
];

export const seatMatrix = [
  { course: "Computer Science", general: 48, obc: 32, sc: 24, st: 16, used: 112 },
  { course: "AI & Data Science", general: 36, obc: 24, sc: 18, st: 12, used: 90 },
  { course: "Cyber Security", general: 29, obc: 19, sc: 14, st: 10, used: 66 },
  { course: "Electronics", general: 38, obc: 26, sc: 19, st: 13, used: 78 },
  { course: "Mechanical Design", general: 34, obc: 22, sc: 17, st: 11, used: 61 }
];

export const applications = [
  { id: "APP-9001", student: "Aarav Mehta", p1: "AI & Data Science", p2: "Computer Science", p3: "Cyber Security", score: 98.4, submitted: "09:12 AM" },
  { id: "APP-9002", student: "Ananya Rao", p1: "Computer Science", p2: "AI & Data Science", p3: "Electronics", score: 96.8, submitted: "09:18 AM" },
  { id: "APP-9003", student: "Kabir Singh", p1: "Cyber Security", p2: "Computer Science", p3: "AI & Data Science", score: 94.5, submitted: "10:02 AM" },
  { id: "APP-9004", student: "Isha Nair", p1: "AI & Data Science", p2: "Computer Science", p3: "Cyber Security", score: 92.2, submitted: "10:41 AM" },
  { id: "APP-9005", student: "Riya Shah", p1: "Computer Science", p2: "Cyber Security", p3: "Electronics", score: 90.6, submitted: "11:06 AM" }
];

export const allocationRows = [
  { student: "Aarav Mehta", category: "GENERAL", allocated: "AI & Data Science", preference: "Priority 1", date: "Jul 07, 2026", status: "Allocated" },
  { student: "Ananya Rao", category: "OBC", allocated: "Computer Science", preference: "Priority 1", date: "Jul 07, 2026", status: "Allocated" },
  { student: "Kabir Singh", category: "SC", allocated: "Cyber Security", preference: "Priority 1", date: "Jul 07, 2026", status: "Allocated" },
  { student: "Isha Nair", category: "GENERAL", allocated: "Pending", preference: "-", date: "Jul 07, 2026", status: "Waitlisted" },
  { student: "Riya Shah", category: "ST", allocated: "Unallocated", preference: "-", date: "Jul 07, 2026", status: "Rejected" }
];

export const reportSeries = [
  { name: "General", allocated: 228, rejected: 18 },
  { name: "OBC", allocated: 147, rejected: 11 },
  { name: "SC", allocated: 92, rejected: 9 },
  { name: "ST", allocated: 58, rejected: 7 }
];

export const trendSeries = [
  { day: "Jul 01", applications: 184, allocations: 0 },
  { day: "Jul 02", applications: 286, allocations: 0 },
  { day: "Jul 03", applications: 392, allocations: 0 },
  { day: "Jul 04", applications: 448, allocations: 0 },
  { day: "Jul 05", applications: 510, allocations: 0 },
  { day: "Jul 06", applications: 534, allocations: 0 },
  { day: "Jul 07", applications: 542, allocations: 525 }
];

export const assistantMessages = [
  { role: "assistant", text: "Allocation run AC-2026-07 has filled 92.4% of available seats. AI & Data Science is fully subscribed and has the highest unmet first preference demand." },
  { role: "user", text: "Which category needs manual review before publishing?" },
  { role: "assistant", text: "ST category has 7 rejected students despite open general seats in three courses. Reservation rules were followed, but an officer should review whether conversion rules apply." }
];

