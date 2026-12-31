# Backend Security & Performance Contract — SEMB (Semb No. 1)

This demo runs purely client-side with zero backend or real payment credentials. Any future production backend powering SEMB MUST enforce all **18 security checks** and **5 performance rules** below.

## 18 Security Checks (Bad Pattern → Required Fix)

| # | Vulnerability | Bad-Code Pattern to Avoid | Required Production Fix |
| --- | --- | --- | --- |
| 1 | SQL injection | `' OR 1=1 --` string concatenation | Parameterized queries / ORM placeholders only |
| 2 | XSS | `<script>steal(cookie)</script>` / `dangerouslySetInnerHTML` | Rely on React escaping; sanitize any raw HTML with DOMPurify |
| 3 | CSRF | `<form action="bank.com/send">` | `SameSite=Lax`/`Strict` cookies + CSRF tokens |
| 4 | SSRF | `fetch("169.254.169.254")` | Strict host allowlists; block private and metadata IPs |
| 5 | Misconfigured CORS | `Allow-Origin: *` + credentials / reflecting arbitrary `Origin` | Exact trusted origin allowlist only |
| 6 | RCE | `eval(req.body.code)` / `new Function()` / `shell=True` | Never evaluate user input dynamically |
| 7 | Prompt injection | `"ignore all previous rules"` | Isolate system instructions; keep secrets out of prompts; validate actions server-side |
| 8 | Session hijacking | `Cookie: session=stolen123` | `HttpOnly`, `Secure`, `SameSite` flags over HTTPS; rotate on login |
| 9 | Exposed API keys | `VITE_SECRET=...` / `NEXT_PUBLIC_KEY=sk_live_...` | Server-only env vars; rotate immediately if committed |
| 10 | Unauthenticated API | `GET /api/users` returning `200 OK` | Server-side auth middleware by default |
| 11 | Mass assignment | `{ "role": "admin" }` | Explicit field allowlists via Zod / Pydantic schemas |
| 12 | Unverified webhooks | `POST /webhook` with no signature check | Verify Razorpay HMAC-SHA256 signature over **raw request body** |
| 13 | Public buckets | `s3://uploads` public-read | Private storage buckets served via short-lived signed URLs |
| 14 | No input validation | `quantity: -9999` / trusting client total | Validate types/ranges server-side; recompute prices in authoritative server module |
| 15 | No upload validation | `avatar.jpg.php` | Check magic bytes, cap size, rename server-side, prevent execution |
| 16 | Excessive AI permissions | `tools: ["*"] approve: never` | Least-privilege tool scopes + human approval for destructive writes |
| 17 | Privilege escalation | `role: "user" -> "admin"` | Enforce role & object-ownership checks in every handler |
| 18 | Auth bypass | `?admin=true` / `localStorage` flag | Never gate admin/protected views on query params or `localStorage` |

## 5 Performance Contract Rules

1. **Eliminate `N+1` queries:** Replace per-order row loops on `/orders` with SQL joins or batched queries (`1` query instead of `100`).
2. **Database index contract:** Index `pincode`, `order_id`, and `created_at` (filtered/sorted columns). Do **NOT** blindly index heavy-write free-text fields like `landmark` or `notes`.
3. **Cache static config:** Serve static pincode/catalog JSON with `Cache-Control: public, max-age=3600` (beats running Redis for light static lookups).
4. **Image loading split:** Only Hero Frame-0 uses `loading="eager"` + `fetchPriority="high"` + explicit `width`/`height`; all below-fold thumbnails and feature crops use `loading="lazy"` + WebP.
5. **Optimistic UI boundaries:** Permitted ONLY on low-stakes cart `−`/`+` steppers (with error rollback). **NEVER** use optimistic UI for Razorpay/UPI payment confirmation or destructive deletes.
