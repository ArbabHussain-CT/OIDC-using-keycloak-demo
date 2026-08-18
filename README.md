# Keycloak Multi-Product SSO Demo

Corporate Multi-Product Single Sign-On (SSO) demonstration using Keycloak as a centralized Identity Provider across independent LMS, TMS, and ERP products.

## Overview

This project demonstrates centralized enterprise identity and single sign-on across three decoupled, independent applications:
- **Corporate LMS** (Frontend + Backend API)
- **Corporate TMS** (Frontend + Backend API)
- **Corporate ERP** (Frontend + Backend API)
- **Central Identity Provider**: Keycloak running in Docker

For AI Blueprint workflow documentation, see [blueprint/README.md](file:///home/ct-101/workspace/rnd/keycloak-demo/blueprint/README.md).

## Commands

- Start local infrastructure (Keycloak + PostgreSQL): `docker compose up -d`
- Dev server: `npm run dev` (once monorepo is scaffolded)
- Build: `npm run build` (once monorepo is scaffolded)
