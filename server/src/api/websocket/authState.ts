export function clearAuthentication(connection: { userId?: string; teamId?: string; isAuthenticated?: boolean }): void {
  connection.isAuthenticated = false;
  delete connection.userId;
  delete connection.teamId;
}
