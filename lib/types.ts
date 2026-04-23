export type Store = {
  id: string;
  name: string;
  code: string;
  address: string | null;
  createdAt?: string;
};

export type Task = {
  id: string;
  title: string;
  requiredFaces: number;
  createdAt: string;
};

export type AdminTask = Task & {
  stores: Store[];
};

export type StoreTaskStatus = {
  taskId: string;
  storeId: string;
  title: string;
  requiredFaces: number;
  taskCreatedAt: string;
  latestSubmissionId: string | null;
  latestActualFaces: number | null;
  latestResultStatus: "passed" | "failed" | null;
  latestSubmittedAt: string | null;
};

export type SubmissionResult = {
  id: string;
  taskId: string;
  storeId: string;
  requiredFaces: number;
  actualFaces: number;
  resultStatus: "passed" | "failed";
  submittedAt: string;
};

