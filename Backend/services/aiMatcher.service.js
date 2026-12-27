
const AI_MATCHER_URL = (
  process.env.AI_MATCHER_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const AI_MATCHER_TIMEOUT = 15000;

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
        body: errorBody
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
      throw new Error("Invalid response received from AI Matcher.");
    }

    return result;
  } catch (error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      throw new Error("AI Matcher service timed out.");
    }

    throw error;
  }
};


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

    rankedCandidates.push(...result.ranked_candidates);
  }

  rankedCandidates.sort(
    (a, b) => (b.total_score ?? 0) - (a.total_score ?? 0)
  );

  return {
    job_id: job.id,
    ranked_candidates: rankedCandidates
  };
};
