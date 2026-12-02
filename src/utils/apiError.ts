interface ApiErrorShape {
  response?: { status?: number; data?: { code?: string; message?: string; missing?: string[] } }
}

export const errorStatus = (error: unknown): number | undefined =>
  (error as ApiErrorShape)?.response?.status

export const errorCode = (error: unknown): string | undefined =>
  (error as ApiErrorShape)?.response?.data?.code
