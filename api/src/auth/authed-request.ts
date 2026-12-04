// what JwtStrategy.validate() puts on req.user
export interface AuthedRequest {
  user: { userId: number; role: string };
}