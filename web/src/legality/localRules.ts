// CampR: Virginia and North Carolina camping rules by ranger district and state
// land type. These replace Boondock's generic national-forest rule (green within
// ~300 ft of any open road), which is wrong in much of VA/NC: Pisgah allows
// roadside camping only at numbered sites, and several NC districts publish no
// district-wide rule at all.
//
// Source of truth: the "Camping rules VA NC" sheet
// (https://claude.ai/artifact/8egk2A29Djkhfa4VfpYtBy), checked 2026-12-16.
// When a rule changes there, change it here too and bump CHECKED.
//
// No imports, so `node src/legality/localRules.selfcheck.mjs` can load it directly.

export const CHECKED = "2026-12-16";

export type LocalLevel = "green" | "yellow" | "red";
export type Confidence = "high" | "medium" | "low";

export interface LocalRule {
  id: string;
  name: string;
  state: "VA" | "NC" | "VA and NC";
  /** green: dispersed camping open by default near open roads. yellow: only at
   * listed sites, needs a permit, or no rule found. red: no free camping. */
  level: LocalLevel;
  /** One line for the verdict card: what this means for a truck and rooftop tent. */
  summary: string;
  /** Max distance from an open road to the campsite, in meters. null = not confirmed. */
  maxFromRoadM: number | null;
  stayLimit: string;
  rules: string[];
  /** Known closures and exceptions as of CHECKED. */
  closures: string[];
  confidence: Confidence;
  phone?: string;
  source?: string;
  /** Matches the MVUM `districtname` field. */
  districts?: RegExp;
  /** Matches a land unit name (ownership layer ADMIN_UNIT_NAME, or a PAD-US unit). */
  units?: RegExp;
}

const FT = 0.3048;

const VA_NF_RULES = [
  "Use an existing clearing beside an open forest road. Don't make a new site.",
  "Camp within 150 ft of the road.",
  "Stay 100 ft from water and 300 ft from developed parking areas and boat ramps.",
  "Don't camp near campgrounds, picnic areas or trailheads.",
];
const VA_NF_SOURCE = "https://www.fs.usda.gov/activity/gwj/recreation/camping-cabins";
const GWJ_ALERTS = "https://www.fs.usda.gov/r08/gwj/alerts";
const NC_OFFICE = "828-257-4200 (NC forests office)";
const NC_ALERTS = "https://www.fs.usda.gov/r08/northcarolina/alerts";

function vaDistrict(
  id: string,
  name: string,
  districts: RegExp,
  phone: string,
  closures: string[],
  source = GWJ_ALERTS,
): LocalRule {
  return {
    id,
    name,
    state: "VA",
    level: "green",
    summary: "Dispersed camping is open by default in an existing clearing beside an open forest road.",
    maxFromRoadM: 150 * FT,
    stayLimit: "14 days in any 30.",
    rules: VA_NF_RULES,
    closures,
    confidence: "medium",
    phone,
    source,
    districts,
  };
}

const ASK_FIRST = (district: string): string =>
  `No district-wide roadside camping rule was found for ${district}. Call the district before you camp here.`;

export const DISTRICT_RULES: LocalRule[] = [
  // --- Virginia: George Washington & Jefferson National Forests ---
  vaDistrict("va-lee", "Lee Ranger District", /\blee ranger/i, "540-984-4101",
    ["Stay 100 ft from the abandoned Powells Fort camp buildings."], VA_NF_SOURCE),
  vaDistrict("va-north-river", "North River Ranger District", /north river/i, "540-432-0187", [], VA_NF_SOURCE),
  vaDistrict("va-warm-springs", "Warm Springs Ranger District", /warm springs/i, "540-839-2521",
    ["FSR 125 (Skyline Drive) closed, likely to end of Dec 2026, more culvert work to about Feb 2027.", "FSR 465 closed."]),
  vaDistrict("va-james-river", "James River Ranger District", /james river/i, "540-962-2214",
    ["FSR 125 (Skyline Drive) closed, likely to end of Dec 2026, more culvert work to about Feb 2027.", "FSR 465 closed."]),
  vaDistrict("va-glenwood-pedlar", "Glenwood-Pedlar Ranger District", /glenwood|pedlar/i, "540-291-2188",
    ["No camping at the James River Footbridge or its Amherst County parking lot.", "Extra camping limits in Saint Mary's Wilderness."]),
  vaDistrict("va-eastern-divide", "Eastern Divide Ranger District", /eastern divide/i, "540-552-4641",
    ["No camping at Cascades Recreation Area.", "Several road closures are listed; check the alerts page."]),
  vaDistrict("va-clinch", "Clinch Ranger District", /clinch/i, "276-328-2931",
    ["Road closures listed, including FSR 700, 641, 805 and 239."]),
  vaDistrict("va-mount-rogers", "Mount Rogers National Recreation Area", /mount rogers/i, "276-783-5196",
    ["All dispersed camping along FSR 84 is closed.", "Fire limits within a quarter mile of the Appalachian Trail."]),

  // --- North Carolina: National Forests in North Carolina ---
  {
    id: "nc-croatan",
    name: "Croatan National Forest",
    state: "NC",
    level: "green",
    summary: "Undeveloped, non-fee areas are open to camping unless signed No Camping.",
    maxFromRoadM: null,
    stayLimit: "14 days in any 30.",
    rules: [
      "Camp in undeveloped, non-fee areas not signed No Camping.",
      "Stay 150 ft from boat launches.",
      "Not in day-use sites, campgrounds or most wildlife openings.",
    ],
    closures: ["Hurricane Florence closures: part of the Neusiok Trail, Fishers Landing, Pinecliff, Siddie Fields and Neuse River sites."],
    confidence: "medium",
    phone: "252-638-5628",
    source: "https://fs.usda.gov/Internet/FSE_DOCUMENTS/stelprd3814676.pdf",
    districts: /croatan/i,
    units: /croatan/i,
  },
  {
    id: "nc-uwharrie",
    name: "Uwharrie National Forest",
    state: "NC",
    level: "green",
    summary: "Undeveloped, non-fee areas are open to camping unless signed No Camping.",
    maxFromRoadM: null,
    stayLimit: "14 days in any 30.",
    rules: [
      "Camp in undeveloped, non-fee areas not signed No Camping.",
      "Stay 200 ft from streams and trails (older trail map).",
      "Not in day-use sites, campgrounds or most wildlife openings.",
    ],
    closures: ["Badin Lake OHV trails closed to motor vehicles Dec 15 to Mar 31."],
    confidence: "medium",
    phone: "910-576-6391",
    source: "https://fs.usda.gov/media/241213",
    districts: /uwharrie/i,
    units: /uwharrie/i,
  },
  {
    id: "nc-pisgah",
    name: "Pisgah Ranger District",
    state: "NC",
    level: "yellow",
    summary: "Roadside camping only at numbered, signed sites. No roadside camping elsewhere within 1,000 ft of an open road.",
    maxFromRoadM: null,
    stayLimit: "14 days in any 30, counting every site within 10 miles.",
    rules: [
      "Camp only at a site marked with a camping symbol and number.",
      "Fires only in the existing fire ring.",
      "Bear canisters are required in some areas.",
    ],
    closures: ["No camping near Graveyard Fields."],
    confidence: "high",
    phone: NC_OFFICE,
    source: "https://fs.usda.gov/media/241205",
    districts: /pisgah/i,
  },
  {
    id: "nc-nantahala",
    name: "Nantahala Ranger District",
    state: "NC",
    level: "yellow",
    summary: "Use the listed areas: Blue Valley (about 22 sites) and Bull Pen Road (4 sites). Ask before camping elsewhere.",
    maxFromRoadM: null,
    stayLimit: "14 days in any 30.",
    rules: [
      "Stay 500 ft from the Wayehutta ORV parking area.",
      "Not in posted or maintained wildlife fields on the Upper Nantahala.",
    ],
    closures: [
      "No camping at Coweeta, Wayah Bald, Wilson Lick, Whiteside Mountain, Whitewater Falls or Balsam Lake.",
      "Rainbow Ridge Road and Connely Creek Road closures listed.",
    ],
    confidence: "medium",
    phone: NC_OFFICE,
    source: "https://www.fs.usda.gov/r08/northcarolina/recreation/camping-cabins",
    districts: /nantahala/i,
  },
  {
    id: "nc-cheoah",
    name: "Cheoah Ranger District",
    state: "NC",
    level: "yellow",
    summary: "Use the mapped dispersed sites. Ask the district what the site order requires.",
    maxFromRoadM: null,
    stayLimit: "14 days in any 30.",
    rules: ["Camp only at mapped dispersed sites until the district confirms otherwise."],
    closures: ["Dispersed camping off FS 81 and FS 2586 closes for winter, Dec 31 to Apr 1."],
    confidence: "low",
    phone: "828-479-6431",
    source: "https://fs.usda.gov/Internet/FSE_DOCUMENTS/fseprd1096996.pdf",
    districts: /cheoah/i,
  },
  {
    id: "nc-grandfather",
    name: "Grandfather Ranger District",
    state: "NC",
    level: "yellow",
    summary: ASK_FIRST("Grandfather"),
    maxFromRoadM: null,
    stayLimit: "14 days in any 30.",
    rules: ["Stay 500 ft from the 2.2-mile stretch of Wilson Creek."],
    closures: [
      "Table Rock Road closed.",
      "Maple Sally Road closed to Mar 2027.",
      "Linville Gorge limits camping at trailheads and needs a permit on weekends and holidays from May 1.",
    ],
    confidence: "low",
    phone: NC_OFFICE,
    source: NC_ALERTS,
    districts: /grandfather/i,
  },
  {
    id: "nc-appalachian",
    name: "Appalachian Ranger District",
    state: "NC",
    level: "yellow",
    summary: ASK_FIRST("Appalachian"),
    maxFromRoadM: null,
    stayLimit: "14 days in any 30.",
    rules: [],
    closures: [
      "Camping limits at Max Patch and Elk Falls.",
      "No fires at Roan Mountain.",
      "Shope Creek, Buzzard Roost, Ray Mine and Paint Rock closed.",
    ],
    confidence: "low",
    phone: NC_OFFICE,
    source: NC_ALERTS,
    districts: /appalachian ranger/i,
  },
  {
    id: "nc-tusquitee",
    name: "Tusquitee Ranger District",
    state: "NC",
    level: "yellow",
    summary: ASK_FIRST("Tusquitee"),
    maxFromRoadM: null,
    stayLimit: "14 days in any 30.",
    rules: [],
    closures: [],
    confidence: "low",
    phone: NC_OFFICE,
    source: NC_ALERTS,
    // MVUM spells it "Tusquittee".
    districts: /tusquit+ee/i,
  },
];

// Forest-level fallbacks for when no MVUM route (and so no district) is near the
// tapped point. Every GW&J district shares the same rules; the Pisgah and
// Nantahala National Forests each span districts with different rules.
export const FOREST_RULES: LocalRule[] = [
  {
    ...vaDistrict("va-gwj", "George Washington & Jefferson National Forests", /$^/, "", [], VA_NF_SOURCE),
    phone: undefined,
    districts: undefined,
    units: /george washington|jefferson national forest/i,
  },
  {
    id: "nc-pisgah-nantahala-nf",
    name: "Pisgah and Nantahala National Forests",
    state: "NC",
    level: "yellow",
    summary: "Rules differ by ranger district here, and some districts allow roadside camping only at numbered sites. Move closer to a forest road, or call the district.",
    maxFromRoadM: null,
    stayLimit: "14 days in any 30.",
    rules: [],
    closures: [],
    confidence: "low",
    phone: NC_OFFICE,
    source: NC_ALERTS,
    units: /pisgah|nantahala/i,
  },
];

export const STATE_LAND_RULES: LocalRule[] = [
  {
    id: "va-wma",
    name: "Virginia Wildlife Management Area",
    state: "VA",
    level: "yellow",
    summary: "Not free: a $10 camping authorization, plus an access permit unless you hold a hunting, fishing or trapping license or boat registration.",
    maxFromRoadM: null,
    stayLimit: "14 nights in any 28.",
    rules: ["Near roads, camp only in already-cleared spots.", "Stay 300 ft from department lakes, boat ramps and facilities.", "Some areas are posted No Camping; check each area's map."],
    closures: [],
    confidence: "high",
    source: "https://law.lis.virginia.gov/admincode/title4/agency15/chapter20/section155/",
    units: /wildlife management area|\bWMA\b/i,
  },
  {
    id: "nc-game-land",
    name: "NC game land",
    state: "NC",
    level: "yellow",
    summary: "Posted camping areas only, with a game land license from age 16. National forest game lands follow forest rules.",
    maxFromRoadM: null,
    stayLimit: "14 days in any 30.",
    rules: ["Camp only in posted camping areas.", "Open Sept 1 to end of Feb and Mar 31 to May 31, unless the area says otherwise."],
    closures: [],
    confidence: "medium",
    source: "https://online.flippingbook.com/view/424369678/82/",
    units: /game ?land/i,
  },
  {
    id: "va-state-forest",
    name: "State forest",
    state: "VA and NC",
    level: "red",
    summary: "Virginia: no camping without a Conditional Activity Permit, and closed to the public after dark for most uses. NC state forests not checked yet, so kept red.",
    maxFromRoadM: null,
    stayLimit: "Set by permit.",
    rules: [],
    closures: [],
    confidence: "high",
    source: "https://law.lis.virginia.gov/admincode/title4/agency10/chapter30/section140",
    units: /state forest/i,
  },
  {
    id: "state-park",
    name: "State park",
    state: "VA and NC",
    level: "red",
    summary: "No free camping. Many state parks have paid campgrounds.",
    maxFromRoadM: null,
    stayLimit: "Set by park.",
    rules: [],
    closures: [],
    confidence: "low",
    units: /state park|state natural area|state recreation area/i,
  },
];

/**
 * Find the most specific VA/NC rule for a point. The district (from the nearest
 * MVUM route) wins over the land unit name. Returns null outside VA/NC, so the
 * generic rules still apply there.
 */
export function findLocalRule(opts: {
  district?: string | null;
  forest?: string | null;
  unitName?: string | null;
  isStateLand?: boolean;
}): LocalRule | null {
  const { district, forest, unitName, isStateLand } = opts;
  if (isStateLand) {
    if (!unitName) return null;
    return STATE_LAND_RULES.find((r) => r.units!.test(unitName)) ?? null;
  }
  if (district) {
    const hit = DISTRICT_RULES.find((r) => r.districts?.test(district));
    if (hit) return hit;
  }
  for (const name of [unitName, forest]) {
    if (!name) continue;
    const hit = DISTRICT_RULES.find((r) => r.units?.test(name)) ?? FOREST_RULES.find((r) => r.units!.test(name));
    if (hit) return hit;
  }
  return null;
}
