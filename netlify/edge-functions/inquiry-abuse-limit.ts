// Netlify enforces this at the edge using its own client IP, before Next.js.
// The generous separate limit also covers invalid payloads and verification attempts.
function inquiryAbuseLimit() { return undefined; }
export default inquiryAbuseLimit;

export const config = {
  path: "/api/inquiries",
  method: "POST",
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
