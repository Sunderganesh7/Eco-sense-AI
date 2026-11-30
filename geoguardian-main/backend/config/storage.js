import { getDb, isDbConnected } from "./db.js";

const MAX_MEMORY_IMAGES = 60;
const MAX_MEMORY_TIMELAPSES = 15;
const memoryImages = new Map();
const memoryTimelapses = new Map();

export const isId = (value) => /^\d+$/.test(String(value));
export const isMemoryImageId = (value) => /^mem_[a-zA-Z0-9_-]+$/.test(String(value));

export function saveMemoryImage({ filename, contentType = "image/jpeg", data, metadata = {}, parentId = null, frameNumber = null, frameDate = null }) {
  const id = `mem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  if (memoryImages.size >= MAX_MEMORY_IMAGES) {
    const oldestKey = memoryImages.keys().next().value;
    if (oldestKey) memoryImages.delete(oldestKey);
  }
  memoryImages.set(id, {
    id,
    filename,
    content_type: contentType,
    image_data: data,
    metadata,
  });

  if (parentId) {
    if (!memoryTimelapses.has(parentId)) {
      if (memoryTimelapses.size >= MAX_MEMORY_TIMELAPSES) {
        const oldestParent = memoryTimelapses.keys().next().value;
        if (oldestParent) memoryTimelapses.delete(oldestParent);
      }
      memoryTimelapses.set(parentId, []);
    }
    memoryTimelapses.get(parentId).push({
      id,
      frame_number: frameNumber,
      frame_date: frameDate,
      metadata,
    });
  }

  return id;
}

export function getMemoryImage(id) {
  if (!isMemoryImageId(id)) return null;
  return memoryImages.get(id) || null;
}

export async function saveImage({ filename, contentType = "image/jpeg", data, metadata = {}, parentId = null, frameNumber = null, frameDate = null }) {
  if (!isDbConnected()) {
    return saveMemoryImage({ filename, contentType, data, metadata, parentId, frameNumber, frameDate });
  }
  const [result] = await getDb().execute(
    "INSERT INTO satellite_images (filename, content_type, image_data, metadata, parent_id, frame_number, frame_date) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [filename, contentType, data, JSON.stringify(metadata), parentId, frameNumber, frameDate]
  );
  return String(result.insertId);
}

export async function getImage(id) {
  if (isMemoryImageId(id)) {
    return getMemoryImage(id);
  }
  if (!isId(id) || !isDbConnected()) return null;
  const [rows] = await getDb().execute(
    "SELECT id, filename, content_type, image_data, metadata FROM satellite_images WHERE id = ?",
    [id]
  );
  return rows[0] || null;
}

export async function getTimelapseFrames(parentId) {
  if (memoryTimelapses.has(parentId)) {
    return [...memoryTimelapses.get(parentId)].sort((a, b) => (a.frame_number ?? 0) - (b.frame_number ?? 0));
  }
  if (!isDbConnected()) return [];
  const [rows] = await getDb().execute(
    "SELECT id, frame_number, frame_date, metadata FROM satellite_images WHERE parent_id = ? ORDER BY frame_number ASC",
    [parentId]
  );
  return rows;
}
