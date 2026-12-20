# SMTP setup for CollabFlow

CollabFlow sends email verification and password reset links through Spring
Mail. Those endpoints remain unavailable until a real SMTP provider is
configured. The API returns `503 EMAIL_NOT_CONFIGURED`; it does not mark a
message as sent when SMTP is missing.

## Start the API on Windows

From `backend/`, run `.\mvnw.cmd spring-boot`. The Windows wrapper maps this
shorthand to Maven's `spring-boot:run` goal. Calling
`.\mvnw.cmd spring-boot:run` directly remains supported.

## Required settings

Set these values in the private `backend/.env` file (which is git-ignored), or
provide them through the deployment environment:

| Variable | Value |
| --- | --- |
| `MAIL_HOST` | SMTP hostname supplied by your email provider |
| `MAIL_PORT` | Provider's SMTP submission port; defaults to `587` |
| `MAIL_USERNAME` | SMTP username supplied by the provider |
| `MAIL_PASSWORD` | SMTP password, app password, or provider-issued SMTP credential |
| `MAIL_FROM` | Verified sender address allowed by the provider |

The current application configuration requires SMTP authentication and STARTTLS.
Use the provider's authenticated submission endpoint and confirm that it
supports STARTTLS on the selected port (commonly 587). Do not use a mailbox's
ordinary sign-in password when the provider requires a dedicated app password
or SMTP credential. Verify the sender domain/address with the provider first.

After setting the values, restart the API and check `/actuator/health`. The
`mail` component should report `UP`. Then verify delivery using a test mailbox
you control before enabling registration or password recovery for users. Keep
the credentials out of source control, logs, tickets, and chat; rotate them at
the provider if they are exposed.
