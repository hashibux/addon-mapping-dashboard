export const shops = [
  { name: "Turtle", day: "Day 1", tone: "green" },
  { name: "Gorsuch", day: "Day 19", tone: "yellow", active: true },
  { name: "Hennig Brothers", day: "Day 26", tone: "gray" },
  { name: "Stambaugh", day: "Day 40", tone: "orange" },
  { name: "Sauder", day: "Day 77", tone: "orange" },
  { name: "Haverhill", day: "Day 94", tone: "green" },
]

export const tabs = ["Plan", "People", "Mapping", "Calls and brand", "Numbers", "Decisions and risks"]

export const priceBookRows = [
  {
    theirs: "AC tune-up, spring", theirsCode: "GH-T109 · row 12",
    ours: "Cooling tune-up", oursCode: "HHA-MNT-01",
    price: "$89", was: "$129", delta: "+$40",
    status: "Matched", customers: "1,312",
  },
  {
    theirs: "Furnace safety check", theirsCode: "GH-T116 · row 13",
    ours: "Heating tune-up", oursCode: "HHA-MNT-02",
    price: "$89", was: "$129", delta: "+$40",
    status: "Matched", customers: "1,288",
  },
  {
    theirs: "Capacitor replace 45/5", theirsCode: "GH-R220 · row 57",
    ours: "Dual run capacitor", oursCode: "HHA-ELC-14",
    price: "$165", was: "$219", delta: "+$54",
    status: "Matched", customers: "402",
  },
  {
    theirs: "Diagnostic after hours", theirsCode: "GH-D020 · row 88",
    ours: "Diagnostic, after hours", oursCode: "HHA-DIA-02",
    price: "$149", was: "$189", delta: "+$40",
    status: "Check", customers: "611",
  },
  {
    theirs: "Smart thermostat install", theirsCode: "GH-T138 · row 141",
    ours: "Thermostat install, smart", oursCode: "HHA-INS-08",
    price: "$289", was: "$329", delta: "+$40",
    status: "Check", customers: "148",
  },
  {
    theirs: "Members 15% off repairs", theirsCode: "GH-P081 · row 2",
    ours: "Hatchcl Care 10% off", oursCode: "HHA-MEM-01",
    price: "15%", was: "10%", delta: "5 points less",
    status: "Check", customers: "1,060",
  },
  {
    theirs: "Duct clean, whole house", theirsCode: "GH-T151 · row 203",
    ours: "No standard item", oursCode: "Add or retire",
    price: "$399", was: "none", delta: "",
    status: "No match", customers: "96",
  },
  {
    theirs: "Condensate pump", theirsCode: "GH-R245 · row 66",
    ours: "Condensate pump replace", oursCode: "HHA-PLB-03",
    price: "$210", was: "$245", delta: "+$35",
    status: "Matched", customers: "77",
  },
  {
    theirs: "Refrigerant R-410A per lb", theirsCode: "GH-R300 · row 74",
    ours: "Refrigerant R-410A, per lb", oursCode: "HHA-REF-01",
    price: "$95", was: "$110", delta: "+$15",
    status: "Matched", customers: "233",
  },
]

export const memberships = [
  {
    plan: "Comfort Club", members: "1,060 members",
    delta: "+$705 a month", deltaTone: "yellow-outline",
    theirsLabel: "Theirs", theirsValue: "$1,95",
    oursLabel: "Ours", oursValue: "$19", oursName: "Hatchcl Care",
  },
  {
    plan: "Comfort Club Plus", members: "214 members",
    delta: "+$10.05 a month", deltaTone: "yellow-outline",
    theirsLabel: "Theirs", theirsValue: "$16.95",
    oursLabel: "Ours", oursValue: "$27", oursName: "Hatchcl Care Plus",
  },
]
