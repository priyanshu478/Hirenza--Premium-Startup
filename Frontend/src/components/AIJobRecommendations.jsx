
import { useEffect, useState } from "react";

const getApiBaseUrl = () => {
    const configuredUrl = (
        import.meta.env.VITE_API_URL || "http://localhost:2000"
    ).replace(/\/+$/, "");

    if (configuredUrl.endsWith("/api/v1")) {
        return configuredUrl;
    }

    return `${configuredUrl}/api/v1`;
};

const API_BASE_URL = getApiBaseUrl();

const formatCompatibility = (value) => {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return "Not evaluated";
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
        return "Not evaluated";
    }

    return `${number.toFixed(1)}%`;
};

const getScore = (item) => {
    const value =
        item?.final_score ??
        item?.total_score ??
        item?.overall_score ??
        item?.compatibility ??
        item?.score ??
        item?.matchScore ??
        0;

    const number = Number(value);

    if (!Number.isFinite(number)) return 0;

    return Math.min(
        100,
        Math.max(0, number <= 1 ? number * 100 : number)
    );
};

const getJob = (item) => {
    return item?.job ?? item?.jobDetails ?? item;
};

const getBreakdown = (item) => {
    return (
        item?.breakdown ??
        item?.score_breakdown ??
        item?.details?.breakdown ??
        {}
    );
};

const getSkills = (item, key) => {
    const value =
        item?.[key] ??
        item?.details?.[key] ??
        [];

    return Array.isArray(value) ? value : [];
};

const getExplanations = (item) => {
    const value =
        item?.explanations ??
        item?.explanation ??
        [];

    if (Array.isArray(value)) return value;

    if (typeof value === "string") return [value];

    return [];
};

// Remove compatibility entries already displayed in Breakdown.
const getUniqueAIInsights = (explanations) => {
    const compatibilityPattern =
        /^(skill|experience|education|location|preference)\s+compatibility\s*:/i;

    return explanations.filter((explanation) => {
        const message =
            typeof explanation === "string"
                ? explanation
                : explanation?.message ||
                  explanation?.text ||
                  "";

        return !compatibilityPattern.test(message.trim());
    });
};

// Prevent "Not evaluated%" formatting.
const formatInsight = (explanation) => {
    const message =
        typeof explanation === "string"
            ? explanation
            : explanation?.message ||
              explanation?.text ||
              JSON.stringify(explanation);

    return message.replace(
        /\bNot evaluated\s*%/gi,
        "Not evaluated"
    );
};

const AIJobRecommendations = () => {
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchRecommendations = async () => {
        try {
            setLoading(true);
            setError("");

            const endpoint =
                `${API_BASE_URL}/application/recommendations`;

            console.log("AI RECOMMENDATIONS API:", endpoint);

            const response = await fetch(endpoint, {
                method: "GET",
                credentials: "include",
                headers: {
                    Accept: "application/json",
                },
            });

            const responseText = await response.text();

            let result;

            try {
                result = responseText
                    ? JSON.parse(responseText)
                    : {};
            } catch {
                throw new Error(
                    `Backend returned non-JSON response (${response.status}). Check API route: ${endpoint}`
                );
            }

            if (!response.ok) {
                throw new Error(
                    result?.message ||
                    result?.detail ||
                    `Request failed with status ${response.status}`
                );
            }

            const data =
                result?.recommendations ??
                result?.data?.recommendations ??
                result?.data ??
                [];

            if (!Array.isArray(data)) {
                throw new Error(
                    "Invalid AI recommendation response."
                );
            }

            setRecommendations(data);
        } catch (err) {
            console.error("AI Recommendation Error:", err);

            setError(
                err.message ||
                "Unable to load AI recommendations."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRecommendations();
    }, []);

    if (loading) {
        return (
            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900">
                    AI Job Recommendations
                </h2>

                <p className="mt-3 text-sm text-gray-500">
                    Finding suitable jobs for your profile...
                </p>
            </section>
        );
    }

    if (error) {
        return (
            <section className="rounded-xl border border-red-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900">
                    AI Job Recommendations
                </h2>

                <p className="mt-3 text-sm text-red-600">
                    {error}
                </p>

                <button
                    onClick={fetchRecommendations}
                    className="mt-4 rounded-lg bg-orange-600 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                >
                    Try Again
                </button>
            </section>
        );
    }

    if (recommendations.length === 0) {
        return (
            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900">
                    AI Job Recommendations
                </h2>

                <p className="mt-3 text-sm text-gray-500">
                    No recommendations available yet. Update your
                    profile and skills to receive relevant jobs.
                </p>
            </section>
        );
    }

    return (
        <section className="mt-8">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                    AI Job Recommendations
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Opportunities matched with your profile using AI.
                </p>
            </div>

            <div className="space-y-5">
                {recommendations.map((item, index) => {
                    const job = getJob(item);
                    const score = getScore(item);
                    const breakdown = getBreakdown(item);

                    const matchedSkills = getSkills(
                        item,
                        "matched_skills"
                    );

                    const missingSkills = getSkills(
                        item,
                        "missing_skills"
                    );

                    const explanations = getExplanations(item);

                    const aiInsights =
                        getUniqueAIInsights(explanations);

                    const compatibility = [
                        ["Skill compatibility", breakdown.S_skill],
                        ["Experience compatibility", breakdown.S_exp],
                        ["Education compatibility", breakdown.S_edu],
                        ["Location compatibility", breakdown.S_loc],
                        ["Preference compatibility", breakdown.S_pref],
                    ];

                    return (
                        <article
                            key={job?._id || job?.id || index}
                            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                        >
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">
                                        {job?.title || "Job Opportunity"}
                                    </h3>

                                    <p className="mt-1 text-sm text-gray-600">
                                        {job?.company?.name ||
                                            job?.companyName ||
                                            (typeof job?.company === "string"
                                                ? job.company
                                                : "Company")}
                                    </p>

                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {job?.location && (
                                            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                                                {job.location}
                                            </span>
                                        )}

                                        {job?.jobType && (
                                            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                                                {job.jobType}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="min-w-[130px] rounded-xl bg-orange-50 p-3 text-center">
                                    <p className="text-xs font-semibold text-gray-600">
                                        AI Compatibility
                                    </p>

                                    <p className="mt-1 text-2xl font-bold text-orange-600">
                                        {score.toFixed(1)}%
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5">
                                <div className="mb-2 flex justify-between text-xs text-gray-500">
                                    <span>Match Score</span>
                                    <span>{score.toFixed(1)}%</span>
                                </div>

                                <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                                    <div
                                        className="h-full rounded-full bg-orange-500 transition-all"
                                        style={{
                                            width: `${score}%`,
                                        }}
                                    />
                                </div>
                            </div>

                            {matchedSkills.length > 0 && (
                                <div className="mt-5">
                                    <h4 className="mb-2 text-sm font-semibold text-gray-800">
                                        Matched Skills
                                    </h4>

                                    <div className="flex flex-wrap gap-2">
                                        {matchedSkills.map((skill, i) => (
                                            <span
                                                key={`${skill}-${i}`}
                                                className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700"
                                            >
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {missingSkills.length > 0 && (
                                <div className="mt-4">
                                    <h4 className="mb-2 text-sm font-semibold text-gray-800">
                                        Missing Skills
                                    </h4>

                                    <div className="flex flex-wrap gap-2">
                                        {missingSkills.map((skill, i) => (
                                            <span
                                                key={`${skill}-${i}`}
                                                className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700"
                                            >
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <details className="mt-5 border-t border-gray-100 pt-4">
                                <summary className="cursor-pointer text-sm font-semibold text-orange-600">
                                    View AI Match Explanation
                                </summary>

                                <div className="mt-4 space-y-3">
                                    <h4 className="text-sm font-semibold text-gray-800">
                                        Compatibility Breakdown
                                    </h4>

                                    {compatibility.map(([label, value]) => (
                                        <div
                                            key={label}
                                            className="flex justify-between gap-4 text-sm"
                                        >
                                            <span className="text-gray-600">
                                                {label}
                                            </span>

                                            <span className="font-semibold text-gray-800">
                                                {formatCompatibility(value)}
                                            </span>
                                        </div>
                                    ))}

                                    {aiInsights.length > 0 && (
                                        <div className="border-t border-gray-100 pt-3">
                                            <h4 className="mb-2 text-sm font-semibold text-gray-800">
                                                AI Insights
                                            </h4>

                                            <ul className="list-disc space-y-2 pl-5 text-sm text-gray-600">
                                                {aiInsights.map((explanation, i) => (
                                                    <li key={i}>
                                                        {formatInsight(explanation)}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </details>
                        </article>
                    );
                })}
            </div>
        </section>
    );
};

export default AIJobRecommendations;
