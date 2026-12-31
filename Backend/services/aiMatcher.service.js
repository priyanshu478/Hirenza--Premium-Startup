
const AI_MATCHER_URL = (
  process.env.AI_MATCHER_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

console.log("ACTIVE AI MATCHER URL:", AI_MATCHER_URL);

const AI_MATCHER_TIMEOUT = 15000;
const AI_RECOMMENDATION_TIMEOUT = 60000;

// =============================================
// Candidate Sanitization
// =============================================

const sanitizeCandidate = (candidate) => {
  const profile = candidate?.profile || {};

  const experienceYears =
    profile.experienceYears ??
    profile.experience_years ??
    null;

  return {
    id: String(candidate?._id || candidate?.id || ""),

    profile: {
      skills: Array.isArray(profile.skills)
        ? profile.skills.filter(
            (skill) => typeof skill === "string"
          )
        : [],

      bio:
        typeof profile.bio === "string"
          ? profile.bio
          : "",

      experienceYears:
        typeof experienceYears === "number" &&
        Number.isFinite(experienceYears) &&
        experienceYears >= 0
          ? experienceYears
          : 0,

      education: {
        degree: profile.education?.degree ?? null,
        branch: profile.education?.branch ?? null,
      },

      location: profile.location ?? null,

      preferences: {
        minSalary:
          typeof profile.preferences?.minSalary === "number" &&
          Number.isFinite(profile.preferences.minSalary) &&
          profile.preferences.minSalary >= 0
            ? profile.preferences.minSalary
            : 0,
      },
    },
  };
};

// =============================================
// Job Sanitization
// =============================================

const sanitizeJob = (job) => {
  const rawExperience =
    job?.experienceLevel ??
    job?.experience ??
    job?.minExperience ??
    job?.min_experience ??
    null;

  const experienceLevel =
    typeof rawExperience === "number" &&
    Number.isFinite(rawExperience) &&
    rawExperience >= 0
      ? rawExperience
      : null;

  const requirements = Array.isArray(job?.requirements)
    ? job.requirements.filter(
        (item) => typeof item === "string"
      )
    : [];

  const requiredSkills = Array.isArray(job?.requiredSkills)
    ? job.requiredSkills.filter(
        (item) => typeof item === "string"
      )
    : Array.isArray(job?.required_skills)
      ? job.required_skills.filter(
          (item) => typeof item === "string"
        )
      : [];

  const salary =
    typeof job?.salary === "number" &&
    Number.isFinite(job.salary) &&
    job.salary >= 0
      ? job.salary
      : null;

  return {
    id: String(job?._id || job?.id || ""),

    title: job?.title || "",
    description: job?.description || "",

    requirements,
    requiredSkills,

    experienceLevel,

    minEducation: job?.minEducation ?? null,

    location: job?.location ?? null,

    jobType: job?.jobType || "full-time",

    salary,
  };
};

// =============================================
// Recruiter: Rank Candidates
// =============================================

export const rankCandidatesWithAI = async (job, candidates) => {
  if (!job || typeof job !== "object" || Array.isArray(job)) {
    throw new Error("Valid job data is required.");
  }

  if (!Array.isArray(candidates)) {
    throw new Error("Candidates must be an array.");
  }

  try {
    const response = await fetch(
      `${AI_MATCHER_URL}/rank/mongodb`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          job,
          candidates,
        }),
        signal: AbortSignal.timeout(AI_MATCHER_TIMEOUT),
      }
    );

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      const errorBody = JSON.stringify(result);

      console.error("AI Matcher upstream error:", {
        status: response.status,
        body: errorBody,
      });

      const error = new Error(
        `AI Matcher request failed with status ${response.status}: ${errorBody}`
      );

      error.status = response.status;
      throw error;
    }

    if (
      !result ||
      typeof result !== "object" ||
      !Array.isArray(result.ranked_candidates)
    ) {
      throw new Error(
        "Invalid response received from AI Matcher."
      );
    }

    return result;

  } catch (error) {
    console.error("AI Matcher connection diagnostic:", {
      name: error.name,
      message: error.message,
      cause: error.cause
        ? {
            code: error.cause.code,
            message: error.cause.message,
            name: error.cause.name,
          }
        : null,
    });

    if (
      error.name === "TimeoutError" ||
      error.name === "AbortError"
    ) {
      throw new Error("AI Matcher service timed out.");
    }

    throw error;
  }
};

// =============================================
// Recruiter: Batch Ranking
// =============================================

export const rankCandidatesInBatches = async (
  job,
  candidates,
  batchSize = 100,
  ranker = rankCandidatesWithAI
) => {
  if (!Array.isArray(candidates)) {
    throw new Error("Candidates must be an array.");
  }

  if (!Number.isInteger(batchSize) || batchSize <= 0) {
    throw new Error("Batch size must be a positive integer.");
  }

  const rankedCandidates = [];

  for (let i = 0; i < candidates.length; i += batchSize) {
    const batch = candidates.slice(i, i + batchSize);

    const result = await ranker(job, batch);

    if (!Array.isArray(result?.ranked_candidates)) {
      throw new Error("Invalid batch ranking response.");
    }

    rankedCandidates.push(...result.ranked_candidates);
  }

  rankedCandidates.sort(
    (a, b) => (b.total_score ?? 0) - (a.total_score ?? 0)
  );

  return {
    job_id: job.id,
    ranked_candidates: rankedCandidates,
  };
};

// =============================================
// Candidate: AI Job Recommendations
// =============================================

export const recommendJobsWithAI = async (candidate, jobs) => {
  if (
    !candidate ||
    typeof candidate !== "object" ||
    Array.isArray(candidate)
  ) {
    throw new Error("Valid candidate data is required.");
  }

  if (!Array.isArray(jobs) || jobs.length === 0) {
    throw new Error("At least one job is required.");
  }

  try {
    const safeCandidate = sanitizeCandidate(candidate);
    const safeJobs = jobs.map(sanitizeJob);

    const requestPayload = {
      candidate: safeCandidate,
      jobs: safeJobs,
    };

    console.log(
      "FINAL AI CANDIDATE PROFILE:",
      JSON.stringify(safeCandidate.profile, null, 2)
    );

    console.log(
      "AI JOB EXPERIENCE VALUES:",
      safeJobs.map((job) => ({
        id: job.id,
        title: job.title,
        experienceLevel: job.experienceLevel,
      }))
    );

    const response = await fetch(
      `${AI_MATCHER_URL}/recommend/mongodb`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestPayload),
        signal: AbortSignal.timeout(
          AI_RECOMMENDATION_TIMEOUT
        ),
      }
    );

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      console.error("AI recommendation upstream error:", {
        status: response.status,
        body: result,
      });

      const error = new Error(
        `AI recommendation failed (${response.status}): ${JSON.stringify(result)}`
      );

      error.status = response.status;
      throw error;
    }

    if (
      !result ||
      typeof result !== "object" ||
      !Array.isArray(result.recommendations)
    ) {
      throw new Error(
        "Invalid AI recommendation response."
      );
    }

    return result;

  } catch (error) {
    console.error(
      "AI Job Recommendation Error:",
      error.message
    );

    throw error;
  }
};
