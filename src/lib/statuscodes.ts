export interface StatusCode {
  code: number;
  name: string;
  plain: string;
}

export const STATUS_CODES: StatusCode[] = [
  { code: 200, name: "OK", plain: "The request worked and the response is the page or data you asked for." },
  { code: 201, name: "Created", plain: "The request worked and a new record was created." },
  { code: 204, name: "No Content", plain: "The request worked, and there is nothing else to show." },
  { code: 301, name: "Moved Permanently", plain: "The address has moved for good. Browsers and search engines should use the new one." },
  { code: 302, name: "Found", plain: "The address has moved for this request. The old address may still be right later." },
  { code: 303, name: "See Other", plain: "The work is done. Look at a different address, usually with a normal page load." },
  { code: 304, name: "Not Modified", plain: "The copy you already have is still current, so the server sent no new body." },
  { code: 307, name: "Temporary Redirect", plain: "Try another address for now, and repeat the same kind of request (including a form POST)." },
  { code: 308, name: "Permanent Redirect", plain: "The address has moved for good, and the same kind of request should be repeated at the new address." },
  { code: 400, name: "Bad Request", plain: "The server could not understand the request. A form field or the address may be wrong." },
  { code: 401, name: "Unauthorized", plain: "You need to sign in, or the sign-in was not accepted." },
  { code: 403, name: "Forbidden", plain: "The server understood you, and it is refusing this request. Signing in again may not help." },
  { code: 404, name: "Not Found", plain: "There is no page at this address." },
  { code: 405, name: "Method Not Allowed", plain: "This address exists, but it does not accept this kind of request." },
  { code: 408, name: "Request Timeout", plain: "The server waited and the rest of the request did not arrive in time." },
  { code: 409, name: "Conflict", plain: "The request clashes with the current state, such as two edits of the same thing." },
  { code: 410, name: "Gone", plain: "The page existed and has been removed on purpose." },
  { code: 429, name: "Too Many Requests", plain: "You have sent too many requests in a short time. Wait, then try again." },
  { code: 500, name: "Internal Server Error", plain: "Something failed on the server. The address may be fine. The site owner has to look at their logs." },
  { code: 502, name: "Bad Gateway", plain: "A server in the middle got a bad answer from the server behind it." },
  { code: 503, name: "Service Unavailable", plain: "The site is temporarily unable to answer, often because it is overloaded or down for maintenance." },
  { code: 504, name: "Gateway Timeout", plain: "A server in the middle waited too long for the server behind it." },
];

export const statusByCode = new Map(STATUS_CODES.map((row) => [row.code, row]));
