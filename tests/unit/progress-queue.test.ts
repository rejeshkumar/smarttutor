import { beforeEach, describe, expect, it } from "vitest";
import { enqueue, outcome, pendingFor, settle } from "@/lib/progress/queue";

class FakeStorage {
  map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  key(i: number) {
    return [...this.map.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.map.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, v);
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
}

const page = (id: string, completionStatus: "in_progress" | "completed" = "completed", studentId = "s1") => ({ studentId, lessonPageId: id, completionStatus });

describe("pages waiting for signal", () => {
  let store: FakeStorage;
  beforeEach(() => {
    store = new FakeStorage();
  });

  it("keeps pages oldest first, and only for that learner", () => {
    enqueue(store, page("p2"), 20);
    enqueue(store, page("p1"), 10);
    enqueue(store, page("p9", "completed", "s2"), 5);
    expect(pendingFor(store, "s1").map((p) => p.lessonPageId)).toEqual(["p1", "p2"]);
    expect(pendingFor(store, "s2").map((p) => p.lessonPageId)).toEqual(["p9"]);
  });

  it("never turns a finished page back into one in progress", () => {
    enqueue(store, page("p1"), 10);
    enqueue(store, page("p1", "in_progress"), 20);
    expect(pendingFor(store, "s1")).toEqual([{ ...page("p1"), at: 20 }]);
  });

  it("keeps a page that changed while an older version was being sent", () => {
    enqueue(store, page("p1", "in_progress"), 10);
    const [sending] = pendingFor(store, "s1");
    enqueue(store, page("p1"), 11);
    settle(store, sending);
    expect(pendingFor(store, "s1")).toHaveLength(1);
    settle(store, pendingFor(store, "s1")[0]);
    expect(pendingFor(store, "s1")).toEqual([]);
  });

  it("ignores broken entries and other keys", () => {
    store.setItem("st-progress:s1:p1", "{oops");
    store.setItem("st-progress:s1:p2", '{"s":"done","at":1}');
    store.setItem("st-sound", "off");
    expect(pendingFor(store, "s1")).toEqual([]);
  });

  it("says so when the phone can't store anything", () => {
    store.setItem = () => {
      throw new Error("QuotaExceededError");
    };
    expect(enqueue(store, page("p1"), 1)).toBe(false);
  });

  it("tries again after a lost signal, sign-out or server fault, not after a refusal", () => {
    expect([200, 204].map(outcome)).toEqual(["sent", "sent"]);
    expect([401, 408, 429, 500, 503].map(outcome)).toEqual(Array(5).fill("keep"));
    expect([400, 403, 404].map(outcome)).toEqual(Array(3).fill("drop"));
  });
});
