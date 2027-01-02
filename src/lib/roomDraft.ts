import type { ActivityAnswer, ModuleDetailPayload } from '../shared/types';

// One in-memory buffer per mounted App. Nothing is serialized into navigation,
// browser storage, logs, URLs or the identity provider.
interface Pending {
  uid: string;
  moduleId: number;
  stage: string | null;
  drafts: Map<string, ActivityAnswer>;
  worksheet?: { version: string | null; text: string; plan: string };
  evaluation?: { answers: Record<string,number>; previous: number | null };
  feedback?: { rating: number; comment: string };
}
export class RoomDraft {
  private pending?: Pending;

  remember(input: Pending) {
    this.pending = input.drafts.size || input.worksheet || input.evaluation || input.feedback ? input : undefined;
  }

  clear() { this.pending = undefined; }

  verifyOwner(uid: string) {
    if (this.pending?.uid !== uid) this.clear();
  }

  read(uid: string, detail: ModuleDetailPayload) {
    this.verifyOwner(uid);
    if (this.pending?.moduleId !== detail.module.id || !detail.progress.enrolled) this.clear();
    return this.pending;
  }
}
