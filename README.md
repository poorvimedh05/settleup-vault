# SettleUp & Vault — Full-Stack FinTech Platform

A MERN-stack personal finance tracker, automated spare-change micro-savings vault, and group expense debt-simplification platform.

## Key Features
- **JWT Authentication:** Secure sign-up/login with `bcryptjs` password hashing and protected routes.
- **Automated Micro-Savings Vault + SIP Simulator:** Automatically rounds up daily expenses to the nearest ₹10 and projects compound wealth growth at 12% p.a. using interactive Recharts area graphs.
- **Zero-Friction UPI SMS Auto-Parser:** Regex-based parser that extracts rupee amounts and merchant names directly from raw bank SMS alerts.
- **Greedy Group Debt Simplifier + 1-Click UPI:** Computes net balances across shared group bills to minimize total transfers and generates direct `upi://pay` deep links.

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS v4, Recharts, Axios, Lucide Icons
- **Backend:** Node.js, Express, MongoDB Atlas, Mongoose, JWT