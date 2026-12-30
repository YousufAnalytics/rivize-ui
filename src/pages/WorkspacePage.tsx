import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles, Layers } from "lucide-react";
import { useState } from "react";
import {
  getAgencyName,
  setAgencyName,
  slugifyAgencyName,
} from "../store/workspaceStorage";
import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
  type SelectChangeEvent,
} from "@mui/material";

export default function WorkspacePage() {
  const navigate = useNavigate();
  const [name, setName] = useState<string>(() => getAgencyName());
  const [error, setError] = useState<string>("");
  const [age, setAge] = useState("");

  const handleChange = (event: SelectChangeEvent) => {
    setAge(event.target.value as string);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const agencyName = name.trim();
    const clientName = age.trim();
    if (!agencyName) {
      setError("Please enter an agency name to continue.");
      return;
    }
    // setAgencyName(agencyName, clientName);
    const slug = slugifyAgencyName(agencyName);
    navigate(`/${slug}`);
  };

  const previewSlug = name.trim() ? slugifyAgencyName(name) : "digisoc";

  const names = [
    "Oliver Hansen",
    "Van Henry",
    "April Tucker",
    "Ralph Hubbard",
    "Omar Alexander",
    "Carlos Abbott",
    "Miriam Wagner",
    "Bradley Wilkerson",
    "Virginia Andrews",
    "Kelly Snyder",
  ];

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-50 flex flex-col items-center justify-center px-4">
      {/* Subtle Ambient Background Accents */}
      <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Centered Login Card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-200/60">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25">
              <Layers className="h-5 w-5" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              Revise
            </span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Welcome to Revise
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Enter your agency name to launch your proofing workspace
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div className="space-y-4">
            {/* Agency Name */}
            <div>
              <label
                htmlFor="agencyName"
                className="block text-sm font-medium text-slate-700"
              >
                Agency Name
              </label>

              <input
                id="agencyName"
                type="text"
                autoFocus
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError("");
                }}
                placeholder="e.g., Digisoc"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            {/* Client Selection */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Select Client
              </label>

              <FormControl fullWidth size="small">
                <Select
                  value={age}
                  onChange={handleChange}
                  displayEmpty
                  sx={{
                    height: "46px",
                    borderRadius: "12px",
                    backgroundColor: "#ffffff",
                    fontSize: "14px",
                    color: "#0f172a",

                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#cbd5e1",
                    },

                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#818cf8",
                    },

                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#6366f1",
                      borderWidth: "1px",
                    },

                    "&.Mui-focused": {
                      boxShadow: "0 0 0 4px rgba(99, 102, 241, 0.10)",
                    },

                    "& .MuiSelect-select": {
                      padding: "12px 16px",
                    },

                    "& .MuiSelect-icon": {
                      color: "#94a3b8",
                    },
                  }}
                  MenuProps={{
                    sx: {
                      "& .MuiPaper-root": {
                        mt: 1,
                        borderRadius: "12px",
                        border: "1px solid #e2e8f0",
                        boxShadow: "0 10px 25px rgba(15, 23, 42, 0.08)",
                      },
                      "& .MuiMenuItem-root": {
                        fontSize: "14px",
                        padding: "10px 16px",
                      },
                      "& .MuiMenuItem-root.Mui-selected": {
                        backgroundColor: "#eef2ff",
                        color: "#4f46e5",
                      },
                    },
                  }}
                >
                  {/* {reviseService.getMockClientNames().map((name) => (
                    <MenuItem key={name} value={name}>
                      {name}
                    </MenuItem>
                  ))} */}
                </Select>
              </FormControl>
            </div>
          </div>

          <button
            type="submit"
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:from-indigo-500 hover:to-violet-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 cursor-pointer"
          >
            <span>Launch Workspace</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </form>

        {/* Footer Demo Mode Pill */}
        <div className="mt-7 border-t border-slate-100 pt-5 flex justify-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            <span>Demo Mode · No password required</span>
          </div>
        </div>
      </div>
    </div>
  );
}
