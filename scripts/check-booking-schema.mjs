// Run: npm run check:booking
import assert from "node:assert/strict";
import { applyIntent, bookingDefaults, bookingSchema, localDay } from "../src/components/booking/schema.ts";

const day = (offset) => localDay(new Date(Date.now() + offset * 86_400_000));
const parse = (patch) =>
  bookingSchema.safeParse({ ...bookingDefaults, date: day(0), name: "Sara", phone: "+966 50 123 4567", ...patch });
const ok = (patch) => assert.ok(parse(patch).success, JSON.stringify(patch));
const bad = (patch) => assert.ok(!parse(patch).success, JSON.stringify(patch));

ok({});
ok({ date: day(1) });
bad({ date: day(-1) });
bad({ date: "" });
ok({ date: day(80) });
bad({ date: day(120) });
bad({ name: " S " });
bad({ name: "12" });
ok({ name: "سارة" });
bad({ phone: "00000000" });
bad({ phone: "abcdefgh" });
bad({ phone: "12345" });
bad({ email: "sara@" });
ok({ email: "sara@example.com" });
assert.equal(parse({ phone: "٠٥٠ ١٢٣ ٤٥٦٧" }).data.phone, "050 123 4567");
assert.equal(localDay(new Date(2026, 0, 5, 0, 30)), "2026-01-05");

// Booking buttons change only what they name.
const performs = (doctor, treatment) => `${doctor}/${treatment}` !== "omar/peel" && `${doctor}/${treatment}` !== "noor/hydra";
const press = (values, reached, intent) => applyIntent({ ...bookingDefaults, ...values }, reached, intent, performs);

// picked a treatment in the form, then "Book with Dr. Layla": the treatment stays
let r = press({ treatmentSlug: "peel" }, 1, { doctorSlug: "layla" });
assert.deepEqual([r.values.treatmentSlug, r.values.doctorSlug, r.step], ["peel", "layla", 2]);
// changed the doctor by hand, then "Book this treatment": the hand-picked doctor stays
r = press({ treatmentSlug: "peel", doctorSlug: "layla" }, 2, { treatmentSlug: "hydra" });
assert.deepEqual([r.values.treatmentSlug, r.values.doctorSlug, r.step], ["hydra", "layla", 2]);
// the kept doctor doesn't do the new treatment: ask again rather than skip
assert.equal(press({ doctorSlug: "noor" }, 0, { treatmentSlug: "hydra" }).step, 1);
// "Book with Dr. Noor" after a treatment or program that doctor doesn't do: both kept, and the question opens
r = press({ treatmentSlug: "hydra" }, 1, { doctorSlug: "noor" });
assert.deepEqual([r.values.treatmentSlug, r.values.doctorSlug, r.step], ["hydra", "noor", 1]);
assert.equal(press({ treatmentSlug: "hydra", packageSlug: "glow" }, 1, { doctorSlug: "noor" }).step, 1);
// a single treatment replaces a program; a doctor does not
assert.equal(press({ treatmentSlug: "peel", packageSlug: "glow" }, 1, { treatmentSlug: "hydra" }).values.packageSlug, "");
assert.equal(press({ treatmentSlug: "peel", packageSlug: "glow" }, 1, { doctorSlug: "layla" }).values.packageSlug, "glow");
// from a blank form
assert.equal(press({}, 0, { doctorSlug: "omar" }).step, 0);
assert.equal(press({}, 0, { treatmentSlug: "peel" }).step, 1);
// everything else answered: straight to the contact details
assert.equal(press({ treatmentSlug: "peel", date: day(3) }, 3, { doctorSlug: "layla" }).step, 3);
console.log("booking schema ok");
