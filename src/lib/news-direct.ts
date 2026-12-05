import { z } from "zod";
import {
  ApiError,
  createHttpClient,
  getAuthSessionVersion,
} from "./api/client";
import type { AnalysisConsentInput, Id } from "./api/types";
import { pause } from "./analysis-polling";
import {
  directResultSchema,
  findDirect,
  observeDirect,
  submitDirect,
} from "./direct-analysis";
import { directAnalysisPresentation } from "./direct-analysis-presentation";

const backend = createHttpClient("/api/backend");
const id = z.union([
  z.number().int().positive().safe(),
  z.string().regex(/^[1-9]\d*$/),
]);
const hash = z.string().regex(/^[0-9a-f]{64}$/);
const grantSchema = z.object({
  attemptId: z.string().uuid(),
  historyClaim: z.string().regex(/^[a-zA-Z0-9_-]{43}$/),
  analysisId: id,
  recordingId: id,
  audioSha256: hash,
  scriptSha256: hash,
  jobId: z.string().uuid().nullable(),
  state: z.enum(["PENDING", "COMPLETED", "FAILED"]),
});
const stateSchema = z.object({
  attemptId: z.string().uuid(),
  jobId: z.string().uuid().nullable(),
  analysisId: id,
  recordingId: id,
  state: z.enum(["PENDING", "COMPLETED", "FAILED"]),
  result: directResultSchema.nullable(),
});
const path = (session: Id) =>
  `/api/training-sessions/${encodeURIComponent(session)}/news-direct`;

async function digest(bytes: ArrayBuffer) {
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

async function findNewsAttempt(attemptId: string, signal: AbortSignal) {
  try {
    return await findDirect(attemptId, signal);
  } catch (error) {
    if (
      error instanceof ApiError &&
      error.status === 404 &&
      error.code === "NOT_FOUND"
    )
      return null;
    throw error;
  }
}

function canRetryAdmission(error: unknown) {
  if (!(error instanceof ApiError)) return false;
  if (error.status === 429)
    return [
      "CAPACITY_EXCEEDED",
      "UPLOAD_CAPACITY_EXCEEDED",
      "DIRECT_ANALYSIS_ERROR",
    ].includes(error.code);
  if (error.status === 503 && error.code === "CORE_NOT_READY") return true;
  return (
    [502, 503, 504].includes(error.status) &&
    error.code === "DIRECT_ANALYSIS_ERROR"
  );
}

const admissionRetryDelays = [3_000, 6_000, 12_000, 15_000];

export async function submitNewsSentence(
  session: Id,
  recording: Id,
  script: string,
  content: Id,
  blob: Blob | undefined,
  consent: AnalysisConsentInput | undefined,
  signal: AbortSignal,
) {
  const epoch = getAuthSessionVersion();
  const check = () => {
    signal.throwIfAborted();
    if (epoch !== getAuthSessionVersion())
      throw new DOMException("로그인이 변경되었습니다.", "AbortError");
  };
  check();
  const grant = grantSchema.parse(
    await backend.request<unknown>(path(session), {
      method: "POST",
      body: { recordingId: recording, ...consent },
      signal,
    }),
  );
  check();
  if (
    String(recording) !== String(grant.recordingId) ||
    (await digest(new TextEncoder().encode(script).buffer)) !==
      grant.scriptSha256
  )
    throw new Error("현재 문장과 등록된 녹음 정보가 일치하지 않습니다.");
  check();
  const admission = {
    sessionId: session,
    recordingId: recording,
    analysisId: grant.analysisId,
    directAttemptId: grant.attemptId,
  };
  if (grant.jobId) return { ...admission, directJobId: grant.jobId };
  if (grant.state === "FAILED")
    throw new ApiError(
      "이 문장의 분석이 종료됐습니다. 다시 녹음해 주세요.",
      409,
      "NEWS_DIRECT_FAILED",
    );
  // A retry first looks up the durable server-issued attempt, including after the POST response was lost.
  let view = await findNewsAttempt(grant.attemptId, signal);
  if (!view) {
    if (!blob || (await digest(await blob.arrayBuffer())) !== grant.audioSha256)
      throw new ApiError(
        "등록한 원본 녹음을 확인할 수 없습니다. 이 문장을 다시 녹음해 주세요.",
        409,
        "NEWS_DIRECT_FAILED",
      );
    const deadline = Date.now() + 45_000;
    for (let attempt = 0; !view; attempt++) {
      check();
      try {
        view = await submitDirect(
          blob,
          script,
          Number(content),
          grant.attemptId,
          grant.historyClaim,
          signal,
        );
      } catch (error) {
        check();
        if (
          error instanceof ApiError &&
          error.status < 500 &&
          error.status !== 429
        )
          throw error;
        const backoff = admissionRetryDelays[attempt];
        const delay = Math.max(
          backoff ?? 0,
          error instanceof ApiError ? (error.retryAfterMs ?? 0) : 0,
        );
        const retry =
          backoff !== undefined &&
          canRetryAdmission(error) &&
          delay <= deadline - Date.now();
        if (retry) await pause(delay, signal);
        check();
        // Only the origin's explicit NOT_FOUND permits another upload of this exact WAV.
        view = await findNewsAttempt(grant.attemptId, signal);
        if (!view && (!retry || Date.now() >= deadline)) throw error;
      }
    }
  }
  check();
  if (view.clientAttemptId !== grant.attemptId)
    throw new Error("다른 분석 시도의 응답을 받았습니다.");
  return { ...admission, directJobId: view.jobId };
}

export async function readNewsStatus(session: Id, signal: AbortSignal) {
  return stateSchema.parse(
    await backend.request<unknown>(path(session), {
      method: "GET",
      cache: "no-store",
      signal,
    }),
  );
}

export async function awaitNewsResult(
  admission: {
    sessionId: Id;
    recordingId: Id;
    analysisId: Id;
    directJobId?: string;
    directAttemptId?: string;
  },
  script: string,
  signal: AbortSignal,
) {
  const job = admission.directJobId!;
  const epoch = getAuthSessionVersion();
  const scriptHash = await digest(new TextEncoder().encode(script).buffer);
  let watched = false;
  const deadline = Date.now() + 60_000;
  do {
    signal.throwIfAborted();
    const status = await readNewsStatus(admission.sessionId, signal);
    if (epoch !== getAuthSessionVersion())
      throw new DOMException("로그인이 변경되었습니다.", "AbortError");
    if (
      status.attemptId !== admission.directAttemptId ||
      String(status.analysisId) !== String(admission.analysisId) ||
      String(status.recordingId) !== String(admission.recordingId) ||
      (status.jobId && status.jobId !== job)
    )
      throw new Error("학습 세션에 연결된 분석이 달라졌습니다.");
    if (status.state === "FAILED")
      throw new ApiError(
        "이 문장의 분석을 완료하지 못했습니다. 다시 녹음해 주세요.",
        409,
        "NEWS_DIRECT_FAILED",
      );
    if (
      status.state === "COMPLETED" &&
      status.result &&
      status.jobId === job &&
      status.result.sourceIdentity.scriptSha256 === scriptHash
    )
      return {
        ...directAnalysisPresentation(status.result),
        id: admission.analysisId,
      };
    if (!watched && status.state === "PENDING") {
      watched = true;
      const bounded = AbortSignal.any([signal, AbortSignal.timeout(15000)]);
      try {
        const linked = await findDirect(status.attemptId, bounded);
        if (linked.jobId !== job || linked.clientAttemptId !== status.attemptId)
          throw new ApiError(
            "문장과 분석 접수가 일치하지 않습니다.",
            409,
            "NEWS_JOB_MISMATCH",
          );
        await observeDirect(job, bounded, () => {});
      } catch (error) {
        signal.throwIfAborted();
        if (error instanceof ApiError && error.code === "NEWS_JOB_MISMATCH")
          throw error;
        // An interrupted SSE connection does not invalidate the owner's stored Pi result.
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
  } while (Date.now() < deadline);
  throw new Error(
    "분석 결과의 학습 기록 저장을 기다리고 있습니다. 잠시 후 상태를 다시 확인해 주세요.",
  );
}
