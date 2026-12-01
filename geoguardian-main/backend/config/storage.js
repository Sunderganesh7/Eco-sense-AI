import os from "os";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { getDb, isDbConnected } from "./db.js";

const MEM_CACHE = new Map();
const MAX_MEM_ITEMS = 50;
const TMP_IMAGE_DIR = path.join(os.tmpdir(), "geoguardian_images");

export const isId = (value) => /^\d+$/.test(String(value));
export const isCachedImageId = (value) => /^mem_[a-f0-9]+$/i.test(String(value));

export const asDocument = (row) => {
  if (!row) return null;
  const document = { ...row, _id: String(row.id) };
  delete document.id;
  for (const key of ["bbox", "coordinates", "alert_on_severity", "analysis_data", "metadata"]) {
    if (typeof document[key] === "string") { try { document[key] = JSON.parse(document[key]); } catch { } }
  }
  if (document.user_id !== undefined) { document.userId = String(document.user_id); delete document.user_id; }
  if (document.last_image_id !== undefined) { document.lastImageId = document.last_image_id ? String(document.last_image_id) : null; delete document.last_image_id; }
  if (document.alert_on_severity !== undefined) { document.monitoring = { enabled: Boolean(document.monitoring_enabled), frequency: document.monitoring_frequency, alertOnSeverity: document.alert_on_severity }; delete document.monitoring_enabled; delete document.monitoring_frequency; delete document.alert_on_severity; }
  if (document.analysis_data !== undefined) { document.analysis = document.analysis_data || {}; delete document.analysis_data; }
  if (document.image_file_id !== undefined) { document.imageFileId = String(document.image_file_id); delete document.image_file_id; }
  return document;
};

export async function saveImage({ filename, contentType = "image/jpeg", data, metadata = {}, parentId = null, frameNumber = null, frameDate = null }) {
  if (isDbConnected()) {
    const [result] = await getDb().execute("INSERT INTO satellite_images (filename, content_type, image_data, metadata, parent_id, frame_number, frame_date) VALUES (?, ?, ?, ?, ?, ?, ?)", [filename, contentType, data, JSON.stringify(metadata), parentId, frameNumber, frameDate]);
    return String(result.insertId);
  }

  const id = `mem_${crypto.randomBytes(12).toString("hex")}`;
  if (MEM_CACHE.size >= MAX_MEM_ITEMS) {
    const oldestKey = MEM_CACHE.keys().next().value;
    MEM_CACHE.delete(oldestKey);
  }
  const record = { id, filename, content_type: contentType, image_data: data, metadata };
  MEM_CACHE.set(id, record);

  try {
    fs.mkdirSync(TMP_IMAGE_DIR, { recursive: true });
    fs.writeFileSync(path.join(TMP_IMAGE_DIR, `${id}.bin`), data);
    fs.writeFileSync(path.join(TMP_IMAGE_DIR, `${id}.json`), JSON.stringify({ filename, content_type: contentType, metadata }));
  } catch {
    // In-memory cache still holds the image if /tmp write fails
  }
  return id;
}

export async function getImage(id) {
  if (isCachedImageId(id)) {
    if (MEM_CACHE.has(id)) return MEM_CACHE.get(id);
    try {
      const binPath = path.join(TMP_IMAGE_DIR, `${id}.bin`);
      const metaPath = path.join(TMP_IMAGE_DIR, `${id}.json`);
      if (fs.existsSync(binPath)) {
        const image_data = fs.readFileSync(binPath);
        const meta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, "utf8")) : {};
        const record = { id, filename: meta.filename || `${id}.jpg`, content_type: meta.content_type || "image/jpeg", image_data, metadata: meta.metadata || {} };
        MEM_CACHE.set(id, record);
        return record;
      }
    } catch {
      return null;
    }
    return null;
  }
  if (!isId(id) || !isDbConnected()) return null;
  const [rows] = await getDb().execute("SELECT id, filename, content_type, image_data, metadata FROM satellite_images WHERE id = ?", [id]);
  return rows[0] || null;
}
export async function getTimelapseFrames(parentId) {
  const [rows] = await getDb().execute("SELECT id, frame_number, frame_date, metadata FROM satellite_images WHERE parent_id = ? ORDER BY frame_number ASC", [parentId]);
  return rows;
}
