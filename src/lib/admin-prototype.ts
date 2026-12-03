export type AdminSectionId =
  | "overview"
  | "users"
  | "generations"
  | "credits"
  | "billing"
  | "contacts"
  | "waitlist"
  | "providers"
  | "assistant"
  | "announcements"
  | "notifications"
  | "features"
  | "maintenance"
  | "settings";

export const ADMIN_SECTIONS = [
  "overview",
  "users",
  "generations",
  "credits",
  "billing",
  "contacts",
  "waitlist",
  "providers",
  "assistant",
  "announcements",
  "notifications",
  "features",
  "maintenance",
  "settings",
] as const satisfies readonly AdminSectionId[];

export type SimulatedUser = {
  id: string;
  name: string;
  email: string;
  plan: "Free" | "Creator" | "Studio";
  status: "Active" | "Paused" | "Suspended";
  credits: number;
  joined: string;
  region: string;
};

export type SimulatedGeneration = {
  id: string;
  creator: string;
  type: "Script" | "Voice" | "Image" | "Video";
  model: string;
  status: "Completed" | "Processing" | "Failed";
  credits: number;
  createdAt: string;
};

export type SimulatedTransaction = {
  id: string;
  customer: string;
  item: string;
  amount: number;
  status: "Paid" | "Pending" | "Refunded";
  date: string;
};

export type SimulatedWaitlistEntry = {
  id: string;
  name: string;
  email: string;
  source: string;
  status: "Invited" | "Waiting" | "Joined";
  joinedAt: string;
};

export type SimulatedAnnouncement = {
  id: string;
  title: string;
  message: string;
  audience: string;
  status: "Draft" | "Queued";
  createdAt: string;
};

export type SimulatedNotification = {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
};

export type AdminPrototypeState = {
  version: 1;
  users: SimulatedUser[];
  generations: SimulatedGeneration[];
  transactions: SimulatedTransaction[];
  waitlist: SimulatedWaitlistEntry[];
  announcements: SimulatedAnnouncement[];
  notifications: SimulatedNotification[];
  assistant: {
    enabled: boolean;
    moderation: boolean;
    defaultModel: string;
    welcomeMessage: string;
  };
  features: Record<string, boolean>;
  maintenance: {
    enabled: boolean;
    message: string;
  };
  settings: {
    digestEmails: boolean;
    productUpdates: boolean;
  };
};

export const INITIAL_ADMIN_STATE: AdminPrototypeState = {
  version: 1,
  users: [
    {
      id: "usr_0142",
      name: "Alex Morgan",
      email: "alex.morgan@example.test",
      plan: "Studio",
      status: "Active",
      credits: 2840,
      joined: "2026-11-28",
      region: "North America",
    },
    {
      id: "usr_0141",
      name: "Sam Rivera",
      email: "sam.rivera@example.test",
      plan: "Creator",
      status: "Active",
      credits: 960,
      joined: "2026-11-27",
      region: "Europe",
    },
    {
      id: "usr_0140",
      name: "Jordan Lee",
      email: "jordan.lee@example.test",
      plan: "Free",
      status: "Paused",
      credits: 120,
      joined: "2026-11-27",
      region: "Asia Pacific",
    },
    {
      id: "usr_0139",
      name: "Casey Brooks",
      email: "casey.brooks@example.test",
      plan: "Creator",
      status: "Active",
      credits: 740,
      joined: "2026-11-26",
      region: "North America",
    },
    {
      id: "usr_0138",
      name: "Riley Chen",
      email: "riley.chen@example.test",
      plan: "Studio",
      status: "Active",
      credits: 2120,
      joined: "2026-11-25",
      region: "Asia Pacific",
    },
    {
      id: "usr_0137",
      name: "Taylor James",
      email: "taylor.james@example.test",
      plan: "Free",
      status: "Suspended",
      credits: 0,
      joined: "2026-11-24",
      region: "Europe",
    },
    {
      id: "usr_0136",
      name: "Avery Patel",
      email: "avery.patel@example.test",
      plan: "Creator",
      status: "Active",
      credits: 520,
      joined: "2026-11-23",
      region: "South Asia",
    },
    {
      id: "usr_0135",
      name: "Quinn Parker",
      email: "quinn.parker@example.test",
      plan: "Free",
      status: "Active",
      credits: 180,
      joined: "2026-11-22",
      region: "North America",
    },
    {
      id: "usr_0134",
      name: "Morgan Kim",
      email: "morgan.kim@example.test",
      plan: "Studio",
      status: "Active",
      credits: 1760,
      joined: "2026-11-21",
      region: "Asia Pacific",
    },
    {
      id: "usr_0133",
      name: "Jamie Ellis",
      email: "jamie.ellis@example.test",
      plan: "Creator",
      status: "Paused",
      credits: 340,
      joined: "2026-11-20",
      region: "Europe",
    },
  ],
  generations: [
    {
      id: "gen_0834",
      creator: "Alex Morgan",
      type: "Video",
      model: "COSAi Motion v2",
      status: "Completed",
      credits: 84,
      createdAt: "2 min ago",
    },
    {
      id: "gen_0833",
      creator: "Riley Chen",
      type: "Voice",
      model: "ElevenLabs · Studio",
      status: "Processing",
      credits: 18,
      createdAt: "4 min ago",
    },
    {
      id: "gen_0832",
      creator: "Sam Rivera",
      type: "Image",
      model: "Flux.1 Pro",
      status: "Completed",
      credits: 12,
      createdAt: "7 min ago",
    },
    {
      id: "gen_0831",
      creator: "Avery Patel",
      type: "Script",
      model: "COSAi Writer 3",
      status: "Completed",
      credits: 5,
      createdAt: "9 min ago",
    },
    {
      id: "gen_0830",
      creator: "Morgan Kim",
      type: "Video",
      model: "COSAi Motion v2",
      status: "Failed",
      credits: 0,
      createdAt: "12 min ago",
    },
    {
      id: "gen_0829",
      creator: "Casey Brooks",
      type: "Voice",
      model: "ElevenLabs · Studio",
      status: "Completed",
      credits: 16,
      createdAt: "14 min ago",
    },
    {
      id: "gen_0828",
      creator: "Jordan Lee",
      type: "Image",
      model: "Flux.1 Pro",
      status: "Processing",
      credits: 12,
      createdAt: "16 min ago",
    },
    {
      id: "gen_0827",
      creator: "Jamie Ellis",
      type: "Script",
      model: "COSAi Writer 3",
      status: "Completed",
      credits: 5,
      createdAt: "19 min ago",
    },
    {
      id: "gen_0826",
      creator: "Quinn Parker",
      type: "Video",
      model: "COSAi Motion v2",
      status: "Completed",
      credits: 84,
      createdAt: "22 min ago",
    },
    {
      id: "gen_0825",
      creator: "Taylor James",
      type: "Image",
      model: "Flux.1 Pro",
      status: "Failed",
      credits: 0,
      createdAt: "25 min ago",
    },
  ],
  transactions: [
    {
      id: "txn_1938",
      customer: "Alex Morgan",
      item: "Studio · Monthly",
      amount: 39,
      status: "Paid",
      date: "Nov 30, 2026",
    },
    {
      id: "txn_1937",
      customer: "Riley Chen",
      item: "Creator · Annual",
      amount: 199,
      status: "Paid",
      date: "Nov 30, 2026",
    },
    {
      id: "txn_1936",
      customer: "Casey Brooks",
      item: "Credit pack · 500",
      amount: 12,
      status: "Pending",
      date: "Nov 29, 2026",
    },
    {
      id: "txn_1935",
      customer: "Morgan Kim",
      item: "Studio · Monthly",
      amount: 39,
      status: "Paid",
      date: "Nov 29, 2026",
    },
    {
      id: "txn_1934",
      customer: "Jamie Ellis",
      item: "Creator · Monthly",
      amount: 19,
      status: "Refunded",
      date: "Nov 28, 2026",
    },
    {
      id: "txn_1933",
      customer: "Sam Rivera",
      item: "Credit pack · 1,200",
      amount: 24,
      status: "Paid",
      date: "Nov 28, 2026",
    },
    {
      id: "txn_1932",
      customer: "Avery Patel",
      item: "Creator · Monthly",
      amount: 19,
      status: "Paid",
      date: "Nov 27, 2026",
    },
    {
      id: "txn_1931",
      customer: "Quinn Parker",
      item: "Credit pack · 500",
      amount: 12,
      status: "Pending",
      date: "Nov 26, 2026",
    },
  ],
  waitlist: [
    {
      id: "wl_0218",
      name: "Drew Bennett",
      email: "drew.bennett@example.test",
      source: "Product page",
      status: "Waiting",
      joinedAt: "Nov 30, 2026",
    },
    {
      id: "wl_0217",
      name: "Skylar Reed",
      email: "skylar.reed@example.test",
      source: "Creator referral",
      status: "Invited",
      joinedAt: "Nov 29, 2026",
    },
    {
      id: "wl_0216",
      name: "Emery Cole",
      email: "emery.cole@example.test",
      source: "Product page",
      status: "Joined",
      joinedAt: "Nov 28, 2026",
    },
    {
      id: "wl_0215",
      name: "Rowan Blake",
      email: "rowan.blake@example.test",
      source: "Social",
      status: "Waiting",
      joinedAt: "Nov 27, 2026",
    },
    {
      id: "wl_0214",
      name: "Finley Shaw",
      email: "finley.shaw@example.test",
      source: "Creator referral",
      status: "Invited",
      joinedAt: "Nov 26, 2026",
    },
    {
      id: "wl_0213",
      name: "Sage Murphy",
      email: "sage.murphy@example.test",
      source: "Product page",
      status: "Waiting",
      joinedAt: "Nov 25, 2026",
    },
    {
      id: "wl_0212",
      name: "Harper Lane",
      email: "harper.lane@example.test",
      source: "Social",
      status: "Joined",
      joinedAt: "Nov 24, 2026",
    },
    {
      id: "wl_0211",
      name: "Reese Quinn",
      email: "reese.quinn@example.test",
      source: "Product page",
      status: "Waiting",
      joinedAt: "Nov 23, 2026",
    },
  ],
  announcements: [
    {
      id: "ann_001",
      title: "Creator Studio preview",
      message: "The next preview cohort opens soon.",
      audience: "All creators",
      status: "Draft",
      createdAt: "Nov 29, 2026",
    },
  ],
  notifications: [
    {
      id: "ntf_001",
      title: "Provider latency elevated",
      message: "Flux.1 response times are above the simulated baseline.",
      time: "4 min ago",
      read: false,
    },
    {
      id: "ntf_002",
      title: "New creator milestone",
      message: "Sample account Alex Morgan reached 100 generations.",
      time: "28 min ago",
      read: false,
    },
    {
      id: "ntf_003",
      title: "Maintenance window preview",
      message: "A maintenance draft is ready for review.",
      time: "2 hours ago",
      read: true,
    },
  ],
  assistant: {
    enabled: true,
    moderation: true,
    defaultModel: "COSAi Writer 3",
    welcomeMessage: "Hi — tell me what you want to create today.",
  },
  features: {
    "AI Script Studio": true,
    "AI Voice Studio": true,
    "AI Visual Studio": true,
    "AI Video Generator": true,
    "Video Editor": false,
    "Music & Sound": false,
    "Export Studio": true,
  },
  maintenance: {
    enabled: false,
    message: "We are tuning the studio. Your projects are safe.",
  },
  settings: {
    digestEmails: false,
    productUpdates: true,
  },
};

export type AdminPrototypeAction =
  | { type: "hydrate"; state: AdminPrototypeState }
  | { type: "set-user-status"; id: string; status: SimulatedUser["status"] }
  | { type: "allocate-credits"; id: string; amount: number }
  | { type: "set-assistant"; key: keyof AdminPrototypeState["assistant"]; value: string | boolean }
  | { type: "toggle-feature"; key: string }
  | { type: "set-maintenance"; enabled: boolean; message?: string }
  | { type: "set-setting"; key: keyof AdminPrototypeState["settings"]; value: boolean }
  | { type: "add-announcement"; title: string; message: string }
  | { type: "queue-announcement"; id: string }
  | { type: "mark-notification-read"; id: string }
  | { type: "mark-all-notifications-read" };

export function adminPrototypeReducer(
  state: AdminPrototypeState,
  action: AdminPrototypeAction,
): AdminPrototypeState {
  switch (action.type) {
    case "hydrate":
      return action.state;
    case "set-user-status":
      return {
        ...state,
        users: state.users.map((user) =>
          user.id === action.id ? { ...user, status: action.status } : user,
        ),
      };
    case "allocate-credits":
      return {
        ...state,
        users: state.users.map((user) =>
          user.id === action.id ? { ...user, credits: user.credits + action.amount } : user,
        ),
      };
    case "set-assistant":
      return { ...state, assistant: { ...state.assistant, [action.key]: action.value } };
    case "toggle-feature":
      return {
        ...state,
        features: { ...state.features, [action.key]: !state.features[action.key] },
      };
    case "set-maintenance":
      return {
        ...state,
        maintenance: {
          enabled: action.enabled,
          message: action.message ?? state.maintenance.message,
        },
      };
    case "set-setting":
      return { ...state, settings: { ...state.settings, [action.key]: action.value } };
    case "add-announcement":
      return {
        ...state,
        announcements: [
          {
            id: `ann_${Date.now()}`,
            title: action.title,
            message: action.message,
            audience: "All creators",
            status: "Draft",
            createdAt: "Just now",
          },
          ...state.announcements,
        ],
      };
    case "queue-announcement":
      return {
        ...state,
        announcements: state.announcements.map((item) =>
          item.id === action.id ? { ...item, status: "Queued" } : item,
        ),
      };
    case "mark-notification-read":
      return {
        ...state,
        notifications: state.notifications.map((item) =>
          item.id === action.id ? { ...item, read: true } : item,
        ),
      };
    case "mark-all-notifications-read":
      return {
        ...state,
        notifications: state.notifications.map((item) => ({ ...item, read: true })),
      };
    default:
      return state;
  }
}

export function parseStoredAdminState(value: string | null): AdminPrototypeState {
  if (!value) return INITIAL_ADMIN_STATE;

  try {
    const parsed = JSON.parse(value) as Partial<AdminPrototypeState>;
    if (
      parsed.version !== 1 ||
      !Array.isArray(parsed.users) ||
      !Array.isArray(parsed.generations) ||
      !Array.isArray(parsed.transactions) ||
      !Array.isArray(parsed.waitlist) ||
      !Array.isArray(parsed.announcements) ||
      !Array.isArray(parsed.notifications) ||
      !parsed.assistant ||
      !parsed.features ||
      !parsed.maintenance ||
      !parsed.settings
    ) {
      return INITIAL_ADMIN_STATE;
    }
    return parsed as AdminPrototypeState;
  } catch {
    return INITIAL_ADMIN_STATE;
  }
}
