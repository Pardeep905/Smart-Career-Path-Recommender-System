const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

type AnalyzeMode = "resume" | "test" | "recommend";

type ChatMessage = { role: "user" | "assistant"; content: string };

const withTimeout = async (input: RequestInfo | URL, init?: RequestInit, ms = 10000) => {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timeout);
  }
};

const functionHeaders = () => ({
  "Content-Type": "application/json",
  ...(ANON_KEY ? { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}` } : {}),
});

const canUseSupabaseFunction = () => Boolean(SUPABASE_URL && ANON_KEY);

const scoreResume = (text: string) => {
  const lower = text.toLowerCase();
  const checks = [
    "experience", "project", "education", "skills", "certification", "internship",
    "achievement", "github", "linkedin", "email", "phone",
  ];
  const hits = checks.filter(item => lower.includes(item)).length;
  return Math.min(95, Math.max(45, 45 + hits * 5 + Math.min(15, Math.floor(text.length / 350))));
};

const localAnalyze = (mode: AnalyzeMode, payload: any) => {
  if (mode === "resume") {
    const resume = String(payload?.resume || "");
    const lower = resume.toLowerCase();
    const score = scoreResume(resume);
    const missing = [
      !lower.includes("project") && "Project details",
      !lower.includes("linkedin") && "LinkedIn profile",
      !lower.includes("github") && "Portfolio or GitHub",
      !lower.includes("certification") && "Relevant certifications",
      !lower.includes("achievement") && "Measurable achievements",
    ].filter(Boolean);

    return {
      score,
      summary: "Your resume has a workable base. Make it stronger by adding proof: projects, measurable outcomes, tools used, and links recruiters can verify.",
      strengths: [
        "The resume text is readable and can be reviewed for career fit.",
        lower.includes("skills") ? "Skills are mentioned, which helps quick screening." : "You have room to create a clear skills section.",
        lower.includes("education") ? "Education details are present." : "Education can be added clearly near the top.",
      ],
      weaknesses: [
        "Add numbers wherever possible, such as percentages, users, marks, speed, revenue, or time saved.",
        "Use short bullet points that start with action words.",
        "Keep one target role in mind so the resume does not feel too general.",
      ],
      missing_skills: missing.length ? missing : ["Role-specific tools", "Interview-ready project explanation"],
      suggested_roles: [
        { title: "Junior Developer / Trainee", why: "Good fit if you add projects, GitHub links, and basic technical skills." },
        { title: "Customer Support / Operations Associate", why: "Good entry path if communication and computer basics are stronger than coding." },
        { title: "Digital Marketing Intern", why: "Suitable if you add content, social media, analytics, or design samples." },
      ],
      improvement_tips: [
        "Add a 2-line profile summary with your target role.",
        "Add 2 to 3 projects with tools, problem solved, and result.",
        "Put skills into groups: technical, tools, soft skills, languages.",
        "Add links to LinkedIn, GitHub, portfolio, or certificates.",
      ],
    };
  }

  if (mode === "test") {
    const answers = payload?.answers || [];
    const total = Math.max(1, answers.length);
    const correct = answers.filter((a: any) => a.correct && a.picked === a.correct).length;
    const aptitudeScore = Math.round((correct / total) * 100);
    const traitScores = answers.reduce((acc: Record<string, number[]>, a: any) => {
      if (!a.trait) return acc;
      const options = ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"];
      const pickedIndex = options.findIndex(opt => opt.toLowerCase() === String(a.picked).toLowerCase());
      const value = pickedIndex >= 0 ? (pickedIndex + 1) * 20 : 60;
      acc[a.trait] = [...(acc[a.trait] || []), value];
      return acc;
    }, {});
    const traits = Object.fromEntries(Object.entries(traitScores).map(([key, values]) => [
      key,
      Math.round((values as number[]).reduce((sum, value) => sum + value, 0) / (values as number[]).length),
    ]));

    const score = payload?.testType === "aptitude" ? aptitudeScore : Math.round(
      Object.values(traits).reduce((sum: number, value: any) => sum + Number(value), 0) / Math.max(1, Object.values(traits).length)
    );

    return {
      score,
      profile: payload?.testType === "aptitude" ? "Practical learner" : "Balanced career explorer",
      traits,
      strengths: ["You completed the assessment fully.", "Your answers show enough signal to suggest career directions."],
      growth_areas: ["Practice timed questions weekly.", "Build one visible project for your preferred career path."],
      career_fits: [
        { title: "Software / Web Development", reason: "Strong option if you enjoy logic and building things." },
        { title: "Design or Digital Marketing", reason: "Good fit if you prefer creative, communication-heavy work." },
        { title: "Operations / Business Support", reason: "Good fit if you like organized tasks and people-facing work." },
      ],
      summary: "Use this result as a starting point. Pick one career direction, learn the basics for 30 days, then build a small project or portfolio proof.",
    };
  }

  const profile = payload || {};
  const interests = String(profile.interests || "").toLowerCase();
  const skills = String(profile.skills || "").toLowerCase();
  const techLean = /tech|code|software|python|computer|web|data|ai/.test(`${interests} ${skills}`);
  const designLean = /design|creative|video|content|art|ui|social/.test(`${interests} ${skills}`);

  return {
    careers: [
      {
        title: techLean ? "Frontend Developer" : "Digital Operations Associate",
        match: techLean ? 88 : 78,
        why: techLean
          ? "Matches your technology interest and can be started with HTML, CSS, JavaScript, and React."
          : "A practical entry path that builds computer, communication, and business process skills.",
        skills: techLean ? ["HTML", "CSS", "JavaScript", "React", "Git"] : ["MS Office", "English", "CRM tools", "Data entry", "Communication"],
      },
      {
        title: designLean ? "UI/Graphic Designer" : "Digital Marketing Executive",
        match: designLean ? 84 : 75,
        why: designLean
          ? "Good fit for creative interests and portfolio-based hiring."
          : "Good option if you enjoy online work, content, social media, and business growth.",
        skills: designLean ? ["Figma", "Canva", "Typography", "Portfolio"] : ["SEO", "Canva", "Content writing", "Analytics"],
      },
      {
        title: "Data Analyst Trainee",
        match: 72,
        why: "A high-growth path if you can learn spreadsheets, SQL basics, and dashboards.",
        skills: ["Excel", "SQL", "Power BI", "Charts", "Problem solving"],
      },
    ],
    courses: [
      { title: "Google Digital Garage: Fundamentals of Digital Marketing", provider: "Google", url: "https://learndigital.withgoogle.com/digitalgarage/course/digital-marketing", level: "Beginner" },
      { title: "freeCodeCamp Responsive Web Design", provider: "freeCodeCamp", url: "https://www.freecodecamp.org/learn/2022/responsive-web-design/", level: "Beginner" },
      { title: "Microsoft Learn Career Paths", provider: "Microsoft Learn", url: "https://learn.microsoft.com/training/career-paths/", level: "Beginner to intermediate" },
      { title: "SWAYAM Online Courses", provider: "Government of India", url: "https://swayam.gov.in/", level: "Beginner to advanced" },
    ],
    colleges: [
      { name: "IGNOU", location: "India / Distance", programs: ["BCA", "BA", "BCom", "Certificate programs"], why: "Flexible and affordable for learners who need distance education." },
      { name: "Delhi Skill and Entrepreneurship University", location: "Delhi", programs: ["Diploma", "Applied sciences", "Skill programs"], why: "Career-focused programs with practical learning." },
      { name: "Local Government Polytechnic / ITI", location: "Your state", programs: ["Computer Operator", "Web Design", "Electronics", "Office tools"], why: "Good low-cost route for job-ready skills." },
    ],
  };
};

export const analyzeCareer = async (mode: AnalyzeMode, payload: any, language = "en") => {
  if (canUseSupabaseFunction()) {
    try {
      const response = await withTimeout(`${SUPABASE_URL}/functions/v1/analyze`, {
        method: "POST",
        headers: functionHeaders(),
        body: JSON.stringify({ mode, payload, language }),
      });
      const data = await response.json();
      if (response.ok && !data.error) return data;
    } catch {
      // Fall back to local analysis.
    }
  }
  return localAnalyze(mode, payload);
};

export const chatCareer = async (messages: ChatMessage[], language = "en") => {
  if (canUseSupabaseFunction()) {
    try {
      const response = await withTimeout(`${SUPABASE_URL}/functions/v1/chat`, {
        method: "POST",
        headers: functionHeaders(),
        body: JSON.stringify({ messages, language }),
      });
      if (response.ok && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let answer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let lineEnd: number;
          while ((lineEnd = buffer.indexOf("\n")) !== -1) {
            const line = buffer.slice(0, lineEnd).replace(/\r$/, "");
            buffer = buffer.slice(lineEnd + 1);
            if (!line.startsWith("data: ")) continue;
            const raw = line.slice(6).trim();
            if (!raw || raw === "[DONE]") continue;
            try {
              const parsed = JSON.parse(raw);
              answer += parsed.choices?.[0]?.delta?.content || "";
            } catch {
              // Ignore malformed stream events.
            }
          }
        }
        if (answer.trim()) return answer;
      }
    } catch {
      // Fall back to local response.
    }
  }

  const latest = messages[messages.length - 1]?.content || "";
  return [
    "Here is a practical career plan you can start with:",
    "",
    `1. Your current question: ${latest}`,
    "2. Pick one target path for the next 30 days: web development, digital marketing, design, data analyst, or operations.",
    "3. Learn one free course daily for 45 to 60 minutes. Use freeCodeCamp, Google Digital Garage, Microsoft Learn, or SWAYAM.",
    "4. Build proof: one resume, one LinkedIn profile, and one small project or certificate.",
    "5. Apply to internships, trainee roles, apprenticeships, and remote entry-level jobs. Track applications in a spreadsheet.",
    "",
    language === "hi"
      ? "Agar aap beginner hain, pehle English, typing, MS Office, and basic internet skills strong karein. Phir ek skill choose karke daily practice karein."
      : "If you are a beginner, first strengthen English, typing, MS Office, and basic internet skills. Then choose one job skill and practice daily.",
  ].join("\n");
};

const fallbackJobs = (query: string) => [
  {
    id: "fallback-1",
    title: `${query || "Career"} Trainee`,
    company: "Entry-level opportunity",
    location: "Remote / India",
    url: "https://remotive.com/remote-jobs",
    category: "General",
    type: "Full-time",
    salary: "",
    logo: "",
  },
  {
    id: "fallback-2",
    title: "Digital Skills Intern",
    company: "Portfolio-based hiring",
    location: "Remote",
    url: "https://wellfound.com/jobs",
    category: "Internship",
    type: "Internship",
    salary: "",
    logo: "",
  },
];

export const searchJobs = async (query: string) => {
  const q = query.trim() || "developer";

  if (canUseSupabaseFunction()) {
    try {
      const response = await withTimeout(`${SUPABASE_URL}/functions/v1/jobs?q=${encodeURIComponent(q)}`, {
        headers: ANON_KEY ? { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}` } : {},
      });
      const data = await response.json();
      if (response.ok && Array.isArray(data.jobs) && data.jobs.length) return data.jobs;
    } catch {
      // Try the public no-key API directly.
    }
  }

  try {
    const response = await withTimeout(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(q)}&limit=30`);
    const data = await response.json();
    const jobs = (data.jobs || []).map((job: any) => ({
      id: job.id,
      title: job.title,
      company: job.company_name,
      location: job.candidate_required_location,
      url: job.url,
      category: job.category,
      type: job.job_type,
      salary: job.salary,
      logo: job.company_logo,
      posted: job.publication_date,
    }));
    return jobs.length ? jobs : fallbackJobs(q);
  } catch {
    return fallbackJobs(q);
  }
};
