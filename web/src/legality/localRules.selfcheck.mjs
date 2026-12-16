// Runnable check that VA/NC points find the right district or state-land rule. No DOM.
//
//   node web/src/legality/localRules.selfcheck.mjs
//
// Node 23.6+ strips TypeScript types natively; on Node 22.6 to 23.5 add
// --experimental-strip-types. District names are spelled as the MVUM layer spells them.

import assert from "node:assert/strict";

import { findLocalRule } from "./localRules.ts";

const cases = [
  [{ district: "North River Ranger District" }, "va-north-river"],
  [{ district: "Glenwood and Pedlar Ranger Districts" }, "va-glenwood-pedlar"],
  [{ district: "Mount Rogers National Recreation Area" }, "va-mount-rogers"],
  [{ district: "Pisgah Ranger District" }, "nc-pisgah"],
  [{ district: "Tusquittee Ranger District" }, "nc-tusquitee"],
  [{ district: "Croatan Ranger District" }, "nc-croatan"],
  [{ district: null, unitName: "Jefferson National Forest" }, "va-gwj"],
  [{ district: null, unitName: "Pisgah National Forest" }, "nc-pisgah-nantahala-nf"],
  [{ district: null, unitName: "Uwharrie National Forest" }, "nc-uwharrie"],
  [{ isStateLand: true, unitName: "Gathright Wildlife Management Area" }, "va-wma"],
  [{ isStateLand: true, unitName: "Pisgah Game Land" }, "nc-game-land"],
  [{ isStateLand: true, unitName: "Cumberland State Forest" }, "va-state-forest"],
  [{ isStateLand: true, unitName: "Douthat State Park" }, "state-park"],
  [{ district: "Bend Ranger District", unitName: "Deschutes National Forest" }, null],
];

for (const [input, want] of cases) {
  const got = findLocalRule(input)?.id ?? null;
  assert.equal(got, want, JSON.stringify(input));
  console.log(`  ok  ${JSON.stringify(input)} -> ${want}`);
}
console.log(`${cases.length} checks passed`);
