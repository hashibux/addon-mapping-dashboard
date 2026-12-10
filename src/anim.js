// One choreographed boot sequence, shared by every region so the order stays in sync.
// Order: sidebar -> top bar -> price-book number + progress bar -> table -> right rail.
export const T = {
  logo: 120,
  workspace: 420,
  navItems: 720,      // +90ms per nav item
  navList: 1150,     // +70ms per shop
  navFooter: 1750,
  topbarTitle: 1900,
  topbarRight: 2150,
  bookHeader: 2450,
  bookNumber: 2600,
  progress: 2700,    // bar grows for ~1400ms, ending near 4100
  legend: 4150,
  tableBar: 4300,
  tableHead: 4450,
  tableRows: 4600,   // +55ms per row
  rail: 5250,
  railMembers: 5480,
}

export const BOOT_END = T.tableRows
export const BAR_DURATION = 1400
export const COUNT_DURATION = 1100
