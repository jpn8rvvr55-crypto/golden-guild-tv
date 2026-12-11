import type { BoardDef } from './types';

/** Snapshot of GG.BOARDS from the live package on 2026-12-11 (commit b37c66d). */
export const FALLBACK_BOARDS: BoardDef[] = [
  {
    "id": "master",
    "kind": "master",
    "name": "Golden Guild",
    "short": "Golden Guild",
    "tag": "Master board",
    "sports": [
      "hockey",
      "basketball"
    ],
    "icon": "star",
    "theme": "master",
    "chips": [
      "Both Leagues",
      "Launch together"
    ],
    "seeds": {
      "hockey": {},
      "basketball": {}
    }
  },
  {
    "id": "gghl",
    "kind": "league",
    "name": "Golden Guild Hockey League",
    "short": "Hockey League",
    "tag": "League board",
    "sports": [
      "hockey"
    ],
    "icon": "hockey",
    "theme": "gghl",
    "chips": [
      "Hockey"
    ],
    "seeds": {
      "hockey": {
        "hs": 3,
        "as": 2,
        "per": 3,
        "clk": 441,
        "shh": 28,
        "sha": 24,
        "ppT": 0
      }
    }
  },
  {
    "id": "ggbl",
    "kind": "league",
    "name": "Golden Guild Basketball League",
    "short": "Basketball League",
    "tag": "League board",
    "sports": [
      "basketball"
    ],
    "icon": "basketball",
    "theme": "ggbl",
    "chips": [
      "Basketball"
    ],
    "seeds": {
      "basketball": {
        "hs": 71,
        "as": 68,
        "per": 4,
        "clk": 205,
        "fh": 5,
        "fa": 4
      }
    }
  },
  {
    "id": "franchise",
    "kind": "company",
    "name": "Golden Guild Franchise Group",
    "short": "Franchise Group",
    "tag": "League operating company",
    "sports": [
      "hockey",
      "basketball"
    ],
    "icon": "franchise",
    "theme": "franchise",
    "chips": [
      "League night",
      "Both Leagues"
    ],
    "seeds": {
      "hockey": {
        "hs": 1,
        "as": 1,
        "per": 2,
        "clk": 1012,
        "shh": 14,
        "sha": 15,
        "ppT": 41,
        "ppTeam": "a"
      },
      "basketball": {
        "hs": 33,
        "as": 36,
        "per": 2,
        "clk": 480,
        "fh": 2,
        "fa": 3
      }
    }
  },
  {
    "id": "v-modular-ice",
    "kind": "venue",
    "name": "Modular arena · Ice kit",
    "short": "Modular · Ice",
    "tag": "Venue template · Modular arena",
    "sports": [
      "hockey"
    ],
    "icon": "modular",
    "theme": "modice",
    "chips": [
      "Winter set-up",
      "Basic",
      "Standard",
      "Luxury"
    ],
    "seeds": {
      "hockey": {
        "hs": 0,
        "as": 0,
        "per": 1,
        "clk": 1103,
        "shh": 7,
        "sha": 6,
        "ppT": 0
      }
    }
  },
  {
    "id": "v-modular-court",
    "kind": "venue",
    "name": "Modular arena · Court kit",
    "short": "Modular · Court",
    "tag": "Venue template · Modular arena",
    "sports": [
      "basketball"
    ],
    "icon": "court",
    "theme": "modcourt",
    "chips": [
      "Summer set-up",
      "Basic",
      "Standard",
      "Luxury"
    ],
    "seeds": {
      "basketball": {
        "hs": 12,
        "as": 14,
        "per": 1,
        "clk": 322,
        "fh": 1,
        "fa": 2
      }
    }
  },
  {
    "id": "v-mall",
    "kind": "venue",
    "name": "Tier 2 mall retrofit",
    "short": "Mall retrofit",
    "tag": "Venue template · Mall retrofit",
    "sports": [
      "hockey",
      "basketball"
    ],
    "icon": "mall",
    "theme": "mall",
    "chips": [
      "Retrofit",
      "Ice and court"
    ],
    "seeds": {
      "hockey": {
        "hs": 4,
        "as": 3,
        "per": 3,
        "clk": 98,
        "shh": 31,
        "sha": 29,
        "ppT": 0
      },
      "basketball": {
        "hs": 88,
        "as": 91,
        "per": 4,
        "clk": 77,
        "fh": 4,
        "fa": 5
      }
    }
  },
  {
    "id": "v-casino",
    "kind": "venue",
    "name": "Casino venue retrofit",
    "short": "Casino retrofit",
    "tag": "Venue template · Casino retrofit",
    "sports": [
      "hockey",
      "basketball"
    ],
    "icon": "casino",
    "theme": "casino",
    "chips": [
      "Retrofit",
      "Ice and court"
    ],
    "seeds": {
      "hockey": {
        "hs": 2,
        "as": 4,
        "per": 2,
        "clk": 355,
        "shh": 19,
        "sha": 22,
        "ppT": 63,
        "ppTeam": "h"
      },
      "basketball": {
        "hs": 47,
        "as": 45,
        "per": 2,
        "clk": 133,
        "fh": 3,
        "fa": 2
      }
    }
  },
  {
    "id": "v-leased",
    "kind": "venue",
    "name": "Leased arena",
    "short": "Leased arena",
    "tag": "Venue template · Leased arena",
    "sports": [
      "hockey",
      "basketball"
    ],
    "icon": "leased",
    "theme": "leased",
    "chips": [
      "Lease option",
      "Ice and court"
    ],
    "seeds": {
      "hockey": {
        "hs": 5,
        "as": 5,
        "per": 3,
        "clk": 612,
        "shh": 26,
        "sha": 27,
        "ppT": 0
      },
      "basketball": {
        "hs": 62,
        "as": 60,
        "per": 3,
        "clk": 540,
        "fh": 3,
        "fa": 3
      }
    }
  },
  {
    "id": "v-owned",
    "kind": "venue",
    "name": "Owned arena · 6,000 seats",
    "short": "Owned arena",
    "tag": "Venue template · Owned arena",
    "sports": [
      "hockey",
      "basketball"
    ],
    "icon": "owned",
    "theme": "owned",
    "chips": [
      "6,000 seats",
      "Ice and court"
    ],
    "seeds": {
      "hockey": {
        "hs": 3,
        "as": 1,
        "per": 2,
        "clk": 887,
        "shh": 22,
        "sha": 12,
        "ppT": 0
      },
      "basketball": {
        "hs": 79,
        "as": 77,
        "per": 3,
        "clk": 90,
        "fh": 5,
        "fa": 4
      }
    }
  }
];
