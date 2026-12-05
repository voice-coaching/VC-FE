export type Id = number | string;

export type SocialProvider = "GOOGLE" | "KAKAO" | "NAVER" | "APPLE";
export type UserStatus = "ACTIVE" | "SUSPENDED" | "WITHDRAWN";
export type CurrentLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type ContentType = "NEWS" | "SENTENCE" | "ANNOUNCER" | "CLASS_PRACTICE";
export type LearningFocus = "PRONUNCIATION" | "INTONATION" | "BOTH";
export type Difficulty = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type PublishStatus = "DRAFT" | "PUBLISHED" | "HIDDEN";
export type CourseType = "PRONUNCIATION" | "INTONATION";
export type CourseStepType =
  "THEORY" | "AUDIO_EXAMPLE" | "PRACTICE" | "RESULT_REVIEW";
export type CourseProgressStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
export type TrainingSessionStatus =
  "RECORDING" | "UPLOADING" | "ANALYZING" | "COMPLETED" | "FAILED" | "CANCELED";
export type RecordingQualityStatus =
  | "PENDING"
  | "PASS"
  | "LOW_VOLUME"
  | "TOO_NOISY"
  | "TOO_SHORT"
  | "NO_SPEECH"
  | "FAILED";
export type AnalysisStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
export type AnalysisOutcome =
  | "COACHING_READY"
  | "COMPLETED_NO_ISSUE"
  | "RERECORD_REQUIRED"
  | "UNCERTAIN"
  | "FAILED_CLOSED";
export type SegmentMatchType =
  "MATCH" | "SUBSTITUTION" | "OMISSION" | "ADDITION";
export type SegmentResultStatus = "NORMAL" | "CAUTION" | "NEEDS_IMPROVEMENT";
export type SpeedStatus = "TOO_SLOW" | "NORMAL" | "TOO_FAST" | "SLOW" | "FAST";
export type UserTitleCode =
  | "ABSOLUTE_BEGINNER"
  | "BEGINNER"
  | "LOCAL_ANNOUNCER"
  | "ASPIRING_ANNOUNCER"
  | "ANNOUNCER";
export type UserTitleLabel =
  "왕초보" | "초보" | "동네 아나운서" | "아나운서 지망생" | "아나운서";
export type DayOfWeek = "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN";
export type InquiryStatus = "RECEIVED" | "IN_PROGRESS" | "ANSWERED" | "CLOSED";
export type AnalysisMediaType = "AUDIO_ONLY" | "AUDIO_VISUAL";
export type MembershipType = "free" | "paid" | "admin";
export type MembershipEnvironment = string | null;
export type PaymentOrderStatus = "PENDING" | "PAID" | "FAILED" | "CANCELLED";
export type PaymentActionStatus =
  "UNKNOWN" | "PENDING" | "SUCCEEDED" | "FAILED";

export interface ApiEnvelope<T> {
  result: boolean;
  message: string;
  data: T;
  code?: string;
}

export interface PageResult<T> {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages?: number;
  hasNext?: boolean;
}

export interface UserAccount {
  id: Id;
  email: string | null;
  nickname: string;
  profileImageUrl: string | null;
  status: UserStatus;
  loginProviders: Array<"LOCAL" | SocialProvider>;
  onboardingCompleted: boolean;
  createdAt: string;
  membershipType: MembershipType;
  membershipExpiresAt: string | null;
  membershipEnvironment: MembershipEnvironment;
}

export interface CoachingUsage {
  membershipType: MembershipType;
  environment: "TEST" | "TRIAL" | null;
  unlimited: boolean;
  startsAt: string | null;
  expiresAt: string | null;
  limit: number | null;
  used: number;
  reserved: number;
  remaining: number | null;
  canRequestCoaching: boolean;
}

export interface PaymentOrder {
  orderId: string;
  product: string;
  orderName: string;
  totalAmount: number;
  currency: "KRW";
  status: PaymentOrderStatus;
  environment: "TEST";
  expiresAt: string | null;
  storeId: string;
  channelKey: string;
}

export interface PaymentHistoryItem {
  orderId: string;
  product: string;
  orderName: string;
  totalAmount: number;
  currency: "KRW";
  status: PaymentOrderStatus;
  environment: "TEST";
  createdAt: string;
  paidAt: string | null;
  expiresAt: string | null;
}

export interface PaymentActionResult {
  requestId: string;
  orderId: string;
  status: PaymentActionStatus;
  amount?: number;
  currency?: "KRW";
  environment?: "TEST";
  requestedAt: string;
  updatedAt: string;
}

export interface ProfileImage {
  id: Id;
  imageUrl: string;
  originalFileName: string;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  sizeBytes: number;
  updatedAt: string;
}

export interface ProfileImageInput {
  file: Blob;
  fileName: string;
}

export interface UserTitleProgress {
  code: UserTitleCode;
  label: UserTitleLabel;
  completedTrainingCount: number;
  minimumTrainingCount: number;
  next: {
    code: UserTitleCode;
    label: UserTitleLabel;
    requiredTrainingCount: number;
    remainingTrainingCount: number;
    passingScore: number;
    eligible: boolean;
  } | null;
  updatedAt: string;
}

export type TitleExamStatus = "READY" | "IN_PROGRESS" | "PASSED" | "FAILED";

export interface UserTitleExam {
  id: Id;
  currentTitle: UserTitleLabel;
  targetTitle: UserTitleLabel;
  practiceContentId: Id;
  requiredTrainingCount: number;
  passingScore: number;
  status: TitleExamStatus;
  trainingSessionId: Id | null;
  createdAt: string;
}

export interface UserTitleExamResult {
  examId: Id;
  status: Extract<TitleExamStatus, "PASSED" | "FAILED">;
  score: number;
  passingScore: number;
  passed: boolean;
  previousTitle: UserTitleLabel;
  currentTitle: UserTitleLabel;
  evaluatedAt: string;
}

export interface AuthUser {
  id: Id;
  email?: string;
  nickname: string;
  onboardingCompleted?: boolean;
}

export interface AuthSession {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUser;
  onboardingRequired: boolean;
  isNewUser?: boolean;
}

export interface SignUpInput {
  email: string;
  password: string;
  nickname: string;
  termsAgreed: boolean;
  privacyAgreed: boolean;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface SocialLoginInput {
  provider: SocialProvider;
  authorizationCode: string;
  redirectUri: string;
  state?: string | null;
}

export interface OnboardingSurveyAnswers {
  learningPurposes: string[];
  improvementAreas: string[];
  pronunciationConcerns: string[];
  learningSituations: string[];
}

export interface OnboardingSaveInput {
  currentLevel: CurrentLevel;
  goalText?: string | null;
  dailyGoalMinutes?: number | null;
  weeklyGoalCount?: number | null;
  surveyAnswers: OnboardingSurveyAnswers;
}

export interface OnboardingProfile {
  currentLevel: CurrentLevel;
  goalText: string | null;
  dailyGoalMinutes: number | null;
  weeklyGoalCount: number | null;
  surveyAnswers: OnboardingSurveyAnswers;
  completedAt: string;
}

// PATCH leaves omitted/null fields unchanged, including individual survey lists.
export interface OnboardingUpdateInput {
  goalText?: string | null;
  dailyGoalMinutes?: number | null;
  weeklyGoalCount?: number | null;
  surveyAnswers?:
    | {
        [Key in keyof OnboardingSurveyAnswers]?: string[] | null;
      }
    | null;
}

export interface HomeDashboard {
  today: { completedCount: number; goalCount: number; learningSeconds: number };
  recommendations: Array<{
    contentId: Id;
    title: string;
    contentType: ContentType;
    reason: string;
  }>;
  recentTraining: {
    sessionId: Id;
    contentId: Id;
    title: string;
    status: TrainingSessionStatus;
  } | null;
  courseProgress: {
    courseId: Id;
    title: string;
    progressPercent: number;
  } | null;
}

export interface Recommendation {
  contentId: Id;
  contentType: ContentType;
  title: string;
  difficulty: Difficulty;
  reason: string;
}

export interface RecentTraining {
  sessionId: Id;
  contentId: Id;
  contentTitle: string;
  status: TrainingSessionStatus;
  resumeType: string;
  lastUpdatedAt: string;
}

export interface PracticeContentSummary {
  id: Id;
  contentType: ContentType;
  title: string;
  category: string;
  difficulty: Difficulty;
  estimatedSeconds: number;
  publisher?: string | null;
  paragraphCount?: number | null;
  sentenceCount?: number | null;
  syllableCount?: number | null;
  publishedAt?: string | null;
  speakerName?: string | null;
}

export interface PracticeContent extends PracticeContentSummary {
  learningFocus: LearningFocus;
  description: string | null;
  scriptText: string;
  targetPronunciations: string[];
  referenceAudioAvailable: boolean;
  origin: "USER_INPUT" | null;
  sentences: PracticeContentSentence[] | null;
  createdAt: string | null;
}

export interface PopularNewsItem extends PracticeContentSummary {
  rank: number;
  usageCount: number;
}

export interface PopularNews {
  type: "NEWS";
  rankingBasis: "CATALOG_ORDER" | "COMPLETED_USERS";
  periodStart: string;
  periodEnd: string;
  generatedAt: string;
  nextUpdateAt: string;
  items: PopularNewsItem[];
}

export interface PracticeContentSentence {
  sequenceNo: number;
  text: string;
  startOffset: number;
  endOffset: number;
}

export interface NextPracticeContent {
  id: Id;
  contentType: ContentType;
  title: string;
  difficulty: Difficulty;
  scriptText: string;
}

export interface ContentFacetOption {
  value: string;
  label: string;
  count: number;
  order: number;
}

export interface ContentFacets {
  type: ContentType;
  categories: ContentFacetOption[];
  difficulties: Array<ContentFacetOption & { value: Difficulty }>;
  revision: string;
}

export interface AdjacentPracticeContent {
  previous: { id: Id; title: string } | null;
  next: { id: Id; title: string } | null;
}

export interface PracticeContentRecommendation {
  id: Id;
  title: string;
  contentType: ContentType;
  similarityReason: string;
}

export interface ReferenceAudio {
  id: Id;
  speakerName: string;
  speakerType: "ANNOUNCER" | "COACH" | "TTS";
  durationMs: number;
  primary: boolean;
}

export interface PlaybackUrl {
  audioId?: Id;
  recordingId?: Id;
  playbackUrl: string;
  expiresAt: string;
}

export interface CourseSummary {
  id: Id;
  courseType: CourseType;
  title: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  progressPercent: number;
}

export interface CourseDetail extends Omit<CourseSummary, "progressPercent"> {
  description: string;
  stepCount: number;
  progress: {
    status: CourseProgressStatus | PublishStatus;
    progressPercent: number;
    lastStepId: Id | null;
  };
}

export interface CourseProgress {
  courseId: Id;
  status: CourseProgressStatus;
  lastStepId: Id | null;
  progressPercent: number;
  startedAt?: string;
  completedAt?: string | null;
}

export interface CourseStep {
  id: Id;
  stepOrder: number;
  stepType: CourseStepType;
  title: string;
  practiceContentId?: Id;
  completed: boolean;
}

export type CourseStepBlock =
  | { type: "TEXT"; title?: string | null; body: string }
  | {
      type: "IMAGE";
      assetUrl: string;
      altText: string;
      aspectRatio: number;
    }
  | { type: "DIAGRAM"; diagram: { kind: string; altText: string } }
  | { type: "CHECKLIST"; items: string[] }
  | { type: "AUDIO"; referenceAudioId: Id }
  | { type: "PRACTICE_PROMPT"; practiceContentId: Id };

export interface CourseStepDetail extends CourseStep {
  courseId: Id;
  subtitle: string | null;
  contentRevision: number;
  blocks: CourseStepBlock[];
}

export interface UserCourseProgress extends CourseProgress {
  title: string;
  updatedAt: string;
}

export interface TrainingSession {
  id?: Id;
  sessionId?: Id;
  contentId?: Id;
  courseStepId?: Id | null;
  learningFocus?: LearningFocus;
  status: TrainingSessionStatus;
  content?: {
    id: Id;
    title: string;
    scriptText: string;
    practiceExampleId: string | null;
    practiceExampleRevision: number | null;
    sentenceIndex?: number | null;
  };
  selectedRecordingId?: Id | null;
  recordingCount?: number;
  analysisAvailable?: boolean;
  startedAt: string;
}

export interface RecordingUploadUrl {
  objectKey: string;
  uploadUrl: string;
  expiresAt: string;
  requiredHeaders: Record<string, string>;
}

export interface VoiceRecording {
  id?: Id;
  recordingId?: Id;
  attemptNo: number;
  durationMs?: number;
  qualityStatus: RecordingQualityStatus;
  analysisMediaType: AnalysisMediaType;
  selected: boolean;
  createdAt?: string;
}

export interface AnalysisCapabilities {
  recordingUpload: "CONFIGURED" | "NOT_CONFIGURED";
  analysisRequests: "CONFIGURED" | "NOT_CONFIGURED";
  newsDirectRequests?: boolean;
  sentenceDirectRequests?: boolean;
  supportedLearningFocuses: LearningFocus[];
  acceptedAudioMimeTypes: string[];
  acceptedVideoMimeTypes: string[];
  maximumAudioUploadBytes: number;
  maximumVideoUploadBytes: number;
  minimumDurationMs: number;
  maximumDurationMs: number;
  videoRequiresAudioTrack: boolean;
  voiceProcessingConsentRequired: boolean;
  videoProcessingConsentRequired: boolean;
  consentPolicyRevision: string | null;
  videoProcessingConsentPolicyRevision: string | null;
}

export interface AnalysisConsentInput {
  accepted: true;
  policyRevision: string;
}

export interface AnalysisRequest {
  analysisId: Id;
  status: AnalysisStatus | TrainingSessionStatus;
  requestedAt: string;
  retryCount?: number;
}

export interface AnalysisProgress {
  resultAvailable?: boolean;
  analysisId: Id;
  status: AnalysisStatus;
  stage: string;
  progressPercent: number;
  failureReason: string | null;
  updatedAt: string;
  deadlineAt?: string | null;
  serverTime?: string | null;
}

export interface SessionAnalysis {
  sessionId: Id;
  analysisId: Id;
  status: AnalysisStatus;
  outcome: AnalysisOutcome | null;
  overallScore: number | null;
  pronunciationScore: number | null;
  intonationScore: number | null;
  scoreBreakdown?: AnalysisScoreBreakdown | null;
  scoreHierarchy?: AnalysisScoreHierarchy | null;
}

export interface PronunciationEvidence {
  schemaVersion: "voice-coaching.pronunciation-evidence.v1" | string;
  selectedPhone: string;
  selectedExpectedIndex: number;
  selectedStartMs: number | null;
  selectedEndMs: number | null;
  detectorScore: number;
  operatingThreshold: number;
  scoreSemantics: string;
  evidenceState: string;
}

export interface VisualSupplement {
  schemaVersion: "voice-coaching.visual-supplement.v1" | string;
  selectedExpectedIndex: number;
  evidenceRelation: string;
  approvedClaimId: string;
  rendererKey: string;
  upstreamPhoneAnchorRef: string;
  supplementSha256: string;
  closedBetaLipObservation: object | null;
}

export interface AnalysisCriterionScore {
  criterionId: string;
  label: string;
  description: string;
  expectedPhones: string[];
  maxScore: number;
  applicable: boolean;
  sampleCount: number;
  level: number | null;
  score: number | null;
}

export interface AnalysisScoreBreakdown {
  rubricRevision: string;
  applicableMaxScore: number;
  items: AnalysisCriterionScore[];
}

export interface AnalysisResult {
  /** Verified v5 public result retained losslessly; not a legacy wire payload. */
  canonical?: import("../canonical-analysis").CanonicalAnalysisView;
  /** Optional AI display scores, separate from historical phone worksheets. */
  scoreDetails?: import("../score-details").PublicScoreDetails;
  coaching?: import("@/lib/coaching").AnalysisCoaching | null;
  id: Id;
  status: AnalysisStatus;
  outcome: AnalysisOutcome | null;
  transcript: string | null;
  sttConfidence: number | null;
  overallScore: number | null;
  pronunciationScore: number | null;
  intonationScore: number | null;
  speedWpm: number | null;
  speedStatus: SpeedStatus | null;
  stressScore: number | null;
  pauseScore: number | null;
  strengths: string[];
  weaknesses: string[];
  summaryFeedback: string | null;
  pronunciationEvidence: PronunciationEvidence | null;
  visualSupplement: VisualSupplement | null;
  analyzedAt: string | null;
  scoreBreakdown?: AnalysisScoreBreakdown | null;
  scoreHierarchy?: AnalysisScoreHierarchy | null;
}

export interface AnalysisSegment {
  id: Id;
  sequenceNo: number;
  expectedText: string | null;
  recognizedText: string | null;
  startMs: number | null;
  endMs: number | null;
  matchType: SegmentMatchType;
  resultStatus: SegmentResultStatus;
  targetUnit: string | null;
  errorType: string | null;
  pronunciationScore: number | null;
  intonationScore: number | null;
  feedback: string | null;
}

export interface Statistics {
  period: { from: string; to: string };
  totalSessionCount: number;
  totalLearningSeconds: number;
  todaySessionCount: number;
  todayGoalCount: number;
  consecutiveLearningDays: number;
  averageOverallScore: number;
  averagePronunciationScore: number;
  averageIntonationScore: number;
}

export type MyPagePeriod = "WEEK" | "MONTH" | "THREE_MONTHS" | "YEAR";
export type ScoreTrendMetric = "OVERALL" | "PRONUNCIATION" | "INTONATION";

export interface ScoreTrend {
  metric: string;
  points: Array<{ date: string; score: number; sessionCount: number }>;
}

export interface StrengthsWeaknesses {
  strengths: Array<{
    targetUnit: string;
    label: string;
    averageScore: number;
    attemptCount: number;
  }>;
  weaknesses: Array<{
    targetUnit: string;
    label: string;
    averageScore: number;
    attemptCount: number;
    commonErrorType: string;
  }>;
  minimumDataSatisfied: boolean;
}

export interface TrainingHistoryItem {
  sessionId: Id;
  contentId: Id;
  contentType: ContentType;
  title: string;
  status: TrainingSessionStatus;
  overallScore: number | null;
  completedAt: string;
}

export interface TrainingHistoryDetail {
  session: {
    id: Id;
    status: TrainingSessionStatus;
    startedAt: string;
    completedAt: string;
    totalLearningSeconds: number;
  };
  content: { id: Id; title: string; scriptText: string };
  recording: {
    id: Id;
    durationMs: number;
    qualityStatus: RecordingQualityStatus;
  };
  analysis: {
    id: Id;
    transcript: string | null;
    overallScore: number | null;
    newsDirect?: boolean;
  };
  segments: Array<{
    sequenceNo: number;
    expectedText: string | null;
    recognizedText: string | null;
    startMs: number | null;
    endMs: number | null;
    resultStatus: SegmentResultStatus;
  }>;
}

export interface WeaknessRecommendations {
  weaknesses: Array<{
    targetUnit: string;
    label: string;
    averageScore: number;
  }>;
  recommendations: Array<{
    targetType: "CONTENT" | "COURSE" | string;
    contentId?: Id | null;
    courseId?: Id | null;
    contentType?: ContentType | null;
    title: string;
    reason: string;
  }>;
}

export interface PracticeExample {
  id: string;
  order: number;
  text: string;
  hint: string | null;
  focus: LearningFocus | null;
  locale: string;
  practiceContentId: Id;
}

export interface PracticeExamples {
  courseId: Id;
  stepId: Id;
  revision: number;
  items: PracticeExample[];
}

export interface NotificationPreferences {
  practiceReminder: {
    enabled: boolean;
    time: string;
    daysOfWeek: DayOfWeek[];
    timezone: string;
  };
  marketing: { enabled: boolean };
  updatedAt: string;
}

export interface NotificationPreferencesUpdateInput {
  practiceReminder?: {
    enabled?: boolean | null;
    time?: string | null;
    daysOfWeek?: DayOfWeek[] | null;
    timezone?: string | null;
  } | null;
  marketing?: { enabled?: boolean | null } | null;
}

export interface PushSubscriptionInput {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  userAgent: string;
  deviceName?: string;
}

export interface PushSubscription {
  id: Id;
  deviceName: string | null;
  active: boolean;
  createdAt: string;
}

export interface NotificationItem {
  id: Id;
  type: string;
  title: string;
  body: string;
  deepLink: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationPage extends PageResult<NotificationItem> {
  unreadCount: number;
}

export interface NoticeSummary {
  id: Id;
  title: string;
  pinned: boolean;
  publishedAt: string;
  summary: string;
}

export interface NoticeDetail extends NoticeSummary {
  sections: Array<{ title: string; paragraphs: string[] }>;
}

export interface InquiryInput {
  category: string;
  subject: string;
  body: string;
  relatedSessionId?: Id;
  replyEmail?: string;
}

export interface InquiryReceipt {
  id: Id;
  status: "RECEIVED";
  createdAt: string;
}

export interface Inquiry {
  id: Id;
  category: string;
  subject: string;
  body: string;
  relatedSessionId: Id | null;
  replyEmail: string | null;
  status: InquiryStatus;
  answer: string | null;
  createdAt: string;
  answeredAt: string | null;
}

export interface ApiContract {
  auth: {
    checkEmail(email: string): Promise<{ email: string; available: boolean }>;
    signUp(input: SignUpInput): Promise<AuthSession>;
    signIn(input: LoginInput): Promise<AuthSession>;
    socialLogin(input: SocialLoginInput): Promise<AuthSession>;
    refresh(): Promise<{
      accessToken: string;
      tokenType: string;
      expiresIn: number;
    }>;
    signOut(): Promise<void>;
  };
  users: {
    getMe(): Promise<UserAccount>;
    getCoachingUsage(): Promise<CoachingUsage>;
    updateProfile(input: {
      nickname: string;
    }): Promise<{ id: Id; nickname: string; updatedAt: string }>;
    getProfileImage(): Promise<ProfileImage | null>;
    createProfileImage(
      input: ProfileImageInput,
      idempotencyKey?: string,
    ): Promise<ProfileImage>;
    updateProfileImage(input: ProfileImageInput): Promise<ProfileImage>;
    deleteProfileImage(): Promise<void>;
    getTitle(): Promise<UserTitleProgress>;
    createTitleExam(idempotencyKey?: string): Promise<UserTitleExam>;
    getTitleExam(examId: Id): Promise<UserTitleExam>;
    restartTitleExam(
      examId: Id,
      previousTrainingSessionId: Id,
    ): Promise<UserTitleExam>;
    submitTitleExam(examId: Id, analysisId: Id): Promise<UserTitleExamResult>;
    withdraw(): Promise<{ withdrawnAt: string }>;
  };
  onboarding: {
    get(): Promise<OnboardingProfile>;
    save(
      input: OnboardingSaveInput,
    ): Promise<{ completed: boolean; completedAt: string }>;
    update(input: OnboardingUpdateInput): Promise<{
      goalText: string | null;
      dailyGoalMinutes: number | null;
      updatedAt: string;
    }>;
  };
  home: {
    get(): Promise<HomeDashboard>;
    getRecommendations(filters?: {
      type?: ContentType;
      limit?: number;
    }): Promise<Recommendation[]>;
    getRecentTraining(): Promise<RecentTraining>;
  };
  content: {
    getPopularNews(limit?: number): Promise<PopularNews>;
    list(filters?: {
      type?: ContentType;
      category?: string;
      difficulty?: Difficulty;
      focus?: LearningFocus;
      page?: number;
      size?: number;
    }): Promise<PageResult<PracticeContentSummary>>;
    get(id: Id): Promise<PracticeContent>;
    createCustom(
      input: {
        title: string;
        scriptText: string;
        learningFocus: LearningFocus;
        retention: "SESSION_HISTORY";
        locale: "ko-KR";
      },
      idempotencyKey?: string,
    ): Promise<PracticeContent>;
    getFacets(type: ContentType): Promise<ContentFacets>;
    getAdjacent(
      id: Id,
      filters: {
        type: ContentType;
        category?: string;
        difficulty?: Difficulty;
        focus?: LearningFocus;
      },
    ): Promise<AdjacentPracticeContent>;
    getNext(filters: {
      type: ContentType;
      category?: string;
      difficulty?: Difficulty;
      excludeId?: Id;
    }): Promise<NextPracticeContent>;
    getRecommendations(
      id: Id,
      limit?: number,
    ): Promise<PracticeContentRecommendation[]>;
    getReferenceAudios(id: Id): Promise<ReferenceAudio[]>;
    getReferenceAudioPlaybackUrl(audioId: Id): Promise<PlaybackUrl>;
  };
  examples: {
    listCourse(courseId: Id, sessionId?: Id): Promise<PracticeExamples>;
    list(courseId: Id, stepId: Id, sessionId?: Id): Promise<PracticeExamples>;
    getAudio(exampleId: string, signal?: AbortSignal): Promise<Blob>;
  };
  courses: {
    list(filters?: {
      type?: CourseType;
      difficulty?: Difficulty;
      status?: PublishStatus;
      page?: number;
      size?: number;
    }): Promise<PageResult<CourseSummary>>;
    get(id: Id): Promise<CourseDetail>;
    start(id: Id): Promise<CourseProgress>;
    getProgress(id: Id): Promise<CourseProgress>;
    updateProgress(
      id: Id,
      input: { lastStepId: Id; progressPercent: number },
    ): Promise<CourseProgress>;
    complete(id: Id): Promise<CourseProgress & { completedAt: string }>;
    getSteps(id: Id): Promise<CourseStep[]>;
    getStep(id: Id, stepId: Id, sessionId?: Id): Promise<CourseStepDetail>;
    getMyProgress(status?: CourseProgressStatus): Promise<UserCourseProgress[]>;
  };
  training: {
    getAnalysisCapabilities(
      signal?: AbortSignal,
    ): Promise<AnalysisCapabilities>;
    create(
      input: {
        contentId: Id;
        courseStepId?: Id | null;
        titleExamId?: Id | null;
        sentenceIndex?: number;
        sentenceText?: string;
        learningFocus: LearningFocus;
      },
      idempotencyKey?: string,
    ): Promise<TrainingSession>;
    get(sessionId: Id): Promise<TrainingSession>;
    cancel(sessionId: Id): Promise<{
      sessionId: Id;
      status: TrainingSessionStatus;
      canceledAt: string;
    }>;
    getUploadUrl(
      sessionId: Id,
      input: { fileName: string; mimeType: string; fileSizeBytes: number },
      idempotencyKey?: string,
    ): Promise<RecordingUploadUrl>;
    uploadRecording(
      upload: RecordingUploadUrl,
      audio: Blob,
      onProgress?: (percent: number) => void,
      signal?: AbortSignal,
    ): Promise<void>;
    registerRecording(
      sessionId: Id,
      input: {
        objectKey: string;
        mimeType: string;
        fileSizeBytes: number;
        durationMs: number;
        videoProcessingConsentAccepted?: boolean | null;
        videoProcessingConsentPolicyRevision?: string | null;
      },
      idempotencyKey?: string,
    ): Promise<VoiceRecording>;
    listRecordings(sessionId: Id): Promise<VoiceRecording[]>;
    deleteRecording(sessionId: Id, recordingId: Id): Promise<void>;
    selectRecording(
      sessionId: Id,
      recordingId: Id,
    ): Promise<{ sessionId: Id; selectedRecordingId: Id; selectedAt: string }>;
    analyze(
      sessionId: Id,
      consent?: AnalysisConsentInput,
      idempotencyKey?: string,
    ): Promise<AnalysisRequest>;
    getAnalysisStatus(
      sessionId: Id,
      signal?: AbortSignal,
    ): Promise<AnalysisProgress>;
    retryAnalysis(
      sessionId: Id,
      consent?: AnalysisConsentInput,
      expected?: import("../canonical-analysis").CanonicalViewIdentity,
      idempotencyKey?: string,
    ): Promise<AnalysisRequest>;
    getSessionAnalysis(sessionId: Id): Promise<SessionAnalysis>;
    getRecordingPlaybackUrl(recordingId: Id): Promise<PlaybackUrl>;
    complete(
      sessionId: Id,
      totalLearningSeconds: number,
      expected?: import("../canonical-analysis").CanonicalViewIdentity,
    ): Promise<{
      sessionId: Id;
      status: TrainingSessionStatus;
      completedAt: string;
    }>;
  };
  analyses: {
    get(analysisId: Id, recordingId?: Id): Promise<AnalysisResult>;
    getSegments(
      analysisId: Id,
      filters?: { page?: number; size?: number },
    ): Promise<PageResult<AnalysisSegment>>;
    regenerateFeedback(
      analysisId: Id,
      feedbackStyle: "COACHING",
    ): Promise<{
      analysisId: Id;
      strengths: string[];
      weaknesses: string[];
      summaryFeedback: string | null;
      regeneratedAt: string;
    }>;
  };
  myPage: {
    getStatistics(filters?: {
      period?: MyPagePeriod;
      from?: string;
      to?: string;
    }): Promise<Statistics>;
    getScoreTrends(
      metric: ScoreTrendMetric,
      period?: MyPagePeriod,
    ): Promise<ScoreTrend>;
    getStrengthsWeaknesses(filters?: {
      period?: MyPagePeriod;
      limit?: number;
    }): Promise<StrengthsWeaknesses>;
    listTrainingSessions(filters?: {
      type?: ContentType;
      status?: TrainingSessionStatus;
      from?: string;
      to?: string;
      page?: number;
      size?: number;
    }): Promise<PageResult<TrainingHistoryItem>>;
    getTrainingSession(sessionId: Id): Promise<TrainingHistoryDetail>;
    deleteTrainingSession(sessionId: Id): Promise<void>;
    getWeaknessRecommendations(filters?: {
      limit?: number;
      contentType?: ContentType;
    }): Promise<WeaknessRecommendations>;
  };
  payments: {
    createOrder(idempotencyKey: string): Promise<PaymentOrder>;
    getOrder(orderId: string): Promise<PaymentOrder>;
    verifyOrder(orderId: string): Promise<PaymentOrder>;
    listOrders(filters?: {
      page?: number;
      size?: number;
    }): Promise<PageResult<PaymentHistoryItem>>;
    cancel(orderId: string, reason: string): Promise<PaymentActionResult>;
    requestRefund(
      orderId: string,
      reason: string,
    ): Promise<PaymentActionResult>;
    getRefundRequest(requestId: string): Promise<PaymentActionResult>;
  };
  notifications: {
    registerNativeFcmDevice(input: {
      installationId: string;
      token: string;
    }): Promise<void>;
    unregisterNativeFcmDevice(installationId: string): Promise<void>;
    getPreferences(): Promise<NotificationPreferences>;
    updatePreferences(
      input: NotificationPreferencesUpdateInput,
    ): Promise<NotificationPreferences>;
    createPushSubscription(
      input: PushSubscriptionInput,
      idempotencyKey?: string,
    ): Promise<PushSubscription>;
    deletePushSubscription(subscriptionId: Id): Promise<void>;
    list(filters?: {
      page?: number;
      size?: number;
      unreadOnly?: boolean;
    }): Promise<NotificationPage>;
    markRead(notificationId: Id): Promise<NotificationItem>;
    markAllRead(): Promise<{ updatedCount: number }>;
  };
  support: {
    listNotices(filters?: {
      page?: number;
      size?: number;
    }): Promise<PageResult<NoticeSummary>>;
    getNotice(noticeId: Id): Promise<NoticeDetail>;
    createInquiry(
      input: InquiryInput,
      idempotencyKey?: string,
    ): Promise<InquiryReceipt>;
    listInquiries(filters?: {
      page?: number;
      size?: number;
    }): Promise<PageResult<Inquiry>>;
    getInquiry(inquiryId: Id): Promise<Inquiry>;
  };
}

export interface AnalysisScoreHierarchy {
  rubricRevision: string;
  leafCount: number;
  groups: AnalysisScoreGroup[];
}
export interface AnalysisScoreGroup {
  id: string;
  label: string;
  description: string;
  maxScore: number | null;
  score: number | null;
  items: AnalysisScoreLeaf[];
}
export interface AnalysisScoreLeaf {
  id: string;
  label: string;
  description: string;
  status:
    | "SCORED"
    | "NOT_APPLICABLE"
    | "NOT_PROVIDED"
    | "UNAVAILABLE"
    | "NOT_VALIDATED"
    | "LEGACY_UNAVAILABLE";
  sampleCount: number | null;
  level: number | null;
  normalizedScore: number | null;
  attention: boolean;
  observation: {
    value: number;
    unit: string;
    selectedExpectedIndex: number;
    videoStartMs: number;
    videoEndMs: number;
  } | null;
}
