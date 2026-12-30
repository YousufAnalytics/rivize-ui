import React, { useState } from "react";
import { ShieldCheck, Bell, UserPlus, Mail, Trash2, Check } from "lucide-react";

interface TeamMember {
  id: string;
  name: string;
  role: "Workspace Admin" | "Senior Designer" | "Account Manager";
  email: string;
  assignedCount: number;
  isOwner?: boolean;
}

const TEAM_STORAGE_KEY = "revise_team_members_v1";

const DEFAULT_MEMBERS: TeamMember[] = [
  {
    id: "tm-1",
    name: "Agency Lead (You)",
    role: "Workspace Admin",
    email: "admin@agency.in",
    assignedCount: 3,
    isOwner: true,
  },
  {
    id: "tm-2",
    name: "Rahul Verma",
    role: "Senior Designer",
    email: "rahul@agency.in",
    assignedCount: 2,
  },
  {
    id: "tm-3",
    name: "Priya Menon",
    role: "Account Manager",
    email: "priya@agency.in",
    assignedCount: 2,
  },
];

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>(() => {
    try {
      const saved = localStorage.getItem(TEAM_STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_MEMBERS;
    } catch {
      return DEFAULT_MEMBERS;
    }
  });

  const [showInvite, setShowInvite] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] =
    useState<TeamMember["role"]>("Senior Designer");
  const [inviteSentBanner, setInviteSentBanner] = useState("");

  const [notifyChanges, setNotifyChanges] = useState(true);
  const [notifyApprovals, setNotifyApprovals] = useState(true);
  const [autoLockApproved, setAutoLockApproved] = useState(true);

  const saveMembers = (next: TeamMember[]) => {
    setMembers(next);
    localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(next));
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim()) return;

    const newMember: TeamMember = {
      id: `tm-${Date.now()}`,
      name: inviteName.trim(),
      email: inviteEmail.trim(),
      role: inviteRole,
      assignedCount: 0,
    };

    saveMembers([...members, newMember]);
    setInviteSentBanner(`Invitation sent to ${newMember.email}`);
    setInviteName("");
    setInviteEmail("");
    setShowInvite(false);
    setTimeout(() => setInviteSentBanner(""), 3000);
  };

  const handleRemove = (id: string) => {
    saveMembers(members.filter((m) => m.id !== id));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Team & Permissions
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Manage internal reviewers, role permissions, and automated client
            alerts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowInvite((v) => !v)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-500 cursor-pointer w-full sm:w-auto"
        >
          <UserPlus className="h-4 w-4" />
          <span>Invite Member</span>
        </button>
      </div>

      {/* Invite Success Toast */}
      {inviteSentBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <Check className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{inviteSentBanner}</span>
        </div>
      )}

      {/* Responsive Invite Drawer Form */}
      {showInvite && (
        <form
          onSubmit={handleInvite}
          className="grid grid-cols-1 sm:grid-cols-4 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
        >
          <input
            type="text"
            required
            placeholder="Team member name"
            value={inviteName}
            onChange={(e) => setInviteName(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="email"
            required
            placeholder="colleague@agency.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
          <select
            value={inviteRole}
            onChange={(e) =>
              setInviteRole(e.target.value as TeamMember["role"])
            }
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          >
            <option value="Senior Designer">Senior Designer</option>
            <option value="Account Manager">Account Manager</option>
            <option value="Workspace Admin">Workspace Admin</option>
          </select>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              Send Invite
            </button>
            <button
              type="button"
              onClick={() => setShowInvite(false)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Responsive Team Members List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Active Studio Members ({members.length})
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 px-4 sm:px-6 py-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-600 border border-indigo-100">
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {member.name}
                  </p>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 truncate">
                    <Mail className="h-3 w-3 shrink-0 text-slate-400" />
                    <span className="truncate">{member.email}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                <span className="text-xs text-slate-500">
                  {member.assignedCount} active assets
                </span>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
                    <ShieldCheck className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                    <span>{member.role}</span>
                  </span>

                  {!member.isOwner && (
                    <button
                      type="button"
                      onClick={() => handleRemove(member.id)}
                      title="Remove member"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Proofing Workflow & Notification Settings */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Bell className="h-4 w-4 text-indigo-600" />
          <span>Proofing Rules & Notifications</span>
        </div>

        <div className="divide-y divide-slate-100">
          <label className="flex items-center justify-between gap-4 py-3 text-xs sm:text-sm text-slate-700 cursor-pointer">
            <div>
              <p className="font-medium text-slate-900">
                Revision Request Alerts
              </p>
              <p className="text-xs text-slate-500">
                Notify assigned designers immediately when a client pins
                feedback.
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifyChanges}
              onChange={(e) => setNotifyChanges(e.target.checked)}
              className="h-4 w-4 shrink-0 accent-indigo-600 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-3 text-xs sm:text-sm text-slate-700 cursor-pointer">
            <div>
              <p className="font-medium text-slate-900">
                Verified Approval Receipts
              </p>
              <p className="text-xs text-slate-500">
                Generate timestamped sign-off certificates when clients approve
                a version.
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifyApprovals}
              onChange={(e) => setNotifyApprovals(e.target.checked)}
              className="h-4 w-4 shrink-0 accent-indigo-600 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-4 pt-3 text-xs sm:text-sm text-slate-700 cursor-pointer">
            <div>
              <p className="font-medium text-slate-900">
                Auto-Lock Superseded Versions
              </p>
              <p className="text-xs text-slate-500">
                Automatically lock older versions as read-only when a new
                revision is uploaded.
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoLockApproved}
              onChange={(e) => setAutoLockApproved(e.target.checked)}
              className="h-4 w-4 shrink-0 accent-indigo-600 cursor-pointer"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
