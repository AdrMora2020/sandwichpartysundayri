// The logo's outline: distance from its middle in thousandths, one every 2 degrees,
// clockwise from the right. Traced from public/logo/heart-1080.webp, leaving out the
// letters that stick past the edge.
const TRACE = [
  962, 951, 941, 931, 922, 912, 903, 894, 885, 877, 869, 862, 855, 849, 844, 839, 834, 831, 829, 827,
  826, 826, 827, 828, 828, 829, 830, 833, 837, 842, 849, 855, 863, 871, 879, 888, 898, 909, 921, 934,
  946, 959, 970, 979, 986, 989, 988, 984, 976, 965, 952, 939, 926, 914, 903, 893, 884, 876, 867, 859,
  852, 845, 840, 837, 834, 831, 829, 826, 824, 824, 824, 826, 828, 830, 834, 837, 842, 847, 853, 860,
  867, 875, 883, 891, 900, 910, 920, 930, 941, 951, 961, 972, 982, 992, 1003, 1012, 1022, 1030, 1038, 1045,
  1051, 1055, 1059, 1061, 1063, 1063, 1062, 1061, 1058, 1054, 1049, 1042, 1034, 1025, 1015, 1003, 990, 977, 962, 947,
  930, 913, 894, 875, 855, 835, 814, 792, 770, 746, 721, 695, 667, 640, 611, 581, 601, 629, 660, 689,
  717, 744, 769, 793, 816, 837, 858, 878, 897, 916, 934, 950, 966, 981, 995, 1007, 1019, 1029, 1038, 1046,
  1053, 1059, 1062, 1064, 1065, 1065, 1065, 1064, 1061, 1057, 1052, 1046, 1039, 1031, 1023, 1014, 1004, 993, 983, 972,
]
export const TAU = Math.PI * 2
const at = (i) => TRACE[((i % TRACE.length) + TRACE.length) % TRACE.length] / 1000

// Radius at any angle, smooth between the traced points
export function radius(a) {
  const t = ((((a / TAU) % 1) + 1) % 1) * TRACE.length
  const i = Math.floor(t)
  const f = t - i
  const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
  return p1 + 0.5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0)))
}

// Distance to the outline on a square grid, below zero inside. Shadows are read from it.
export function field(size, span) {
  const out = new Float32Array(size * size)
  const pts = Array.from({ length: 200 }, (_, i) => { const a = (i / 200) * TAU; return [Math.cos(a) * radius(a), Math.sin(a) * radius(a)] })
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = ((i + 0.5) / size - 0.5) * span
      const y = ((j + 0.5) / size - 0.5) * span
      let best = 99
      for (let k = 0; k < pts.length; k++) {
        const p = pts[k]
        const q = pts[k + 1 === pts.length ? 0 : k + 1]
        const ex = q[0] - p[0]
        const ey = q[1] - p[1]
        const px = x - p[0]
        const py = y - p[1]
        const h = Math.max(0, Math.min(1, (px * ex + py * ey) / (ex * ex + ey * ey)))
        const d = (px - ex * h) ** 2 + (py - ey * h) ** 2
        if (d < best) best = d
      }
      out[j * size + i] = Math.sqrt(best) * (Math.hypot(x, y) < radius(Math.atan2(y, x)) ? -1 : 1)
    }
  }
  return out
}
