/**
 * Not connected yet. It fails on purpose so visitors are told to call
 * instead of seeing a false confirmation. Post `request` to a form service here.
 */
export async function sendQuoteRequest(request: FormData): Promise<void> {
  void request
  throw new Error('Quote requests are not connected to a form service yet.')
}
