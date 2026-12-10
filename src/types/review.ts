/** A rating and written comment. Registered reviewers have an email; guests have only a session id. */
export interface Review {
  id: string
  viewer: { kind: 'registered'; email: string } | { kind: 'guest'; guestId: string }
  page: 'contact' | 'result'
  youtubeVideoId: string | null
  rating: number
  title: string
  description: string
  createdAt: string
}
