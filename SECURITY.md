# Security Policy

## Reporting a Vulnerability
This is a portfolio sandbox application intended for demonstration purposes. It does not process real financial data. However, if you discover a security vulnerability, please open an issue in this repository.

## Known Limitations
- The Query Console accepts arbitrary SQL but connects to SQLite in read-only (`mode=ro`) mode to prevent mutation.
- The AI simulation service is hardcoded and safe; it does not connect to external third-party LLM providers.
- No authentication is implemented in version 1.0.
