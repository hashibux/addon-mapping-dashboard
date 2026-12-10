export const shops = [
  { name: "Turtle", day: "Day 1", tone: "green" },
  { name: "Gorsuch", day: "Day 19", tone: "yellow", active: true },
  { name: "Hennig Brothers", day: "Day 26", tone: "gray" },
  { name: "Stambaugh", day: "Day 40", tone: "orange" },
  { name: "Sauder", day: "Day 77", tone: "orange" },
  { name: "Haverhill", day: "Day 94", tone: "green" },
]

export const tabs = ["Plan", "People", "Mapping", "Calls and brand", "Numbers", "Decisions and risks"]

const baseRows = [
  { theirs: "AC tune-up, spring", theirsCode: "GH-T109 · row 12", ours: "Cooling tune-up", oursCode: "HHA-MNT-01", price: "$89", was: "$129", delta: "+$40", status: "Matched", customers: 1312 },
  { theirs: "Furnace safety check", theirsCode: "GH-T116 · row 13", ours: "Heating tune-up", oursCode: "HHA-MNT-02", price: "$89", was: "$129", delta: "+$40", status: "Matched", customers: 1288 },
  { theirs: "Capacitor replace 45/5", theirsCode: "GH-R220 · row 57", ours: "Dual run capacitor", oursCode: "HHA-ELC-14", price: "$165", was: "$219", delta: "+$54", status: "Matched", customers: 402 },
  { theirs: "Diagnostic after hours", theirsCode: "GH-D020 · row 88", ours: "Diagnostic, after hours", oursCode: "HHA-DIA-02", price: "$149", was: "$189", delta: "+$40", status: "Check", customers: 611, note: "Matched on name and code family. Their price includes 30 minutes of labour; ours does not, so customers would pay more for the same visit." },
  { theirs: "Smart thermostat install", theirsCode: "GH-T138 · row 141", ours: "Thermostat install, smart", oursCode: "HHA-INS-08", price: "$289", was: "$329", delta: "+$40", status: "Check", customers: 148 },
  { theirs: "Members 15% off repairs", theirsCode: "GH-P081 · row 2", ours: "Hatchell Care 10% off", oursCode: "HHA-MEM-01", price: "15%", was: "10%", delta: "5 points less", status: "Check", customers: 1060 },
  { theirs: "Duct clean, whole house", theirsCode: "GH-T151 · row 203", ours: "No standard item", oursCode: "Add or retire", price: "$399", was: "none", delta: "", status: "No match", customers: 96 },
  { theirs: "Condensate pump", theirsCode: "GH-R245 · row 66", ours: "Condensate pump replace", oursCode: "HHA-PLB-03", price: "$210", was: "$245", delta: "+$35", status: "Matched", customers: 77 },
  { theirs: "Refrigerant R-410A per lb", theirsCode: "GH-R300 · row 74", ours: "Refrigerant R-410A, per lb", oursCode: "HHA-REF-01", price: "$95", was: "$110", delta: "+$15", status: "Matched", customers: 233 },
  { theirs: "Blower motor replace", theirsCode: "GH-R261 · row 91", ours: "Blower motor, ECM", oursCode: "HHA-ELC-22", price: "$540", was: "$610", delta: "+$70", status: "Matched", customers: 184 },
  { theirs: "Heat exchanger inspect", theirsCode: "GH-T118 · row 15", ours: "Heating safety inspect", oursCode: "HHA-MNT-04", price: "$119", was: "$139", delta: "+$20", status: "Matched", customers: 942 },
  { theirs: "Zone damper install", theirsCode: "GH-T160 · row 188", ours: "Zone damper, motorized", oursCode: "HHA-INS-12", price: "$349", was: "$399", delta: "+$50", status: "Check", customers: 63 },
  { theirs: "Filter cabinet upgrade", theirsCode: "GH-T144 · row 152", ours: "Media filter cabinet", oursCode: "HHA-INS-05", price: "$429", was: "$479", delta: "+$50", status: "Check", customers: 211 },
  { theirs: "Humidifier pad replace", theirsCode: "GH-R280 · row 70", ours: "Humidifier service", oursCode: "HHA-PLB-07", price: "$89", was: "$99", delta: "+$10", status: "Matched", customers: 327 },
  { theirs: "Line set flush", theirsCode: "GH-R310 · row 79", ours: "No standard item", oursCode: "Add or retire", price: "$259", was: "none", delta: "", status: "No match", customers: 41 },
  { theirs: "Condenser coil clean", theirsCode: "GH-T122 · row 22", ours: "Outdoor coil clean", oursCode: "HHA-MNT-06", price: "$149", was: "$169", delta: "+$20", status: "Matched", customers: 688 },
  { theirs: "Ignitor replacement", theirsCode: "GH-R232 · row 60", ours: "Hot surface ignitor", oursCode: "HHA-ELC-09", price: "$225", was: "$259", delta: "+$34", status: "Matched", customers: 156 },
  { theirs: "Surge protector install", theirsCode: "GH-E140 · row 145", ours: "HVAC surge protector", oursCode: "HHA-ELC-30", price: "$199", was: "$229", delta: "+$30", status: "Check", customers: 274 },
  { theirs: "Drain line flush", theirsCode: "GH-R248 · row 68", ours: "Condensate line flush", oursCode: "HHA-PLB-05", price: "$99", was: "$119", delta: "+$20", status: "Matched", customers: 512 },
  { theirs: "Gas valve replacement", theirsCode: "GH-R270 · row 73", ours: "No standard item", oursCode: "Add or retire", price: "$485", was: "none", delta: "", status: "No match", customers: 38 },
  { theirs: "Fall furnace tune-up", theirsCode: "GH-T111 · row 14", ours: "Heating tune-up", oursCode: "HHA-MNT-02", price: "$89", was: "$129", delta: "+$40", status: "Matched", customers: 1104 },
  { theirs: "Spring AC tune-up", theirsCode: "GH-T110 · row 11", ours: "Cooling tune-up", oursCode: "HHA-MNT-01", price: "$89", was: "$129", delta: "+$40", status: "Matched", customers: 1219 },
  { theirs: "Thermostat, basic", theirsCode: "GH-T130 · row 139", ours: "Thermostat install, basic", oursCode: "HHA-INS-07", price: "$149", was: "$179", delta: "+$30", status: "Matched", customers: 305 },
  { theirs: "Duct sealing per vent", theirsCode: "GH-T155 · row 205", ours: "Aeroseal per vent", oursCode: "HHA-INS-15", price: "$89", was: "$110", delta: "+$21", status: "Check", customers: 88 },
]

export const priceBookRows = baseRows.map((r, i) => ({ id: `row-${i + 1}`, ...r }))

export const memberships = [
  {
    plan: "Comfort Club", members: "1,060 members",
    delta: "+$705 a month", deltaTone: "yellow-outline",
    theirsLabel: "Theirs", theirsValue: "$1,95",
    oursLabel: "Ours", oursValue: "$19", oursName: "Hatchell Care",
  },
  {
    plan: "Comfort Club Plus", members: "214 members",
    delta: "+$10.05 a month", deltaTone: "yellow-outline",
    theirsLabel: "Theirs", theirsValue: "$16.95",
    oursLabel: "Ours", oursValue: "$27", oursName: "Hatchell Care Plus",
  },
]

export const notifications = [
  { title: "Dwayne approved 12 mappings", body: "Furnace safety check · 2m ago", tone: "green" },
  { title: "Price book re-read finished", body: "386 items · Wed 7 Oct", tone: "blue" },
  { title: "33 items still have no match", body: "Needs review before Day 60", tone: "orange" },
]
