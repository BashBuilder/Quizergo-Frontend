import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "./middleware";

function makeRequest(path: string) {
  return new NextRequest(new URL(path, "http://localhost:3000"));
}

describe("middleware", () => {
  it("forwards the Google callback to /login with oauth/ticket intact", async () => {
    const res = await middleware(
      makeRequest("/dashboard?oauth=success&ticket=abc123"),
    );
    const location = new URL(res.headers.get("location")!);
    expect(location.pathname).toBe("/login");
    expect(location.searchParams.get("oauth")).toBe("success");
    expect(location.searchParams.get("ticket")).toBe("abc123");
  });

  it("redirects an unauthenticated protected route to /login with next", async () => {
    const res = await middleware(makeRequest("/dashboard"));
    const location = new URL(res.headers.get("location")!);
    expect(location.pathname).toBe("/login");
    expect(location.searchParams.get("next")).toBe("/dashboard");
  });

  it("lets a protected route through when the token cookie is present", async () => {
    const req = makeRequest("/dashboard");
    req.cookies.set("quizergo_token", "token");
    const res = await middleware(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
  });

  it("allows a guest to set up, sit and mark a quiz", async () => {
    for (const path of ["/setup", "/quiz", "/result"]) {
      const res = await middleware(makeRequest(path));
      expect(res.status).toBe(200);
      expect(res.headers.get("location")).toBeNull();
    }
  });
});
