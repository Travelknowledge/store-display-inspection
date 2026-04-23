import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AdminTask, Store, StoreTaskStatus, SubmissionResult } from "@/lib/types";

type CreateTaskInput = {
  title: string;
  requiredFaces: number;
  storeIds: string[];
};

function mapStore(record: any): Store {
  return {
    id: record.id,
    name: record.name,
    code: record.code,
    address: record.address ?? null,
    createdAt: record.created_at
  };
}

function mapStoreTaskStatus(record: any): StoreTaskStatus {
  return {
    taskId: record.task_id,
    storeId: record.store_id,
    title: record.title,
    requiredFaces: record.required_faces,
    taskCreatedAt: record.task_created_at,
    latestSubmissionId: record.latest_submission_id ?? null,
    latestActualFaces: record.latest_actual_faces ?? null,
    latestResultStatus: record.latest_result_status ?? null,
    latestSubmittedAt: record.latest_submitted_at ?? null
  };
}

export async function listStores() {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("stores")
    .select("id, name, code, address, created_at")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map(mapStore);
}

export async function listAdminTasks() {
  const supabase = createSupabaseServerClient();
  const [{ data: tasks, error: tasksError }, { data: assignments, error: assignmentsError }] =
    await Promise.all([
      supabase
        .from("tasks")
        .select("id, title, required_faces, created_at")
        .order("created_at", { ascending: false }),
      supabase
        .from("task_stores")
        .select("task_id, stores(id, name, code, address, created_at)")
    ]);

  if (tasksError) {
    throw new Error(tasksError.message);
  }

  if (assignmentsError) {
    throw new Error(assignmentsError.message);
  }

  const storesByTask = new Map<string, Store[]>();

  for (const assignment of assignments ?? []) {
    const relatedStore = Array.isArray(assignment.stores)
      ? assignment.stores[0]
      : assignment.stores;

    if (!relatedStore) {
      continue;
    }

    const store = mapStore(relatedStore);
    const existingStores = storesByTask.get(assignment.task_id) ?? [];
    existingStores.push(store);
    storesByTask.set(assignment.task_id, existingStores);
  }

  return (tasks ?? []).map<AdminTask>((task) => ({
    id: task.id,
    title: task.title,
    requiredFaces: task.required_faces,
    createdAt: task.created_at,
    stores: storesByTask.get(task.id) ?? []
  }));
}

export async function createTask(input: CreateTaskInput) {
  const supabase = createSupabaseServerClient();
  const { data: task, error: taskError } = await supabase
    .from("tasks")
    .insert({
      title: input.title,
      required_faces: input.requiredFaces
    })
    .select("id, title, required_faces, created_at")
    .single();

  if (taskError) {
    throw new Error(taskError.message);
  }

  const taskStores = input.storeIds.map((storeId) => ({
    task_id: task.id,
    store_id: storeId
  }));

  if (taskStores.length > 0) {
    const { error: assignmentError } = await supabase.from("task_stores").insert(taskStores);

    if (assignmentError) {
      throw new Error(assignmentError.message);
    }
  }

  return {
    id: task.id,
    title: task.title,
    requiredFaces: task.required_faces,
    createdAt: task.created_at
  };
}

export async function listTasksForStore(storeId: string) {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("store_task_statuses")
    .select("*")
    .eq("store_id", storeId)
    .order("task_created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map(mapStoreTaskStatus);
}

export async function getTaskForStore(taskId: string, storeId: string) {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("store_task_statuses")
    .select("*")
    .eq("task_id", taskId)
    .eq("store_id", storeId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? mapStoreTaskStatus(data) : null;
}

export async function createSubmission(input: {
  taskId: string;
  storeId: string;
  actualFaces: number;
}) {
  const supabase = createSupabaseServerClient();
  const task = await getTaskForStore(input.taskId, input.storeId);

  if (!task) {
    throw new Error("未找到该门店下的任务");
  }

  const resultStatus = input.actualFaces < task.requiredFaces ? "failed" : "passed";

  const { data, error } = await supabase
    .from("submissions")
    .insert({
      task_id: input.taskId,
      store_id: input.storeId,
      actual_faces: input.actualFaces,
      result_status: resultStatus
    })
    .select("id, task_id, store_id, actual_faces, result_status, submitted_at")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    id: data.id,
    taskId: data.task_id,
    storeId: data.store_id,
    requiredFaces: task.requiredFaces,
    actualFaces: data.actual_faces,
    resultStatus: data.result_status,
    submittedAt: data.submitted_at
  } satisfies SubmissionResult;
}

