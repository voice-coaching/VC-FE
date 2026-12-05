import { z } from "zod";
import { canonicalScoreSchema } from "./canonical-score";
import { candidateSchema } from "./canonical-analysis";
import { ApiError, createHttpClient, parseRetryAfter } from "./api/client";

export const directAnalysisEnabled =
  process.env.NEXT_PUBLIC_DIRECT_ANALYSIS_ENABLED !== "false";
const origin =
  process.env.NEXT_PUBLIC_DIRECT_ANALYSIS_ORIGIN ||
  "https://ai.voice-coaching.site/direct";
const expression = z.object({
  explanation: z.string(),
  action: z.string(),
  practice: z.string(),
  selfCheck: z.string(),
});
const practiceResultSchema = z.object({
  schemaVersion: z.literal("voice-coaching.direct-practice-result.v1"),
  scope: z.literal("UTTERANCE"),
  scriptText: z.string().min(1).max(4000),
  decisionStatus: z.enum([
    "ACCEPT",
    "REJECT",
    "INCONCLUSIVE",
    "SYSTEM_FAILURE",
  ]),
  score: canonicalScoreSchema,
  feedback: z.string().min(1).max(4000).nullable(),
  sentenceResults: z.null(),
  sentenceResultsReason: z.literal("UTTERANCE_ONLY"),
});
export const directResultSchema = z
  .object({
    decision: z.object({
      status: z.string(),
      reason_code: z.string().nullable(),
      stage: z.string().nullable(),
    }),
    score: canonicalScoreSchema,
    coaching: z.object({
      items: z.array(z.object({ candidate: candidateSchema, expression })),
      generationStatus: z.string(),
      feedback: z.string().min(1).max(4000).optional(),
    }),
    failure: z.string().nullable(),
    // Optional while the AI release rolls out and for previously saved results.
    practiceResult: practiceResultSchema.optional(),
    sourceIdentity: z.object({
      requestId: z.string().uuid(),
      executionId: z.string().uuid(),
      audioSha256: z.string().regex(/^[a-f0-9]{64}$/),
      scriptSha256: z.string().regex(/^[a-f0-9]{64}$/),
      coreManifestSha256: z.string().regex(/^[a-f0-9]{64}$/),
      harnessManifestSha256: z.string().regex(/^[a-f0-9]{64}$/),
    }),
  })
  .superRefine((result, context) => {
    const practice = result.practiceResult;
    if (!practice) return;
    const feedback =
      !result.failure && result.decision.status === "ACCEPT"
        ? (result.coaching.feedback ?? null)
        : null;
    if (
      practice.decisionStatus !== result.decision.status ||
      practice.score.overallScore !== result.score.overallScore ||
      practice.score.validity !== result.score.validity ||
      practice.score.reason !== result.score.reason ||
      practice.feedback !== feedback
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "PRACTICE_RESULT_MISMATCH",
        path: ["practiceResult"],
      });
    }
  });
export const directViewSchema = z
  .object({
    schemaVersion: z.literal("voice-coaching.direct-analysis.v1"),
    jobId: z.string().uuid(),
    executionId: z.string().uuid(),
    clientAttemptId: z.string().uuid(),
    status: z.enum([
      "QUEUED",
      "RUNNING",
      "RESULT_READY",
      "FAILED",
      "CANCELLED",
    ]),
    result: directResultSchema.nullable(),
    failure: z.string().nullable(),
    archiveStatus: z.string(),
    historySyncStatus: z.string(),
    sequence: z.number(),
  })
  .refine(
    (view) =>
      !view.result ||
      view.result.sourceIdentity.executionId === view.executionId,
    {
      message: "RESULT_IDENTITY_MISMATCH",
    },
  );
export type DirectView = z.infer<typeof directViewSchema>;
export type DirectResult = z.infer<typeof directResultSchema>;
const backend = createHttpClient("/api/backend");

function endpoint(path: string) {
  const url = new URL(origin);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  )
    throw new Error("분석 서버 주소가 설정되지 않았습니다.");
  return url.origin + url.pathname.replace(/\/$/, "") + path;
}
export { endpoint as directEndpoint };
async function response(reply: Response) {
  if (!reply.ok) {
    const body: unknown = await reply.json().catch(() => null);
    const code = z.object({ code: z.string() }).safeParse(body);
    const messages: Record<string, string> = {
      INVALID_PCM_WAV:
        "음성 파일을 16kHz 모노 WAV로 변환하지 못했습니다. 다시 녹음해 주세요.",
      INVALID_SCRIPT: "연습 문장이 비어 있거나 너무 깁니다.",
      INVALID_CONTENT: "연습 콘텐츠를 다시 열어 주세요.",
      INVALID_ATTEMPT_ID: "분석 요청 정보를 다시 만들어 주세요.",
      INVALID_METADATA: "분석 요청 정보가 올바르지 않습니다.",
      INVALID_HISTORY_LINK_DIGEST: "학습 이력 연결 정보를 다시 만들어 주세요.",
      CORE_NOT_READY:
        "분석 서버가 준비 중입니다. 잠시 후 같은 녹음으로 다시 시도해 주세요.",
      UPLOAD_CAPACITY_EXCEEDED:
        "현재 업로드 요청이 많습니다. 잠시 후 같은 녹음으로 다시 시도해 주세요.",
      CAPACITY_EXCEEDED:
        "분석 대기열이 가득 찼습니다. 잠시 후 같은 녹음으로 다시 시도해 주세요.",
      SPOOL_FULL: "분석 서버의 저장 공간이 가득 차 녹음을 접수할 수 없습니다.",
    };
    const message = code.success ? messages[code.data.code] : undefined;
    throw new ApiError(
      message ||
        `분석 서버 응답 오류 (${reply.status}). 잠시 후 다시 확인해 주세요.`,
      reply.status,
      code.success ? code.data.code : "DIRECT_ANALYSIS_ERROR",
      undefined,
      parseRetryAfter(reply.headers.get("Retry-After")),
    );
  }
  return directViewSchema.parse(await reply.json());
}
export async function submitDirect(
  blob: Blob,
  scriptText: string,
  contentId: number | null,
  clientAttemptId: string,
  historyClaim: string,
  signal: AbortSignal,
) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(historyClaim),
  );
  const historyClaimSha256 = Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  const bytes = new TextEncoder().encode(
    JSON.stringify({
      scriptText,
      contentId,
      clientAttemptId,
      historyClaimSha256,
    }),
  );
  const metadata = btoa(
    Array.from(bytes, (b) => String.fromCharCode(b)).join(""),
  );
  // Deliberately no user Authorization, cookie, RunPod key or AWS proxy.
  return response(
    await fetch(endpoint("/api/v1/analyses"), {
      method: "POST",
      credentials: "omit",
      signal,
      headers: { "Content-Type": "audio/wav", "X-Analysis-Metadata": metadata },
      body: blob,
    }),
  );
}
export async function findDirect(attemptId: string, signal: AbortSignal) {
  return response(
    await fetch(
      endpoint(
        `/api/v1/analyses?clientAttemptId=${encodeURIComponent(attemptId)}`,
      ),
      { credentials: "omit", cache: "no-store", signal },
    ),
  );
}
export async function readDirect(jobId: string, signal: AbortSignal) {
  return response(
    await fetch(endpoint(`/api/v1/analyses/${encodeURIComponent(jobId)}`), {
      credentials: "omit",
      cache: "no-store",
      signal,
    }),
  );
}
export async function observeDirect(
  jobId: string,
  signal: AbortSignal,
  onView: (view: DirectView) => void,
) {
  const terminal = (v: DirectView) => !["QUEUED", "RUNNING"].includes(v.status);
  while (!signal.aborted) {
    try {
      const reply = await fetch(
        endpoint(`/api/v1/analyses/${encodeURIComponent(jobId)}/events`),
        { credentials: "omit", signal },
      );
      if (!reply.ok || !reply.body) throw new Error("STREAM_UNAVAILABLE");
      const reader = reply.body.getReader();
      const decoder = new TextDecoder();
      let pending = "";
      try {
        while (!signal.aborted) {
          const part = await reader.read();
          if (part.done) break;
          pending += decoder.decode(part.value, { stream: true });
          if (pending.length > 2 * 1024 * 1024)
            throw new Error("RESULT_TOO_LARGE");
          let boundary;
          while ((boundary = pending.indexOf("\n\n")) >= 0) {
            const event = pending.slice(0, boundary);
            pending = pending.slice(boundary + 2);
            const data = event
              .split("\n")
              .find((line) => line.startsWith("data: "));
            if (!data) continue;
            const view = directViewSchema.parse(JSON.parse(data.slice(6)));
            if (view.jobId !== jobId)
              throw new Error("RESULT_IDENTITY_MISMATCH");
            onView(view);
            if (terminal(view)) return view;
          }
        }
      } finally {
        await reader.cancel().catch(() => undefined);
      }
    } catch (error) {
      if (signal.aborted) throw error;
    }
    const view = await readDirect(jobId, signal);
    onView(view);
    if (terminal(view)) return view;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new DOMException("Aborted", "AbortError");
}
export async function cancelDirect(jobId: string) {
  return response(
    await fetch(
      endpoint(`/api/v1/analyses/${encodeURIComponent(jobId)}/cancellations`),
      { method: "POST", credentials: "omit" },
    ),
  );
}
export function linkDirectHistory(
  jobId: string,
  historyClaim: string,
  signal?: AbortSignal,
) {
  return backend.request<{ state: string }>(
    `/api/direct-analysis-history/${jobId}/link`,
    { method: "POST", body: { historyClaim }, signal },
  );
}
export async function listDirectHistory(signal: AbortSignal) {
  const data = await backend.request<unknown>("/api/direct-analysis-history", {
    signal,
  });
  return z
    .array(
      z.object({
        jobId: z.string().uuid(),
        scriptText: z.string(),
        result: directResultSchema.nullable(),
        storageStatus: z.string(),
      }),
    )
    .parse(data);
}
