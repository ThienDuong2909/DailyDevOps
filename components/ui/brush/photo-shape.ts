const SHAPES = ["brush-photo-1", "brush-photo-2", "brush-photo-3"];

/** Class khung ảnh vệt bút; các `index` liền nhau cho dáng khác nhau. */
export function photoShape(index: number): string {
  return `brush-photo ${SHAPES[index % SHAPES.length]}`;
}
