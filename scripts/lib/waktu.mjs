/** Tanggal menurut WIB dalam bentuk TTTT-BB-HH. */
export const tanggalWib = (waktu = new Date()) => new Date(waktu.getTime() + 7 * 3600000).toISOString().slice(0, 10);
