export interface AiSessionCookie {
  name: string
  value: string
}

/** Body của `POST /v1/admin/ai-session/cookies`. */
export interface ImportAiSessionCookiesBody {
  cookies: AiSessionCookie[]
}
