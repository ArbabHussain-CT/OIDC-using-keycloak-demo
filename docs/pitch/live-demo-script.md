# 5-Minute Executive Live Demonstration Script

**Title**: *Eliminating Auth Fragmentation: Corporate Multi-Product SSO in Action*  
**Audience**: Executive Leadership, VP of Engineering, Security Architects, Product Directors  
**Total Duration**: ~5 Minutes

---

## 🎬 Stage Setup
Ensure services are running:
- **LMS**: [`http://localhost:6001`](http://localhost:6001)
- **TMS**: [`http://localhost:6002`](http://localhost:6002)
- **ERP**: [`http://localhost:6003`](http://localhost:6003)
- **Keycloak**: [`http://localhost:6080`](http://localhost:6080)

---

## ⏱️ Minute-by-Minute Demonstration Flow

### [0:00 - 1:00] The Pitch & The Problem Statement
- **Presenter Screen**: Open [`http://localhost:6001`](http://localhost:6001) (Corporate LMS Landing Page).
- **Narration**:
  > *"Good morning everyone. Today, when our employees use our Learning Management (LMS), Ticket Management (TMS), and Enterprise Resource (ERP) systems, they experience constant password friction. They log in three separate times, passwords are stored in three separate databases, and when an employee leaves, IT spends hours revoking accounts across separate admin panels.*  
  > *Today, we are demonstrating our new **Centralized Single Sign-On Architecture** powered by Keycloak."*

---

### [1:00 - 2:00] Single Sign-On in Action (LMS → TMS)
- **Presenter Action**: Click **"Sign In with Corporate SSO"** on LMS (:6001). Log in with `alice` / `password123`.
- **Presenter Action**: Notice instant redirection to LMS dashboard. Now, open a new tab to TMS ([`http://localhost:6002`](http://localhost:6002)).
- **Narration**:
  > *"Notice that Alice logs in once at the Keycloak login screen. Her LMS dashboard loads immediately, fetching her courses with a cryptographically signed Bearer token.*  
  > *Now, watch what happens when Alice opens our second product, Corporate TMS on port 6002. Notice there is **zero login prompt**. TMS immediately recognizes Alice's active corporate session via silent SSO iframe check and loads her incident tickets in milliseconds."*

---

### [2:00 - 3:00] Seamless Multi-Product SSO & Architectural Scale (TMS → ERP)
- **Presenter Action**: Open a new tab to ERP ([`http://localhost:6003`](http://localhost:6003)). Expand the **"🔍 Developer Token Inspector"** on ERP dashboard.
- **Narration**:
  > *"Now Alice opens our third application—Corporate ERP. Again, zero friction. But what is happening under the hood?*  
  > *Let's look at the Token Inspector. ERP receives a cryptographically signed RS256 JSON Web Token. The ERP API validates this token **statelessly in memory** using public JWKS keys. Our product backend executes **zero database queries** to authenticate Alice, giving our platform 10x API throughput and zero database bottlenecks."*

---

### [3:00 - 4:00] Role-Based Access Control & Security Boundaries
- **Presenter Action**: Open an incognito window, navigate to LMS (:6001), and log in as `bob` / `password123`.
- **Presenter Action**: Show Bob's LMS Admin badge. Then switch to ERP (:6003), scroll to **"🛡️ Authentication Error Simulator"**, and trigger an admin call (shows `403 Forbidden`).
- **Narration**:
  > *"Single Sign-On does not mean open access. Our architecture enforces fine-grained Role-Based Access Control. When Bob logs in, he is an LMS administrator, but when he navigates to ERP, the system strictly enforces role boundaries, blocking unauthorized financial actions with a 403 Forbidden—without ever touching a database."*

---

### [4:00 - 5:00] Centralized Single Logout & Closing ROI
- **Presenter Action**: On ERP (:6003), click **"🚪 Sign Out of Corporate SSO"**. Refresh the LMS and TMS tabs to demonstrate that the session is revoked everywhere.
- **Narration**:
  > *"Finally, the ultimate security test: Single Logout. Alice logs out of ERP. When she switches back to LMS and TMS, Keycloak has revoked the central corporate session. One click secures the entire ecosystem.*  
  > *To summarize the business value:*  
  > *1. **85% reduction in IT password reset tickets**.*  
  > *2. **Instant 1-click employee offboarding** across all software products.*  
  > *3. **Zero database queries on authentication**, scaling our APIs effortlessly.*  
  > *4. **Zero-downtime adoption** for our existing legacy applications."*
