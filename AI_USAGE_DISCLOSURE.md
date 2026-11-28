# AI Usage Disclosure

## 1. Tools Used
- **Claude (Anthropic)** — primary tool for architecture guidance and code generation
- **GitHub Copilot** — inline autocomplete during development

## 2. AI-Assisted Components
- Initial Express route scaffolding
- Docker and Docker Compose configuration
- GitHub Actions YAML pipeline structure
- Tailwind CSS layout for React components

## 3. Code Modified After AI Generation
- JWT storage: AI initially suggested localStorage. Changed to httpOnly cookie
  to prevent JavaScript access (XSS protection).
- Role assignment: AI-generated register route accepted role from request body.
  Fixed to hardcode 'employee' regardless of client input.
- Login timing: Added dummy bcrypt compare to prevent user enumeration via
  timing differences.
- Added rate limiting to login route (AI omitted this initially).
- Docker: Added non-root user to Dockerfiles (AI used root by default).

## 4. Incorrect or Insecure AI Suggestions
| Suggestion | Issue | Fix Applied |
|-----------|-------|-------------|
| Store JWT in localStorage | XSS-accessible | Switched to httpOnly cookie |
| Accept role from request body | Privilege escalation | Server always assigns 'employee' |
| Run container as root | Container breakout risk | Added non-root user |
| No rate limiting on login | Brute-force risk | Added express-rate-limit |

## 5. Validation of Generated Code
- Read every generated file line by line before committing
- Tested all API endpoints with Postman
- Verified JWT cookie flags (httpOnly, SameSite) in browser DevTools
- Ran Jest test suite to confirm auth behaviour
- Ran npm audit on both packages

## 6. Security Improvements Added Independently
- Constant-time password comparison to prevent timing attacks
- SameSite=strict on cookies for CSRF mitigation
- Security headers in Nginx (X-Frame-Options, X-Content-Type-Options)
- Trivy image scan in CI pipeline
- Named Docker volume for database persistence
- .dockerignore to prevent .env from being copied into images
- Admin seeded separately — never through the public API