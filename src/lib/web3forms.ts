export const formName = "Altaf Khan Portfolio";

export async function sendInquiry(data: FormData, accessKey: string, signal: AbortSignal) {
  data.set("access_key", accessKey);
  data.set("from_name", formName);
  data.set("replyto", String(data.get("email")));
  data.set("subject", `${formName} inquiry — ${data.get("subject")}`);

  const response = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { Accept: "application/json" },
    body: data,
    signal,
  });
  // Preserve the HTTP status even when a rate limit or gateway sends an empty or HTML response.
  const result = await response.json().catch(() => null);
  if (process.env.NODE_ENV === "development") {
    // Web3Forms can echo the full inquiry. Only inspect the provider's status message.
    const message = result?.message ?? result?.body?.message;
    const safe = typeof message === "string" && !Array.from(data.values()).some(
      value => typeof value === "string" && value.length > 4 && message.includes(value)
    );
    console.info("[Web3Forms]", response.status, result?.success === true,
      safe ? message.slice(0, 300) : "No displayable API message");
  }
  return {
    ok: response.ok && result?.success === true,
    status: response.status,
  };
}
