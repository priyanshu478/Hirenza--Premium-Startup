import test from "node:test";
import assert from "node:assert/strict";
import { rankCandidatesInBatches } from "../services/aiMatcher.service.js";

test("ranks 101 candidates in two batches and sorts combined results", async () => {
  const candidates = Array.from({ length: 101 }, (_, index) => ({
    id: `candidate-${index + 1}`,
  }));

  const batchSizes = [];

  const fakeRanker = async (job, batch) => {
    batchSizes.push(batch.length);

    return {
      ranked_candidates: batch.map((candidate, index) => ({
        candidate_id: candidate.id,
        total_score: index + 1,
      })),
    };
  };

  const result = await rankCandidatesInBatches(
    { id: "job-1" },
    candidates,
    100,
    fakeRanker
  );

  assert.deepEqual(batchSizes, [100, 1]);
  assert.equal(result.ranked_candidates.length, 101);
  assert.equal(result.ranked_candidates[0].total_score, 100);
  assert.equal(result.ranked_candidates.at(-1).total_score, 1);
});

test("returns empty results when there are no candidates", async () => {
  const result = await rankCandidatesInBatches(
    { id: "job-1" },
    [],
    100,
    async () => {
      throw new Error("Ranker should not be called");
    }
  );

  assert.equal(result.job_id, "job-1");
  assert.deepEqual(result.ranked_candidates, []);
});

test("rejects an invalid batch size", async () => {
  await assert.rejects(
    rankCandidatesInBatches({ id: "job-1" }, [], 0),
    /Batch size must be a positive integer/
  );
});

test("propagates AI ranker errors", async () => {
  const fakeRanker = async () => {
    throw new Error("AI service unavailable");
  };

  await assert.rejects(
    rankCandidatesInBatches(
      { id: "job-1" },
      [{ id: "candidate-1" }],
      100,
      fakeRanker
    ),
    /AI service unavailable/
  );
});
