/** What the player asked for that logs a character off, waiting for their confirmation. */
export type LeaveRequest = { type: 'logout' } | { type: 'switch'; name: string };

/** By slot: the pane's `LeaveCharacterDialog` shows it. Nothing is sent from here. */
class LeaveRequestsStore {
  private requests = $state<Record<string, LeaveRequest>>({});

  of(slotId: string): LeaveRequest | null {
    return this.requests[slotId] ?? null;
  }

  ask(slotId: string, request: LeaveRequest): void {
    this.requests[slotId] = request;
  }

  close(slotId: string): void {
    delete this.requests[slotId];
  }
}

export const leaveRequests = new LeaveRequestsStore();
