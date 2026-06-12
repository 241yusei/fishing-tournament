export type TournamentStatus = 'draft' | 'active' | 'ended'
export type PostStatus = 'pending' | 'approved' | 'rejected'
export type AdminRole = 'admin' | 'super_admin'

export interface Tournament {
  id: string
  name: string
  description: string | null
  starts_at: string
  ends_at: string
  target_fish: string[]
  status: TournamentStatus
  created_at: string
}

export interface TournamentSession {
  id: string
  tournament_id: string
  participant_name: string
  session_token: string
  joined_at: string
  expires_at: string
}

export interface Post {
  id: string
  tournament_id: string
  session_id: string | null
  participant_name: string
  fish_species: string
  fish_length_cm: number
  location: string
  photo_url: string
  exif_taken_at: string | null
  exif_lat: number | null
  exif_lng: number | null
  status: PostStatus
  reject_reason: string | null
  created_at: string
}

export interface RankingEntry {
  rank: number
  participant_name: string
  fish_species: string
  fish_length_cm: number
  location: string
  photo_url: string
  created_at: string
  post_id: string
  is_new?: boolean
}

export interface AdminPost extends Post {
  exif_raw: Record<string, unknown> | null
  reviewed_by: string | null
  reviewed_at: string | null
}
