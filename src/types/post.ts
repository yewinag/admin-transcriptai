/** A video a viewer has opened. Registered viewers have an email; guests have only a session id. */
export interface RecentPost {
  videoId: string
  title: string | null
  channelName: string | null
  thumbnailUrl: string | null
  viewer: { kind: 'registered'; email: string } | { kind: 'guest'; guestId: string }
  lastViewedAt: string
}
