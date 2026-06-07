'use client'

export interface ExifData {
  takenAt: Date | null
  lat: number | null
  lng: number | null
  raw: Record<string, unknown> | null
}

export async function extractExif(file: File): Promise<ExifData> {
  try {
    const exifr = await import('exifr')
    const data = await exifr.parse(file, { gps: true, exif: true, tiff: true })
    if (!data) return { takenAt: null, lat: null, lng: null, raw: null }

    return {
      takenAt: data.DateTimeOriginal instanceof Date ? data.DateTimeOriginal : null,
      lat: typeof data.latitude === 'number' ? data.latitude : null,
      lng: typeof data.longitude === 'number' ? data.longitude : null,
      raw: data as Record<string, unknown>,
    }
  } catch {
    return { takenAt: null, lat: null, lng: null, raw: null }
  }
}
